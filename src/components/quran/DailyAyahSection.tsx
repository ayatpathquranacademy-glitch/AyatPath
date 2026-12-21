import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Share2,
} from 'lucide-react';
import { DEFAULT_FEATURED_AYAHS } from '../../data/featuredAyahs';
import {
  fetchSingleAyahBundle,
  type SingleAyahBundle,
  VERIFIED_RECITERS,
} from '../../lib/quranApi';
import type { FeaturedAyahDoc } from '../../types/academy';
import { QuranAudioPlayer } from './QuranAudioPlayer';

interface DailyAyahItem {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  reflection: string;
  customAudioUrl: string;
}

interface DailyAyahSectionProps {
  firestoreAyahs: FeaturedAyahDoc[];
  onOpenSurah: (surahNumber: number) => void;
}

function dayOfYearIndex(total: number): number {
  if (total <= 0) return 0;
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const day = Math.floor(diff / 86400000);
  return day % total;
}

export const DailyAyahSection: React.FC<DailyAyahSectionProps> = ({
  firestoreAyahs,
  onOpenSurah,
}) => {
  const items: DailyAyahItem[] = useMemo(() => {
    if (firestoreAyahs.length > 0) {
      return firestoreAyahs.map((a) => ({
        id: a.id,
        surahNumber: a.surahNumber,
        ayahNumber: a.ayahNumber,
        reflection: a.reflection,
        customAudioUrl: a.audioUrl || '',
      }));
    }
    return DEFAULT_FEATURED_AYAHS.map((a) => ({
      id: a.id,
      surahNumber: a.surahNumber,
      ayahNumber: a.ayahNumber,
      reflection: a.reflection,
      customAudioUrl: '',
    }));
  }, [firestoreAyahs]);

  const [index, setIndex] = useState<number>(() => dayOfYearIndex(items.length));
  const [reciterId, setReciterId] = useState<string>(VERIFIED_RECITERS[0].id);
  const [bundle, setBundle] = useState<SingleAyahBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');

  const safeIndex = items.length > 0 ? index % items.length : 0;
  const current = items[safeIndex];

  const loadAyah = () => {
    if (!current) return;
    setLoading(true);
    setError(null);
    fetchSingleAyahBundle(current.surahNumber, current.ayahNumber, reciterId)
      .then((res) => setBundle(res))
      .catch(() => setError('Unable to load Ayah text from the Quran service right now.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAyah();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, reciterId]);

  const handleShare = async () => {
    if (!bundle || !current) return;
    const shareText = `${bundle.ayah.arabicText}\n\n"${bundle.ayah.englishText}"\n— Surah ${bundle.surah.englishName} (${bundle.surah.number}:${bundle.ayah.numberInSurah})\n\nShared via AyatPath Quran Academy`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Ayah of the Day — ${bundle.surah.englishName} ${bundle.surah.number}:${bundle.ayah.numberInSurah}`,
          text: shareText,
        });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      setCopied('copied');
      setTimeout(() => setCopied('idle'), 2500);
    } catch {
      setCopied('failed');
      setTimeout(() => setCopied('idle'), 3000);
    }
  };

  if (!current) return null;

  const activeAudioUrl = current.customAudioUrl || bundle?.ayah.audioUrl || '';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-[#E6DEC8] rounded-2xl overflow-hidden">
        <div className="bg-[#122F21] text-[#FCFBF7] px-6 py-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#C48E24]/30">
          <div>
            <p className="text-xs font-medium text-[#E8D8B2]">Daily Quran Reflection</p>
            <h2 className="font-display text-3xl font-bold">Ayah of the Day</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + items.length) % items.length)}
              aria-label="Previous featured Ayah"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#FCFBF7]/25 text-[#FCFBF7] hover:bg-[#1F4B36] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs tabular-nums text-[#E8D8B2] px-1">
              {safeIndex + 1}/{items.length}
            </span>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % items.length)}
              aria-label="Next featured Ayah"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#FCFBF7]/25 text-[#FCFBF7] hover:bg-[#1F4B36] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-7">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-[#526056]">
              <Loader2 className="w-6 h-6 animate-spin text-[#173B2A] mb-3" />
              <p className="text-sm">Loading authentic Quran verse…</p>
            </div>
          ) : error || !bundle ? (
            <div className="py-10 text-center space-y-4">
              <p className="text-sm text-[#8A2424]">{error ?? 'Unable to load Ayah right now.'}</p>
              <button
                type="button"
                onClick={loadAyah}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6DEC8]">
                <p className="font-mono text-xs font-semibold text-[#875A0F] tabular-nums">
                  Surah {bundle.surah.englishName} ({bundle.surah.name}) · {bundle.surah.number}:
                  {bundle.ayah.numberInSurah}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSurah(bundle.surah.number)}
                    className="text-xs font-semibold text-[#173B2A] hover:text-[#875A0F] cursor-pointer"
                  >
                    Read Full Surah
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4C8AA] bg-[#FAF7F0] text-xs font-semibold text-[#173B2A] hover:bg-[#F2ECDE] cursor-pointer"
                  >
                    {copied === 'copied' ? (
                      <Check className="w-3.5 h-3.5 text-[#175B37]" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copied === 'copied'
                        ? 'Copied'
                        : copied === 'failed'
                          ? 'Copy blocked'
                          : 'Share'}
                    </span>
                  </button>
                </div>
              </div>

              <p
                dir="rtl"
                className="font-arabic text-3xl sm:text-5xl text-[#173B2A] text-center leading-[2.3] py-2"
              >
                {bundle.ayah.arabicText}
              </p>

              <div className="space-y-4">
                <div className="bg-[#FAF7F0] border border-[#E6DEC8] rounded-xl p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#68766C] mb-1.5">
                    English Translation (Sahih International)
                  </p>
                  <p className="text-base text-[#1C2921] leading-relaxed">
                    {bundle.ayah.englishText}
                  </p>
                </div>

                <div className="bg-[#FAF7F0] border border-[#E6DEC8] rounded-xl p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#68766C] mb-1.5">
                    Urdu Translation (Fateh Muhammad Jalandhry)
                  </p>
                  <p dir="rtl" className="font-urdu text-2xl text-[#173B2A] text-right leading-[2.25]">
                    {bundle.ayah.urduText}
                  </p>
                </div>
              </div>

              {current.reflection && (
                <div className="bg-[#FDFBF5] border border-[#C48E24]/35 rounded-xl p-5 space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#875A0F]">
                    Reflection
                  </h3>
                  <p className="text-sm text-[#38493F] leading-relaxed">{current.reflection}</p>
                </div>
              )}

              <QuranAudioPlayer
                audioUrl={activeAudioUrl}
                label={`Surah ${bundle.surah.englishName} (${bundle.surah.number}:${bundle.ayah.numberInSurah})`}
                sublabel={
                  current.customAudioUrl
                    ? 'Academy-selected audio source'
                    : VERIFIED_RECITERS.find((r) => r.id === reciterId)?.name
                }
                reciterId={reciterId}
                onReciterChange={setReciterId}
                showReciterSelect={!current.customAudioUrl}
              />
            </>
          )}
        </div>
      </div>

      <p className="text-xs text-[#68766C] text-center">
        Source attribution: Al-Quran Cloud API (Uthmani script, Sahih International, Fateh Muhammad Jalandhry) &amp; Islamic Network verified audio.
      </p>
    </div>
  );
};
