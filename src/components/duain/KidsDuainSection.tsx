import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { fetchSingleAyahBundle } from '../../lib/quranApi';
import type { MasnoonDuaDoc } from '../../types/academy';
import { QuranAudioPlayer } from '../quran/QuranAudioPlayer';
import { IslamicArchAccent } from './duaIcons';

interface KidsDuainSectionProps {
  duas: MasnoonDuaDoc[];
  learnedIds: Set<string>;
  canSaveProgress: boolean;
  onToggleLearned: (duaId: string) => void;
  onRequestSignIn: () => void;
}

export const KidsDuainSection: React.FC<KidsDuainSectionProps> = ({
  duas,
  learnedIds,
  canSaveProgress,
  onToggleLearned,
  onRequestSignIn,
}) => {
  const [practiceMode, setPracticeMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [audioMap, setAudioMap] = useState<Record<string, string>>({});
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [errorAudioId, setErrorAudioId] = useState<string | null>(null);
  const [repeatId, setRepeatId] = useState<string | null>(null);

  const kidsDuas = duas.filter((d) => d.kidsFriendly);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLoadAudio = async (dua: MasnoonDuaDoc) => {
    if (dua.audioUrl && dua.audioUrl.startsWith('https://')) {
      setAudioMap((prev) => ({ ...prev, [dua.id]: dua.audioUrl }));
      setErrorAudioId(null);
      return;
    }
    if (dua.quranSurahNumber < 1 || dua.quranAyahNumber < 1) return;
    setLoadingAudioId(dua.id);
    setErrorAudioId(null);
    try {
      const bundle = await fetchSingleAyahBundle(
        dua.quranSurahNumber,
        dua.quranAyahNumber,
        'ar.alafasy'
      );
      setAudioMap((prev) => ({ ...prev, [dua.id]: bundle.ayah.audioUrl }));
    } catch {
      setErrorAudioId(dua.id);
    } finally {
      setLoadingAudioId(null);
    }
  };

  return (
    <section className="space-y-8" aria-labelledby="kids-duain-heading">
      {/* Friendly Banner */}
      <div className="bg-[#FDFBF5] border border-[#C48E24]/45 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="shrink-0 hidden sm:flex items-center justify-center w-16 h-16 rounded-2xl bg-[#173B2A]/5 border border-[#C48E24]/30">
            <IslamicArchAccent variant="gold" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#875A0F] mb-1">
              Children’s Learning Corner
            </p>
            <h2
              id="kids-duain-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#173B2A]"
            >
              Duain for Kids
            </h2>
            <p className="text-sm text-[#526056] mt-2 leading-relaxed">
              Short, gentle daily duas with extra-large Arabic script, easy pronunciation, simple
              English and Urdu meanings, and a hide-and-reveal practice mode to help young hearts
              memorize happily.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setPracticeMode((prev) => !prev);
            setRevealedIds({});
          }}
          aria-pressed={practiceMode}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-center ${
            practiceMode
              ? 'bg-[#173B2A] text-[#FCFBF7] border-[#173B2A]'
              : 'bg-white text-[#173B2A] border-[#C48E24] hover:bg-[#FDF6E7]'
          }`}
        >
          {practiceMode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          <span>{practiceMode ? 'Exit Practice Mode' : 'Memorization Practice Mode'}</span>
        </button>
      </div>

      {kidsDuas.length === 0 ? (
        <div className="bg-white border border-[#E6DEC8] rounded-2xl p-10 text-center text-sm text-[#526056]">
          No kids-friendly duas are currently published.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {kidsDuas.map((dua) => {
            const isHidden = practiceMode && !revealedIds[dua.id];
            const isLearned = canSaveProgress && learnedIds.has(dua.id);
            const hasQuranAudio = dua.quranSurahNumber >= 1 && dua.quranAyahNumber >= 1;
            const hasDirectAudio = Boolean(dua.audioUrl && dua.audioUrl.startsWith('https://'));
            const canPlayAudio = hasQuranAudio || hasDirectAudio;
            const loadedAudio = audioMap[dua.id];

            return (
              <article
                key={dua.id}
                className="bg-white rounded-2xl border border-[#E6DEC8] overflow-hidden flex flex-col"
              >
                {/* Warm Header Strip */}
                <div className="bg-[#FAF7F0] border-b border-[#E6DEC8] px-6 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#173B2A] text-[#E8D8B2] shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <h3 className="font-display text-2xl font-semibold text-[#173B2A] truncate">
                      {dua.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => (canSaveProgress ? onToggleLearned(dua.id) : onRequestSignIn())}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer shrink-0 transition-colors ${
                      isLearned
                        ? 'bg-[#EAF3EE] border-[#175B37]/40 text-[#175B37]'
                        : 'bg-white border-[#D4C8AA] text-[#526056] hover:text-[#173B2A]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isLearned ? 'Memorized' : 'I Learned This'}</span>
                  </button>
                </div>

                <div className="p-6 flex-1 flex flex-col gap-4">
                  {/* Extra-Large Kid-Friendly Arabic */}
                  <div className="rounded-2xl bg-[#FCFBF7] border border-[#E6DEC8] px-5 py-6 text-center">
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-[32px] sm:text-[38px] leading-[2.05] text-[#173B2A]"
                    >
                      {dua.arabicText}
                    </p>
                  </div>

                  {/* Practice Mode Hide/Reveal */}
                  {isHidden ? (
                    <button
                      type="button"
                      onClick={() => toggleReveal(dua.id)}
                      className="w-full py-5 rounded-xl border border-dashed border-[#C48E24] bg-[#FDFBF5] text-sm font-semibold text-[#875A0F] hover:bg-[#FDF6E7] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Tap to reveal pronunciation &amp; meaning</span>
                    </button>
                  ) : (
                    <div className="space-y-3">
                      {dua.transliteration && (
                        <p className="text-sm sm:text-base font-medium text-[#173B2A] bg-[#EAF3EE]/60 rounded-xl px-4 py-3 text-center">
                          {dua.transliteration}
                        </p>
                      )}
                      {dua.urduTranslation && (
                        <p
                          dir="rtl"
                          lang="ur"
                          className="font-urdu text-lg leading-[2.1] text-[#1C2921] text-center"
                        >
                          {dua.urduTranslation}
                        </p>
                      )}
                      <p className="text-sm text-[#38493F] leading-relaxed text-center">
                        {dua.englishTranslation}
                      </p>
                      {practiceMode && (
                        <div className="text-center">
                          <button
                            type="button"
                            onClick={() => toggleReveal(dua.id)}
                            className="text-xs font-medium text-[#875A0F] underline cursor-pointer"
                          >
                            Hide again to test memory
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {dua.kidsTip && (
                    <p className="text-xs text-[#526056] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg px-4 py-2.5 mt-auto">
                      <strong className="text-[#875A0F]">Tip:</strong> {dua.kidsTip}
                    </p>
                  )}

                  {canPlayAudio && (
                    <div className="pt-1">
                      {loadedAudio ? (
                        <QuranAudioPlayer
                          audioUrl={loadedAudio}
                          label={dua.title}
                          sublabel="Listen & Repeat Along"
                          repeatAyah={repeatId === dua.id}
                          onToggleRepeat={() =>
                            setRepeatId((curr) => (curr === dua.id ? null : dua.id))
                          }
                          compact
                        />
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => void handleLoadAudio(dua)}
                            disabled={loadingAudioId === dua.id}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                          >
                            {loadingAudioId === dua.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>Listen to Verified Recitation</span>
                          </button>
                          {errorAudioId === dua.id && (
                            <span className="text-xs text-[#8A2424]">
                              Could not load audio right now.
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <p className="text-[11px] text-[#68766C]">{dua.reference}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
