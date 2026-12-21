import {
  addDoc,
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
import type {
  FeaturedAyahDoc,
  LearningArticleDoc,
  LearningCategoryDoc,
  LearningLessonDoc,
  LessonCategory,
} from '../types/academy';
import { db, handleFirestoreError, OperationType } from './firebase';
import { cleanMultilineText, cleanText } from './validation';

// =========================================================================
// Public Reads (Published / Active Only)
// =========================================================================

export async function fetchPublicLearningLessons(): Promise<LearningLessonDoc[]> {
  try {
    const q = query(collection(db, 'learningLessons'), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        category: (data.category === 'tajweed' ? 'tajweed' : 'qaida') as LessonCategory,
        lessonNumber: Number(data.lessonNumber ?? 1),
        title: String(data.title ?? ''),
        summary: String(data.summary ?? ''),
        englishExplanation: String(data.englishExplanation ?? ''),
        romanUrduExplanation: String(data.romanUrduExplanation ?? ''),
        pronunciationGuide: String(data.pronunciationGuide ?? ''),
        arabicFocus: String(data.arabicFocus ?? ''),
        practiceText: String(data.practiceText ?? ''),
        audioUrl: String(data.audioUrl ?? ''),
        published: Boolean(data.published),
        updatedAt: data.updatedAt ?? null,
      };
    });
  } catch (err) {
    console.warn('Using default learning lessons catalog:', err);
    return [];
  }
}

