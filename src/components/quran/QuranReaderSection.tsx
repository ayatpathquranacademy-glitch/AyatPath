import React, { useEffect, useState } from 'react';
import { BookOpen, Loader2, RefreshCw } from 'lucide-react';
import {
  fetchAllSurahs,
  fetchSurahBundle,
  type SurahBundle,
  type SurahMeta,
  VERIFIED_RECITERS,
} from '../../lib/quranApi';
import { QuranAudioPlayer } from './QuranAudioPlayer';

interface QuranReaderSectionProps {
  surahNumber: number;
  onChangeSurah: (surahNumber: number) => void;
}

export const QuranReaderSection: React.FC<QuranReaderSectionProps> = ({
  surahNumber,
  onChangeSurah,
}) => {
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [reciterId, setReciterId] = useState<string>(VERIFIED_RECITERS[0].id);
  const [bundle, setBundle] = useState<SurahBundle | null>(null);
  const [activeAyahIndex, setActiveAyahIndex] = useState(0);
  const [repeatAyah, setRepeatAyah] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showUrdu, setShowUrdu] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoPlaySignal, setAutoPlaySignal] = useState(false);

  useEffect(() => {
    fetchAllSurahs()
      .then((list) => setSurahs(list))
      .catch(() => {
        // Dropdown falls back to numeric selection if directory fails
      });
  }, []);

  const loadSurah = (targetSurah: number, targetReciter: string) => {
    setLoading(true);
    setError(null);
    setAutoPlaySignal(false);
    fetchSurahBundle(targetSurah, targetReciter)
      .then((data) => {
        setBundle(data);
        setActiveAyahIndex(0);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load this Surah right now.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadSurah(surahNumber, reciterId);
  }, [surahNumber, reciterId]);

  const activeAyah = bundle?.ayahs[activeAyahIndex];
  const reciterName = VERIFIED_RECITERS.find((r) => r.id === reciterId)?.name ?? reciterId;

  const handleSelectAyah = (idx: number, shouldPlay = false) => {
    setActiveAyahIndex(idx);
    setAutoPlaySignal(shouldPlay);
  };

  const handleEnded = () => {
    if (!bundle) return;
    if (autoAdvance && activeAyahIndex < bundle.ayahs.length - 1) {
      setActiveAyahIndex((prev) => prev + 1);
      setAutoPlaySignal(true);
    } else {
      setAutoPlaySignal(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-[#E6DEC8] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#875A0F] shrink-0" />
            <label htmlFor="surah-select" className="text-xs font-semibold text-[#526056]">
              Surah
            </label>
          </div>
          <select
            id="surah-select"
            value={surahNumber}
            onChange={(e) => onChangeSurah(Number(e.target.value))}
            className="px-3.5 py-2 text-sm font-medium rounded-lg border border-[#D4C8AA] bg-[#FAF7F0] text-[#173B2A] min-w-[220px]"
          >
            {surahs.length > 0 ? (
              surahs.map((s) => (
                <option key={s.number} value={s.number}>
                  {s.number}. {s.englishName} ({s.englishNameTranslation})
                </option>
              ))
            ) : (
              <option value={surahNumber}>Surah {surahNumber}</option>
            )}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#38493F]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showEnglish}
              onChange={(e) => setShowEnglish(e.target.checked)}
              className="accent-[#173B2A]"
            />
            <span>English</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showUrdu}
              onChange={(e) => setShowUrdu(e.target.checked)}
              className="accent-[#173B2A]"
            />
            <span>Urdu</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
              className="accent-[#173B2A]"
            />
            <span>Auto-Advance</span>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E6DEC8] rounded-2xl p-14 flex flex-col items-center justify-center text-[#526056]">
          <Loader2 className="w-6 h-6 animate-spin text-[#173B2A] mb-3" />
          <p className="text-sm">Loading authentic Uthmani text and translations…</p>
        </div>
      ) : error || !bundle ? (
        <div className="bg-white border border-[#E6DEC8] rounded-2xl p-10 text-center space-y-4">
          <p className="text-sm text-[#8A2424]">{error ?? 'Unable to display Surah right now.'}</p>
          <button
            type="button"
            onClick={() => loadSurah(surahNumber, reciterId)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Surah Banner & Sticky Audio Control */}
          <div className="bg-white border border-[#E6DEC8] rounded-2xl overflow-hidden">
            <div className="bg-[#122F21] text-[#FCFBF7] px-6 py-7 text-center space-y-2 border-b border-[#C48E24]/30">
              <p className="font-mono text-xs text-[#E8D8B2] tabular-nums">
                Surah {bundle.meta.number} · {bundle.meta.revelationType} · {bundle.meta.numberOfAyahs} Ayahs
              </p>
              <p dir="rtl" className="font-arabic text-4xl sm:text-5xl text-[#E8D8B2] leading-relaxed">
                {bundle.meta.name}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                {bundle.meta.englishName}
              </h2>
              <p className="text-xs text-[#D6D0C0]">{bundle.meta.englishNameTranslation}</p>
            </div>

            {activeAyah && (
              <div className="p-4 sm:p-5 border-b border-[#E6DEC8] bg-[#FCFBF7]">
                <QuranAudioPlayer
                  audioUrl={activeAyah.audioUrl}
                  label={`${bundle.meta.englishName} — Ayah ${activeAyah.numberInSurah} of ${bundle.meta.numberOfAyahs}`}
                  sublabel={`Reciter: ${reciterName}`}
                  reciterId={reciterId}
                  onReciterChange={(id) => {
                    setAutoPlaySignal(false);
                    setReciterId(id);
                  }}
                  showReciterSelect
                  canPrev={activeAyahIndex > 0}
                  canNext={activeAyahIndex < bundle.ayahs.length - 1}
                  onPrev={() => handleSelectAyah(Math.max(0, activeAyahIndex - 1), false)}
                  onNext={() =>
                    handleSelectAyah(Math.min(bundle.ayahs.length - 1, activeAyahIndex + 1), false)
                  }
                  repeatAyah={repeatAyah}
                  onToggleRepeat={() => setRepeatAyah((r) => !r)}
                  autoPlayOnUrlChange={autoPlaySignal}
                  onEnded={handleEnded}
                />
              </div>
            )}

            {/* Ayah List */}
            <div className="divide-y divide-[#E6DEC8]">
              {bundle.ayahs.map((ayah, idx) => {
                const isActive = idx === activeAyahIndex;
                return (
                  <div
                    key={ayah.number}
                    onClick={() => handleSelectAyah(idx, false)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectAyah(idx, false);
                      }
                    }}
                    className={`p-5 sm:p-7 space-y-4 transition-colors cursor-pointer ${
                      isActive ? 'bg-[#F5F8F5]' : 'hover:bg-[#FAF7F0]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`font-mono text-xs tabular-nums px-2.5 py-1 rounded-md border ${
                          isActive
                            ? 'bg-[#173B2A] text-[#FCFBF7] border-[#173B2A]'
                            : 'bg-[#FAF7F0] text-[#875A0F] border-[#E6DEC8]'
                        }`}
                      >
                        {bundle.meta.number}:{ayah.numberInSurah}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectAyah(idx, true);
                        }}
                        className="text-xs font-semibold text-[#173B2A] hover:text-[#875A0F] cursor-pointer"
                      >
                        {isActive ? 'Selected' : 'Play Ayah'}
                      </button>
                    </div>

                    <p
                      dir="rtl"
                      className="font-arabic text-3xl sm:text-4xl text-[#173B2A] text-right leading-[2.3]"
                    >
                      {ayah.arabicText}
                    </p>

                    {showEnglish && (
                      <p className="text-sm sm:text-base text-[#1C2921] leading-relaxed">
                        {ayah.englishText}
                      </p>
                    )}

                    {showUrdu && (
                      <p
                        dir="rtl"
                        className="font-urdu text-xl sm:text-2xl text-[#38493F] text-right leading-[2.2] pt-1"
                      >
                        {ayah.urduText}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-[#68766C] text-center">
            Authentic text &amp; audio attribution: Al-Quran Cloud API · Uthmani Script · Sahih International (English) · Fateh Muhammad Jalandhry (Urdu) · Islamic Network Recitations.
          </p>
        </>
      )}
    </div>
  );
};
