import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  BookOpen,
} from 'lucide-react';
import { DEFAULT_QAIDA_LESSONS, type QaidaLesson } from '../../data/qaidaLessons';
import type { LearningLessonDoc } from '../../types/academy';
import { QuranAudioPlayer } from './QuranAudioPlayer';

interface MergedQaidaLesson extends QaidaLesson {
  audioUrl: string;
}

interface QaidaSectionProps {
  firestoreLessons: LearningLessonDoc[];
  completedIds: string[];
  initialLessonId?: string;
  onSelectLesson: (lesson: { id: string; category: 'qaida'; title: string; lessonNumber: number }) => void;
  onToggleComplete: (lessonId: string) => void;
}

export const QaidaSection: React.FC<QaidaSectionProps> = ({
  firestoreLessons,
  completedIds,
  initialLessonId,
  onSelectLesson,
  onToggleComplete,
}) => {
  const lessons: MergedQaidaLesson[] = useMemo(() => {
    const map = new Map<string, MergedQaidaLesson>();
    for (const base of DEFAULT_QAIDA_LESSONS) {
      map.set(base.id, { ...base, audioUrl: '' });
    }
    for (const doc of firestoreLessons) {
      if (doc.category !== 'qaida') continue;
      const existing = map.get(doc.id);
      const focusTokens = doc.arabicFocus
        ? doc.arabicFocus.split(/[،,|\s]+/).filter(Boolean)
        : existing?.arabicFocus ?? [];
      const practiceLines = doc.practiceText
        ? doc.practiceText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
        : existing?.practiceExercises ?? [];

      map.set(doc.id, {
        id: doc.id,
        lessonNumber: doc.lessonNumber || existing?.lessonNumber || 1,
        title: doc.title || existing?.title || 'Qaida Lesson',
        summary: doc.summary || existing?.summary || '',
        arabicFocus: focusTokens.length > 0 ? focusTokens : existing?.arabicFocus ?? [],
        englishExplanation: doc.englishExplanation || existing?.englishExplanation || '',
        romanUrduExplanation: doc.romanUrduExplanation || existing?.romanUrduExplanation || '',
        pronunciationGuide: doc.pronunciationGuide || existing?.pronunciationGuide || '',
        examples: existing?.examples ?? [],
        practiceExercises: practiceLines,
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

  const activeIndex = Math.max(
    0,
    lessons.findIndex((l) => l.id === activeId)
  );
  const current = lessons[activeIndex] ?? lessons[0];
  const isCompleted = current ? completedIds.includes(current.id) : false;

  const selectLesson = (lesson: MergedQaidaLesson) => {
    setActiveId(lesson.id);
    onSelectLesson({
      id: lesson.id,
      category: 'qaida',
      title: lesson.title,
      lessonNumber: lesson.lessonNumber,
    });
  };

  if (!current) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Lesson Directory */}
      <aside className="lg:col-span-4 bg-white border border-[#E6DEC8] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E6DEC8] bg-[#FAF7F0] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#173B2A]">Noorani Qaida</h2>
            <p className="text-xs text-[#68766C]">{lessons.length} structured beginner lessons</p>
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

      {/* Active Lesson Content */}
      <article className="lg:col-span-8 bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-8 space-y-7">
        <header className="pb-5 border-b border-[#E6DEC8] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#875A0F] font-mono tabular-nums">
              Lesson {String(current.lessonNumber).padStart(2, '0')} of {lessons.length}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#173B2A]">
              {current.title}
            </h3>
            <p className="text-sm text-[#526056] leading-relaxed">{current.summary}</p>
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

        {/* Arabic Focus Grid */}
        {current.arabicFocus.length > 0 && (
          <section className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766C]">
              Arabic Focus
            </h4>
            <div
              dir="rtl"
              className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5 bg-[#FAF7F0] border border-[#E6DEC8] rounded-xl p-4 sm:p-5"
            >
              {current.arabicFocus.map((token, idx) => (
                <div
                  key={`${token}-${idx}`}
                  className="bg-white border border-[#E6DEC8] rounded-lg px-2.5 py-3 flex items-center justify-center text-center"
                >
                  <span className="font-arabic text-2xl sm:text-3xl text-[#173B2A] leading-relaxed">
                    {token}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Optional Verified Admin Audio */}
        {current.audioUrl && (
          <QuranAudioPlayer audioUrl={current.audioUrl} label={`${current.title} — Audio Guide`} compact />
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

        {/* Pronunciation Guidance */}
        {current.pronunciationGuide && (
          <section className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766C] flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-[#875A0F]" />
              Pronunciation Guidance
            </h4>
            <p className="text-sm text-[#38493F] leading-relaxed bg-[#FAF7F0] border border-[#E6DEC8] rounded-xl p-4">
              {current.pronunciationGuide}
            </p>
          </section>
        )}

        {/* Examples */}
        {current.examples.length > 0 && (
          <section className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766C]">
              Guided Examples
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {current.examples.map((ex, i) => (
                <div
                  key={`${ex.arabic}-${i}`}
                  className="bg-white border border-[#E6DEC8] rounded-xl p-4 flex flex-col justify-between gap-2"
                >
                  <p dir="rtl" className="font-arabic text-3xl text-[#173B2A] text-right leading-loose">
                    {ex.arabic}
                  </p>
                  <div className="pt-2 border-t border-[#E6DEC8]">
                    <p className="text-xs font-semibold text-[#875A0F]">{ex.transliteration}</p>
                    <p className="text-xs text-[#526056] mt-0.5 leading-relaxed">{ex.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Practice Exercises */}
        {current.practiceExercises.length > 0 && (
          <section className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#68766C]">
              Practice Exercises
            </h4>
            <ol className="space-y-2.5">
              {current.practiceExercises.map((step, i) => (
                <li
                  key={`${i}-${step.slice(0, 12)}`}
                  className="flex items-start gap-3 text-sm text-[#38493F]"
                >
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#875A0F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-md px-2 py-0.5 mt-0.5 shrink-0">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Previous / Next Navigation */}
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
            <span>Previous Lesson</span>
          </button>

          <button
            type="button"
            disabled={activeIndex >= lessons.length - 1}
            onClick={() => {
              if (activeIndex < lessons.length - 1) selectLesson(lessons[activeIndex + 1]);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-sm font-semibold hover:bg-[#1F4B36] disabled:opacity-40 cursor-pointer transition-colors"
          >
            <span>Next Lesson</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      </article>
    </div>
  );
};