export async function fetchPublicFeaturedAyahs(): Promise<FeaturedAyahDoc[]> {
  try {
    const q = query(collection(db, 'featuredAyahs'), where('active', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          surahNumber: Number(data.surahNumber ?? 1),
          ayahNumber: Number(data.ayahNumber ?? 1),
          reflection: String(data.reflection ?? ''),
          audioUrl: String(data.audioUrl ?? ''),
          active: Boolean(data.active),
          sortOrder: Number(data.sortOrder ?? 1),
          updatedAt: data.updatedAt ?? null,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    console.warn('Using default featured ayahs:', err);
    return [];
  }
}

export async function fetchPublicLearningArticles(): Promise<LearningArticleDoc[]> {
  try {
    const q = query(collection(db, 'learningArticles'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        categoryName: String(data.categoryName ?? ''),
        title: String(data.title ?? ''),
        content: String(data.content ?? ''),
        urduSummary: String(data.urduSummary ?? ''),
        audioUrl: String(data.audioUrl ?? ''),
        published: Boolean(data.published),
        updatedAt: data.updatedAt ?? null,
      };
    });
  } catch (err) {
    console.warn('No published learning articles yet:', err);
    return [];
  }
}

export async function fetchPublicLearningCategories(): Promise<LearningCategoryDoc[]> {
  try {
    const q = query(collection(db, 'learningCategories'), where('active', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          description: String(data.description ?? ''),
          sortOrder: Number(data.sortOrder ?? 1),
          active: Boolean(data.active),
          updatedAt: data.updatedAt ?? null,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    console.warn('No custom learning categories yet:', err);
    return [];
  }
}

// =========================================================================
// Admin CRUD — Lessons
// =========================================================================

export async function adminFetchAllLessons(): Promise<LearningLessonDoc[]> {
  const path = 'learningLessons';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          category: (data.category === 'tajweed' ? 'tajweed' : 'qaida') as LessonCategory,
          lessonNumber: Number(data.lessonNumber ?? 1),
          title: String(data.title ?? ''),
          summary: String(data.summary ?? ''),
          englishExplanation: String(data.englishExplanation ?? ''),
          romanUrduExplanation: String(data.romanUrduExplanation ?? ''),
          pronunciationGuide: String(data.pronunciationGuide ?? ''),
          arabicFocus: String(data.arabicFocus ?? ''),
          practiceText: String(data.practiceText ?? ''),
          audioUrl: String(data.audioUrl ?? ''),
          published: Boolean(data.published),
          updatedAt: data.updatedAt ?? null,
        };
      })
      .sort((a, b) => a.category.localeCompare(b.category) || a.lessonNumber - b.lessonNumber);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveLesson(lesson: Omit<LearningLessonDoc, 'updatedAt'>): Promise<void> {
  const path = `learningLessons/${lesson.id}`;
  try {
    await setDoc(doc(db, 'learningLessons', lesson.id), {
      category: lesson.category,
      lessonNumber: Math.min(Math.max(Math.round(Number(lesson.lessonNumber) || 1), 1), 100),
      title: cleanText(lesson.title, 120),
      summary: cleanText(lesson.summary, 300),
      englishExplanation: cleanMultilineText(lesson.englishExplanation, 2000),
      romanUrduExplanation: cleanMultilineText(lesson.romanUrduExplanation, 2000),
      pronunciationGuide: cleanMultilineText(lesson.pronunciationGuide, 1000),
      arabicFocus: cleanText(lesson.arabicFocus, 400),
      practiceText: cleanMultilineText(lesson.practiceText, 1000),
      audioUrl: cleanText(lesson.audioUrl, 300),
      published: Boolean(lesson.published),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteLesson(id: string): Promise<void> {
  const path = `learningLessons/${id}`;
  try {
    await deleteDoc(doc(db, 'learningLessons', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin CRUD — Featured Ayahs
// =========================================================================

export async function adminFetchAllFeaturedAyahs(): Promise<FeaturedAyahDoc[]> {
  const path = 'featuredAyahs';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          surahNumber: Number(data.surahNumber ?? 1),
          ayahNumber: Number(data.ayahNumber ?? 1),
          reflection: String(data.reflection ?? ''),
          audioUrl: String(data.audioUrl ?? ''),
          active: Boolean(data.active),
          sortOrder: Number(data.sortOrder ?? 1),
          updatedAt: data.updatedAt ?? null,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveFeaturedAyah(ayah: Omit<FeaturedAyahDoc, 'updatedAt'>): Promise<void> {
  const path = `featuredAyahs/${ayah.id}`;
  try {
    await setDoc(doc(db, 'featuredAyahs', ayah.id), {
      surahNumber: Math.min(Math.max(Math.round(Number(ayah.surahNumber) || 1), 1), 114),
      ayahNumber: Math.min(Math.max(Math.round(Number(ayah.ayahNumber) || 1), 1), 286),
      reflection: cleanMultilineText(ayah.reflection, 1000),
      audioUrl: cleanText(ayah.audioUrl, 300),
      active: Boolean(ayah.active),
      sortOrder: Math.min(Math.max(Math.round(Number(ayah.sortOrder) || 1), 1), 100),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteFeaturedAyah(id: string): Promise<void> {
  const path = `featuredAyahs/${id}`;
  try {
    await deleteDoc(doc(db, 'featuredAyahs', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin CRUD — Learning Articles
// =========================================================================

export async function adminFetchAllArticles(): Promise<LearningArticleDoc[]> {
  const path = 'learningArticles';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        categoryName: String(data.categoryName ?? ''),
        title: String(data.title ?? ''),
        content: String(data.content ?? ''),
        urduSummary: String(data.urduSummary ?? ''),
        audioUrl: String(data.audioUrl ?? ''),
        published: Boolean(data.published),
        updatedAt: data.updatedAt ?? null,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveArticle(
  article: Omit<LearningArticleDoc, 'id' | 'updatedAt'> & { id?: string }
): Promise<string> {
  const payload = {
    categoryName: cleanText(article.categoryName, 80),
    title: cleanText(article.title, 140),
    content: cleanMultilineText(article.content, 4000),
    urduSummary: cleanMultilineText(article.urduSummary, 1000),
    audioUrl: cleanText(article.audioUrl, 300),
    published: Boolean(article.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (article.id) {
      await setDoc(doc(db, 'learningArticles', article.id), payload);
      return article.id;
    }
    const created = await addDoc(collection(db, 'learningArticles'), payload);
    return created.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'learningArticles');
  }
}

export async function adminDeleteArticle(id: string): Promise<void> {
  const path = `learningArticles/${id}`;
  try {
    await deleteDoc(doc(db, 'learningArticles', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin CRUD — Learning Categories
// =========================================================================

export async function adminFetchAllCategories(): Promise<LearningCategoryDoc[]> {
  const path = 'learningCategories';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          description: String(data.description ?? ''),
          sortOrder: Number(data.sortOrder ?? 1),
          active: Boolean(data.active),
          updatedAt: data.updatedAt ?? null,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveCategory(
  cat: Omit<LearningCategoryDoc, 'updatedAt'>
): Promise<void> {
  const path = `learningCategories/${cat.id}`;
  try {
    await setDoc(doc(db, 'learningCategories', cat.id), {
      name: cleanText(cat.name, 80),
      description: cleanText(cat.description, 300),
      sortOrder: Math.min(Math.max(Math.round(Number(cat.sortOrder) || 1), 1), 100),
      active: Boolean(cat.active),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteCategory(id: string): Promise<void> {
  const path = `learningCategories/${id}`;
  try {
    await deleteDoc(doc(db, 'learningCategories', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
