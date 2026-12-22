import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  BLUEPRINT_LIMITS,
  type DuaCategoryDoc,
  type DuaSourceType,
  type DuaVerificationStatus,
  type MasnoonDuaDoc,
  type UserDuaProgressDoc,
} from '../types/academy';
import { db, handleFirestoreError, OperationType } from './firebase';
import { cleanMultilineText, cleanText } from './validation';

function mapDuaCategory(id: string, data: Record<string, unknown>): DuaCategoryDoc {
  return {
    id,
    name: String(data.name ?? ''),
    urduSubtitle: String(data.urduSubtitle ?? ''),
    description: String(data.description ?? ''),
    iconKey: String(data.iconKey ?? 'star'),
    sortOrder: Number(data.sortOrder ?? 1),
    active: Boolean(data.active),
    updatedAt: (data.updatedAt as DuaCategoryDoc['updatedAt']) ?? null,
  };
}

function mapMasnoonDua(id: string, data: Record<string, unknown>): MasnoonDuaDoc {
  return {
    id,
    categoryId: String(data.categoryId ?? ''),
    title: String(data.title ?? ''),
    arabicText: String(data.arabicText ?? ''),
    transliteration: String(data.transliteration ?? ''),
    urduTranslation: String(data.urduTranslation ?? ''),
    englishTranslation: String(data.englishTranslation ?? ''),
    reference: String(data.reference ?? ''),
    sourceType: (data.sourceType === 'quran' ? 'quran' : 'hadith') as DuaSourceType,
    verificationStatus: (
      data.verificationStatus === 'verified' ? 'verified' : 'pending_review'
    ) as DuaVerificationStatus,
    audioUrl: String(data.audioUrl ?? ''),
    quranSurahNumber: Number(data.quranSurahNumber ?? 0),
    quranAyahNumber: Number(data.quranAyahNumber ?? 0),
    kidsFriendly: Boolean(data.kidsFriendly),
    kidsTip: String(data.kidsTip ?? ''),
    featuredDaily: Boolean(data.featuredDaily),
    published: Boolean(data.published),
    sortOrder: Number(data.sortOrder ?? 1),
    updatedAt: (data.updatedAt as MasnoonDuaDoc['updatedAt']) ?? null,
  };
}

// =========================================================================
// Public Reads (Active Categories & Published + Verified Duain Only)
// =========================================================================

