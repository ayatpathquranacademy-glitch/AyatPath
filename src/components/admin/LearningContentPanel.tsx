import React, { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { DEFAULT_FEATURED_AYAHS } from '../../data/featuredAyahs';
import { DEFAULT_QAIDA_LESSONS } from '../../data/qaidaLessons';
import { DEFAULT_TAJWEED_LESSONS } from '../../data/tajweedLessons';
import {
  adminDeleteArticle,
  adminDeleteCategory,
  adminDeleteFeaturedAyah,
  adminDeleteLesson,
  adminFetchAllArticles,
  adminFetchAllCategories,
  adminFetchAllFeaturedAyahs,
  adminFetchAllLessons,
  adminSaveArticle,
  adminSaveCategory,
  adminSaveFeaturedAyah,
  adminSaveLesson,
} from '../../lib/learningService';
import type {
  FeaturedAyahDoc,
  LearningArticleDoc,
  LearningCategoryDoc,
  LearningLessonDoc,
  LessonCategory,
} from '../../types/academy';

type ContentSubTab = 'lessons' | 'ayahs' | 'articles' | 'categories';

interface LearningContentPanelProps {
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

function slugId(prefix: string, raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${prefix}-${cleaned || Date.now()}`;
}

export const LearningContentPanel: React.FC<LearningContentPanelProps> = ({
  onNotice,
  onError,
}) => {
  const [subTab, setSubTab] = useState<ContentSubTab>('lessons');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [lessons, setLessons] = useState<LearningLessonDoc[]>([]);
  const [ayahs, setAyahs] = useState<FeaturedAyahDoc[]>([]);
  const [articles, setArticles] = useState<LearningArticleDoc[]>([]);
  const [categories, setCategories] = useState<LearningCategoryDoc[]>([]);

  // Form states
  const [lessonForm, setLessonForm] = useState<Omit<LearningLessonDoc, 'updatedAt'> | null>(null);
  const [ayahForm, setAyahForm] = useState<Omit<FeaturedAyahDoc, 'updatedAt'> | null>(null);
  const [articleForm, setArticleForm] = useState<
    (Omit<LearningArticleDoc, 'id' | 'updatedAt'> & { id?: string }) | null
  >(null);
  const [categoryForm, setCategoryForm] = useState<Omit<LearningCategoryDoc, 'updatedAt'> | null>(null);

  const [pendingDelete, setPendingDelete] = useState<{
    kind: ContentSubTab;
    id: string;
    label: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ls, ay, ar, ca] = await Promise.all([
        adminFetchAllLessons(),
        adminFetchAllFeaturedAyahs(),
        adminFetchAllArticles(),
        adminFetchAllCategories(),
      ]);
      setLessons(ls);
      setAyahs(ay);
      setArticles(ar);
      setCategories(ca);
    } catch {
      onError('Unable to load Quran Learning content from Firestore.');
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSeedLessons = async (category: LessonCategory) => {
    setSaving(true);
    try {
      if (category === 'qaida') {
        for (const q of DEFAULT_QAIDA_LESSONS) {
          await adminSaveLesson({
            id: q.id,
            category: 'qaida',
            lessonNumber: q.lessonNumber,
            title: q.title,
            summary: q.summary,
            englishExplanation: q.englishExplanation,
            romanUrduExplanation: q.romanUrduExplanation,
            pronunciationGuide: q.pronunciationGuide,
            arabicFocus: q.arabicFocus.join(' '),
            practiceText: q.practiceExercises.join('\n'),
            audioUrl: '',
            published: true,
          });
        }
        onNotice('All 15 default Noorani Qaida lessons saved to Firestore.');
      } else {
        for (const t of DEFAULT_TAJWEED_LESSONS) {
          await adminSaveLesson({
            id: t.id,
            category: 'tajweed',
            lessonNumber: t.lessonNumber,
            title: t.title,
            summary: t.definition,
            englishExplanation: t.englishExplanation,
            romanUrduExplanation: t.romanUrduExplanation,
            pronunciationGuide: t.examples[0]?.pronunciation ?? '',
            arabicFocus: t.highlightLetters.join(', '),
            practiceText: '',
            audioUrl: '',
            published: true,
          });
        }
        onNotice('All 15 default Tajweed rules saved to Firestore.');
      }
      setLessons(await adminFetchAllLessons());
    } catch {
      onError('Failed to import default lessons.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeedAyahs = async () => {
    setSaving(true);
    try {
      for (const a of DEFAULT_FEATURED_AYAHS) {
        await adminSaveFeaturedAyah({
          id: a.id,
          surahNumber: a.surahNumber,
          ayahNumber: a.ayahNumber,
          reflection: a.reflection,
          audioUrl: '',
          active: true,
          sortOrder: a.sortOrder,
        });
      }
      setAyahs(await adminFetchAllFeaturedAyahs());
      onNotice('Default featured Ayahs saved to Firestore.');
    } catch {
      onError('Failed to import default featured Ayahs.');
    } finally {
      setSaving(false);
    }
  };

  const sanitizeId = (raw: string) =>
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_\-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonForm) return;
    const safeId = sanitizeId(lessonForm.id) || slugId(lessonForm.category, lessonForm.title);
    if (safeId.length < 2) {
      onError('Lesson ID must contain at least 2 letters or numbers.');
      return;
    }
    if (lessonForm.title.trim().length < 2) {
      onError('Lesson title must be at least 2 characters.');
      return;
    }
    if (lessonForm.summary.trim().length < 2) {
      onError('Lesson summary/definition must be at least 2 characters.');
      return;
    }
    if (lessonForm.englishExplanation.trim().length < 5) {
      onError('English explanation must be at least 5 characters.');
      return;
    }
    if (lessonForm.audioUrl.trim() && !lessonForm.audioUrl.trim().startsWith('https://')) {
      onError('Audio URL must start with https:// or be left empty.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveLesson({ ...lessonForm, id: safeId, audioUrl: lessonForm.audioUrl.trim() });
      setLessons(await adminFetchAllLessons());
      setLessonForm(null);
      onNotice('Lesson saved to Firestore.');
    } catch {
      onError('Could not save lesson. Please check field lengths and audio URL.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAyah = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ayahForm) return;
    const safeId =
      sanitizeId(ayahForm.id) || `ayah-${ayahForm.surahNumber}-${ayahForm.ayahNumber}`;
    if (ayahForm.reflection.trim().length < 5) {
      onError('Please write a short reflection of at least 5 characters.');
      return;
    }
    if (ayahForm.audioUrl.trim() && !ayahForm.audioUrl.trim().startsWith('https://')) {
      onError('Audio URL must start with https:// or be left empty.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveFeaturedAyah({ ...ayahForm, id: safeId, audioUrl: ayahForm.audioUrl.trim() });
      setAyahs(await adminFetchAllFeaturedAyahs());
      setAyahForm(null);
      onNotice('Featured Ayah saved.');
    } catch {
      onError('Could not save featured Ayah.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm) return;
    if (articleForm.categoryName.trim().length < 2) {
      onError('Category label must be at least 2 characters.');
      return;
    }
    if (articleForm.title.trim().length < 2) {
      onError('Article title must be at least 2 characters.');
      return;
    }
    if (articleForm.content.trim().length < 10) {
      onError('Article content must be at least 10 characters.');
      return;
    }
    if (articleForm.audioUrl.trim() && !articleForm.audioUrl.trim().startsWith('https://')) {
      onError('Audio URL must start with https:// or be left empty.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveArticle({ ...articleForm, audioUrl: articleForm.audioUrl.trim() });
      setArticles(await adminFetchAllArticles());
      setArticleForm(null);
      onNotice('Learning article saved.');
    } catch {
      onError('Could not save learning article.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm) return;
    const safeId = sanitizeId(categoryForm.id) || slugId('cat', categoryForm.name);
    if (categoryForm.name.trim().length < 2) {
      onError('Category name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveCategory({ ...categoryForm, id: safeId });
      setCategories(await adminFetchAllCategories());
      setCategoryForm(null);
      onNotice('Learning category saved.');
    } catch {
      onError('Could not save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setSaving(true);
    try {
      if (pendingDelete.kind === 'lessons') {
        await adminDeleteLesson(pendingDelete.id);
        setLessons((prev) => prev.filter((x) => x.id !== pendingDelete.id));
      } else if (pendingDelete.kind === 'ayahs') {
        await adminDeleteFeaturedAyah(pendingDelete.id);
        setAyahs((prev) => prev.filter((x) => x.id !== pendingDelete.id));
      } else if (pendingDelete.kind === 'articles') {
        await adminDeleteArticle(pendingDelete.id);
        setArticles((prev) => prev.filter((x) => x.id !== pendingDelete.id));
      } else if (pendingDelete.kind === 'categories') {
        await adminDeleteCategory(pendingDelete.id);
        setCategories((prev) => prev.filter((x) => x.id !== pendingDelete.id));
      }
      setPendingDelete(null);
      onNotice('Record deleted.');
    } catch {
      onError('Could not delete record.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#E6DEC8] rounded-xl p-12 flex flex-col items-center justify-center text-[#526056]">
        <Loader2 className="w-6 h-6 animate-spin text-[#173B2A] mb-3" />
        <p className="text-sm">Loading Quran Learning content…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2ECDE] border border-[#E6DEC8] rounded-lg">
        {(
          [
            ['lessons', `Lessons (${lessons.length})`],
            ['ayahs', `Featured Ayahs (${ayahs.length})`],
            ['articles', `Articles (${articles.length})`],
            ['categories', `Categories (${categories.length})`],
          ] as [ContentSubTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSubTab(key)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              subTab === key
                ? 'bg-white text-[#173B2A] font-semibold'
                : 'text-[#526056] hover:text-[#173B2A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* LESSONS SUB-TAB */}
      {subTab === 'lessons' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#526056]">
              Edit or extend Noorani Qaida and Tajweed lessons. Default lessons remain active for
              visitors unless overridden by matching ID.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSeedLessons('qaida')}
                className="px-3 py-2 text-xs font-semibold text-[#173B2A] bg-white border border-[#D4C8AA] rounded-lg hover:bg-[#FAF7F0] cursor-pointer"
              >
                Import 15 Qaida
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSeedLessons('tajweed')}
                className="px-3 py-2 text-xs font-semibold text-[#173B2A] bg-white border border-[#D4C8AA] rounded-lg hover:bg-[#FAF7F0] cursor-pointer"
              >
                Import 15 Tajweed
              </button>
              <button
                type="button"
                onClick={() =>
                  setLessonForm({
                    id: '',
                    category: 'qaida',
                    lessonNumber: lessons.length + 1,
                    title: '',
                    summary: '',
                    englishExplanation: '',
                    romanUrduExplanation: '',
                    pronunciationGuide: '',
                    arabicFocus: '',
                    practiceText: '',
                    audioUrl: '',
                    published: true,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Lesson
              </button>
            </div>
          </div>

          {lessonForm && (
            <form
              onSubmit={handleSaveLesson}
              className="bg-white border border-[#C48E24]/50 rounded-2xl p-6 space-y-4"
            >
              <h3 className="font-display text-2xl font-bold text-[#173B2A]">
                {lessonForm.id ? `Edit Lesson (${lessonForm.id})` : 'New Lesson'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <select
                  value={lessonForm.category}
                  onChange={(e) =>
                    setLessonForm((p) =>
                      p ? { ...p, category: e.target.value as LessonCategory } : p
                    )
                  }
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                >
                  <option value="qaida">Noorani Qaida</option>
                  <option value="tajweed">Tajweed Rule</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={lessonForm.lessonNumber}
                  onChange={(e) =>
                    setLessonForm((p) => (p ? { ...p, lessonNumber: Number(e.target.value) } : p))
                  }
                  placeholder="Lesson #"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
                <input
                  type="text"
                  value={lessonForm.id}
                  onChange={(e) => setLessonForm((p) => (p ? { ...p, id: e.target.value } : p))}
                  placeholder="Optional custom ID"
                  className="px-3.5 py-2 text-sm font-mono rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>
              <input
                type="text"
                required
                value={lessonForm.title}
                onChange={(e) => setLessonForm((p) => (p ? { ...p, title: e.target.value } : p))}
                placeholder="Lesson Title"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <input
                type="text"
                value={lessonForm.summary}
                onChange={(e) => setLessonForm((p) => (p ? { ...p, summary: e.target.value } : p))}
                placeholder="Short Summary / Definition"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <textarea
                  rows={3}
                  value={lessonForm.englishExplanation}
                  onChange={(e) =>
                    setLessonForm((p) => (p ? { ...p, englishExplanation: e.target.value } : p))
                  }
                  placeholder="English Explanation"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
                <textarea
                  rows={3}
                  value={lessonForm.romanUrduExplanation}
                  onChange={(e) =>
                    setLessonForm((p) => (p ? { ...p, romanUrduExplanation: e.target.value } : p))
                  }
                  placeholder="Roman Urdu Explanation"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  dir="rtl"
                  value={lessonForm.arabicFocus}
                  onChange={(e) =>
                    setLessonForm((p) => (p ? { ...p, arabicFocus: e.target.value } : p))
                  }
                  placeholder="Arabic Letters / Examples"
                  className="font-arabic px-3.5 py-2 text-lg rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
                <input
                  type="url"
                  value={lessonForm.audioUrl}
                  onChange={(e) =>
                    setLessonForm((p) => (p ? { ...p, audioUrl: e.target.value } : p))
                  }
                  placeholder="Optional HTTPS Audio URL"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>
              <textarea
                rows={2}
                value={lessonForm.pronunciationGuide}
                onChange={(e) =>
                  setLessonForm((p) => (p ? { ...p, pronunciationGuide: e.target.value } : p))
                }
                placeholder="Pronunciation Guidance"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <textarea
                rows={2}
                value={lessonForm.practiceText}
                onChange={(e) =>
                  setLessonForm((p) => (p ? { ...p, practiceText: e.target.value } : p))
                }
                placeholder="Practice Exercises (one per line)"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#1C2921] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lessonForm.published}
                    onChange={(e) =>
                      setLessonForm((p) => (p ? { ...p, published: e.target.checked } : p))
                    }
                    className="accent-[#173B2A]"
                  />
                  <span>Published on public Quran Learning page</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLessonForm(null)}
                    className="px-4 py-2 text-xs font-medium text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                  >
                    Save Lesson
                  </button>
                </div>
              </div>
            </form>
          )}

          {lessons.length === 0 ? (
            <div className="bg-white border border-[#E6DEC8] rounded-xl p-10 text-center text-sm text-[#526056]">
              No Firestore lesson overrides saved yet. Visitors are viewing all 15 built-in Qaida
              and 15 Tajweed lessons. Use “Import 15 Qaida” or “Import 15 Tajweed” above to edit
              them directly in Firestore.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lessons.map((l) => (
                <div
                  key={l.id}
                  className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#68766C] mb-1">
                      <span className="font-mono tabular-nums uppercase">
                        {l.category} #{l.lessonNumber}
                      </span>
                      <span>{l.published ? 'Published' : 'Hidden'}</span>
                    </div>
                    <h4 className="font-display text-xl font-bold text-[#173B2A]">{l.title}</h4>
                    <p className="text-xs text-[#526056] mt-1 line-clamp-2">{l.summary}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E6DEC8]">
                    <button
                      type="button"
                      onClick={() => setLessonForm({ ...l })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#173B2A] border border-[#E6DEC8] rounded-lg hover:bg-[#FAF7F0] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({ kind: 'lessons', id: l.id, label: l.title })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg hover:bg-[#FDF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FEATURED AYAHS SUB-TAB */}
      {subTab === 'ayahs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#526056]">
              Choose authentic Surah:Ayah citations for Ayah of the Day. Text and translations are
              fetched live from Al-Quran Cloud.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSeedAyahs()}
                className="px-3 py-2 text-xs font-semibold text-[#173B2A] bg-white border border-[#D4C8AA] rounded-lg hover:bg-[#FAF7F0] cursor-pointer"
              >
                Import Default Ayahs
              </button>
              <button
                type="button"
                onClick={() =>
                  setAyahForm({
                    id: '',
                    surahNumber: 1,
                    ayahNumber: 1,
                    reflection: '',
                    audioUrl: '',
                    active: true,
                    sortOrder: ayahs.length + 1,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Ayah
              </button>
            </div>
          </div>

          {ayahForm && (
            <form
              onSubmit={handleSaveAyah}
              className="bg-white border border-[#C48E24]/50 rounded-2xl p-6 space-y-4"
            >
              <h3 className="font-display text-2xl font-bold text-[#173B2A]">
                {ayahForm.id ? 'Edit Featured Ayah' : 'New Featured Ayah'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="number"
                  min={1}
                  max={114}
                  required
                  value={ayahForm.surahNumber}
                  onChange={(e) =>
                    setAyahForm((p) => (p ? { ...p, surahNumber: Number(e.target.value) } : p))
                  }
                  placeholder="Surah # (1–114)"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
                <input
                  type="number"
                  min={1}
                  max={286}
                  required
                  value={ayahForm.ayahNumber}
                  onChange={(e) =>
                    setAyahForm((p) => (p ? { ...p, ayahNumber: Number(e.target.value) } : p))
                  }
                  placeholder="Ayah #"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={ayahForm.sortOrder}
                  onChange={(e) =>
                    setAyahForm((p) => (p ? { ...p, sortOrder: Number(e.target.value) } : p))
                  }
                  placeholder="Sort Order"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>
              <textarea
                rows={3}
                value={ayahForm.reflection}
                onChange={(e) =>
                  setAyahForm((p) => (p ? { ...p, reflection: e.target.value } : p))
                }
                placeholder="Short educational reflection"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <input
                type="url"
                value={ayahForm.audioUrl}
                onChange={(e) => setAyahForm((p) => (p ? { ...p, audioUrl: e.target.value } : p))}
                placeholder="Optional custom HTTPS audio URL (leave blank to use verified Al-Quran Cloud audio)"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ayahForm.active}
                    onChange={(e) =>
                      setAyahForm((p) => (p ? { ...p, active: e.target.checked } : p))
                    }
                    className="accent-[#173B2A]"
                  />
                  <span>Active in rotation</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAyahForm(null)}
                    className="px-4 py-2 text-xs font-medium bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg cursor-pointer"
                  >
                    Save Ayah
                  </button>
                </div>
              </div>
            </form>
          )}

          {ayahs.length === 0 ? (
            <div className="bg-white border border-[#E6DEC8] rounded-xl p-10 text-center text-sm text-[#526056]">
              Using the 7 built-in featured Ayahs. Import them above to customize reflections.
            </div>
          ) : (
            <div className="space-y-3">
              {ayahs.map((a) => (
                <div
                  key={a.id}
                  className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#875A0F] tabular-nums">
                      Surah {a.surahNumber} : Ayah {a.ayahNumber} · #{a.sortOrder} ·{' '}
                      {a.active ? 'Active' : 'Paused'}
                    </p>
                    <p className="text-sm text-[#38493F] mt-1">{a.reflection}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAyahForm({ ...a })}
                      className="px-3 py-1.5 text-xs font-semibold text-[#173B2A] border border-[#E6DEC8] rounded-lg cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          kind: 'ayahs',
                          id: a.id,
                          label: `Surah ${a.surahNumber}:${a.ayahNumber}`,
                        })
                      }
                      className="px-3 py-1.5 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ARTICLES SUB-TAB */}
      {subTab === 'articles' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[#526056]">
              Publish short Quran learning guides, Urdu summaries, and educational translations.
            </p>
            <button
              type="button"
              onClick={() =>
                setArticleForm({
                  categoryName: categories[0]?.name ?? 'Quran Study',
                  title: '',
                  content: '',
                  urduSummary: '',
                  audioUrl: '',
                  published: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Article
            </button>
          </div>

          {articleForm && (
            <form
              onSubmit={handleSaveArticle}
              className="bg-white border border-[#C48E24]/50 rounded-2xl p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={articleForm.title}
                  onChange={(e) =>
                    setArticleForm((p) => (p ? { ...p, title: e.target.value } : p))
                  }
                  placeholder="Article Title"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
                <input
                  type="text"
                  value={articleForm.categoryName}
                  onChange={(e) =>
                    setArticleForm((p) => (p ? { ...p, categoryName: e.target.value } : p))
                  }
                  placeholder="Category Label"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>
              <textarea
                rows={4}
                required
                value={articleForm.content}
                onChange={(e) =>
                  setArticleForm((p) => (p ? { ...p, content: e.target.value } : p))
                }
                placeholder="Article body text (English)"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <textarea
                rows={2}
                dir="rtl"
                value={articleForm.urduSummary}
                onChange={(e) =>
                  setArticleForm((p) => (p ? { ...p, urduSummary: e.target.value } : p))
                }
                placeholder="Optional Urdu summary"
                className="w-full font-urdu px-3.5 py-2 text-lg rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <input
                type="url"
                value={articleForm.audioUrl}
                onChange={(e) =>
                  setArticleForm((p) => (p ? { ...p, audioUrl: e.target.value } : p))
                }
                placeholder="Optional HTTPS audio URL"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={articleForm.published}
                    onChange={(e) =>
                      setArticleForm((p) => (p ? { ...p, published: e.target.checked } : p))
                    }
                    className="accent-[#173B2A]"
                  />
                  <span>Published</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setArticleForm(null)}
                    className="px-4 py-2 text-xs font-medium bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg cursor-pointer"
                  >
                    Save Article
                  </button>
                </div>
              </div>
            </form>
          )}

          {articles.length === 0 ? (
            <div className="bg-white border border-[#E6DEC8] rounded-xl p-10 text-center text-sm text-[#526056]">
              No learning articles published yet.
            </div>
          ) : (
            <div className="space-y-3">
              {articles.map((art) => (
                <div
                  key={art.id}
                  className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#875A0F]">
                      {art.categoryName} · {art.published ? 'Published' : 'Hidden'}
                    </p>
                    <h4 className="font-display text-xl font-bold text-[#173B2A]">{art.title}</h4>
                    <p className="text-xs text-[#526056] mt-1 line-clamp-2">{art.content}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setArticleForm({ ...art })}
                      className="px-3 py-1.5 text-xs font-semibold text-[#173B2A] border border-[#E6DEC8] rounded-lg cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({ kind: 'articles', id: art.id, label: art.title })
                      }
                      className="px-3 py-1.5 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CATEGORIES SUB-TAB */}
      {subTab === 'categories' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[#526056]">
              Organize study guides and educational resources into custom academy categories.
            </p>
            <button
              type="button"
              onClick={() =>
                setCategoryForm({
                  id: '',
                  name: '',
                  description: '',
                  sortOrder: categories.length + 1,
                  active: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Category
            </button>
          </div>

          {categoryForm && (
            <form
              onSubmit={handleSaveCategory}
              className="bg-white border border-[#C48E24]/50 rounded-2xl p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm((p) => (p ? { ...p, name: e.target.value } : p))
                  }
                  placeholder="Category Name"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={categoryForm.sortOrder}
                  onChange={(e) =>
                    setCategoryForm((p) => (p ? { ...p, sortOrder: Number(e.target.value) } : p))
                  }
                  placeholder="Sort Order"
                  className="px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>
              <input
                type="text"
                value={categoryForm.description}
                onChange={(e) =>
                  setCategoryForm((p) => (p ? { ...p, description: e.target.value } : p))
                }
                placeholder="Short Description"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={categoryForm.active}
                    onChange={(e) =>
                      setCategoryForm((p) => (p ? { ...p, active: e.target.checked } : p))
                    }
                    className="accent-[#173B2A]"
                  />
                  <span>Active</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCategoryForm(null)}
                    className="px-4 py-2 text-xs font-medium bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg cursor-pointer"
                  >
                    Save Category
                  </button>
                </div>
              </div>
            </form>
          )}

          {categories.length === 0 ? (
            <div className="bg-white border border-[#E6DEC8] rounded-xl p-10 text-center text-sm text-[#526056]">
              No custom learning categories created yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-mono text-[#875A0F] tabular-nums">
                      #{cat.sortOrder} · {cat.active ? 'Active' : 'Hidden'}
                    </p>
                    <h4 className="font-display text-xl font-bold text-[#173B2A]">{cat.name}</h4>
                    <p className="text-xs text-[#526056]">{cat.description}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCategoryForm({ ...cat })}
                      className="px-3 py-1.5 text-xs font-semibold text-[#173B2A] border border-[#E6DEC8] rounded-lg cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({ kind: 'categories', id: cat.id, label: cat.name })
                      }
                      className="px-3 py-1.5 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirm delete dialog */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-[#0E261B]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DEC8] rounded-2xl max-w-md w-full p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#173B2A]">
                Confirm Deletion
              </h2>
              <p className="text-sm text-[#526056] mt-2">
                Permanently remove <strong className="text-[#1C2921]">{pendingDelete.label}</strong>?
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-sm bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#8A2424] rounded-lg cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
