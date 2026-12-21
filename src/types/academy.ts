import { Timestamp } from 'firebase/firestore';

export type PageRoute = 'home' | 'about' | 'courses' | 'learn' | 'enroll' | 'contact' | 'admin';

export type EnrollmentStatus = 'pending' | 'contacted' | 'approved' | 'archived';
export type MessageStatus = 'new' | 'read' | 'replied';
export type GenderOption = 'Male' | 'Female' | 'Prefer not to say';
export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const GENDER_OPTIONS: GenderOption[] = ['Male', 'Female', 'Prefer not to say'];

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  pending: 'Pending Review',
  contacted: 'Contacted',
  approved: 'Approved',
  archived: 'Archived',
};

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  new: 'New',
  read: 'Read',
  replied: 'Replied',
};

/**
 * Synchronized verbatim with firebase-blueprint.json
 */
export const BLUEPRINT_LIMITS = {
  course: {
    titleMin: 2,
    titleMax: 100,
    shortTitleMin: 2,
    shortTitleMax: 50,
    descriptionMin: 10,
    descriptionMax: 800,
    benefitsMin: 1,
    benefitsMax: 8,
    suitableForMin: 2,
    suitableForMax: 250,
    feeLabelMax: 120,
    scheduleLabelMax: 120,
    sortOrderMin: 1,
    sortOrderMax: 100,
  },
  enrollment: {
    idPattern: /^AP-[0-9]{8}-[A-Z0-9]{6}$/,
    studentNameMin: 2,
    studentNameMax: 100,
    parentNameMax: 100,
    ageMin: 3,
    ageMax: 100,
    countryMin: 2,
    countryMax: 80,
    cityMin: 2,
    cityMax: 80,
    phoneMin: 6,
    phoneMax: 30,
    phonePattern: /^[+0-9 ()\-]{6,30}$/,
    emailMin: 5,
    emailMax: 120,
    emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    courseIdPattern: /^[a-zA-Z0-9_\-]+$/,
    courseIdMax: 64,
    courseTitleMax: 120,
    preferredTimingMin: 2,
    preferredTimingMax: 100,
    previousExperienceMax: 500,
    messageMax: 1000,
    adminNotesMax: 1000,
  },
  contactMessage: {
    senderNameMin: 2,
    senderNameMax: 100,
    subjectMin: 2,
    subjectMax: 150,
    messageMin: 5,
    messageMax: 2000,
  },
  settings: {
    emailMax: 120,
    whatsappNumberMax: 30,
    whatsappMessageMax: 300,
    academyLocationTextMin: 2,
    academyLocationTextMax: 150,
    supportHoursTextMax: 150,
    urlMax: 250,
  },
} as const;

export interface CourseItem {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  benefits: string[];
  suitableFor: string;
  feeLabel: string;
  scheduleLabel: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  updatedAt?: Timestamp | null;
}

export interface EnrollmentRecord {
  id: string;
  enrollmentId: string;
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
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface EnrollmentFormInput {
  studentName: string;
  parentName: string;
  age: string;
  gender: GenderOption;
  country: string;
  city: string;
  whatsappNumber: string;
  email: string;
  courseId: string;
  preferredTiming: string;
  preferredDays: DayOfWeek[];
  previousExperience: string;
  message: string;
}

export interface ContactMessageRecord {
  id: string;
  senderName: string;
  email: string;
  whatsappNumber: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ContactSettings {
  email: string;
  whatsappNumber: string;
  whatsappMessage: string;
  academyLocationText: string;
  supportHoursText: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  updatedAt?: Timestamp | null;
}

export interface AdminRecord {
  uid: string;
  email: string;
  label: string;
  createdAt?: Timestamp | null;
}

export type LessonCategory = 'qaida' | 'tajweed';

export interface LearningLessonDoc {
  id: string;
  category: LessonCategory;
  lessonNumber: number;
  title: string;
  summary: string;
  englishExplanation: string;
  romanUrduExplanation: string;
  pronunciationGuide: string;
  arabicFocus: string;
  practiceText: string;
  audioUrl: string;
  published: boolean;
  updatedAt?: Timestamp | null;
}

export interface FeaturedAyahDoc {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  reflection: string;
  audioUrl: string;
  active: boolean;
  sortOrder: number;
  updatedAt?: Timestamp | null;
}

export interface LearningArticleDoc {
  id: string;
  categoryName: string;
  title: string;
  content: string;
  urduSummary: string;
  audioUrl: string;
  published: boolean;
  updatedAt?: Timestamp | null;
}

export interface LearningCategoryDoc {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  active: boolean;
  updatedAt?: Timestamp | null;
}