export async function fetchPublicDuaCategories(): Promise<DuaCategoryDoc[]> {
  try {
    const q = query(collection(db, 'duaCategories'), where('active', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDuaCategory(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    console.warn('Using default Masnoon Dua categories:', err);
    return [];
  }
}

export async function fetchPublicMasnoonDuas(): Promise<MasnoonDuaDoc[]> {
  try {
    const q = query(
      collection(db, 'masnoonDuas'),
      where('published', '==', true),
      where('verificationStatus', '==', 'verified'),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapMasnoonDua(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    console.warn('Using default verified Masnoon Duain:', err);
    return [];
  }
}

// =========================================================================
// Per-User Memorization Progress (Strictly Authenticated Accounts Only)
// =========================================================================

export async function fetchUserDuaProgress(uid: string): Promise<UserDuaProgressDoc> {
  const path = `duaProgress/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'duaProgress', uid));
    if (!snap.exists()) {
      return { learnedIds: [], favouriteIds: [], updatedAt: null };
    }
    const data = snap.data();
    const learnedIds = Array.isArray(data.learnedIds)
      ? data.learnedIds.filter((v): v is string => typeof v === 'string').slice(0, BLUEPRINT_LIMITS.duaProgress.maxItems)
      : [];
    const favouriteIds = Array.isArray(data.favouriteIds)
      ? data.favouriteIds.filter((v): v is string => typeof v === 'string').slice(0, BLUEPRINT_LIMITS.duaProgress.maxItems)
      : [];
    return {
      learnedIds,
      favouriteIds,
      updatedAt: data.updatedAt ?? null,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveUserDuaProgress(
  uid: string,
  learnedIds: string[],
  favouriteIds: string[]
): Promise<void> {
  const path = `duaProgress/${uid}`;
  const safeLearned = Array.from(new Set(learnedIds.filter((v) => v.length >= 1 && v.length <= 200))).slice(
    0,
    BLUEPRINT_LIMITS.duaProgress.maxItems
  );
  const safeFav = Array.from(new Set(favouriteIds.filter((v) => v.length >= 1 && v.length <= 200))).slice(
    0,
    BLUEPRINT_LIMITS.duaProgress.maxItems
  );
  try {
    await setDoc(doc(db, 'duaProgress', uid), {
      learnedIds: safeLearned,
      favouriteIds: safeFav,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// =========================================================================
// Admin CRUD — Dua Categories
// =========================================================================

export async function adminFetchAllDuaCategories(): Promise<DuaCategoryDoc[]> {
  const path = 'duaCategories';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => mapDuaCategory(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveDuaCategory(
  cat: Omit<DuaCategoryDoc, 'updatedAt'>
): Promise<void> {
  const path = `duaCategories/${cat.id}`;
  try {
    await setDoc(doc(db, 'duaCategories', cat.id), {
      name: cleanText(cat.name, BLUEPRINT_LIMITS.duaCategory.nameMax),
      urduSubtitle: cleanText(cat.urduSubtitle, BLUEPRINT_LIMITS.duaCategory.urduSubtitleMax),
      description: cleanText(cat.description, BLUEPRINT_LIMITS.duaCategory.descriptionMax),
      iconKey: cleanText(cat.iconKey || 'star', BLUEPRINT_LIMITS.duaCategory.iconKeyMax),
      sortOrder: Math.min(
        Math.max(Math.round(Number(cat.sortOrder) || 1), BLUEPRINT_LIMITS.duaCategory.sortOrderMin),
        BLUEPRINT_LIMITS.duaCategory.sortOrderMax
      ),
      active: Boolean(cat.active),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteDuaCategory(id: string): Promise<void> {
  const path = `duaCategories/${id}`;
  try {
    await deleteDoc(doc(db, 'duaCategories', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =========================================================================
// Admin CRUD — Masnoon Duas
// =========================================================================

export async function adminFetchAllMasnoonDuas(): Promise<MasnoonDuaDoc[]> {
  const path = 'masnoonDuas';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => mapMasnoonDua(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSaveMasnoonDua(dua: Omit<MasnoonDuaDoc, 'updatedAt'>): Promise<void> {
  const path = `masnoonDuas/${dua.id}`;
  const surah = Number(dua.quranSurahNumber) || 0;
  const ayah = Number(dua.quranAyahNumber) || 0;
  try {
    await setDoc(doc(db, 'masnoonDuas', dua.id), {
      categoryId: cleanText(dua.categoryId, BLUEPRINT_LIMITS.masnoonDua.categoryIdMax),
      title: cleanText(dua.title, BLUEPRINT_LIMITS.masnoonDua.titleMax),
      arabicText: cleanMultilineText(dua.arabicText, BLUEPRINT_LIMITS.masnoonDua.arabicTextMax),
      transliteration: cleanMultilineText(
        dua.transliteration,
        BLUEPRINT_LIMITS.masnoonDua.transliterationMax
      ),
      urduTranslation: cleanMultilineText(
        dua.urduTranslation,
        BLUEPRINT_LIMITS.masnoonDua.urduTranslationMax
      ),
      englishTranslation: cleanMultilineText(
        dua.englishTranslation,
        BLUEPRINT_LIMITS.masnoonDua.englishTranslationMax
      ),
      reference: cleanText(dua.reference, BLUEPRINT_LIMITS.masnoonDua.referenceMax),
      sourceType: dua.sourceType === 'quran' ? 'quran' : 'hadith',
      verificationStatus: dua.verificationStatus === 'verified' ? 'verified' : 'pending_review',
      audioUrl: cleanText(dua.audioUrl, BLUEPRINT_LIMITS.masnoonDua.audioUrlMax),
      quranSurahNumber: surah >= 1 && surah <= 114 ? Math.round(surah) : 0,
      quranAyahNumber: ayah >= 1 && ayah <= 286 ? Math.round(ayah) : 0,
      kidsFriendly: Boolean(dua.kidsFriendly),
      kidsTip: cleanText(dua.kidsTip, BLUEPRINT_LIMITS.masnoonDua.kidsTipMax),
      featuredDaily: Boolean(dua.featuredDaily),
      published: Boolean(dua.published),
      sortOrder: Math.min(
        Math.max(Math.round(Number(dua.sortOrder) || 1), BLUEPRINT_LIMITS.masnoonDua.sortOrderMin),
        BLUEPRINT_LIMITS.masnoonDua.sortOrderMax
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteMasnoonDua(id: string): Promise<void> {
  const path = `masnoonDuas/${id}`;
  try {
    await deleteDoc(doc(db, 'masnoonDuas', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
