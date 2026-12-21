import React, { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { validateCourseInput } from '../../lib/validation';
import type { CourseItem } from '../../types/academy';

interface CourseEditorModalProps {
  course: CourseItem | null;
  onClose: () => void;
  onSave: (data: Omit<CourseItem, 'updatedAt'>) => Promise<void>;
}

export const CourseEditorModal: React.FC<CourseEditorModalProps> = ({
  course,
  onClose,
  onSave,
}) => {
  const isNew = !course;
  const [id, setId] = useState(course?.id ?? '');
  const [title, setTitle] = useState(course?.title ?? '');
  const [shortTitle, setShortTitle] = useState(course?.shortTitle ?? '');
  const [description, setDescription] = useState(course?.description ?? '');
  const [benefitsText, setBenefitsText] = useState((course?.benefits ?? []).join('\n'));
  const [suitableFor, setSuitableFor] = useState(course?.suitableFor ?? '');
  const [feeLabel, setFeeLabel] = useState(
    course?.feeLabel ?? 'Fee arranged by academy upon enrollment inquiry'
  );
  const [scheduleLabel, setScheduleLabel] = useState(
    course?.scheduleLabel ?? 'Flexible schedule coordinated with your time zone'
  );
  const [sortOrder, setSortOrder] = useState(String(course?.sortOrder ?? 8));
  const [featured, setFeatured] = useState(course?.featured ?? false);
  const [published, setPublished] = useState(course?.published ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    const benefits = benefitsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      id: id.trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '-'),
      title,
      shortTitle,
      description,
      benefits,
      suitableFor,
      feeLabel,
      scheduleLabel,
      sortOrder: Number(sortOrder),
      featured,
      published,
    };

    const validationErrors = validateCourseInput(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      console.error('Failed to save course:', err);
      setSaveError('Could not save course. Please check values and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E261B]/60 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
    >
      <div className="bg-white border border-[#E6DEC8] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-[#E6DEC8] px-6 py-4 flex items-center justify-between gap-4 z-10">
          <h2
            id="course-modal-title"
            className="font-display text-2xl font-bold text-[#173B2A]"
          >
            {isNew ? 'Add New Course' : 'Edit Course'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg border border-[#E6DEC8] flex items-center justify-center text-[#526056] hover:bg-[#FAF7F0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {saveError && (
            <div className="p-3.5 rounded-lg bg-[#FDF2F2] border border-[#E5B8B8] text-[#8A2424] text-sm">
              {saveError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Course Slug ID *
              </label>
              <input
                type="text"
                disabled={!isNew}
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="e.g. arabic-grammar"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7] disabled:opacity-60 font-mono"
              />
              {errors.id && <p className="mt-1 text-xs text-[#8A2424]">{errors.id}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Sort Order (1–100) *
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7] tabular-nums"
              />
              {errors.sortOrder && (
                <p className="mt-1 text-xs text-[#8A2424]">{errors.sortOrder}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Full Course Title *
              </label>
              <input
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              {errors.title && <p className="mt-1 text-xs text-[#8A2424]">{errors.title}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Short Label *
              </label>
              <input
                type="text"
                maxLength={50}
                value={shortTitle}
                onChange={(e) => setShortTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
              {errors.shortTitle && (
                <p className="mt-1 text-xs text-[#8A2424]">{errors.shortTitle}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#38493F] mb-1">
              Description *
            </label>
            <textarea
              rows={3}
              maxLength={800}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-[#8A2424]">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#38493F] mb-1">
              Learning Benefits (one per line, max 8) *
            </label>
            <textarea
              rows={4}
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
              placeholder="Master Arabic alphabet articulation&#10;Build steady fluency"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
            />
            {errors.benefits && <p className="mt-1 text-xs text-[#8A2424]">{errors.benefits}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#38493F] mb-1">
              Suitable Students *
            </label>
            <input
              type="text"
              maxLength={250}
              value={suitableFor}
              onChange={(e) => setSuitableFor(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
            />
            {errors.suitableFor && (
              <p className="mt-1 text-xs text-[#8A2424]">{errors.suitableFor}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#875A0F] mb-1">
                Configurable Fee / Tuition Note
              </label>
              <input
                type="text"
                maxLength={120}
                value={feeLabel}
                onChange={(e) => setFeeLabel(e.target.value)}
                placeholder="e.g. Arranged upon inquiry"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#C48E24]/60 bg-[#FDFBF5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#875A0F] mb-1">
                Configurable Schedule Note
              </label>
              <input
                type="text"
                maxLength={120}
                value={scheduleLabel}
                onChange={(e) => setScheduleLabel(e.target.value)}
                placeholder="e.g. Flexible days & times"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#C48E24]/60 bg-[#FDFBF5]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-[#1C2921] cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#173B2A]"
              />
              Featured on homepage
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#1C2921] cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 accent-[#173B2A]"
              />
              Published publicly
            </label>
          </div>

          <div className="pt-4 border-t border-[#E6DEC8] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isNew ? 'Create Course' : 'Save Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
