import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';
import {
  OFFICIAL_WHATSAPP_MESSAGE,
  OFFICIAL_WHATSAPP_NUMBER,
  resolveOfficialEmail,
} from '../data/defaults';
import { submitEnrollment } from '../lib/academyService';
import { buildWhatsAppUrl, validateEnrollmentForm } from '../lib/validation';
import {
  ContactSettings,
  CourseItem,
  DAYS_OF_WEEK,
  DayOfWeek,
  EnrollmentFormInput,
  GENDER_OPTIONS,
  GenderOption,
  PageRoute,
} from '../types/academy';

interface EnrollPageProps {
  courses: CourseItem[];
  settings?: ContactSettings;
  preselectedCourseId?: string;
  onNavigate: (page: PageRoute) => void;
}

const INITIAL_FORM = (defaultCourseId: string): EnrollmentFormInput => ({
  studentName: '',
  parentName: '',
  age: '',
  gender: 'Male',
  country: '',
  city: '',
  whatsappNumber: '',
  email: '',
  courseId: defaultCourseId,
  preferredTiming: '',
  preferredDays: ['Monday', 'Wednesday', 'Friday'],
  previousExperience: '',
  message: '',
});

export const EnrollPage: React.FC<EnrollPageProps> = ({
  courses,
  settings,
  preselectedCourseId,
  onNavigate,
}) => {
  const defaultCourse = preselectedCourseId || courses[0]?.id || 'quran-reading';
  const [form, setForm] = useState<EnrollmentFormInput>(() => INITIAL_FORM(defaultCourse));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (preselectedCourseId) {
      setForm((prev) => ({ ...prev, courseId: preselectedCourseId }));
    }
  }, [preselectedCourseId]);

  useEffect(() => {
    if (!preselectedCourseId && courses.length > 0) {
      setForm((prev) =>
        courses.some((c) => c.id === prev.courseId) ? prev : { ...prev, courseId: courses[0].id }
      );
    }
  }, [courses, preselectedCourseId]);

  const updateField = <K extends keyof EnrollmentFormInput>(
    key: K,
    value: EnrollmentFormInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleDay = (day: DayOfWeek) => {
    const exists = form.preferredDays.includes(day);
    const nextDays = exists
      ? form.preferredDays.filter((d) => d !== day)
      : [...form.preferredDays, day];
    updateField('preferredDays', nextDays);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateEnrollmentForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const selectedCourse = courses.find((c) => c.id === form.courseId);
    const courseTitle = selectedCourse?.title ?? 'Quran Studies';

    setSubmitting(true);
    try {
      const enrollmentId = await submitEnrollment(form, courseTitle);
      setConfirmedId(enrollmentId);
      setForm(INITIAL_FORM(defaultCourse));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Enrollment submission failed:', err);
      setSubmitError(
        'We could not save your enrollment right now. Please check your internet connection and verify all fields before trying again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = async () => {
    if (!confirmedId) return;
    try {
      await navigator.clipboard.writeText(confirmedId);
      setCopied('copied');
      setTimeout(() => setCopied('idle'), 2000);
    } catch {
      setCopied('failed');
      setTimeout(() => setCopied('idle'), 3000);
    }
  };

  if (confirmedId) {
    const activeEmail = resolveOfficialEmail(settings?.email);
    const whatsappHref = buildWhatsAppUrl(
      settings?.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER,
      `${settings?.whatsappMessage || OFFICIAL_WHATSAPP_MESSAGE} My Enrollment ID is ${confirmedId}.`
    );

    return (
      <section className="bg-[#FAF7F0] min-h-[70vh] py-16 sm:py-24 px-4 sm:px-6 fade-enter">
        <div className="max-w-xl mx-auto bg-white border border-[#E6DEC8] rounded-2xl p-8 sm:p-12 text-center">
          <div className="w-14 h-14 rounded-full bg-[#EAF3EE] text-[#173B2A] flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173B2A] mb-3">
            Enrollment Application Received
          </h1>
          <p className="text-sm sm:text-base text-[#526056] leading-relaxed mb-7">
            Thank you for choosing AyatPath Quran Academy! For further assistance, you can
            connect with us through WhatsApp.
          </p>

          <div className="bg-[#FAF7F0] border border-[#C48E24]/50 rounded-xl p-5 mb-6">
            <p className="text-xs text-[#68766C] mb-1.5">Your Unique Enrollment Reference ID</p>
            <p className="font-mono text-2xl font-medium text-[#173B2A] tracking-wide tabular-nums">
              {confirmedId}
            </p>
            <button
              type="button"
              onClick={handleCopyId}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#875A0F] hover:text-[#173B2A] transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied === 'copied'
                ? 'Copied to clipboard'
                : copied === 'failed'
                  ? 'Copy blocked — select ID above'
                  : 'Copy Reference ID'}
            </button>
          </div>

          <div className="space-y-3 mb-6">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#25D366] rounded-lg hover:bg-[#1EBE5D] transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" />
              Connect on WhatsApp
            </a>
            <a
              href={`mailto:${activeEmail}?subject=${encodeURIComponent(`Enrollment Inquiry ${confirmedId}`)}`}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#C48E24]/60 rounded-lg hover:bg-[#FDF6E7] transition-colors"
            >
              <Mail className="w-4 h-4" />
              Send Us an Email ({activeEmail})
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setConfirmedId(null)}
              className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE] transition-colors cursor-pointer"
            >
              Submit Another Application
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="fade-enter">
      {/* Header */}
      <section className="bg-[#173B2A] text-[#FCFBF7] islamic-lattice-dark border-b border-[#C48E24]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <p className="text-sm font-medium text-[#E8D8B2] mb-2">Student Admissions</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
            Student Enrollment Form
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#D9D2C2] leading-relaxed max-w-2xl">
            Complete the form below to apply for online classes at AyatPath Quran Academy. Your
            information is stored privately and reviewed exclusively by authorized academy
            administrators.
          </p>
        </div>
      </section>

      {/* Form Body */}
      <section className="bg-[#FAF7F0] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-10 space-y-8"
          >
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 rounded-xl bg-[#FDF2F2] border border-[#E5B8B8] text-[#8A2424] text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Section 1: Student Details */}
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#173B2A] pb-3 border-b border-[#E6DEC8] mb-5">
                01. Student Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="studentName" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Student Full Name <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="studentName"
                    type="text"
                    required
                    maxLength={100}
                    value={form.studentName}
                    onChange={(e) => updateField('studentName', e.target.value)}
                    placeholder="e.g. Ibrahim Ahmed"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.studentName ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.studentName && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.studentName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="parentName" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Parent / Guardian Name <span className="text-xs font-normal text-[#68766C]">(optional for adults)</span>
                  </label>
                  <input
                    id="parentName"
                    type="text"
                    maxLength={100}
                    value={form.parentName}
                    onChange={(e) => updateField('parentName', e.target.value)}
                    placeholder="e.g. Tariq Ahmed"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.parentName ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.parentName && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.parentName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="age" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Age <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="age"
                    type="number"
                    required
                    min={3}
                    max={100}
                    value={form.age}
                    onChange={(e) => updateField('age', e.target.value)}
                    placeholder="e.g. 9"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white tabular-nums transition-colors ${
                      errors.age ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.age && <p className="mt-1 text-xs text-[#8A2424]">{errors.age}</p>}
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Gender <span className="text-[#8A2424]">*</span>
                  </label>
                  <select
                    id="gender"
                    value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value as GenderOption)}
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7] text-[#1C2921] focus:bg-white focus:border-[#173B2A] transition-colors"
                  >
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Country <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="country"
                    type="text"
                    required
                    maxLength={80}
                    value={form.country}
                    onChange={(e) => updateField('country', e.target.value)}
                    placeholder="e.g. United Kingdom"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.country ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.country && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.country}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    City <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="city"
                    type="text"
                    required
                    maxLength={80}
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="e.g. Birmingham"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.city ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.city && <p className="mt-1 text-xs text-[#8A2424]">{errors.city}</p>}
                </div>
              </div>
            </div>

            {/* Section 2: Contact Details */}
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#173B2A] pb-3 border-b border-[#E6DEC8] mb-5">
                02. Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="whatsappNumber" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    WhatsApp Number <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="whatsappNumber"
                    type="tel"
                    required
                    maxLength={30}
                    value={form.whatsappNumber}
                    onChange={(e) => updateField('whatsappNumber', e.target.value)}
                    placeholder="e.g. +44 7700 900077"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.whatsappNumber
                        ? 'border-[#C53030]'
                        : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.whatsappNumber && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.whatsappNumber}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Email Address <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    maxLength={120}
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="e.g. family@example.com"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.email ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#8A2424]">{errors.email}</p>}
                </div>
              </div>
            </div>

            {/* Section 3: Course & Schedule */}
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#173B2A] pb-3 border-b border-[#E6DEC8] mb-5">
                03. Course &amp; Schedule Preferences
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label htmlFor="courseId" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Course Selection <span className="text-[#8A2424]">*</span>
                  </label>
                  <select
                    id="courseId"
                    required
                    value={form.courseId}
                    onChange={(e) => updateField('courseId', e.target.value)}
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.courseId ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  >
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                  {errors.courseId && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.courseId}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="preferredTiming" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Preferred Class Timing &amp; Time Zone <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="preferredTiming"
                    type="text"
                    required
                    maxLength={100}
                    value={form.preferredTiming}
                    onChange={(e) => updateField('preferredTiming', e.target.value)}
                    placeholder="e.g. 5:00 PM – 7:00 PM GMT"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] text-[#1C2921] focus:bg-white transition-colors ${
                      errors.preferredTiming
                        ? 'border-[#C53030]'
                        : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.preferredTiming && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.preferredTiming}</p>
                  )}
                </div>
              </div>

              <fieldset className="mb-5">
                <legend className="text-sm font-medium text-[#1C2921] mb-2.5">
                  Preferred Days <span className="text-[#8A2424]">*</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((day) => {
                    const selected = form.preferredDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        aria-pressed={selected}
                        className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#173B2A] text-[#FCFBF7] border-[#173B2A]'
                            : 'bg-[#FCFBF7] text-[#38493F] border-[#D4C8AA] hover:border-[#173B2A]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                {errors.preferredDays && (
                  <p className="mt-1.5 text-xs text-[#8A2424]">{errors.preferredDays}</p>
                )}
              </fieldset>

              <div className="space-y-5">
                <div>
                  <label htmlFor="previousExperience" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Previous Quran Learning Experience
                  </label>
                  <textarea
                    id="previousExperience"
                    rows={3}
                    maxLength={500}
                    value={form.previousExperience}
                    onChange={(e) => updateField('previousExperience', e.target.value)}
                    placeholder="Share briefly if the student knows Arabic letters, Noorani Qaida, basic reading, or has prior memorization."
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7] text-[#1C2921] focus:bg-white focus:border-[#173B2A] transition-colors"
                  />
                  {errors.previousExperience && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.previousExperience}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Additional Message
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    maxLength={1000}
                    value={form.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    placeholder="Any goals, teacher preferences, or questions for the academy team."
                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7] text-[#1C2921] focus:bg-white focus:border-[#173B2A] transition-colors"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6DEC8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-2 text-xs text-[#68766C] max-w-md">
                <ShieldCheck className="w-4 h-4 text-[#173B2A] shrink-0 mt-0.5" />
                <span>
                  Your enrollment details are stored securely and are visible solely to
                  authorized AyatPath Quran Academy administrators.
                </span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Submitting Application...' : 'Submit Enrollment Application'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};
