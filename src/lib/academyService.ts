import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_CONTACT_SETTINGS, DEFAULT_COURSES, resolveOfficialEmail } from '../data/defaults';
import {
  AdminRecord,
  BLUEPRINT_LIMITS,
  ContactMessageRecord,
  ContactSettings,
  CourseItem,
  EnrollmentFormInput,
  EnrollmentRecord,
  EnrollmentStatus,
  MessageStatus,
} from '../types/academy';
import { db, handleFirestoreError, OperationType } from './firebase';
import { cleanMultilineText, cleanText, generateEnrollmentId, sortCourses } from './validation';

// =========================================================================
// Public Read Operations
// =========================================================================

export async function fetchPublicCourses(): Promise<CourseItem[]> {
  const path = 'courses';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_COURSES;
    }
    const items: CourseItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title ?? ''),
        shortTitle: String(data.shortTitle ?? ''),
        description: String(data.description ?? ''),
        benefits: Array.isArray(data.benefits) ? data.benefits.map(String) : [],
        suitableFor: String(data.suitableFor ?? ''),
        feeLabel: String(data.feeLabel ?? ''),
        scheduleLabel: String(data.scheduleLabel ?? ''),
        featured: Boolean(data.featured),
        published: Boolean(data.published),
        sortOrder: Number(data.sortOrder ?? 1),
        updatedAt: data.updatedAt ?? null,
      };
    });
    return sortCourses(items);
  } catch (error) {
    console.warn('Using default academy courses catalog:', error);
    return DEFAULT_COURSES;
  }
}

export async function fetchContactSettings(): Promise<ContactSettings> {
  const path = 'settings/contact';
  try {
    const snap = await getDoc(doc(db, 'settings', 'contact'));
    if (!snap.exists()) {
      return DEFAULT_CONTACT_SETTINGS;
    }
    const data = snap.data();
    return {
      email: resolveOfficialEmail(String(data.email || '')),
      whatsappNumber: String(data.whatsappNumber || DEFAULT_CONTACT_SETTINGS.whatsappNumber),
      whatsappMessage: String(data.whatsappMessage || DEFAULT_CONTACT_SETTINGS.whatsappMessage),
      academyLocationText: String(
        data.academyLocationText || DEFAULT_CONTACT_SETTINGS.academyLocationText
      ),
      supportHoursText: String(data.supportHoursText || DEFAULT_CONTACT_SETTINGS.supportHoursText),
      facebookUrl: String(data.facebookUrl || DEFAULT_CONTACT_SETTINGS.facebookUrl),
      instagramUrl: String(data.instagramUrl || DEFAULT_CONTACT_SETTINGS.instagramUrl),
      youtubeUrl: String(data.youtubeUrl || DEFAULT_CONTACT_SETTINGS.youtubeUrl),
      updatedAt: data.updatedAt ?? null,
    };
  } catch (error) {
    console.warn('Using default academy contact settings:', error);
    return DEFAULT_CONTACT_SETTINGS;
  }
}

// =========================================================================
// Public Submission Operations (Strict Schema, Forced Initial Status)
// =========================================================================

