import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { DEFAULT_DUA_CATEGORIES, DEFAULT_MASNOON_DUAS } from '../../data/masnoonDuas';
import {
  adminDeleteDuaCategory,
  adminDeleteMasnoonDua,
  adminFetchAllDuaCategories,
  adminFetchAllMasnoonDuas,
  adminSaveDuaCategory,
  adminSaveMasnoonDua,
} from '../../lib/duainService';
import {
  BLUEPRINT_LIMITS,
  type DuaCategoryDoc,
  type DuaSourceType,
  type DuaVerificationStatus,
  type MasnoonDuaDoc,
} from '../../types/academy';
import { DUA_ICON_OPTIONS, DuaCategoryIcon } from '../duain/duaIcons';

type SubTab = 'duas' | 'categories';

interface DuainContentPanelProps {
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

function makeSlugId(prefix: string, raw: string, maxLen = 60): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen - prefix.length - 1);
  const candidate = prefix ? `${prefix}-${cleaned || Date.now()}` : cleaned || `item-${Date.now()}`;
  return candidate.slice(0, maxLen);
}

export const DuainContentPanel: React.FC<DuainContentPanelProps> = ({
  onNotice,
  onError,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('duas');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState<DuaCategoryDoc[]>([]);
  const [duas, setDuas] = useState<MasnoonDuaDoc[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DuaVerificationStatus>('all');

  const [duaForm, setDuaForm] = useState<Omit<MasnoonDuaDoc, 'updatedAt'> | null>(null);
  const [catForm, setCatForm] = useState<Omit<DuaCategoryDoc, 'updatedAt'> | null>(null);

  const [pendingDelete, setPendingDelete] = useState<{
    kind: SubTab;
    id: string;
    label: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, ds] = await Promise.all([
        adminFetchAllDuaCategories(),
        adminFetchAllMasnoonDuas(),
      ]);
      setCategories(cats);
      setDuas(ds);
    } catch {
      onError('Unable to load Masnoon Duain records from Firestore.');
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    DEFAULT_DUA_CATEGORIES.forEach((c) => {
      if (!map.has(c.id)) map.set(c.id, c.name);
    });
    return map;
  }, [categories]);

  const categoryOptions = categories.length > 0 ? categories : DEFAULT_DUA_CATEGORIES;

  const filteredDuas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return duas.filter((d) => {
      if (statusFilter !== 'all' && d.verificationStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.reference.toLowerCase().includes(q) ||
        d.englishTranslation.toLowerCase().includes(q) ||
        (categoryNameMap.get(d.categoryId)?.toLowerCase() ?? '').includes(q)
      );
    });
  }, [duas, search, statusFilter, categoryNameMap]);

  const handleImportDefaults = async () => {
    setSaving(true);
    try {
      for (const cat of DEFAULT_DUA_CATEGORIES) {
        await adminSaveDuaCategory(cat);
      }
      for (const dua of DEFAULT_MASNOON_DUAS) {
        await adminSaveMasnoonDua(dua);
      }
      await loadAll();
      onNotice('Imported 20 default Dua categories and 33 verified Masnoon Duain into Firestore.');
    } catch {
      onError('Could not import default Masnoon Duain. Please verify administrator permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDua = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!duaForm) return;

    const trimmedTitle = duaForm.title.trim();
    const trimmedArabic = duaForm.arabicText.trim();
    const trimmedEnglish = duaForm.englishTranslation.trim();
    const trimmedRef = duaForm.reference.trim();
    const trimmedAudio = duaForm.audioUrl.trim();
    const cleanedId = makeSlugId('dua', duaForm.id || trimmedTitle, 64);

    if (trimmedTitle.length < BLUEPRINT_LIMITS.masnoonDua.titleMin) {
      onError('Dua title must be at least 2 characters.');
      return;
    }
    if (trimmedArabic.length < BLUEPRINT_LIMITS.masnoonDua.arabicTextMin) {
      onError('Please enter the Arabic text for this dua.');
      return;
    }
    if (trimmedEnglish.length < BLUEPRINT_LIMITS.masnoonDua.englishTranslationMin) {
      onError('Please enter the English translation for this dua.');
      return;
    }
    if (trimmedRef.length < BLUEPRINT_LIMITS.masnoonDua.referenceMin) {
      onError('Please enter a valid Quran or Hadith reference.');
      return;
    }
    if (trimmedAudio && !trimmedAudio.startsWith('https://')) {
      onError('Audio URL must start with https:// or be left empty.');
      return;
    }
    if (!/^[a-zA-Z0-9_\-]{2,64}$/.test(duaForm.categoryId)) {
      onError('Please choose a valid Dua category.');
      return;
    }

    setSaving(true);
    try {
      await adminSaveMasnoonDua({
        ...duaForm,
        id: cleanedId,
        title: trimmedTitle,
        arabicText: trimmedArabic,
        englishTranslation: trimmedEnglish,
        reference: trimmedRef,
        audioUrl: trimmedAudio,
      });
      await loadAll();
      setDuaForm(null);
      onNotice('Masnoon Dua saved successfully.');
    } catch {
      onError('Failed to save dua. Please check all required fields and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm) return;
    const trimmedName = catForm.name.trim();
    if (trimmedName.length < BLUEPRINT_LIMITS.duaCategory.nameMin) {
      onError('Category name must be at least 2 characters.');
      return;
    }
    const cleanedId = makeSlugId('', catForm.id || trimmedName, 60);
    if (!/^[a-zA-Z0-9_\-]{2,64}$/.test(cleanedId)) {
      onError('Category ID must contain only letters, numbers, hyphens, or underscores.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveDuaCategory({
        ...catForm,
        id: cleanedId,
        name: trimmedName,
      });
      await loadAll();
      setCatForm(null);
      onNotice('Dua category saved successfully.');
    } catch {
      onError('Failed to save category. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setSaving(true);
    try {
      if (pendingDelete.kind === 'duas') {
        await adminDeleteMasnoonDua(pendingDelete.id);
        setDuas((prev) => prev.filter((d) => d.id !== pendingDelete.id));
        onNotice('Dua deleted.');
      } else {
        await adminDeleteDuaCategory(pendingDelete.id);
        setCategories((prev) => prev.filter((c) => c.id !== pendingDelete.id));
        onNotice('Category deleted.');
      }
      setPendingDelete(null);
    } catch {
      onError('Could not delete record. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECDE] border border-[#E6DEC8] rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('duas')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              subTab === 'duas'
                ? 'bg-white text-[#173B2A] font-semibold'
                : 'text-[#526056] hover:text-[#173B2A]'
            }`}
          >
            Duas ({duas.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              subTab === 'categories'
                ? 'bg-white text-[#173B2A] font-semibold'
                : 'text-[#526056] hover:text-[#173B2A]'
            }`}
          >
            Categories ({categories.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(categories.length === 0 || duas.length === 0) && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleImportDefaults()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#173B2A] bg-white border border-[#C48E24] rounded-lg hover:bg-[#FDF6E7] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Import 20 Categories &amp; 33 Verified Duas
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (subTab === 'duas') {
                setDuaForm({
                  id: '',
                  categoryId: categoryOptions[0]?.id || 'daily-general-duas',
                  title: '',
                  arabicText: '',
                  transliteration: '',
                  urduTranslation: '',
                  englishTranslation: '',
                  reference: '',
                  sourceType: 'hadith',
                  verificationStatus: 'pending_review',
                  audioUrl: '',
                  quranSurahNumber: 0,
                  quranAyahNumber: 0,
                  kidsFriendly: false,
                  kidsTip: '',
                  featuredDaily: false,
                  published: true,
                  sortOrder: Math.min(duas.length + 1, 200),
                });
              } else {
                setCatForm({
                  id: '',
                  name: '',
                  urduSubtitle: '',
                  description: '',
                  iconKey: 'star',
                  sortOrder: Math.min(categories.length + 1, 100),
                  active: true,
                });
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {subTab === 'duas' ? 'Add Dua' : 'Add Category'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E6DEC8] rounded-xl p-12 flex flex-col items-center text-[#526056]">
          <Loader2 className="w-6 h-6 animate-spin mb-2 text-[#173B2A]" />
          <p className="text-sm">Loading Masnoon Duain content…</p>
        </div>
      ) : subTab === 'duas' ? (
        <div className="space-y-5">
          {/* Search & Verification Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#68766C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search duas by title, reference, or category…"
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-[#E6DEC8] bg-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | DuaVerificationStatus)}
              aria-label="Filter by verification status"
              className="px-3.5 py-2 text-xs rounded-lg border border-[#E6DEC8] bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified Only</option>
              <option value="pending_review">Pending Review</option>
            </select>
          </div>

          {/* Dua Editor Form */}
          {duaForm && (
            <form
              onSubmit={handleSaveDua}
              className="bg-white border border-[#C48E24] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E6DEC8] pb-3">
                <h3 className="font-display text-2xl font-bold text-[#173B2A]">
                  {duas.some((d) => d.id === duaForm.id) ? 'Edit Masnoon Dua' : 'Add New Masnoon Dua'}
                </h3>
                <button
                  type="button"
                  onClick={() => setDuaForm(null)}
                  className="text-xs font-semibold text-[#526056] hover:text-[#173B2A] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.masnoonDua.titleMax}
                    value={duaForm.title}
                    onChange={(e) => setDuaForm((p) => (p ? { ...p, title: e.target.value } : p))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Category *
                  </label>
                  <select
                    value={duaForm.categoryId}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, categoryId: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Source Type *
                  </label>
                  <select
                    value={duaForm.sourceType}
                    onChange={(e) =>
                      setDuaForm((p) =>
                        p ? { ...p, sourceType: e.target.value as DuaSourceType } : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  >
                    <option value="quran">Quranic Dua</option>
                    <option value="hadith">Hadith Dua</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#38493F] mb-1">
                  Arabic Text (with diacritics) *
                </label>
                <textarea
                  rows={3}
                  dir="rtl"
                  required
                  maxLength={BLUEPRINT_LIMITS.masnoonDua.arabicTextMax}
                  value={duaForm.arabicText}
                  onChange={(e) =>
                    setDuaForm((p) => (p ? { ...p, arabicText: e.target.value } : p))
                  }
                  className="w-full px-3.5 py-2.5 text-xl font-arabic rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Roman Urdu / Transliteration
                  </label>
                  <textarea
                    rows={2}
                    maxLength={BLUEPRINT_LIMITS.masnoonDua.transliterationMax}
                    value={duaForm.transliteration}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, transliteration: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Urdu Translation
                  </label>
                  <textarea
                    rows={2}
                    dir="rtl"
                    maxLength={BLUEPRINT_LIMITS.masnoonDua.urduTranslationMax}
                    value={duaForm.urduTranslation}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, urduTranslation: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm font-urdu rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#38493F] mb-1">
                  English Translation *
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={BLUEPRINT_LIMITS.masnoonDua.englishTranslationMax}
                  value={duaForm.englishTranslation}
                  onChange={(e) =>
                    setDuaForm((p) => (p ? { ...p, englishTranslation: e.target.value } : p))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Authentic Reference * (Quran Surah:Ayah or Hadith Book)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.masnoonDua.referenceMax}
                    value={duaForm.reference}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, reference: e.target.value } : p))
                    }
                    placeholder="e.g., Sahih al-Bukhari (Book of Invocations)"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Verification Status
                  </label>
                  <select
                    value={duaForm.verificationStatus}
                    onChange={(e) =>
                      setDuaForm((p) =>
                        p
                          ? { ...p, verificationStatus: e.target.value as DuaVerificationStatus }
                          : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  >
                    <option value="pending_review">Pending Review (Hidden)</option>
                    <option value="verified">Verified (Public)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Sort Order (1–200)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={duaForm.sortOrder}
                    onChange={(e) =>
                      setDuaForm((p) =>
                        p ? { ...p, sortOrder: Number(e.target.value) || 1 } : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Verified HTTPS Audio URL (optional — leave empty if unavailable)
                  </label>
                  <input
                    type="url"
                    maxLength={BLUEPRINT_LIMITS.masnoonDua.audioUrlMax}
                    value={duaForm.audioUrl}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, audioUrl: e.target.value } : p))
                    }
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#38493F] mb-1">
                      Surah # (0=none)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={114}
                      value={duaForm.quranSurahNumber}
                      onChange={(e) =>
                        setDuaForm((p) =>
                          p ? { ...p, quranSurahNumber: Number(e.target.value) || 0 } : p
                        )
                      }
                      className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#38493F] mb-1">
                      Ayah # (0=none)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={286}
                      value={duaForm.quranAyahNumber}
                      onChange={(e) =>
                        setDuaForm((p) =>
                          p ? { ...p, quranAyahNumber: Number(e.target.value) || 0 } : p
                        )
                      }
                      className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#38493F] mb-1">
                  Simple Kids Tip (optional)
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.masnoonDua.kidsTipMax}
                  value={duaForm.kidsTip}
                  onChange={(e) =>
                    setDuaForm((p) => (p ? { ...p, kidsTip: e.target.value } : p))
                  }
                  placeholder="Short friendly tip shown inside Duain for Kids"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-medium text-[#38493F]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={duaForm.published}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, published: e.target.checked } : p))
                    }
                    className="accent-[#173B2A]"
                  />
                  Published on public site (requires Verified status)
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={duaForm.featuredDaily}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, featuredDaily: e.target.checked } : p))
                    }
                    className="accent-[#C48E24]"
                  />
                  Feature as Dua of the Day
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={duaForm.kidsFriendly}
                    onChange={(e) =>
                      setDuaForm((p) => (p ? { ...p, kidsFriendly: e.target.checked } : p))
                    }
                    className="accent-[#173B2A]"
                  />
                  Include in Duain for Kids
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6DEC8]">
                <button
                  type="button"
                  onClick={() => setDuaForm(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Dua
                </button>
              </div>
            </form>
          )}

          {/* Duas List */}
          {duas.length === 0 ? (
            <div className="bg-white border border-[#E6DEC8] rounded-2xl p-10 text-center space-y-3">
              <p className="font-display text-2xl text-[#173B2A]">
                No custom Masnoon Duain stored in Firestore yet
              </p>
              <p className="text-sm text-[#526056] max-w-lg mx-auto">
                The public website is currently serving the 20 authentic categories and 33 verified
                duas. Click “Import 20 Categories &amp; 33 Verified Duas” to manage, feature, or
                expand them directly in your database.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-[#E6DEC8] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF7F0] border-b border-[#E6DEC8] text-xs font-semibold text-[#526056]">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">Dua</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Source</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DEC8]">
                    {filteredDuas.map((dua) => (
                      <tr key={dua.id} className="hover:bg-[#FAF7F0]/70">
                        <td className="px-4 py-3 font-mono text-xs text-[#68766C] tabular-nums">
                          {dua.sortOrder}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#1C2921]">{dua.title}</p>
                          <p className="text-xs text-[#68766C] truncate max-w-xs">
                            {dua.reference}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[11px]">
                            {dua.featuredDaily && (
                              <span className="inline-flex items-center gap-1 text-[#875A0F] font-semibold">
                                <Sun className="w-3 h-3" />
                                Daily
                              </span>
                            )}
                            {dua.kidsFriendly && (
                              <span className="inline-flex items-center gap-1 text-[#175B37] font-medium">
                                <Sparkles className="w-3 h-3" />
                                Kids
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#526056]">
                          {categoryNameMap.get(dua.categoryId) || dua.categoryId}
                        </td>
                        <td className="px-4 py-3 text-xs capitalize text-[#38493F]">
                          {dua.sourceType}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {dua.verificationStatus === 'verified' ? (
                            <span className="inline-flex items-center gap-1 text-[#175B37] font-semibold">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#875A0F] font-semibold">
                              <ShieldAlert className="w-3.5 h-3.5" />
                              Pending Review
                            </span>
                          )}
                          {!dua.published && (
                            <span className="block text-[11px] text-[#68766C]">Hidden</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDuaForm({ ...dua })}
                              aria-label={`Edit ${dua.title}`}
                              className="p-2 rounded-md border border-[#E6DEC8] text-[#173B2A] hover:bg-[#F2ECDE] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  kind: 'duas',
                                  id: dua.id,
                                  label: dua.title,
                                })
                              }
                              aria-label={`Delete ${dua.title}`}
                              className="p-2 rounded-md border border-[#E5B8B8] text-[#8A2424] hover:bg-[#FDF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* CATEGORIES SUB-TAB */
        <div className="space-y-5">
          {catForm && (
            <form
              onSubmit={handleSaveCategory}
              className="bg-white border border-[#C48E24] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E6DEC8] pb-3">
                <h3 className="font-display text-2xl font-bold text-[#173B2A]">
                  {categories.some((c) => c.id === catForm.id)
                    ? 'Edit Dua Category'
                    : 'Add Dua Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setCatForm(null)}
                  className="text-xs font-semibold text-[#526056] hover:text-[#173B2A] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.duaCategory.nameMax}
                    value={catForm.name}
                    onChange={(e) => setCatForm((p) => (p ? { ...p, name: e.target.value } : p))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">Icon</label>
                  <select
                    value={catForm.iconKey}
                    onChange={(e) =>
                      setCatForm((p) => (p ? { ...p, iconKey: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  >
                    {DUA_ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Sort Order (1–100)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={catForm.sortOrder}
                    onChange={(e) =>
                      setCatForm((p) =>
                        p ? { ...p, sortOrder: Number(e.target.value) || 1 } : p
                      )
                    }
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Urdu Subtitle
                  </label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.duaCategory.urduSubtitleMax}
                    value={catForm.urduSubtitle}
                    onChange={(e) =>
                      setCatForm((p) => (p ? { ...p, urduSubtitle: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#38493F] mb-1">
                    Short Description
                  </label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.duaCategory.descriptionMax}
                    value={catForm.description}
                    onChange={(e) =>
                      setCatForm((p) => (p ? { ...p, description: e.target.value } : p))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#38493F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={catForm.active}
                  onChange={(e) =>
                    setCatForm((p) => (p ? { ...p, active: e.target.checked } : p))
                  }
                  className="accent-[#173B2A]"
                />
                Active (visible on public website)
              </label>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6DEC8]">
                <button
                  type="button"
                  onClick={() => setCatForm(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Category
                </button>
              </div>
            </form>
          )}

          {categories.length === 0 ? (
            <div className="bg-white border border-[#E6DEC8] rounded-2xl p-10 text-center space-y-2">
              <p className="font-display text-2xl text-[#173B2A]">No categories in Firestore yet</p>
              <p className="text-sm text-[#526056]">
                Click “Import 20 Categories &amp; 33 Verified Duas” above to initialize them.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#FAF7F0] border border-[#E6DEC8] text-[#173B2A]">
                      <DuaCategoryIcon iconKey={cat.iconKey} className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#68766C]">
                      #{cat.sortOrder} · {cat.active ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-display text-xl font-semibold text-[#173B2A]">
                      {cat.name}
                    </h4>
                    {cat.urduSubtitle && (
                      <p className="text-xs text-[#875A0F] mt-0.5">{cat.urduSubtitle}</p>
                    )}
                    {cat.description && (
                      <p className="text-xs text-[#526056] mt-1.5 leading-relaxed">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="mt-auto pt-3 border-t border-[#E6DEC8] flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCatForm({ ...cat })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          kind: 'categories',
                          id: cat.id,
                          label: cat.name,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirm Delete Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-[#0E261B]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DEC8] rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#173B2A]">Confirm Deletion</h3>
            <p className="text-sm text-[#526056] leading-relaxed">
              Permanently remove <strong className="text-[#1C2921]">{pendingDelete.label}</strong>?
              This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#8A2424] rounded-lg hover:bg-[#6E1C1C] cursor-pointer"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
