import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { DEFAULT_TEACHERS } from '../../data/teachers';
import {
  adminDeleteTeacher,
  adminFetchAllTeachers,
  adminSaveTeacher,
  adminSyncDefaultTeachers,
} from '../../lib/teachersService';
import {
  BLUEPRINT_LIMITS,
  type TeacherGender,
  type TeacherProfileDoc,
} from '../../types/academy';
import { TeacherGenderIcon } from '../OurTeachersSection';

interface TeachersPanelProps {
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
  onRefreshPublicData: () => Promise<void>;
}

function teacherSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || `teacher-${Date.now()}`;
}

export const TeachersPanel: React.FC<TeachersPanelProps> = ({
  onNotice,
  onError,
  onRefreshPublicData,
}) => {
  const [teachers, setTeachers] = useState<TeacherProfileDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Omit<TeacherProfileDoc, 'updatedAt'> | null>(null);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<TeacherProfileDoc | null>(null);

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminFetchAllTeachers();
      setTeachers(list);
    } catch {
      onError('Unable to load teacher profiles from Firestore.');
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    void loadTeachers();
  }, [loadTeachers]);

  const handleSyncDefaults = async () => {
    setSaving(true);
    try {
      await adminSyncDefaultTeachers();
      await loadTeachers();
      await onRefreshPublicData();
      onNotice('Synced the 4 official teacher profiles without duplicates.');
    } catch {
      onError('Failed to sync default teacher profiles.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    const name = form.name.trim();
    const qualification = form.qualification.trim();
    const experience = form.experience.trim();

    if (name.length < BLUEPRINT_LIMITS.teacher.nameMin) {
      onError('Teacher name must be at least 2 characters.');
      return;
    }
    if (experience.length < BLUEPRINT_LIMITS.teacher.experienceMin) {
      onError('Please enter the teacher’s teaching experience.');
      return;
    }

    const id = isEditingExisting ? form.id : teacherSlug(form.id || name);
    if (!/^[a-zA-Z0-9_\-]{2,64}$/.test(id)) {
      onError('Invalid teacher profile identifier.');
      return;
    }

    // Prevent creating duplicate records with the same normalized name
    const normName = name.toLowerCase().replace(/\s+/g, ' ');
    const duplicate = teachers.find(
      (t) => t.id !== id && t.name.trim().toLowerCase().replace(/\s+/g, ' ') === normName
    );
    if (duplicate) {
      onError(`A teacher named "${duplicate.name}" already exists. Edit the existing profile instead.`);
      return;
    }

    setSaving(true);
    try {
      await adminSaveTeacher({
        id,
        name,
        qualification,
        experience,
        gender: form.gender,
        published: form.published,
        sortOrder: form.sortOrder,
      });
      await loadTeachers();
      await onRefreshPublicData();
      setForm(null);
      setIsEditingExisting(false);
      onNotice('Teacher profile saved and updated on the public website.');
    } catch {
      onError('Could not save teacher profile. Please check all fields.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setSaving(true);
    try {
      await adminDeleteTeacher(pendingDelete.id);
      setTeachers((prev) => prev.filter((t) => t.id !== pendingDelete.id));
      await onRefreshPublicData();
      setPendingDelete(null);
      onNotice('Teacher profile removed.');
    } catch {
      onError('Could not delete teacher profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#526056]">
          Manage official educator profiles shown in the “Meet Our Qualified Teachers” section.
          No photos are used — cards display tasteful gender-specific icons only.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {teachers.length === 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSyncDefaults()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#174D36] bg-white border border-[#E99A35] rounded-lg hover:bg-[#FFF9EF] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Sync 4 Official Teachers
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsEditingExisting(false);
              setForm({
                id: '',
                name: '',
                qualification: '',
                experience: '',
                gender: 'male',
                published: true,
                sortOrder: Math.min(teachers.length + 1, 100),
              });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#174D36] rounded-lg hover:bg-[#1F4B36] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Teacher
          </button>
        </div>
      </div>

      {/* Add / Edit Form */}
      {form && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E99A35] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#E6DEC8] pb-3">
            <h3 className="font-display text-2xl font-bold text-[#174D36]">
              {isEditingExisting ? 'Edit Teacher Profile' : 'Add Teacher Profile'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setForm(null);
                setIsEditingExisting(false);
              }}
              className="text-xs font-semibold text-[#526056] hover:text-[#174D36] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Full Name &amp; Title *
              </label>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.teacher.nameMax}
                value={form.name}
                onChange={(e) => setForm((p) => (p ? { ...p, name: e.target.value } : p))}
                placeholder="e.g., Hafiz o Alim ..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Gender Icon *
              </label>
              <select
                value={form.gender}
                onChange={(e) =>
                  setForm((p) => (p ? { ...p, gender: e.target.value as TeacherGender } : p))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              >
                <option value="male">Male Profile Icon</option>
                <option value="female">Female Profile Icon</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Display Order (1–100)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((p) => (p ? { ...p, sortOrder: Number(e.target.value) || 1 } : p))
                }
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Qualification (optional — leave blank if none listed)
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.teacher.qualificationMax}
                value={form.qualification}
                onChange={(e) =>
                  setForm((p) => (p ? { ...p, qualification: e.target.value } : p))
                }
                placeholder="e.g., Master's in Shahadat-ul-Alamiyah"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Teaching Experience *
              </label>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.teacher.experienceMax}
                value={form.experience}
                onChange={(e) =>
                  setForm((p) => (p ? { ...p, experience: e.target.value } : p))
                }
                placeholder="e.g., Approximately 5 years, including international teaching experience"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#38493F] cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) =>
                setForm((p) => (p ? { ...p, published: e.target.checked } : p))
              }
              className="accent-[#174D36]"
            />
            Published on public website
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E6DEC8]">
            <button
              type="button"
              onClick={() => {
                setForm(null);
                setIsEditingExisting(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#174D36] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Teacher Profile
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="bg-white border border-[#E6DEC8] rounded-xl p-12 flex flex-col items-center text-[#526056]">
          <Loader2 className="w-6 h-6 animate-spin mb-2 text-[#174D36]" />
          <p className="text-sm">Loading teacher profiles…</p>
        </div>
      ) : teachers.length === 0 ? (
        <div className="bg-white border border-[#E6DEC8] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-2xl text-[#174D36]">
            No custom teacher records stored in Firestore yet
          </p>
          <p className="text-sm text-[#526056] max-w-lg mx-auto">
            The public website is currently showing the {DEFAULT_TEACHERS.length} official
            AyatPath teachers. Click “Sync 4 Official Teachers” to manage them directly from this
            dashboard without creating duplicates.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {teachers.map((teacher) => (
            <div
              key={teacher.id}
              className="bg-white border border-[#E6DEC8] rounded-xl p-5 flex items-start gap-4"
            >
              <TeacherGenderIcon gender={teacher.gender} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#68766C]">
                  <span className="font-mono tabular-nums">
                    #{teacher.sortOrder} · {teacher.gender === 'female' ? 'Female' : 'Male'}
                  </span>
                  <span className={teacher.published ? 'text-[#175B37] font-semibold' : ''}>
                    {teacher.published ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <h4 className="font-display text-xl font-bold text-[#174D36] mt-1 leading-snug">
                  {teacher.name}
                </h4>
                {teacher.qualification && (
                  <p className="text-xs text-[#38493F] mt-1">
                    <strong>Qualification:</strong> {teacher.qualification}
                  </p>
                )}
                <p className="text-xs text-[#526056] mt-1">
                  <strong>Experience:</strong> {teacher.experience}
                </p>

                <div className="mt-4 pt-3 border-t border-[#E6DEC8] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingExisting(true);
                      setForm({ ...teacher });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#174D36] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(teacher)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-[#0E261B]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DEC8] rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#174D36]">Confirm Deletion</h3>
            <p className="text-sm text-[#526056] leading-relaxed">
              Permanently remove <strong className="text-[#1C2921]">{pendingDelete.name}</strong>?
              This action cannot be undone.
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
