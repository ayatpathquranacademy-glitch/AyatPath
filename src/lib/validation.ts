import {
  BLUEPRINT_LIMITS,
  ContactSettings,
  CourseItem,
  EnrollmentFormInput,
  EnrollmentRecord,
} from '../types/academy';

/**
 * Generates a unique enrollment reference matching ^AP-[0-9]{8}-[A-Z0-9]{6}$
 */
export function generateEnrollmentId(): string {
  const now = new Date();
  const y = String(now.getUTCFullYear());
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `AP-${y}${m}${d}-${suffix}`;
}

export function cleanText(value: string, maxLength: number): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

export function cleanMultilineText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateEnrollmentForm(
  input: EnrollmentFormInput
): Record<string, string> {
  const errors: Record<string, string> = {};
  const lim = BLUEPRINT_LIMITS.enrollment;

  const studentName = input.studentName.trim();
  if (studentName.length < lim.studentNameMin || studentName.length > lim.studentNameMax) {
    errors.studentName = `Please enter the student's full name (${lim.studentNameMin}–${lim.studentNameMax} characters).`;
  }

  const parentName = input.parentName.trim();
  if (parentName.length > lim.parentNameMax) {
    errors.parentName = `Parent or guardian name must be ${lim.parentNameMax} characters or fewer.`;
  }

  const ageNum = Number(input.age);
  if (!input.age.trim() || !Number.isInteger(ageNum) || ageNum < lim.ageMin || ageNum > lim.ageMax) {
    errors.age = `Please enter a valid age between ${lim.ageMin} and ${lim.ageMax}.`;
  }

  const country = input.country.trim();
  if (country.length < lim.countryMin || country.length > lim.countryMax) {
    errors.country = 'Please enter the country of residence.';
  }

  const city = input.city.trim();
  if (city.length < lim.cityMin || city.length > lim.cityMax) {
    errors.city = 'Please enter the city of residence.';
  }

  const phone = input.whatsappNumber.trim();
  if (!lim.phonePattern.test(phone)) {
    errors.whatsappNumber = 'Please enter a valid WhatsApp number (include country code, e.g. +44 7700 900077).';
  }

  const email = input.email.trim();
  if (email.length < lim.emailMin || email.length > lim.emailMax || !lim.emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.courseId || !lim.courseIdPattern.test(input.courseId)) {
    errors.courseId = 'Please select a course.';
  }

  const timing = input.preferredTiming.trim();
  if (timing.length < lim.preferredTimingMin || timing.length > lim.preferredTimingMax) {
    errors.preferredTiming = 'Please enter your preferred class time and time zone.';
  }

  if (input.preferredDays.length < 1 || input.preferredDays.length > 7) {
    errors.preferredDays = 'Please choose at least one preferred day.';
  }

  if (input.previousExperience.trim().length > lim.previousExperienceMax) {
    errors.previousExperience = `Keep previous experience under ${lim.previousExperienceMax} characters.`;
  }

  if (input.message.trim().length > lim.messageMax) {
    errors.message = `Keep additional message under ${lim.messageMax} characters.`;
  }

  return errors;
}

