import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { VERIFIED_RECITERS } from '../../lib/quranApi';

interface QuranAudioPlayerProps {
  audioUrl: string;
  label: string;
  sublabel?: string;
  reciterId?: string;
  onReciterChange?: (reciterId: string) => void;
  showReciterSelect?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  repeatAyah?: boolean;
  onToggleRepeat?: () => void;
  autoPlayOnUrlChange?: boolean;
  onEnded?: () => void;
  compact?: boolean;
}

const SPEEDS = [0.75, 1, 1.25, 1.5];

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const QuranAudioPlayer: React.FC<QuranAudioPlayerProps> = ({
  audioUrl,
  label,
  sublabel,
  reciterId,
  onReciterChange,
  showReciterSelect = false,
  onPrev,
  onNext,
  canPrev = false,
  canNext = false,
  repeatAyah = false,
  onToggleRepeat,
  autoPlayOnUrlChange = false,
  onEnded,
  compact = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const mountedRef = useRef(false);

  const hasValidUrl = Boolean(audioUrl && audioUrl.startsWith('https://'));

  useEffect(() => {
    setHasError(!hasValidUrl);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsLoading(false);

    const el = audioRef.current;
    if (!el || !hasValidUrl) return;

    el.load();
    el.playbackRate = speed;

    if (mountedRef.current && autoPlayOnUrlChange) {
      setIsLoading(true);
      el.play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
        });
    }
    mountedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, hasValidUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el || hasError || !hasValidUrl) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }
    setIsLoading(true);
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setHasError(true);
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReplay = async () => {
    const el = audioRef.current;
    if (!el || hasError || !hasValidUrl) return;
    el.currentTime = 0;
    setCurrentTime(0);
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setHasError(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    if (audioRef.current && Number.isFinite(nextTime)) {
      audioRef.current.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const handleEndedInternal = () => {
    if (repeatAyah && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => setIsPlaying(false));
      return;
    }
    setIsPlaying(false);
    onEnded?.();
  };

  if (!hasValidUrl || hasError) {
    return (
      <div
        className={`rounded-xl border border-[#E6DEC8] bg-[#FAF7F0] text-[#526056] flex flex-wrap items-center gap-3 ${
          compact ? 'px-3.5 py-2.5 text-xs' : 'p-4 text-sm'
        }`}
      >
        <VolumeX className="w-4 h-4 text-[#875A0F] shrink-0" />
        <span>
          Audio recitation is currently unavailable for this selection.
          {hasValidUrl ? ' Please try another reciter or check your connection.' : ''}
        </span>
        {showReciterSelect && reciterId && onReciterChange && (
          <select
            value={reciterId}
            onChange={(e) => onReciterChange(e.target.value)}
            aria-label="Choose Quran reciter"
            className="ml-auto px-2.5 py-1.5 text-xs rounded-lg border border-[#D4C8AA] bg-white text-[#1C2921]"
          >
            {VERIFIED_RECITERS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        )}
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-[#E6DEC8] bg-[#FAF7F0] ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-4'
      }`}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          e.currentTarget.playbackRate = speed;
        }}
        onCanPlay={() => setIsLoading(false)}
        onWaiting={() => setIsLoading(true)}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
          setIsLoading(false);
        }}
        onEnded={handleEndedInternal}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Volume2 className="w-4 h-4 text-[#875A0F] shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#173B2A] truncate">{label}</p>
            {sublabel && <p className="text-xs text-[#68766C] truncate">{sublabel}</p>}
          </div>
        </div>

        {showReciterSelect && reciterId && onReciterChange && (
          <select
            value={reciterId}
            onChange={(e) => onReciterChange(e.target.value)}
            aria-label="Choose Quran reciter"
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D4C8AA] bg-white text-[#1C2921] focus:outline-none focus:border-[#173B2A]"
          >
            {VERIFIED_RECITERS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Progress Scrubber */}
      <div className="flex items-center gap-3">
        <span className="font-mono text-[11px] text-[#526056] tabular-nums w-9 text-right shrink-0">
          {formatSeconds(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 1}
          step={0.1}
          value={Math.min(currentTime, duration > 0 ? duration : 1)}
          onChange={handleSeek}
          aria-label="Audio playback progress"
          className="flex-1 h-1.5 accent-[#173B2A] cursor-pointer"
        />
        <span className="font-mono text-[11px] text-[#526056] tabular-nums w-9 shrink-0">
          {formatSeconds(duration)}
        </span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          {onPrev && (
            <button
              type="button"
              onClick={onPrev}
              disabled={!canPrev}
              aria-label="Previous Ayah"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D4C8AA] bg-white text-[#173B2A] hover:bg-[#F2ECDE] disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isLoading ? 'Loading…' : isPlaying ? 'Pause' : 'Play Recitation'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleReplay()}
            aria-label="Replay recitation"
            title="Replay"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D4C8AA] bg-white text-[#173B2A] hover:bg-[#F2ECDE] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              aria-label="Next Ayah"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D4C8AA] bg-white text-[#173B2A] hover:bg-[#F2ECDE] disabled:opacity-40 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onToggleRepeat && (
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-pressed={repeatAyah}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                repeatAyah
                  ? 'border-[#C48E24] bg-[#FDF6E7] text-[#173B2A] font-semibold'
                  : 'border-[#D4C8AA] bg-white text-[#526056] hover:text-[#173B2A]'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Repeat</span>
            </button>
          )}
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Playback speed"
            className="px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-[#D4C8AA] bg-white text-[#1C2921] cursor-pointer"
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}x
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
