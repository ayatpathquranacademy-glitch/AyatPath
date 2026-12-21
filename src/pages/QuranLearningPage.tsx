import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Library,
  Sparkles,
  Sun,
} from 'lucide-react';
import { DailyAyahSection } from '../components/quran/DailyAyahSection';
import { QaidaSection } from '../components/quran/QaidaSection';
import { QuranAudioPlayer } from '../components/quran/QuranAudioPlayer';
import { QuranReaderSection } from '../components/quran/QuranReaderSection';
import { SurahLibrarySection } from '../components/quran/SurahLibrarySection';
import { TajweedSection } from '../components/quran/TajweedSection';
import { DEFAULT_FEATURED_AYAHS } from '../data/featuredAyahs';
import { DEFAULT_QAIDA_LESSONS } from '../data/qaidaLessons';
import { DEFAULT_TAJWEED_LESSONS } from '../data/tajweedLessons';
import {
  loadLearningProgress,
  markLessonViewed,
  toggleLessonCompleted,
  updateLastSurah,
  type LearningProgressState,
} from '../lib/learningProgress';
import {
  fetchPublicFeaturedAyahs,
  fetchPublicLearningArticles,
  fetchPublicLearningCategories,
  fetchPublicLearningLessons,
} from '../lib/learningService';
import { fetchSingleAyahBundle, type SingleAyahBundle } from '../lib/quranApi';
import type {
  FeaturedAyahDoc,
  LearningArticleDoc,
  LearningCategoryDoc,
  LearningLessonDoc,
  PageRoute,
} from '../types/academy';

type LearnTab = 'overview' | 'qaida' | 'tajweed' | 'reading' | 'daily' | 'surahs';

interface QuranLearningPageProps {
  onNavigate: (page: PageRoute) => void;
}

const LEARN_TABS: { id: LearnTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: GraduationCap },
  { id: 'qaida', label: 'Noorani Qaida', icon: BookOpen },
  { id: 'tajweed', label: 'Tajweed Rules', icon: BookMarked },
  { id: 'reading', label: 'Quran Reading', icon: Sparkles },
  { id: 'daily', label: 'Ayah of the Day', icon: Sun },
  { id: 'surahs', label: 'Surah Collection', icon: Library },
];