export async function submitEnrollment(
  input: EnrollmentFormInput,
  courseTitle: string
): Promise<string> {
  const enrollmentId = generateEnrollmentId();
  const path = `enrollments/${enrollmentId}`;
  const lim = BLUEPRINT_LIMITS.enrollment;

  try {
    await setDoc(doc(db, 'enrollments', enrollmentId), {
      enrollmentId,
      studentName: cleanText(input.studentName, lim.studentNameMax),
      parentName: cleanText(input.parentName, lim.parentNameMax),
      age: Number(input.age),
      gender: input.gender,
      country: cleanText(input.country, lim.countryMax),
      city: cleanText(input.city, lim.cityMax),
      whatsappNumber: cleanText(input.whatsappNumber, lim.phoneMax),
      email: cleanText(input.email, lim.emailMax).toLowerCase(),
      courseId: cleanText(input.courseId, lim.courseIdMax),
      courseTitle: cleanText(courseTitle, lim.courseTitleMax),
      preferredTiming: cleanText(input.preferredTiming, lim.preferredTimingMax),
      preferredDays: input.preferredDays.slice(0, 7),
      previousExperience: cleanMultilineText(input.previousExperience, lim.previousExperienceMax),
      message: cleanMultilineText(input.message, lim.messageMax),
      status: 'pending',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return enrollmentId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(input: {
  senderName: string;
  email: string;
  whatsappNumber: string;
  subject: string;
  message: string;
}): Promise<string> {
  const path = 'contactMessages';
  const msgLim = BLUEPRINT_LIMITS.contactMessage;
  const enLim = BLUEPRINT_LIMITS.enrollment;

  try {
    const docRef = await addDoc(collection(db, path), {
      senderName: cleanText(input.senderName, msgLim.senderNameMax),
      email: cleanText(input.email, enLim.emailMax).toLowerCase(),
      whatsappNumber: cleanText(input.whatsappNumber, enLim.phoneMax),
      subject: cleanText(input.subject, msgLim.subjectMax),
      message: cleanMultilineText(input.message, msgLim.messageMax),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// =========================================================================
// Admin Role Check & Management
// =========================================================================

export async function checkAdminDocument(uid: string): Promise<boolean> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    console.warn('Admin doc check returned false:', error);
    return false;
  }
}

export async function listAdditionalAdmins(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      uid: d.id,
      email: String(d.data().email ?? ''),
      label: String(d.data().label ?? 'Administrator'),
      createdAt: d.data().createdAt ?? null,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminRecord(uid: string, email: string, label: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await setDoc(doc(db, 'admins', uid), {
      email: cleanText(email, 120).toLowerCase(),
      label: cleanText(label, 80),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminRecord(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin Operations — Enrollments
// =========================================================================

export async function adminFetchEnrollments(): Promise<EnrollmentRecord[]> {
  const path = 'enrollments';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        enrollmentId: String(data.enrollmentId ?? d.id),
        studentName: String(data.studentName ?? ''),
        parentName: String(data.parentName ?? ''),
        age: Number(data.age ?? 0),
        gender: data.gender ?? 'Prefer not to say',
        country: String(data.country ?? ''),
        city: String(data.city ?? ''),
        whatsappNumber: String(data.whatsappNumber ?? ''),
        email: String(data.email ?? ''),
        courseId: String(data.courseId ?? ''),
        courseTitle: String(data.courseTitle ?? ''),
        preferredTiming: String(data.preferredTiming ?? ''),
        preferredDays: Array.isArray(data.preferredDays) ? data.preferredDays : [],
        previousExperience: String(data.previousExperience ?? ''),
        message: String(data.message ?? ''),
        status: (data.status ?? 'pending') as EnrollmentStatus,
        adminNotes: String(data.adminNotes ?? ''),
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateEnrollment(
  record: EnrollmentRecord,
  updates: {
    studentName: string;
    parentName: string;
    age: number;
    gender: EnrollmentRecord['gender'];
    country: string;
    city: string;
    whatsappNumber: string;
    email: string;
    courseId: string;
    courseTitle: string;
    preferredTiming: string;
    preferredDays: EnrollmentRecord['preferredDays'];
    previousExperience: string;
    message: string;
    status: EnrollmentStatus;
    adminNotes: string;
  }
): Promise<void> {
  const path = `enrollments/${record.id}`;
  const lim = BLUEPRINT_LIMITS.enrollment;
  try {
    await updateDoc(doc(db, 'enrollments', record.id), {
      studentName: cleanText(updates.studentName, lim.studentNameMax),
      parentName: cleanText(updates.parentName, lim.parentNameMax),
      age: Number(updates.age),
      gender: updates.gender,
      country: cleanText(updates.country, lim.countryMax),
      city: cleanText(updates.city, lim.cityMax),
      whatsappNumber: cleanText(updates.whatsappNumber, lim.phoneMax),
      email: cleanText(updates.email, lim.emailMax).toLowerCase(),
      courseId: cleanText(updates.courseId, lim.courseIdMax),
      courseTitle: cleanText(updates.courseTitle, lim.courseTitleMax),
      preferredTiming: cleanText(updates.preferredTiming, lim.preferredTimingMax),
      preferredDays: updates.preferredDays.slice(0, 7),
      previousExperience: cleanMultilineText(updates.previousExperience, lim.previousExperienceMax),
      message: cleanMultilineText(updates.message, lim.messageMax),
      status: updates.status,
      adminNotes: cleanMultilineText(updates.adminNotes, lim.adminNotesMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteEnrollment(id: string): Promise<void> {
  const path = `enrollments/${id}`;
  try {
    await deleteDoc(doc(db, 'enrollments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin Operations — Courses
// =========================================================================

export async function adminFetchAllCourses(): Promise<CourseItem[]> {
  const path = 'courses';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return sortCourses(
      snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          shortTitle: String(data.shortTitle ?? ''),
          description: String(data.description ?? ''),
          benefits: Array.isArray(data.benefits) ? data.benefits.map(String) : [],
          suitableFor: String(data.suitableFor ?? ''),
          feeLabel: String(data.feeLabel ?? ''),
          scheduleLabel: String(data.scheduleLabel ?? ''),
          featured: Boolean(data.featured),
          published: Boolean(data.published),
          sortOrder: Number(data.sortOrder ?? 1),
          updatedAt: data.updatedAt ?? null,
        };
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminSaveCourse(course: Omit<CourseItem, 'updatedAt'>): Promise<void> {
  const path = `courses/${course.id}`;
  const lim = BLUEPRINT_LIMITS.course;
  try {
    await setDoc(doc(db, 'courses', course.id), {
      title: cleanText(course.title, lim.titleMax),
      shortTitle: cleanText(course.shortTitle, lim.shortTitleMax),
      description: cleanMultilineText(course.description, lim.descriptionMax),
      benefits: course.benefits
        .map((b) => cleanText(b, 200))
        .filter(Boolean)
        .slice(0, lim.benefitsMax),
      suitableFor: cleanMultilineText(course.suitableFor, lim.suitableForMax),
      feeLabel: cleanText(course.feeLabel, lim.feeLabelMax),
      scheduleLabel: cleanText(course.scheduleLabel, lim.scheduleLabelMax),
      featured: Boolean(course.featured),
      published: Boolean(course.published),
      sortOrder: Math.min(Math.max(Math.round(Number(course.sortOrder) || 1), 1), 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminSyncDefaultCourses(): Promise<void> {
  const path = 'courses';
  try {
    const batch = writeBatch(db);
    for (const course of DEFAULT_COURSES) {
      const ref = doc(db, 'courses', course.id);
      batch.set(ref, {
        title: course.title,
        shortTitle: course.shortTitle,
        description: course.description,
        benefits: course.benefits,
        suitableFor: course.suitableFor,
        feeLabel: course.feeLabel,
        scheduleLabel: course.scheduleLabel,
        featured: course.featured,
        published: course.published,
        sortOrder: course.sortOrder,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteCourse(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin Operations — Contact Messages
// =========================================================================

export async function adminFetchContactMessages(): Promise<ContactMessageRecord[]> {
  const path = 'contactMessages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        senderName: String(data.senderName ?? ''),
        email: String(data.email ?? ''),
        whatsappNumber: String(data.whatsappNumber ?? ''),
        subject: String(data.subject ?? ''),
        message: String(data.message ?? ''),
        status: (data.status ?? 'new') as MessageStatus,
        createdAt: data.createdAt ?? null,
        updatedAt: data.updatedAt ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteMessage(id: string): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin Operations — Academy Contact Settings
// =========================================================================

export async function adminSaveContactSettings(settings: ContactSettings): Promise<void> {
  const path = 'settings/contact';
  const lim = BLUEPRINT_LIMITS.settings;
  try {
    await setDoc(doc(db, 'settings', 'contact'), {
      email: cleanText(settings.email, lim.emailMax),
      whatsappNumber: cleanText(settings.whatsappNumber, lim.whatsappNumberMax),
      whatsappMessage: cleanText(settings.whatsappMessage, lim.whatsappMessageMax),
      academyLocationText: cleanText(settings.academyLocationText, lim.academyLocationTextMax),
      supportHoursText: cleanText(settings.supportHoursText, lim.supportHoursTextMax),
      facebookUrl: cleanText(settings.facebookUrl, lim.urlMax),
      instagramUrl: cleanText(settings.instagramUrl, lim.urlMax),
      youtubeUrl: cleanText(settings.youtubeUrl, lim.urlMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