export function validateContactForm(input: {
  senderName: string;
  email: string;
  whatsappNumber: string;
  subject: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const msgLim = BLUEPRINT_LIMITS.contactMessage;
  const enLim = BLUEPRINT_LIMITS.enrollment;

  const senderName = input.senderName.trim();
  if (senderName.length < msgLim.senderNameMin || senderName.length > msgLim.senderNameMax) {
    errors.senderName = 'Please enter your name.';
  }

  const email = input.email.trim();
  if (email.length < enLim.emailMin || email.length > enLim.emailMax || !enLim.emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phone = input.whatsappNumber.trim();
  if (phone.length > 0 && !enLim.phonePattern.test(phone)) {
    errors.whatsappNumber = 'Please enter a valid phone/WhatsApp number or leave it blank.';
  }

  const subject = input.subject.trim();
  if (subject.length < msgLim.subjectMin || subject.length > msgLim.subjectMax) {
    errors.subject = 'Please add a short subject line.';
  }

  const message = input.message.trim();
  if (message.length < msgLim.messageMin || message.length > msgLim.messageMax) {
    errors.message = `Please write a message (${msgLim.messageMin}–${msgLim.messageMax} characters).`;
  }

  return errors;
}

export function validateCourseInput(course: {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  benefits: string[];
  suitableFor: string;
  feeLabel: string;
  scheduleLabel: string;
  sortOrder: number;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const lim = BLUEPRINT_LIMITS.course;

  if (!/^[a-zA-Z0-9_\-]{2,64}$/.test(course.id.trim())) {
    errors.id = 'Course ID slug must be 2–64 letters, numbers, dashes, or underscores.';
  }
  if (course.title.trim().length < lim.titleMin || course.title.trim().length > lim.titleMax) {
    errors.title = `Title must be ${lim.titleMin}–${lim.titleMax} characters.`;
  }
  if (
    course.shortTitle.trim().length < lim.shortTitleMin ||
    course.shortTitle.trim().length > lim.shortTitleMax
  ) {
    errors.shortTitle = `Short title must be ${lim.shortTitleMin}–${lim.shortTitleMax} characters.`;
  }
  if (
    course.description.trim().length < lim.descriptionMin ||
    course.description.trim().length > lim.descriptionMax
  ) {
    errors.description = `Description must be ${lim.descriptionMin}–${lim.descriptionMax} characters.`;
  }
  const cleanBenefits = course.benefits.map((b) => b.trim()).filter(Boolean);
  if (cleanBenefits.length < lim.benefitsMin || cleanBenefits.length > lim.benefitsMax) {
    errors.benefits = `Provide between ${lim.benefitsMin} and ${lim.benefitsMax} learning benefits.`;
  }
  if (
    course.suitableFor.trim().length < lim.suitableForMin ||
    course.suitableFor.trim().length > lim.suitableForMax
  ) {
    errors.suitableFor = `Suitable students note must be ${lim.suitableForMin}–${lim.suitableForMax} characters.`;
  }
  if (course.feeLabel.trim().length > lim.feeLabelMax) {
    errors.feeLabel = `Fee note must be ${lim.feeLabelMax} characters or fewer.`;
  }
  if (course.scheduleLabel.trim().length > lim.scheduleLabelMax) {
    errors.scheduleLabel = `Schedule note must be ${lim.scheduleLabelMax} characters or fewer.`;
  }
  if (
    !Number.isFinite(course.sortOrder) ||
    course.sortOrder < lim.sortOrderMin ||
    course.sortOrder > lim.sortOrderMax
  ) {
    errors.sortOrder = `Sort order must be between ${lim.sortOrderMin} and ${lim.sortOrderMax}.`;
  }

  return errors;
}

export function validateSettingsInput(settings: ContactSettings): Record<string, string> {
  const errors: Record<string, string> = {};
  const enLim = BLUEPRINT_LIMITS.enrollment;
  const sLim = BLUEPRINT_LIMITS.settings;

  const email = settings.email.trim();
  if (email.length > 0 && !enLim.emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address or leave blank.';
  }

  const phone = settings.whatsappNumber.trim();
  if (phone.length > 0 && !enLim.phonePattern.test(phone)) {
    errors.whatsappNumber = 'Please enter a valid WhatsApp number with country code or leave blank.';
  }

  if (settings.academyLocationText.trim().length < sLim.academyLocationTextMin) {
    errors.academyLocationText = 'Please describe the worldwide online academy availability.';
  }

  for (const key of ['facebookUrl', 'instagramUrl', 'youtubeUrl'] as const) {
    const val = settings[key].trim();
    if (val.length > 0 && !val.startsWith('https://')) {
      errors[key] = 'URL must start with https:// or be left blank.';
    }
  }

  return errors;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function formatFirestoreDate(value?: { toDate?: () => Date } | null): string {
  if (!value || typeof value.toDate !== 'function') return '—';
  return value.toDate().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportEnrollmentsCsv(rows: EnrollmentRecord[]): void {
  const headers = [
    'Enrollment ID',
    'Status',
    'Student Full Name',
    'Parent / Guardian Name',
    'Age',
    'Gender',
    'Country',
    'City',
    'WhatsApp Number',
    'Email Address',
    'Course',
    'Preferred Timing',
    'Preferred Days',
    'Previous Experience',
    'Additional Message',
    'Admin Notes',
    'Submitted Date',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.enrollmentId,
        r.status,
        r.studentName,
        r.parentName,
        r.age,
        r.gender,
        r.country,
        r.city,
        r.whatsappNumber,
        r.email,
        r.courseTitle,
        r.preferredTiming,
        r.preferredDays.join('; '),
        r.previousExperience,
        r.message,
        r.adminNotes,
        formatFirestoreDate(r.createdAt),
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `ayatpath-enrollments-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function sortCourses(courses: CourseItem[]): CourseItem[] {
  return [...courses].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}
