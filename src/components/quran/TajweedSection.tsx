import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Loader2,
  Volume2,
} from 'lucide-react';
import { DEFAULT_TAJWEED_LESSONS, type TajweedLesson } from '../../data/tajweedLessons';
import { fetchSingleAyahBundle, VERIFIED_RECITERS } from '../../lib/quranApi';
import type { LearningLessonDoc } from '../../types/academy';
import { QuranAudioPlayer } from './QuranAudioPlayer';

interface MergedTajweedLesson extends TajweedLesson {
  audioUrl: string;
}

interface TajweedSectionProps {
  firestoreLessons: LearningLessonDoc[];
  completedIds: string[];
  initialLessonId?: string;
  onSelectLesson: (lesson: { id: string; category: 'tajweed'; title: string; lessonNumber: number }) => void;
  onToggleComplete: (lessonId: string) => void;
}

export const TajweedSection: React.FC<TajweedSectionProps> = ({
  firestoreLessons,
  completedIds,
  initialLessonId,
  onSelectLesson,
  onToggleComplete,
}) => {
  const lessons: MergedTajweedLesson[] = useMemo(() => {
    const map = new Map<string, MergedTajweedLesson>();
    for (const base of DEFAULT_TAJWEED_LESSONS) {
      map.set(base.id, { ...base, audioUrl: '' });
    }
    for (const doc of firestoreLessons) {
      if (doc.category !== 'tajweed') continue;
      const existing = map.get(doc.id);
      const letters = doc.arabicFocus
        ? doc.arabicFocus.split(/[،,|]+/).map((s) => s.trim()).filter(Boolean)
        : existing?.highlightLetters ?? [];

      map.set(doc.id, {
        id: doc.id,
        lessonNumber: doc.lessonNumber || existing?.lessonNumber || 1,
        title: doc.title || existing?.title || 'Tajweed Lesson',
        definition: doc.summary || existing?.definition || '',
        highlightLetters: letters.length > 0 ? letters : existing?.highlightLetters ?? [],
        englishExplanation: doc.englishExplanation || existing?.englishExplanation || '',
        romanUrduExplanation: doc.romanUrduExplanation || existing?.romanUrduExplanation || '',
        examples: existing?.examples ?? [],
        audioUrl: doc.audioUrl || '',
      });
    }
    return Array.from(map.values()).sort((a, b) => a.lessonNumber - b.lessonNumber);
  }, [firestoreLessons]);

  const [activeId, setActiveId] = useState<string>(() => {
    if (initialLessonId && lessons.some((l) => l.id === initialLessonId)) {
      return initialLessonId;
    }
    return lessons[0]?.id ?? '';
  });

  useEffect(() => {
    if (initialLessonId && lessons.some((l) => l.id === initialLessonId)) {
      setActiveId(initialLessonId);
    }
  }, [initialLessonId, lessons]);
  const [reciterId, setReciterId] = useState<string>(VERIFIED_RECITERS[0].id);
  const [exampleAudioMap, setExampleAudioMap] = useState<Record<string, { url?: string; loading?: boolean; error?: string }>>({});

  const activeIndex = Math.max(
    0,
    lessons.findIndex((l) => l.id === activeId)
  );
  const current = lessons[activeIndex] ?? lessons[0];
  const isCompleted = current ? completedIds.includes(current.id) : false;

  const selectLesson = (lesson: MergedTajweedLesson) => {
    setActiveId(lesson.id);
    onSelectLesson({
      id: lesson.id,
      category: 'tajweed',
      title: lesson.title,
      lessonNumber: lesson.lessonNumber,
    });
  };

  const loadExampleAudio = async (surahNumber: number, ayahNumber: number) => {
    const key = `${surahNumber}:${ayahNumber}:${reciterId}`;
    setExampleAudioMap((prev) => ({ ...prev, [key]: { loading: true } }));
    try {
      const bundle = await fetchSingleAyahBundle(surahNumber, ayahNumber, reciterId);
      setExampleAudioMap((prev) => ({
        ...prev,
        [key]: { url: bundle.ayah.audioUrl, loading: false },
      }));
    } catch {
      setExampleAudioMap((prev) => ({
        ...prev,
        [key]: { loading: false, error: 'Audio recitation unavailable right now.' },
      }));
    }
  };

  if (!current) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Rules Sidebar */}
      <aside className="lg:col-span-4 bg-white border border-[#E6DEC8] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E6DEC8] bg-[#FAF7F0] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#173B2A]">Tajweed Rules</h2>
            <p className="text-xs text-[#68766C]">{lessons.length} essential recitation rules</p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#875A0F] font-semibold">
            {completedIds.filter((id) => lessons.some((l) => l.id === id)).length}/{lessons.length}
          </span>
        </div>

        <ul className="divide-y divide-[#E6DEC8] max-h-[540px] overflow-y-auto">
          {lessons.map((lesson) => {
            const active = lesson.id === current.id;
            const done = completedIds.includes(lesson.id);
            return (
              <li key={lesson.id}>
                <button
                  type="button"
                  onClick={() => selectLesson(lesson)}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-[#EAF3EE] text-[#173B2A]' : 'hover:bg-[#FAF7F0] text-[#38493F]'
                  }`}
                >
                  <span className="font-mono text-xs tabular-nums text-[#875A0F] font-semibold mt-0.5 w-6 shrink-0">
                    {String(lesson.lessonNumber).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm leading-snug ${active ? 'font-semibold' : 'font-medium'}`}>
                      {lesson.title}
                    </p>
                  </div>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#175B37] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#D4C8AA] shrink-0 mt-0.5" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Active Rule Detail */}
      <article className="lg:col-span-8 bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-8 space-y-7">
        <header className="pb-5 border-b border-[#E6DEC8] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#875A0F] font-mono tabular-nums">
              Rule {String(current.lessonNumber).padStart(2, '0')} of {lessons.length}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#173B2A]">
              {current.title}
            </h3>
            <p className="text-sm text-[#526056] leading-relaxed">{current.definition}</p>
          </div>
          <button
            type="button"
            onClick={() => onToggleComplete(current.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${
              isCompleted
                ? 'bg-[#EAF3EE] border-[#BFD5C7] text-[#175B37]'
                : 'bg-[#FAF7F0] border-[#D4C8AA] text-[#173B2A] hover:bg-[#F2ECDE]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
          </button>
        </header>

        {/* Highlighted Arabic Letters */}
        {current.highlightLetters.length > 0 && (
          <section className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766C]">
              Key Arabic Letters
            </h4>
            <div
              dir="rtl"
              className="flex flex-wrap gap-2.5 bg-[#FAF7F0] border border-[#E6DEC8] rounded-xl p-4"
            >
              {current.highlightLetters.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="bg-white border border-[#C48E24]/45 rounded-lg px-4 py-2 min-w-[56px] text-center"
                >
                  <span className="font-arabic text-2xl text-[#173B2A]">{item}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Custom Admin Audio (if provided) */}
        {current.audioUrl && (
          <QuranAudioPlayer audioUrl={current.audioUrl} label={`${current.title} — Rule Audio`} compact />
        )}

        {/* Explanations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="bg-[#FAF7F0] border border-[#E6DEC8] rounded-xl p-5 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#173B2A]">
              English Explanation
            </h4>
            <p className="text-sm text-[#38493F] leading-relaxed whitespace-pre-line">
              {current.englishExplanation}
            </p>
          </section>

          <section className="bg-[#FDFBF5] border border-[#E6DEC8] rounded-xl p-5 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#875A0F]">
              Roman Urdu Explanation
            </h4>
            <p className="text-sm text-[#38493F] leading-relaxed whitespace-pre-line">
              {current.romanUrduExplanation}
            </p>
          </section>
        </div>

        {/* Authentic Quranic Examples with Live Audio */}
        {current.examples.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766C]">
                Authentic Quranic Examples
              </h4>
              <select
                value={reciterId}
                onChange={(e) => setReciterId(e.target.value)}
                aria-label="Choose reciter for Tajweed examples"
                className="px-3 py-1.5 text-xs rounded-lg border border-[#D4C8AA] bg-[#FAF7F0] text-[#1C2921]"
              >
                {VERIFIED_RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    Reciter: {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {current.examples.map((ex, i) => {
                const key = `${ex.surahNumber}:${ex.ayahNumber}:${reciterId}`;
                const audioState = exampleAudioMap[key];
                return (
                  <div
                    key={`${ex.citation}-${i}`}
                    className="rounded-xl border border-[#E6DEC8] bg-[#FAF7F0]/60 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#875A0F] tabular-nums">
                        {ex.citation}
                      </span>
                      {!audioState?.url && (
                        <button
                          type="button"
                          disabled={audioState?.loading}
                          onClick={() => void loadExampleAudio(ex.surahNumber, ex.ayahNumber)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                        >
                          {audioState?.loading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span>Load Verified Audio</span>
                        </button>
                      )}
                    </div>

                    <p dir="rtl" className="font-arabic text-3xl sm:text-4xl text-[#173B2A] text-right leading-[2.25]">
                      {ex.arabic}
                    </p>

                    <div className="text-xs text-[#38493F] space-y-1.5 pt-3 border-t border-[#E6DEC8]">
                      <p>
                        <strong className="text-[#173B2A]">Rule Application:</strong> {ex.highlightNote}
                      </p>
                      <p>
                        <strong className="text-[#173B2A]">Pronunciation Tip:</strong> {ex.pronunciation}
                      </p>
                    </div>

                    {audioState?.error && (
                      <p className="text-xs text-[#875A0F]">{audioState.error}</p>
                    )}

                    {audioState?.url && (
                      <QuranAudioPlayer
                        audioUrl={audioState.url}
                        label={ex.citation}
                        sublabel={VERIFIED_RECITERS.find((r) => r.id === reciterId)?.name}
                        compact
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-[#68766C]">
              Audio &amp; Quranic references sourced from Al-Quran Cloud / Islamic Network verified Murattal editions.
            </p>
          </section>
        )}

        {/* Navigation Footer */}
        <footer className="pt-6 border-t border-[#E6DEC8] flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={activeIndex <= 0}
            onClick={() => {
              if (activeIndex > 0) selectLesson(lessons[activeIndex - 1]);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4C8AA] text-sm font-semibold text-[#173B2A] hover:bg-[#FAF7F0] disabled:opacity-40 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Rule</span>
          </button>

          <button
            type="button"
            disabled={activeIndex >= lessons.length - 1}
            onClick={() => {
              if (activeIndex < lessons.length - 1) selectLesson(lessons[activeIndex + 1]);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-sm font-semibold hover:bg-[#1F4B36] disabled:opacity-40 cursor-pointer transition-colors"
          >
            <span>Next Rule</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </article>
    </div>
  );
};
