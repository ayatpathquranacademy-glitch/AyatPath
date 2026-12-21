import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Loader2, RefreshCw, Search } from 'lucide-react';
import { HIGHLIGHTED_SURAH_NUMBERS } from '../../data/featuredAyahs';
import { fetchAllSurahs, type SurahMeta } from '../../lib/quranApi';

interface SurahLibrarySectionProps {
  onOpenSurah: (surahNumber: number) => void;
}

export const SurahLibrarySection: React.FC<SurahLibrarySectionProps> = ({ onOpenSurah }) => {
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [query, setQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSurahs = () => {
    setLoading(true);
    setError(null);
    fetchAllSurahs()
      .then((list) => {
        setSurahs(list);
      })
      .catch(() => setError('Unable to load the complete 114-Surah library right now.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSurahs();
  }, []);

  const highlighted = useMemo(() => {
    if (surahs.length === 0) return [];
    return HIGHLIGHTED_SURAH_NUMBERS.map((num) => surahs.find((s) => s.number === num)).filter(
      (s): s is SurahMeta => Boolean(s)
    );
  }, [surahs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return surahs.filter((s) => {
      if (revelationFilter !== 'all' && s.revelationType !== revelationFilter) return false;
      if (!q) return true;
      return (
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(q)
      );
    });
  }, [surahs, query, revelationFilter]);

  if (loading) {
    return (
      <div className="bg-white border border-[#E6DEC8] rounded-2xl p-14 flex flex-col items-center justify-center text-[#526056]">
        <Loader2 className="w-6 h-6 animate-spin text-[#173B2A] mb-3" />
        <p className="text-sm">Loading all 114 Surahs…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-[#E6DEC8] rounded-2xl p-10 text-center space-y-4">
        <p className="text-sm text-[#8A2424]">{error}</p>
        <button
          type="button"
          onClick={loadSurahs}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Highlighted Collection */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#875A0F]">
            Essential Reading
          </p>
          <h2 className="font-display text-3xl font-bold text-[#173B2A]">
            Featured Surahs
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {highlighted.map((s) => (
            <button
              key={s.number}
              type="button"
              onClick={() => onOpenSurah(s.number)}
              className="text-left bg-white border border-[#E6DEC8] rounded-2xl p-5 hover:border-[#C48E24] transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs tabular-nums font-semibold text-[#875A0F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-md px-2 py-1">
                  {String(s.number).padStart(2, '0')}
                </span>
                <span dir="rtl" className="font-arabic text-2xl text-[#173B2A]">
                  {s.name.replace(/^سُورَةُ\s*/, '')}
                </span>
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#173B2A] group-hover:text-[#875A0F] transition-colors">
                  {s.englishName}
                </h3>
                <p className="text-xs text-[#526056] mt-0.5">{s.englishNameTranslation}</p>
                <p className="font-mono text-[11px] text-[#68766C] mt-2 tabular-nums">
                  {s.revelationType} · {s.numberOfAyahs} Ayahs
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Complete 114-Surah Directory */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#173B2A]">
              Complete Surah Collection (114)
            </h2>
            <p className="text-xs text-[#68766C]">
              Select any Surah to read Uthmani Arabic, English &amp; Urdu translations with audio recitation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              value={revelationFilter}
              onChange={(e) => setRevelationFilter(e.target.value as 'all' | 'Meccan' | 'Medinan')}
              aria-label="Filter by revelation type"
              className="px-3.5 py-2 text-xs font-medium bg-white border border-[#E6DEC8] rounded-lg text-[#1C2921]"
            >
              <option value="all">All Surahs</option>
              <option value="Meccan">Meccan</option>
              <option value="Medinan">Medinan</option>
            </select>

            <div className="relative">
              <Search className="w-4 h-4 text-[#68766C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Surah name or #…"
                aria-label="Search Surahs"
                className="w-full sm:w-56 pl-9 pr-3.5 py-2 text-xs bg-white border border-[#E6DEC8] rounded-lg text-[#1C2921]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((s) => (
            <button
              key={s.number}
              type="button"
              onClick={() => onOpenSurah(s.number)}
              className="text-left bg-white border border-[#E6DEC8] rounded-xl px-4 py-3.5 hover:border-[#C48E24] hover:bg-[#FAF7F0]/50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs tabular-nums text-[#875A0F] font-semibold w-7 shrink-0">
                  {String(s.number).padStart(3, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#173B2A] truncate">{s.englishName}</p>
                  <p className="text-xs text-[#68766C] truncate">
                    {s.englishNameTranslation} · {s.numberOfAyahs} ayahs
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span dir="rtl" className="font-arabic text-xl text-[#173B2A]">
                  {s.name.replace(/^سُورَةُ\s*/, '')}
                </span>
                <BookOpen className="w-3.5 h-3.5 text-[#875A0F]" />
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white border border-[#E6DEC8] rounded-xl p-10 text-center text-sm text-[#526056]">
            No Surahs match “{query}”.
          </div>
        )}
      </section>
    </div>
  );
};