export const QuranLearningPage: React.FC<QuranLearningPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<LearnTab>('overview');
  const [progress, setProgress] = useState<LearningProgressState>(() => loadLearningProgress());
  const [selectedSurah, setSelectedSurah] = useState<number>(() => loadLearningProgress().lastSurahNumber);
  const [jumpLessonId, setJumpLessonId] = useState<string | undefined>(undefined);

  // Admin-managed Firestore content (optional overlays on top of authentic defaults)
  const [firestoreLessons, setFirestoreLessons] = useState<LearningLessonDoc[]>([]);
  const [firestoreAyahs, setFirestoreAyahs] = useState<FeaturedAyahDoc[]>([]);
  const [articles, setArticles] = useState<LearningArticleDoc[]>([]);
  const [categories, setCategories] = useState<LearningCategoryDoc[]>([]);

  // Live preview of today's Ayah on Overview
  const [previewAyah, setPreviewAyah] = useState<SingleAyahBundle | null>(null);

  useEffect(() => {
    void Promise.all([
      fetchPublicLearningLessons(),
      fetchPublicFeaturedAyahs(),
      fetchPublicLearningArticles(),
      fetchPublicLearningCategories(),
    ]).then(([ls, ay, ar, ca]) => {
      setFirestoreLessons(ls);
      setFirestoreAyahs(ay);
      setArticles(ar);
      setCategories(ca);
    });
  }, []);

  const totalQaidaCount = useMemo(() => {
    const ids = new Set(DEFAULT_QAIDA_LESSONS.map((l) => l.id));
    firestoreLessons.filter((l) => l.category === 'qaida').forEach((l) => ids.add(l.id));
    return ids.size;
  }, [firestoreLessons]);

  const totalTajweedCount = useMemo(() => {
    const ids = new Set(DEFAULT_TAJWEED_LESSONS.map((l) => l.id));
    firestoreLessons.filter((l) => l.category === 'tajweed').forEach((l) => ids.add(l.id));
    return ids.size;
  }, [firestoreLessons]);

  const completedQaidaCount = useMemo(() => {
    const qaidaIds = new Set([
      ...DEFAULT_QAIDA_LESSONS.map((l) => l.id),
      ...firestoreLessons.filter((l) => l.category === 'qaida').map((l) => l.id),
    ]);
    return progress.completedIds.filter((id) => qaidaIds.has(id)).length;
  }, [progress.completedIds, firestoreLessons]);

  const completedTajweedCount = useMemo(() => {
    const tajweedIds = new Set([
      ...DEFAULT_TAJWEED_LESSONS.map((l) => l.id),
      ...firestoreLessons.filter((l) => l.category === 'tajweed').map((l) => l.id),
    ]);
    return progress.completedIds.filter((id) => tajweedIds.has(id)).length;
  }, [progress.completedIds, firestoreLessons]);

  const todaySeed = useMemo(() => {
    const source = firestoreAyahs.length > 0 ? firestoreAyahs : DEFAULT_FEATURED_AYAHS;
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const day = Math.floor((now.getTime() - start.getTime()) / 86400000);
    return source[day % source.length];
  }, [firestoreAyahs]);

  useEffect(() => {
    if (!todaySeed) return;
    fetchSingleAyahBundle(todaySeed.surahNumber, todaySeed.ayahNumber, 'ar.husary')
      .then((res) => setPreviewAyah(res))
      .catch(() => {
        // Keep overview graceful if network blocks API
      });
  }, [todaySeed]);

  const handleSelectLesson = (entry: {
    id: string;
    category: 'qaida' | 'tajweed';
    title: string;
    lessonNumber: number;
  }) => {
    setProgress((curr) => markLessonViewed(curr, entry));
  };

  const handleToggleComplete = (lessonId: string) => {
    setProgress((curr) => toggleLessonCompleted(curr, lessonId));
  };

  const handleOpenSurah = (surahNumber: number) => {
    setSelectedSurah(surahNumber);
    setProgress((curr) => updateLastSurah(curr, surahNumber));
    setActiveTab('reading');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToLesson = (category: 'qaida' | 'tajweed', id: string) => {
    setJumpLessonId(id);
    setActiveTab(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const latestRecent = progress.recentLessons[0];
  const allCompletedLabels = useMemo(() => {
    const lookup = new Map<string, { title: string; category: 'qaida' | 'tajweed' }>();
    for (const q of DEFAULT_QAIDA_LESSONS) lookup.set(q.id, { title: q.title, category: 'qaida' });
    for (const t of DEFAULT_TAJWEED_LESSONS) lookup.set(t.id, { title: t.title, category: 'tajweed' });
    for (const f of firestoreLessons) lookup.set(f.id, { title: f.title, category: f.category });
    return progress.completedIds
      .map((id) => ({ id, ...(lookup.get(id) ?? { title: id, category: 'qaida' as const }) }));
  }, [progress.completedIds, firestoreLessons]);

  return (
    <div className="min-h-screen bg-[#FAF7F0]">
      {/* Section Header */}
      <section className="bg-[#122F21] text-[#FCFBF7] border-b border-[#C48E24]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D8B2]">
            Free Educational Library
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl">
            Quran Learning &amp; Tajweed Studio
          </h1>
          <p className="text-sm sm:text-base text-[#E2DBC9] max-w-2xl leading-relaxed">
            Explore beginner Noorani Qaida, foundational Tajweed rules, authentic Uthmani Quran
            reading with English and Urdu translations, daily verses, and verified audio recitations —
            no login required.
          </p>
        </div>

        {/* Sub-navigation bar */}
        <div className="border-t border-[#FCFBF7]/10 bg-[#0E261B]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto">
            {LEARN_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-2 px-4 py-3.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#E89E2A] text-[#FCFBF7] font-semibold'
                      : 'border-transparent text-[#D6D0C0] hover:text-[#FCFBF7]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {activeTab === 'overview' && (
          <div className="space-y-10">
            {/* Primary Learning Tracks & Continue Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#875A0F]">
                    Continue Learning
                  </p>
                  {latestRecent ? (
                    <>
                      <h2 className="font-display text-3xl font-bold text-[#173B2A]">
                        {latestRecent.title}
                      </h2>
                      <p className="text-sm text-[#526056]">
                        {latestRecent.category === 'qaida' ? 'Noorani Qaida' : 'Tajweed Rules'} · Lesson{' '}
                        {String(latestRecent.lessonNumber).padStart(2, '0')} — Pick up right where you left off.
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="font-display text-3xl font-bold text-[#173B2A]">
                        Begin with Lesson 01: Arabic Alphabet
                      </h2>
                      <p className="text-sm text-[#526056] leading-relaxed">
                        Start gently with Huroof-e-Tahajji or open Surah Al-Fatiha for guided
                        Arabic, English, and Urdu reading practice with verified recitation audio.
                      </p>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      latestRecent
                        ? handleJumpToLesson(latestRecent.category, latestRecent.id)
                        : handleJumpToLesson('qaida', DEFAULT_QAIDA_LESSONS[0].id)
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-sm font-semibold hover:bg-[#1F4B36] transition-colors cursor-pointer"
                  >
                    <span>{latestRecent ? 'Resume Lesson' : 'Start Qaida Lesson 1'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenSurah(progress.lastSurahNumber || 1)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D4C8AA] bg-[#FAF7F0] text-[#173B2A] text-sm font-semibold hover:bg-[#F2ECDE] transition-colors cursor-pointer"
                  >
                    <span>Open Surah Reader</span>
                  </button>
                </div>
              </div>

              {/* Progress Snapshot */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('qaida')}
                  className="text-left bg-white border border-[#E6DEC8] rounded-2xl p-5 hover:border-[#C48E24] transition-colors cursor-pointer space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#173B2A]">Noorani Qaida</span>
                    <span className="font-mono text-xs tabular-nums text-[#875A0F] font-semibold">
                      {completedQaidaCount}/{totalQaidaCount}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2ECDE] overflow-hidden">
                    <div
                      className="h-full bg-[#173B2A] transition-all"
                      style={{
                        width: `${Math.round((completedQaidaCount / Math.max(totalQaidaCount, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-[#68766C]">
                    {totalQaidaCount} beginner lessons with Arabic focus, English &amp; Roman Urdu notes.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('tajweed')}
                  className="text-left bg-white border border-[#E6DEC8] rounded-2xl p-5 hover:border-[#C48E24] transition-colors cursor-pointer space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#173B2A]">Tajweed Rules</span>
                    <span className="font-mono text-xs tabular-nums text-[#875A0F] font-semibold">
                      {completedTajweedCount}/{totalTajweedCount}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2ECDE] overflow-hidden">
                    <div
                      className="h-full bg-[#C48E24] transition-all"
                      style={{
                        width: `${Math.round((completedTajweedCount / Math.max(totalTajweedCount, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-[#68766C]">
                    {totalTajweedCount} essential recitation rules paired with authentic Quranic examples.
                  </p>
                </button>
              </div>
            </div>

            {/* Ayah of the Day Live Preview */}
            {previewAyah && todaySeed && (
              <section className="bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#875A0F]">
                      Ayah of the Day
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173B2A]">
                      Surah {previewAyah.surah.englishName} ({previewAyah.surah.number}:
                      {previewAyah.ayah.numberInSurah})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('daily')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173B2A] hover:text-[#875A0F] cursor-pointer"
                  >
                    <span>Explore Daily Reflections</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <p dir="rtl" className="font-arabic text-3xl sm:text-4xl text-[#173B2A] text-right leading-[2.25]">
                  {previewAyah.ayah.arabicText}
                </p>

                <p className="text-sm sm:text-base text-[#1C2921] leading-relaxed">
                  {previewAyah.ayah.englishText}
                </p>

                <p dir="rtl" className="font-urdu text-xl text-[#38493F] text-right leading-[2.2]">
                  {previewAyah.ayah.urduText}
                </p>

                {todaySeed.reflection && (
                  <p className="text-xs sm:text-sm text-[#526056] bg-[#FDFBF5] border border-[#E6DEC8] rounded-xl p-4">
                    <strong className="text-[#875A0F]">Reflection:</strong> {todaySeed.reflection}
                  </p>
                )}
              </section>
            )}

            {/* Quick Modules Grid */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <button
                type="button"
                onClick={() => setActiveTab('reading')}
                className="text-left bg-white border border-[#E6DEC8] rounded-2xl p-6 hover:border-[#C48E24] transition-colors cursor-pointer space-y-2.5"
              >
                <Sparkles className="w-5 h-5 text-[#875A0F]" />
                <h3 className="font-display text-2xl font-bold text-[#173B2A]">
                  Quran Reading Practice
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">
                  Ayah-by-ayah Uthmani Arabic, English &amp; Urdu translations with repeat loop and
                  reciter selection.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('surahs')}
                className="text-left bg-white border border-[#E6DEC8] rounded-2xl p-6 hover:border-[#C48E24] transition-colors cursor-pointer space-y-2.5"
              >
                <Library className="w-5 h-5 text-[#875A0F]" />
                <h3 className="font-display text-2xl font-bold text-[#173B2A]">
                  Surah Collection (114)
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">
                  Browse Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Naas, Al-Kawthar, Al-Asr, Al-Mulk,
                  Ar-Rahman, and every Surah.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('enroll')}
                className="text-left bg-[#173B2A] text-[#FCFBF7] rounded-2xl p-6 hover:bg-[#1F4B36] transition-colors cursor-pointer space-y-2.5"
              >
                <GraduationCap className="w-5 h-5 text-[#E89E2A]" />
                <h3 className="font-display text-2xl font-bold">
                  Learn Live with a Teacher
                </h3>
                <p className="text-sm text-[#E2DBC9] leading-relaxed">
                  Pair these self-paced lessons with one-on-one Tajweed and Hifz feedback from an
                  AyatPath instructor.
                </p>
              </button>
            </section>

            {/* Recently Viewed & Completed */}
            {(progress.recentLessons.length > 0 || allCompletedLabels.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E6DEC8] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[#173B2A]">
                    <Clock className="w-4 h-4 text-[#875A0F]" />
                    <h3 className="font-display text-2xl font-bold">Recently Viewed Lessons</h3>
                  </div>
                  {progress.recentLessons.length === 0 ? (
                    <p className="text-sm text-[#68766C]">Lessons you open will appear here automatically.</p>
                  ) : (
                    <ul className="divide-y divide-[#E6DEC8]">
                      {progress.recentLessons.map((entry) => (
                        <li key={entry.id}>
                          <button
                            type="button"
                            onClick={() => handleJumpToLesson(entry.category, entry.id)}
                            className="w-full py-2.5 flex items-center justify-between text-left hover:text-[#875A0F] cursor-pointer"
                          >
                            <span className="text-sm font-medium text-[#1C2921]">{entry.title}</span>
                            <span className="text-xs text-[#68766C] capitalize">{entry.category}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white border border-[#E6DEC8] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[#173B2A]">
                    <CheckCircle2 className="w-4 h-4 text-[#175B37]" />
                    <h3 className="font-display text-2xl font-bold">Completed Lessons</h3>
                  </div>
                  {allCompletedLabels.length === 0 ? (
                    <p className="text-sm text-[#68766C]">
                      Mark lessons complete as you practice to track your progress locally on this device.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#E6DEC8]">
                      {allCompletedLabels.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleJumpToLesson(item.category, item.id)}
                            className="w-full py-2.5 flex items-center justify-between text-left hover:text-[#875A0F] cursor-pointer"
                          >
                            <span className="text-sm font-medium text-[#1C2921]">{item.title}</span>
                            <CheckCircle2 className="w-4 h-4 text-[#175B37] shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* Admin-Published Articles & Categories */}
            {(categories.length > 0 || articles.length > 0) && (
              <section className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#875A0F]">
                    Academy Resources
                  </p>
                  <h2 className="font-display text-3xl font-bold text-[#173B2A]">
                    Articles &amp; Study Guides
                  </h2>
                </div>

                {categories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="px-3.5 py-2 rounded-lg border border-[#E6DEC8] bg-white text-xs text-[#38493F]"
                      >
                        <strong className="text-[#173B2A]">{cat.name}</strong>
                        {cat.description ? ` — ${cat.description}` : ''}
                      </div>
                    ))}
                  </div>
                )}

                {articles.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {articles.map((art) => (
                      <article
                        key={art.id}
                        className="bg-white border border-[#E6DEC8] rounded-2xl p-6 space-y-3"
                      >
                        <p className="text-xs font-semibold text-[#875A0F]">{art.categoryName}</p>
                        <h3 className="font-display text-2xl font-bold text-[#173B2A]">
                          {art.title}
                        </h3>
                        <p className="text-sm text-[#38493F] leading-relaxed whitespace-pre-line">
                          {art.content}
                        </p>
                        {art.urduSummary && (
                          <p dir="rtl" className="font-urdu text-xl text-[#173B2A] text-right leading-[2.2] pt-2 border-t border-[#E6DEC8]">
                            {art.urduSummary}
                          </p>
                        )}
                        {art.audioUrl && (
                          <QuranAudioPlayer audioUrl={art.audioUrl} label={art.title} compact />
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {activeTab === 'qaida' && (
          <QaidaSection
            firestoreLessons={firestoreLessons}
            completedIds={progress.completedIds}
            initialLessonId={jumpLessonId}
            onSelectLesson={handleSelectLesson}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {activeTab === 'tajweed' && (
          <TajweedSection
            firestoreLessons={firestoreLessons}
            completedIds={progress.completedIds}
            initialLessonId={jumpLessonId}
            onSelectLesson={handleSelectLesson}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {activeTab === 'reading' && (
          <QuranReaderSection surahNumber={selectedSurah} onChangeSurah={handleOpenSurah} />
        )}

        {activeTab === 'daily' && (
          <DailyAyahSection firestoreAyahs={firestoreAyahs} onOpenSurah={handleOpenSurah} />
        )}

        {activeTab === 'surahs' && <SurahLibrarySection onOpenSurah={handleOpenSurah} />}
      </div>
    </div>
  );
};
