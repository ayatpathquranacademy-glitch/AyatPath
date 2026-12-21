import React, { useState } from 'react';
import { Loader2, Mail, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, formatFirestoreDate } from '../../lib/validation';
import {
  CourseItem,
  DAYS_OF_WEEK,
  DayOfWeek,
  ENROLLMENT_STATUS_LABELS,
  EnrollmentRecord,
  EnrollmentStatus,
  GENDER_OPTIONS,
  GenderOption,
} from '../../types/academy';

interface EnrollmentModalProps {
  record: EnrollmentRecord;
  courses: CourseItem[];
  onClose: () => void;
  onSave: (updates: {
    studentName: string;
    parentName: string;
    age: number;
    gender: GenderOption;
    country: string;
    city: string;
    whatsappNumber: string;
    email: string;
    courseId: string;
    courseTitle: string;
    preferredTiming: string;
    preferredDays: DayOfWeek[];
    previousExperience: string;
    message: string;
    status: EnrollmentStatus;
    adminNotes: string;
  }) => Promise<void>;
}

export const EnrollmentModal: React.FC<EnrollmentModalProps> = ({
  record,
  courses,
  onClose,
  onSave,
}) => {
  const [studentName, setStudentName] = useState(record.studentName);
  const [parentName, setParentName] = useState(record.parentName);
  const [age, setAge] = useState(String(record.age));
  const [gender, setGender] = useState<GenderOption>(record.gender);
  const [country, setCountry] = useState(record.country);
  const [city, setCity] = useState(record.city);
  const [whatsappNumber, setWhatsappNumber] = useState(record.whatsappNumber);
  const [email, setEmail] = useState(record.email);
  const [courseId, setCourseId] = useState(record.courseId);
  const [preferredTiming, setPreferredTiming] = useState(record.preferredTiming);
  const [preferredDays, setPreferredDays] = useState<DayOfWeek[]>(record.preferredDays);
  const [previousExperience, setPreviousExperience] = useState(record.previousExperience);
  const [message, setMessage] = useState(record.message);
  const [status, setStatus] = useState<EnrollmentStatus>(record.status);
  const [adminNotes, setAdminNotes] = useState(record.adminNotes);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleDay = (day: DayOfWeek) => {
    setPreferredDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAge = Number(age);
    if (!studentName.trim() || studentName.trim().length < 2) {
      setError('Student full name is required.');
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 3 || parsedAge > 100) {
      setError('Age must be an integer between 3 and 100.');
      return;
    }
    if (preferredDays.length < 1) {
      setError('Select at least one preferred day.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (!/^[+0-9 ()\-]{6,30}$/.test(whatsappNumber.trim())) {
      setError('Enter a valid WhatsApp number.');
      return;
    }

    const chosenCourse = courses.find((c) => c.id === courseId);
    const courseTitle = chosenCourse?.title ?? record.courseTitle;

    setSaving(true);
    try {
      await onSave({
        studentName,
        parentName,
        age: parsedAge,
        gender,
        country,
        city,
        whatsappNumber,
        email,
        courseId,
        courseTitle,
        preferredTiming,
        preferredDays,
        previousExperience,
        message,
        status,
        adminNotes,
      });
      onClose();
    } catch (err) {
      console.error('Failed to update enrollment:', err);
      setError('Unable to save changes. Please verify fields match validation rules.');
    } finally {
      setSaving(false);
    }
  };

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Assalamu Alaikum, regarding enrollment ${record.enrollmentId} for ${studentName} at AyatPath Quran Academy.`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E261B]/60 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enrollment-modal-title"
    >
      <div className="bg-white border border-[#E6DEC8] rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-[#E6DEC8] px-6 py-4 flex items-center justify-between gap-4 z-10">
          <div>
            <p className="font-mono text-xs text-[#875A0F] tabular-nums">
              {record.enrollmentId} · Submitted {formatFirestoreDate(record.createdAt)}
            </p>
            <h2
              id="enrollment-modal-title"
              className="font-display text-2xl font-bold text-[#173B2A]"
            >
              Manage Student Enrollment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg border border-[#E6DEC8] flex items-center justify-center text-[#526056] hover:bg-[#FAF7F0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-lg bg-[#FDF2F2] border border-[#E5B8B8] text-[#8A2424] text-sm">
              {error}
            </div>
          )}

          {/* Quick Contact Links */}
          <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-[#E6DEC8]">
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#173B2A] bg-[#EAF3EE] border border-[#BFD5C7] rounded-lg hover:bg-[#DDEBE3]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Open WhatsApp
              </a>
            )}
            <a
              href={`mailto:${email}?subject=${encodeURIComponent(`AyatPath Enrollment ${record.enrollmentId}`)}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE]"
            >
              <Mail className="w-3.5 h-3.5" />
              Email Applicant
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Application Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EnrollmentStatus)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              >
                {(Object.keys(ENROLLMENT_STATUS_LABELS) as EnrollmentStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {ENROLLMENT_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">Course</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Student Full Name
              </label>
              <input
                type="text"
                maxLength={100}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                Parent / Guardian Name
              </label>
              <input
                type="text"
                maxLength={100}
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">Age</label>
              <input
                type="number"
                min={3}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as GenderOption)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">Country</label>
              <input
                type="text"
                maxLength={80}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">City</label>
              <input
                type="text"
                maxLength={80}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">
                WhatsApp Number
              </label>
              <input
                type="tel"
                maxLength={30}
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#38493F] mb-1">Email</label>
              <input
                type="email"
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#38493F] mb-1">
              Preferred Timing
            </label>
            <input
              type="text"
              maxLength={100}
              value={preferredTiming}
              onChange={(e) => setPreferredTiming(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#38493F] mb-1.5">Preferred Days</p>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const active = preferredDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                      active
                        ? 'bg-[#173B2A] text-white border-[#173B2A]'
                        : 'bg-[#FCFBF7] text-[#38493F] border-[#D4C8AA]'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#38493F] mb-1">
              Previous Quran Experience
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={previousExperience}
              onChange={(e) => setPreviousExperience(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#38493F] mb-1">
              Applicant Message
            </label>
            <textarea
              rows={2}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#875A0F] mb-1">
              Internal Admin Notes (Private)
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Assigned teacher, agreed tuition, trial session notes..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#C48E24]/60 bg-[#FDFBF5]"
            />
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
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
