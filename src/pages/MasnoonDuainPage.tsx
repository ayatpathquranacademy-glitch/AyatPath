import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  Heart,
  Loader2,
  LogIn,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { DuaCard } from '../components/duain/DuaCard';
import { DuaCategoryIcon, IslamicArchAccent } from '../components/duain/duaIcons';
import { KidsDuainSection } from '../components/duain/KidsDuainSection';
import { GeometricDivider } from '../components/IslamicArt';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_DUA_CATEGORIES, DEFAULT_MASNOON_DUAS } from '../data/masnoonDuas';
import {
  fetchPublicDuaCategories,
  fetchPublicMasnoonDuas,
  fetchUserDuaProgress,
  saveUserDuaProgress,
} from '../lib/duainService';
import type { DuaCategoryDoc, DuaSourceType, MasnoonDuaDoc, PageRoute } from '../types/academy';

type DuainTab = 'all' | 'categories' | 'daily' | 'kids' | 'progress';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface MasnoonDuainPageProps {
  onNavigate: (page: PageRoute) => void;
}

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export const MasnoonDuainPage: React.FC<MasnoonDuainPageProps> = ({ onNavigate }) => {
  const { user, authReady, authError, signInWithGoogle, clearAuthError } = useAuth();
  const [activeTab, setActiveTab] = useState<DuainTab>('all');

  // Public catalog state (uses authentic defaults immediately, overlays live Firestore docs if available)
  const [categories, setCategories] = useState<DuaCategoryDoc[]>(() =>
    DEFAULT_DUA_CATEGORIES.map((c) => ({ ...c, updatedAt: null }))
  );
  const [duas, setDuas] = useState<MasnoonDuaDoc[]>(() =>
    DEFAULT_MASNOON_DUAS.map((d) => ({ ...d, updatedAt: null }))
  );
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | DuaSourceType>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('all');

  // Auth-only personal progress
  const [learnedIds, setLearnedIds] = useState<string[]>([]);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [progressNotice, setProgressNotice] = useState<string | null>(null);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [remoteCats, remoteDuas] = await Promise.all([
        fetchPublicDuaCategories(),
        fetchPublicMasnoonDuas(),
      ]);
      if (remoteCats.length > 0) {
        setCategories(remoteCats);
      }
      if (remoteDuas.length > 0) {
        setDuas(remoteDuas);
      }
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    let active = true;
    if (!authReady) return;
    if (!user) {
      setLearnedIds([]);
      setFavouriteIds([]);
      return;
    }
    setLoadingProgress(true);
    setProgressError(null);
    fetchUserDuaProgress(user.uid)
      .then((prog) => {
        if (!active) return;
        setLearnedIds(prog.learnedIds);
        setFavouriteIds(prog.favouriteIds);
      })
      .catch(() => {
        if (!active) return;
        setProgressError('Unable to load your saved progress right now.');
      })
      .finally(() => {
        if (active) setLoadingProgress(false);
      });
    return () => {
      active = false;
    };
  }, [user, authReady]);

  const showTempNotice = (msg: string) => {
    setProgressNotice(msg);
    setTimeout(() => setProgressNotice((curr) => (curr === msg ? null : curr)), 3200);
  };

  const persistProgress = async (nextLearned: string[], nextFav: string[], message: string) => {
    if (!user) {
      setShowSignInModal(true);
      return;
    }
    setSavingProgress(true);
    setProgressError(null);
    try {
      await saveUserDuaProgress(user.uid, nextLearned, nextFav);
      setLearnedIds(nextLearned);
      setFavouriteIds(nextFav);
      showTempNotice(message);
    } catch {
      setProgressError('Could not save progress to your account. Please try again.');
    } finally {
      setSavingProgress(false);
    }
  };

  const handleToggleLearned = (duaId: string) => {
    if (!user) {
      setShowSignInModal(true);
      return;
    }
    const exists = learnedIds.includes(duaId);
    const nextLearned = exists
      ? learnedIds.filter((id) => id !== duaId)
      : [...learnedIds, duaId];
    void persistProgress(
      nextLearned,
      favouriteIds,
      exists ? 'Removed from learned duas.' : 'Marked as learned in your account.'
    );
  };

  const handleToggleFavourite = (duaId: string) => {
    if (!user) {
      setShowSignInModal(true);
      return;
    }
    const exists = favouriteIds.includes(duaId);
    const nextFav = exists
      ? favouriteIds.filter((id) => id !== duaId)
      : [...favouriteIds, duaId];
    void persistProgress(
      learnedIds,
      nextFav,
      exists ? 'Removed from favourites.' : 'Saved to your favourites.'
    );
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    clearAuthError();
    try {
      await signInWithGoogle();
      setShowSignInModal(false);
    } finally {
      setSigningIn(false);
    }
  };

  const categoryMap = useMemo(() => {
    const map = new Map<string, DuaCategoryDoc>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const duaCountsByCategory = useMemo(() => {
    const map = new Map<string, number>();
    duas.forEach((d) => {
      map.set(d.categoryId, (map.get(d.categoryId) ?? 0) + 1);
    });
    return map;
  }, [duas]);

  const dailyDua = useMemo(() => {
    if (duas.length === 0) return null;
    const explicit = duas.find((d) => d.featuredDaily);
    if (explicit) return explicit;
    return duas[getDayOfYear() % duas.length];
  }, [duas]);

  const learnedSet = useMemo(() => new Set(learnedIds), [learnedIds]);
  const favouriteSet = useMemo(() => new Set(favouriteIds), [favouriteIds]);

  const filteredDuas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return duas.filter((d) => {
      if (selectedCategory !== 'all' && d.categoryId !== selectedCategory) return false;
      if (sourceFilter !== 'all' && d.sourceType !== sourceFilter) return false;
      if (selectedLetter !== 'all') {
        const first = d.title.trim().charAt(0).toUpperCase();
        if (first !== selectedLetter) return false;
      }
      if (!q) return true;
      const catName = categoryMap.get(d.categoryId)?.name.toLowerCase() ?? '';
      return (
        d.title.toLowerCase().includes(q) ||
        d.arabicText.includes(searchQuery.trim()) ||
        d.transliteration.toLowerCase().includes(q) ||
        d.englishTranslation.toLowerCase().includes(q) ||
        d.urduTranslation.includes(searchQuery.trim()) ||
        d.reference.toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });
  }, [duas, searchQuery, selectedCategory, sourceFilter, selectedLetter, categoryMap]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    duas.forEach((d) => {
      const ch = d.title.trim().charAt(0).toUpperCase();
      if (ch >= 'A' && ch <= 'Z') set.add(ch);
    });
    return set;
  }, [duas]);

  const learnedDuas = useMemo(
    () => duas.filter((d) => learnedSet.has(d.id)),
    [duas, learnedSet]
  );
  const favouriteDuas = useMemo(
    () => duas.filter((d) => favouriteSet.has(d.id)),
    [duas, favouriteSet]
  );

  const progressPercent = duas.length > 0 ? Math.round((learnedDuas.length / duas.length) * 100) : 0;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    sourceFilter !== 'all' ||
    selectedLetter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSourceFilter('all');
    setSelectedLetter('all');
  };

  const openCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedLetter('all');
    setSearchQuery('');
    setSourceFilter('all');
    setActiveTab('all');
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const tabs: { id: DuainTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'all', label: 'All Duain', icon: BookIcon },
    { id: 'categories', label: `Categories (${categories.length})`, icon: GridIcon },
    { id: 'daily', label: 'Dua of the Day', icon: Sun },
    { id: 'kids', label: 'Duain for Kids', icon: Sparkles },
    { id: 'progress', label: 'My Progress', icon: BookmarkCheck },
  ];

  return (
    <div className="bg-[#FAF7F0] min-h-screen">
      {/* Heritage Hero Banner */}
      <section className="bg-[#173B2A] islamic-lattice-dark border-b border-[#C48E24]/30 text-[#FCFBF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
          <p
            dir="rtl"
            lang="ur"
            className="font-urdu text-2xl sm:text-3xl text-[#E8D8B2] mb-2"
          >
            مسنون دعائیں
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.1]">
            Learn Daily Masnoon Duain
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#EFE9DA] max-w-2xl mx-auto leading-relaxed">
            Remember Allah in Every Moment of Your Life.
          </p>
          <GeometricDivider light className="mt-6" />
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#E8D8B2]">
            <span>{categories.length} Daily Categories</span>
            <span className="text-[#E89E2A]/60" aria-hidden="true">•</span>
            <span>{duas.length} Verified Quranic &amp; Hadith Duas</span>
            <span className="text-[#E89E2A]/60" aria-hidden="true">•</span>
            <span>Arabic, Roman Urdu, Urdu &amp; English</span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        {/* Navigation Sub-Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DEC8] pb-4">
          <div
            role="tablist"
            aria-label="Masnoon Duain sections"
            className="flex flex-wrap items-center gap-1.5"
          >
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#173B2A] text-[#FCFBF7] font-semibold'
                      : 'bg-white border border-[#E6DEC8] text-[#38493F] hover:border-[#C48E24] hover:text-[#173B2A]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                  {id === 'progress' && user && learnedDuas.length > 0 && (
                    <span className="font-mono text-xs tabular-nums text-[#E89E2A]">
                      {learnedDuas.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-xs text-[#526056]">
            {user ? (
              <span className="inline-flex items-center gap-1.5 text-[#175B37] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Progress synced to {user.email}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowSignInModal(true)}
                className="inline-flex items-center gap-1.5 text-[#875A0F] hover:text-[#173B2A] font-semibold cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in to save personal progress
              </button>
            )}
          </div>
        </div>

        {/* Transient Notices */}
        {progressNotice && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-[#EAF3EE] border border-[#BFD5C7] text-[#173B2A] text-sm flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{progressNotice}</span>
          </div>
        )}
        {progressError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#FDF2F2] border border-[#E5B8B8] text-[#8A2424] text-sm flex items-center justify-between gap-3"
          >
            <span>{progressError}</span>
            <button
              type="button"
              onClick={() => setProgressError(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ALL DUAIN TAB */}
        {activeTab === 'all' && (
          <div className="space-y-8">
            {/* Compact Featured Dua of the Day Spotlight */}
            {dailyDua && !hasActiveFilters && (
              <div className="bg-white border border-[#C48E24]/50 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#875A0F]">
                    <Sun className="w-4 h-4" />
                    <span>Dua of the Day</span>
                    <span className="text-[#D4C8AA]" aria-hidden="true">•</span>
                    <span className="text-[#526056] font-medium">
                      {categoryMap.get(dailyDua.categoryId)?.name}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173B2A]">
                    {dailyDua.title}
                  </h2>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl sm:text-3xl leading-[1.95] text-[#173B2A] text-right"
                  >
                    {dailyDua.arabicText}
                  </p>
                  <p className="text-sm text-[#38493F] line-clamp-2">
                    {dailyDua.englishTranslation}
                  </p>
                  <p className="text-xs text-[#68766C]">{dailyDua.reference}</p>
                </div>
                <div className="flex sm:flex-col items-center gap-3 shrink-0">
                  <IslamicArchAccent className="hidden lg:block" />
                  <button
                    type="button"
                    onClick={() => setActiveTab('daily')}
                    className="px-5 py-2.5 rounded-xl bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Open Full View
                  </button>
                </div>
              </div>
            )}

            {/* Search & Filter Panel */}
            <div className="bg-white border border-[#E6DEC8] rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-[#68766C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, Arabic, Roman Urdu, or meaning..."
                    aria-label="Search Masnoon Duain"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D4C8AA] bg-[#FCFBF7] text-[#1C2921] focus:outline-none focus:border-[#173B2A]"
                  />
                </div>
                <div className="md:col-span-4">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    aria-label="Filter by category"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#D4C8AA] bg-[#FCFBF7] text-[#1C2921] focus:outline-none focus:border-[#173B2A]"
                  >
                    <option value="all">All Categories ({categories.length})</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({duaCountsByCategory.get(cat.id) ?? 0})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-3">
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value as 'all' | DuaSourceType)}
                    aria-label="Filter by source"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#D4C8AA] bg-[#FCFBF7] text-[#1C2921] focus:outline-none focus:border-[#173B2A]"
                  >
                    <option value="all">All Authentic Sources</option>
                    <option value="quran">Quranic Duas Only</option>
                    <option value="hadith">Hadith Duas Only</option>
                  </select>
                </div>
              </div>

              {/* Alphabetical Browser */}
              <div className="pt-3 border-t border-[#F2ECDE] flex flex-wrap items-center gap-1">
                <span className="text-xs font-semibold text-[#68766C] mr-1.5">Browse A–Z:</span>
                <button
                  type="button"
                  onClick={() => setSelectedLetter('all')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    selectedLetter === 'all'
                      ? 'bg-[#173B2A] text-[#FCFBF7]'
                      : 'text-[#526056] hover:bg-[#FAF7F0]'
                  }`}
                >
                  All
                </button>
                {ALPHABET.map((letter) => {
                  const hasItems = availableLetters.has(letter);
                  const active = selectedLetter === letter;
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={!hasItems}
                      onClick={() => setSelectedLetter(letter)}
                      className={`w-7 h-7 rounded-md text-xs font-mono tabular-nums transition-colors ${
                        active
                          ? 'bg-[#173B2A] text-[#FCFBF7] font-semibold cursor-pointer'
                          : hasItems
                            ? 'text-[#38493F] hover:bg-[#FAF7F0] cursor-pointer'
                            : 'text-[#C8BFA8] cursor-not-allowed'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#8A2424] hover:underline cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            {/* Results Header */}
            <div className="flex items-center justify-between text-sm text-[#526056]">
              <span>
                Showing <strong className="font-mono tabular-nums text-[#173B2A]">{filteredDuas.length}</strong>{' '}
                verified {filteredDuas.length === 1 ? 'dua' : 'duas'}
                {selectedCategory !== 'all' && categoryMap.get(selectedCategory)
                  ? ` in ${categoryMap.get(selectedCategory)?.name}`
                  : ''}
              </span>
              {loadingCatalog && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#68766C]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Syncing catalog…
                </span>
              )}
            </div>

            {/* Dua Cards List */}
            {filteredDuas.length === 0 ? (
              <div className="bg-white border border-[#E6DEC8] rounded-2xl p-12 text-center space-y-3">
                <p className="font-display text-2xl text-[#173B2A]">
                  No duas match your search
                </p>
                <p className="text-sm text-[#526056]">
                  Try another keyword, clear your category selection, or browse all categories.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-xs font-semibold hover:bg-[#1F4B36] cursor-pointer"
                >
                  Show All Duain
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredDuas.map((dua) => (
                  <DuaCard
                    key={dua.id}
                    dua={dua}
                    categoryName={categoryMap.get(dua.categoryId)?.name}
                    isLearned={learnedSet.has(dua.id)}
                    isFavourite={favouriteSet.has(dua.id)}
                    canSaveProgress={Boolean(user)}
                    savingProgress={savingProgress}
                    onToggleLearned={handleToggleLearned}
                    onToggleFavourite={handleToggleFavourite}
                    onRequestSignIn={() => setShowSignInModal(true)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* CATEGORIES (20) TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#173B2A]">
                All {categories.length} Dua Categories
              </h2>
              <p className="text-sm text-[#526056] mt-2 leading-relaxed">
                Select any moment of daily life to explore its authentic supplications in Arabic,
                Roman Urdu, Urdu, and English.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {categories.map((cat) => {
                const count = duaCountsByCategory.get(cat.id) ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => openCategory(cat.id)}
                    className="group text-left bg-white border border-[#E6DEC8] hover:border-[#C48E24] rounded-2xl p-5 flex flex-col gap-3 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FAF7F0] border border-[#E6DEC8] text-[#173B2A] group-hover:bg-[#173B2A] group-hover:text-[#E8D8B2] transition-colors shrink-0">
                        <DuaCategoryIcon iconKey={cat.iconKey} className="w-5 h-5" />
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#875A0F] pt-1">
                        {count} {count === 1 ? 'dua' : 'duas'}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#173B2A] leading-snug group-hover:text-[#1F4B36]">
                        {cat.name}
                      </h3>
                      {cat.urduSubtitle && (
                        <p
                          dir="rtl"
                          lang="ur"
                          className="font-urdu text-sm text-[#875A0F] text-right mt-1 leading-loose"
                        >
                          {cat.urduSubtitle}
                        </p>
                      )}
                    </div>
                    {cat.description && (
                      <p className="text-xs text-[#526056] leading-relaxed mt-auto">
                        {cat.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* DUA OF THE DAY TAB */}
        {activeTab === 'daily' && dailyDua && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#875A0F]">
                Featured Daily Remembrance
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#173B2A]">
                Dua of the Day
              </h2>
              <p className="text-sm text-[#526056]">
                Reflect on one authentic Masnoon Dua each day and carry it into your routine.
              </p>
            </div>
            <DuaCard
              dua={dailyDua}
              categoryName={categoryMap.get(dailyDua.categoryId)?.name}
              isLearned={learnedSet.has(dailyDua.id)}
              isFavourite={favouriteSet.has(dailyDua.id)}
              canSaveProgress={Boolean(user)}
              savingProgress={savingProgress}
              onToggleLearned={handleToggleLearned}
              onToggleFavourite={handleToggleFavourite}
              onRequestSignIn={() => setShowSignInModal(true)}
              highlighted
            />
          </div>
        )}

        {/* KIDS TAB */}
        {activeTab === 'kids' && (
          <KidsDuainSection
            duas={duas}
            learnedIds={learnedSet}
            canSaveProgress={Boolean(user)}
            onToggleLearned={handleToggleLearned}
            onRequestSignIn={() => setShowSignInModal(true)}
          />
        )}

        {/* MY PROGRESS TAB */}
        {activeTab === 'progress' && (
          <div className="space-y-8">
            {!user ? (
              <div className="bg-white border border-[#E6DEC8] rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-5">
                <IslamicArchAccent className="mx-auto" />
                <h2 className="font-display text-3xl font-bold text-[#173B2A]">
                  Save Your Personal Dua Progress
                </h2>
                <p className="text-sm text-[#526056] leading-relaxed">
                  You can browse every Masnoon Dua freely without an account. To securely save
                  your learned duas, favourites, and memorization progress across devices, sign in
                  with your Google account.
                </p>
                {authError && (
                  <p className="text-xs text-[#8A2424] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg px-4 py-2.5">
                    {authError}
                  </p>
                )}
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleSignIn()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173B2A] text-[#FCFBF7] text-sm font-semibold hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                >
                  {signingIn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  <span>Sign in with Google</span>
                </button>
              </div>
            ) : loadingProgress ? (
              <div className="bg-white border border-[#E6DEC8] rounded-2xl p-12 flex flex-col items-center justify-center text-[#526056]">
                <Loader2 className="w-6 h-6 animate-spin mb-2 text-[#173B2A]" />
                <p className="text-sm">Loading your saved progress…</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Summary Bar */}
                <div className="bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-8 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-3xl font-bold text-[#173B2A]">
                        Your Memorization Journey
                      </h2>
                      <p className="text-sm text-[#526056] mt-1">
                        Saved privately under your signed-in account ({user.email}).
                      </p>
                    </div>
                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-center">
                        <p className="font-mono text-2xl font-semibold text-[#173B2A] tabular-nums">
                          {learnedDuas.length}/{duas.length}
                        </p>
                        <p className="text-xs text-[#68766C]">Learned</p>
                      </div>
                      <div className="text-center">
                        <p className="font-mono text-2xl font-semibold text-[#875A0F] tabular-nums">
                          {favouriteDuas.length}
                        </p>
                        <p className="text-xs text-[#68766C]">Favourites</p>
                      </div>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F2ECDE] overflow-hidden">
                    <div
                      className="h-full bg-[#173B2A] transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <p className="text-xs font-mono tabular-nums text-[#526056]">
                    {progressPercent}% of published Masnoon Duain marked as learned
                  </p>
                </div>

                {/* Favourite Duas */}
                <section className="space-y-4">
                  <h3 className="font-display text-2xl font-semibold text-[#173B2A] flex items-center gap-2">
                    <Heart className="w-5 h-5 text-[#875A0F]" />
                    Favourite Duas ({favouriteDuas.length})
                  </h3>
                  {favouriteDuas.length === 0 ? (
                    <div className="bg-white border border-[#E6DEC8] rounded-xl p-8 text-sm text-[#526056]">
                      No favourites saved yet. Click the heart icon on any dua to keep it here for
                      quick daily reading.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5">
                      {favouriteDuas.map((dua) => (
                        <DuaCard
                          key={dua.id}
                          dua={dua}
                          categoryName={categoryMap.get(dua.categoryId)?.name}
                          isLearned={learnedSet.has(dua.id)}
                          isFavourite={favouriteSet.has(dua.id)}
                          canSaveProgress
                          savingProgress={savingProgress}
                          onToggleLearned={handleToggleLearned}
                          onToggleFavourite={handleToggleFavourite}
                          onRequestSignIn={() => setShowSignInModal(true)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                {/* Learned Duas Review */}
                <section className="space-y-4">
                  <h3 className="font-display text-2xl font-semibold text-[#173B2A] flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#175B37]" />
                    Review Learned Duas ({learnedDuas.length})
                  </h3>
                  {learnedDuas.length === 0 ? (
                    <div className="bg-white border border-[#E6DEC8] rounded-xl p-8 text-sm text-[#526056]">
                      You have not marked any duas as learned yet. Start with a short daily dua
                      like “Before Eating” or “Before Going to Sleep”.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5">
                      {learnedDuas.map((dua) => (
                        <DuaCard
                          key={dua.id}
                          dua={dua}
                          categoryName={categoryMap.get(dua.categoryId)?.name}
                          isLearned={learnedSet.has(dua.id)}
                          isFavourite={favouriteSet.has(dua.id)}
                          canSaveProgress
                          savingProgress={savingProgress}
                          onToggleLearned={handleToggleLearned}
                          onToggleFavourite={handleToggleFavourite}
                          onRequestSignIn={() => setShowSignInModal(true)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        )}

        {/* Academy Enrollment Callout */}
        <section className="bg-[#122F21] islamic-lattice-dark border border-[#C48E24]/30 rounded-2xl p-8 sm:p-10 text-center text-[#FCFBF7] space-y-4 mt-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Learn Duain &amp; Quran With a Dedicated Teacher
          </h2>
          <p className="text-sm sm:text-base text-[#EFE9DA] max-w-2xl mx-auto leading-relaxed">
            Help yourself or your children build beautiful daily habits with live one-on-one
            guidance in pronunciation, memorization, and meaning.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('enroll')}
              className="px-6 py-3 rounded-xl bg-[#E89E2A] text-[#122F21] text-sm font-semibold hover:bg-[#F0AD42] transition-colors cursor-pointer"
            >
              Enroll Now
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="px-6 py-3 rounded-xl border border-[#E8D8B2]/40 text-[#FCFBF7] text-sm font-semibold hover:bg-[#173B2A] transition-colors cursor-pointer"
            >
              Explore Quran Learning
            </button>
          </div>
        </section>
      </div>

      {/* Sign-In Prompt Modal for Saving Personal Progress */}
      {showSignInModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0E261B]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="duain-signin-title"
        >
          <div className="bg-white border border-[#E6DEC8] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2
                id="duain-signin-title"
                className="font-display text-2xl font-bold text-[#173B2A]"
              >
                Sign In to Save Progress
              </h2>
              <button
                type="button"
                onClick={() => setShowSignInModal(false)}
                aria-label="Close sign in prompt"
                className="p-1.5 rounded-lg text-[#526056] hover:bg-[#FAF7F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#526056] leading-relaxed">
              You can read and share all Masnoon Duain freely without signing in. Sign in with
              Google to securely save your learned duas and favourites in your personal account.
            </p>
            {authError && (
              <p className="text-xs text-[#8A2424] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg px-3.5 py-2">
                {authError}
              </p>
            )}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSignInModal(false)}
                className="px-4 py-2 text-sm font-medium text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
              >
                Continue Browsing
              </button>
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleSignIn()}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
              >
                {signingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>Sign in with Google</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Minimal local icon components to keep imports clean
const BookIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </svg>
);

const GridIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <rect width="7" height="7" x="3" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="14" rx="1" />
    <rect width="7" height="7" x="3" y="14" rx="1" />
  </svg>
);
