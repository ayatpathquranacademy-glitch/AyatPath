import React, { useState } from 'react';
import {
  BookOpenCheck,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Heart,
  Loader2,
  Share2,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { fetchSingleAyahBundle } from '../../lib/quranApi';
import type { MasnoonDuaDoc } from '../../types/academy';
import { QuranAudioPlayer } from '../quran/QuranAudioPlayer';

interface DuaCardProps {
  dua: MasnoonDuaDoc;
  categoryName?: string;
  isLearned: boolean;
  isFavourite: boolean;
  canSaveProgress: boolean;
  savingProgress?: boolean;
  onToggleLearned: (duaId: string) => void;
  onToggleFavourite: (duaId: string) => void;
  onRequestSignIn: () => void;
  highlighted?: boolean;
}

export const DuaCard: React.FC<DuaCardProps> = ({
  dua,
  categoryName,
  isLearned,
  isFavourite,
  canSaveProgress,
  savingProgress = false,
  onToggleLearned,
  onToggleFavourite,
  onRequestSignIn,
  highlighted = false,
}) => {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [shareState, setShareState] = useState<'idle' | 'shared' | 'copied' | 'failed'>('idle');

  // Audio state: supports admin HTTPS audioUrl OR live Al-Quran Cloud audio for Quranic duas
  const [reciterId, setReciterId] = useState('ar.husary');
  const [audioOpen, setAudioOpen] = useState(false);
  const [resolvedAudioUrl, setResolvedAudioUrl] = useState(
    dua.audioUrl && dua.audioUrl.startsWith('https://') ? dua.audioUrl : ''
  );
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [repeatAudio, setRepeatAudio] = useState(false);

  const hasQuranLink = dua.quranSurahNumber >= 1 && dua.quranAyahNumber >= 1;
  const hasDirectAudio = Boolean(dua.audioUrl && dua.audioUrl.startsWith('https://'));
  const hasAnyAudioSource = hasDirectAudio || hasQuranLink;

  const loadRecitation = async (nextReciter = reciterId) => {
    setAudioOpen(true);
    if (hasDirectAudio) {
      setResolvedAudioUrl(dua.audioUrl);
      setAudioError(null);
      return;
    }
    if (!hasQuranLink) return;
    setLoadingAudio(true);
    setAudioError(null);
    try {
      const bundle = await fetchSingleAyahBundle(
        dua.quranSurahNumber,
        dua.quranAyahNumber,
        nextReciter
      );
      setResolvedAudioUrl(bundle.ayah.audioUrl);
    } catch {
      setResolvedAudioUrl('');
      setAudioError('Unable to load verified recitation right now. Please try again.');
    } finally {
      setLoadingAudio(false);
    }
  };

  const handleReciterChange = (nextReciter: string) => {
    setReciterId(nextReciter);
    void loadRecitation(nextReciter);
  };

  const handleCopyArabic = async () => {
    try {
      await navigator.clipboard.writeText(dua.arabicText);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2200);
    } catch {
      setCopyState('failed');
      setTimeout(() => setCopyState('idle'), 2800);
    }
  };

  const handleShare = async () => {
    const shareText = [
      `${dua.title} — AyatPath Quran Academy`,
      '',
      dua.arabicText,
      dua.transliteration ? `\nPronunciation: ${dua.transliteration}` : '',
      dua.urduTranslation ? `\nUrdu: ${dua.urduTranslation}` : '',
      `\nEnglish: ${dua.englishTranslation}`,
      `\nReference: ${dua.reference}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: dua.title,
          text: shareText,
          url: window.location.href,
        });
        setShareState('shared');
      } else {
        await navigator.clipboard.writeText(shareText);
        setShareState('copied');
      }
      setTimeout(() => setShareState('idle'), 2400);
    } catch (err) {
      // Ignore user cancelling the native share sheet
      if (err instanceof Error && err.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(shareText);
        setShareState('copied');
        setTimeout(() => setShareState('idle'), 2400);
      } catch {
        setShareState('failed');
        setTimeout(() => setShareState('idle'), 2800);
      }
    }
  };

  const handleProgressAction = (action: 'learned' | 'favourite') => {
    if (!canSaveProgress) {
      onRequestSignIn();
      return;
    }
    if (action === 'learned') {
      onToggleLearned(dua.id);
    } else {
      onToggleFavourite(dua.id);
    }
  };

  return (
    <article
      className={`bg-white rounded-2xl border p-6 sm:p-7 flex flex-col gap-5 transition-colors ${
        highlighted
          ? 'border-[#C48E24] ring-1 ring-[#C48E24]/25'
          : 'border-[#E6DEC8] hover:border-[#D4C8AA]'
      }`}
    >
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs mb-1.5">
            {categoryName && (
              <span className="font-medium text-[#526056]">{categoryName}</span>
            )}
            {categoryName && <span className="text-[#D4C8AA]" aria-hidden="true">•</span>}
            <span
              className={`font-semibold ${
                dua.sourceType === 'quran' ? 'text-[#173B2A]' : 'text-[#875A0F]'
              }`}
            >
              {dua.sourceType === 'quran' ? 'Quranic Dua' : 'Hadith Dua'}
            </span>
            {dua.verificationStatus === 'verified' && (
              <>
                <span className="text-[#D4C8AA]" aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1 text-[#175B37] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </>
            )}
          </div>
          <h3 className="font-display text-2xl sm:text-[26px] font-semibold text-[#173B2A] leading-snug">
            {dua.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={savingProgress}
            onClick={() => handleProgressAction('favourite')}
            aria-pressed={canSaveProgress ? isFavourite : false}
            aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            title={canSaveProgress ? (isFavourite ? 'Favourited' : 'Add to favourites') : 'Sign in to save favourites'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
              canSaveProgress && isFavourite
                ? 'border-[#C48E24] bg-[#FDF6E7] text-[#875A0F]'
                : 'border-[#E6DEC8] bg-[#FAF7F0] text-[#526056] hover:text-[#173B2A]'
            }`}
          >
            <Heart className={`w-4 h-4 ${canSaveProgress && isFavourite ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            disabled={savingProgress}
            onClick={() => handleProgressAction('learned')}
            aria-pressed={canSaveProgress ? isLearned : false}
            title={canSaveProgress ? (isLearned ? 'Marked as Learned' : 'Mark as Learned') : 'Sign in to track learned duas'}
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
              canSaveProgress && isLearned
                ? 'border-[#175B37]/40 bg-[#EAF3EE] text-[#175B37]'
                : 'border-[#E6DEC8] bg-[#FAF7F0] text-[#526056] hover:text-[#173B2A]'
            }`}
          >
            {canSaveProgress && isLearned ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Learned</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>Mark Learned</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Arabic Script Block */}
      <div className="rounded-xl bg-[#FAF7F0] border border-[#E6DEC8] px-5 py-6">
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-[28px] sm:text-[34px] leading-[2.05] text-[#173B2A] text-right select-text"
        >
          {dua.arabicText}
        </p>
      </div>

      {/* Transliteration & Translations */}
      <div className="space-y-3.5">
        {dua.transliteration && (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#875A0F] mb-1">
              Roman Urdu / Transliteration
            </p>
            <p className="text-sm text-[#2A3B31] italic leading-relaxed">
              {dua.transliteration}
            </p>
          </div>
        )}

        {dua.urduTranslation && (
          <div className="pt-2 border-t border-[#F2ECDE]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#68766C] mb-1.5">
              Urdu Translation
            </p>
            <p
              dir="rtl"
              lang="ur"
              className="font-urdu text-lg sm:text-[19px] leading-[2.2] text-[#1C2921] text-right"
            >
              {dua.urduTranslation}
            </p>
          </div>
        )}

        <div className="pt-2 border-t border-[#F2ECDE]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#68766C] mb-1">
            English Translation
          </p>
          <p className="text-sm sm:text-[15px] text-[#38493F] leading-relaxed">
            {dua.englishTranslation}
          </p>
        </div>
      </div>

      {/* Reference */}
      <div className="flex items-center gap-2 text-xs text-[#526056] bg-[#FCFBF7] border border-[#E6DEC8]/80 rounded-lg px-3.5 py-2.5">
        <BookOpenCheck className="w-4 h-4 text-[#875A0F] shrink-0" />
        <span>
          <strong className="text-[#173B2A] font-semibold">Source:</strong> {dua.reference}
        </span>
      </div>

      {/* Audio Recitation Area */}
      {hasAnyAudioSource ? (
        audioOpen ? (
          loadingAudio ? (
            <div className="rounded-xl border border-[#E6DEC8] bg-[#FAF7F0] px-4 py-3 text-xs text-[#526056] flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#173B2A]" />
              <span>Loading verified recitation audio…</span>
            </div>
          ) : audioError ? (
            <div className="rounded-xl border border-[#E5B8B8] bg-[#FDF2F2] px-4 py-3 text-xs text-[#8A2424] flex flex-wrap items-center justify-between gap-2">
              <span>{audioError}</span>
              <button
                type="button"
                onClick={() => void loadRecitation()}
                className="font-semibold underline cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <QuranAudioPlayer
              audioUrl={resolvedAudioUrl}
              label={dua.title}
              sublabel={
                hasDirectAudio
                  ? 'Verified Academy Audio'
                  : `Surah ${dua.quranSurahNumber}:${dua.quranAyahNumber} · Al-Quran Cloud`
              }
              reciterId={reciterId}
              onReciterChange={hasQuranLink && !hasDirectAudio ? handleReciterChange : undefined}
              showReciterSelect={hasQuranLink && !hasDirectAudio}
              repeatAyah={repeatAudio}
              onToggleRepeat={() => setRepeatAudio((prev) => !prev)}
              compact
            />
          )
        ) : null
      ) : (
        <div className="flex items-center gap-2 text-xs text-[#68766C]">
          <VolumeX className="w-3.5 h-3.5 text-[#875A0F] shrink-0" />
          <span>Verified audio recording is not yet available for this Hadith dua.</span>
        </div>
      )}

      {/* Action Bar */}
      <div className="pt-3 border-t border-[#E6DEC8] flex flex-wrap items-center gap-2">
        {hasAnyAudioSource && !audioOpen && (
          <button
            type="button"
            onClick={() => void loadRecitation()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Listen to Recitation</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => void handleCopyArabic()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4C8AA] bg-white text-[#173B2A] text-xs font-medium hover:bg-[#FAF7F0] transition-colors cursor-pointer"
        >
          {copyState === 'copied' ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#175B37]" />
              <span>Arabic Copied</span>
            </>
          ) : copyState === 'failed' ? (
            <span>Copy blocked by browser</span>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Arabic</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4C8AA] bg-white text-[#173B2A] text-xs font-medium hover:bg-[#FAF7F0] transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>
            {shareState === 'shared'
              ? 'Shared'
              : shareState === 'copied'
                ? 'Copied to Share'
                : shareState === 'failed'
                  ? 'Share Unavailable'
                  : 'Share Dua'}
          </span>
        </button>
      </div>
    </article>
  );
};
