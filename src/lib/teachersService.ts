import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { DEFAULT_TEACHERS, deduplicateTeachers } from '../data/teachers';
import {
  BLUEPRINT_LIMITS,
  type TeacherGender,
  type TeacherProfileDoc,
} from '../types/academy';
import { db, handleFirestoreError, OperationType } from './firebase';
import { cleanText } from './validation';

function mapTeacher(id: string, data: Record<string, unknown>): TeacherProfileDoc {
  return {
    id,
    name: String(data.name ?? ''),
    qualification: String(data.qualification ?? ''),
    experience: String(data.experience ?? ''),
    gender: (data.gender === 'female' ? 'female' : 'male') as TeacherGender,
    published: Boolean(data.published),
    sortOrder: Number(data.sortOrder ?? 1),
    updatedAt: (data.updatedAt as TeacherProfileDoc['updatedAt']) ?? null,
  };
}

// =========================================================================
// Public Read (Published Profiles Only, Falls Back to Official Defaults)
// =========================================================================

export async function fetchPublicTeachers(): Promise<TeacherProfileDoc[]> {
  try {
    const q = query(collection(db, 'teachers'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_TEACHERS.map((t) => ({ ...t, updatedAt: null }));
    }
    const records = snap.docs.map((d) => mapTeacher(d.id, d.data() as Record<string, unknown>));
    return deduplicateTeachers(records);
  } catch (err) {
    console.warn('Using default official teacher profiles:', err);
    return DEFAULT_TEACHERS.map((t) => ({ ...t, updatedAt: null }));
  }
}

// =========================================================================
// Admin CRUD — Teachers
// =========================================================================

export async function adminFetchAllTeachers(): Promise<TeacherProfileDoc[]> {
  const path = 'teachers';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    const records = snap.docs.map((d) => mapTeacher(d.id, d.data() as Record<string, unknown>));
    return records.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveTeacher(
  teacher: Omit<TeacherProfileDoc, 'updatedAt'>
): Promise<void> {
  const path = `teachers/${teacher.id}`;
  try {
    await setDoc(doc(db, 'teachers', teacher.id), {
      name: cleanText(teacher.name, BLUEPRINT_LIMITS.teacher.nameMax),
      qualification: cleanText(teacher.qualification, BLUEPRINT_LIMITS.teacher.qualificationMax),
      experience: cleanText(teacher.experience, BLUEPRINT_LIMITS.teacher.experienceMax),
      gender: teacher.gender === 'female' ? 'female' : 'male',
      published: Boolean(teacher.published),
      sortOrder: Math.min(
        Math.max(Math.round(Number(teacher.sortOrder) || 1), BLUEPRINT_LIMITS.teacher.sortOrderMin),
        BLUEPRINT_LIMITS.teacher.sortOrderMax
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteTeacher(id: string): Promise<void> {
  const path = `teachers/${id}`;
  try {
    await deleteDoc(doc(db, 'teachers', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Writes the 4 official default teachers idempotently using fixed document IDs
 * so repeated runs never create duplicate records.
 */
export async function adminSyncDefaultTeachers(): Promise<void> {
  for (const teacher of DEFAULT_TEACHERS) {
    await adminSaveTeacher(teacher);
  }
}
