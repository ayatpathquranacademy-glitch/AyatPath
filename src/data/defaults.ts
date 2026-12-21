import type { ContactSettings, CourseItem } from '../types/academy';

export const OFFICIAL_LOGO_PATH = '/assets/aistudio/new_logo_for_ayatpath_24a3ae10.png';
export const PRIMARY_ADMIN_EMAIL = 'leadfunnelatics10@gmail.com';
export const BRAND_NAME = 'AyatPath Quran Academy';
export const BRAND_TAGLINE = 'Your Journey Towards the Light of the Quran.';

/**
 * Default catalog displayed until administrators customize or publish courses in Firestore.
 * Intentionally omits invented fees or fixed class schedules — both are admin-configurable.
 */
export const DEFAULT_COURSES: CourseItem[] = [
  {
    id: 'quran-reading',
    title: 'Quran Reading / Recitation',
    shortTitle: 'Quran Reading',
    description:
      'Build a strong foundation in Arabic letter recognition, pronunciation, word joining, and fluent recitation of the Holy Quran from the very beginning.',
    benefits: [
      'Master Arabic alphabet articulation and vowel markings',
      'Transition smoothly from Noorani Qaida to Mushaf reading',
      'Develop steady confidence, fluency, and reading rhythm',
      'One-on-one gentle correction tailored to each learner',
    ],
    suitableFor: 'Complete beginners, young children, and adults starting fresh or refreshing their reading.',
    feeLabel: 'Fee arranged by academy upon enrollment inquiry',
    scheduleLabel: 'Flexible schedule coordinated with your time zone',
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    id: 'quran-tajweed',
    title: 'Quran with Tajweed',
    shortTitle: 'Quran with Tajweed',
    description:
      'Learn the classical rules of Tajweed—makharij, sifaat, elongation, pausing, and nasalization—so every ayah is recited accurately and beautifully.',
    benefits: [
      'Correct articulation points (Makharij) for every Arabic letter',
      'Practical mastery of Noon Sakinah, Meem Sakinah, and Madd rules',
      'Immediate live teacher feedback during recitation',
      'Preserve accurate meaning by honoring proper stopping rules',
    ],
    suitableFor: 'Students who can read Arabic text and wish to refine accuracy and beauty of recitation.',
    feeLabel: 'Fee arranged by academy upon enrollment inquiry',
    scheduleLabel: 'Flexible schedule coordinated with your time zone',
    featured: true,
    published: true,
    sortOrder: 2,
  },
  {
    id: 'hifz-memorization',
    title: 'Quran Memorization (Hifz)',
    shortTitle: 'Hifz Memorization',
    description:
      'A structured, encouraging memorization pathway balancing new daily lessons (Sabaq), recent review (Sabqi), and long-term retention (Manzil).',
    benefits: [
      'Personalized pace for full Hifz, selected Surahs, or Juz Amma',
      'Systematic revision cycle to safeguard long-term memory',
      'Tajweed accuracy reinforced alongside every memorized verse',
      'Progress check-ins shared with parents and adult learners',
    ],
    suitableFor: 'Dedicated children, teens, and adults aiming to memorize short Surahs, specific Juz, or the full Quran.',
    feeLabel: 'Fee arranged by academy upon enrollment inquiry',
    scheduleLabel: 'Flexible schedule coordinated with your time zone',
    featured: true,
    published: true,
    sortOrder: 3,
  },
  {
    id: 'basic-islamic-education',
    title: 'Basic Islamic Education',
    shortTitle: 'Islamic Education',
    description:
      'Essential Islamic foundations covering the Pillars of Islam, Articles of Faith, cleanliness, Wudu, Salah, Islamic manners (Adab), and good character.',
    benefits: [
      'Step-by-step guidance on performing Wudu and daily Salah correctly',
      'Clear understanding of core beliefs (Aqeedah) and pillars',
      'Cultivate respect, honesty, gratitude, and prophetic manners',
      'Interactive discussions appropriate for the student’s age',
    ],
    suitableFor: 'Children, youth, and families seeking practical everyday Islamic knowledge alongside Quran classes.',
    feeLabel: 'Fee arranged by academy upon enrollment inquiry',
    scheduleLabel: 'Flexible schedule coordinated with your time zone',
    featured: false,
    published: true,
    sortOrder: 4,
  },
  {
    id: 'daily-islamic-duas',
    title: 'Daily Islamic Duas',
    shortTitle: 'Daily Duas',
    description:
      'Memorize authentic Masnoon supplications for everyday life—waking up, meals, travel, entering the masjid, seeking protection, and gratitude—with meaning.',
    benefits: [
      'Memorize authentic prophetic supplications with clear pronunciation',
      'Learn the simple English meaning and daily occasion for each dua',
      'Build mindful remembrance of Allah throughout daily routines',
      'Encouraging repetition exercises designed for lasting retention',
    ],
    suitableFor: 'Young children, families, and adult learners building a habit of daily remembrance (Adhkar).',
    feeLabel: 'Fee arranged by academy upon enrollment inquiry',
    scheduleLabel: 'Flexible schedule coordinated with your time zone',
    featured: false,
    published: true,
    sortOrder: 5,
  },
  {
    id: 'islamic-stories-kids',
    title: 'Islamic Stories for Kids',
    shortTitle: 'Stories for Kids',
    description:
      'Engaging, heartwarming lessons drawn from stories of the Prophets, the Seerah, and inspiring companions to nurture love for Islam and noble character.',
    benefits: [
      'Memorable storytelling that holds young learners’ curiosity',
      'Practical moral takeaways children can apply at home and school',
      'Gentle reflection questions that encourage thoughtful speaking',
      'Fosters love for the Prophets and Islamic heritage',
    ],
    suitableFor: 'Young learners (typically ages 4–12) who thrive through warm, interactive storytelling.',
    feeLabel: 'Fee arranged by academy upon enrollment inquiry',
    scheduleLabel: 'Flexible schedule coordinated with your time zone',
    featured: false,
    published: true,
    sortOrder: 6,
  },
  {
    id: 'quran-translation',
    title: 'Quran Translation and Understanding',
    shortTitle: 'Quran Translation',
    description:
      'Move beyond reading to heartfelt comprehension by exploring word-by-word meanings, recurring Quranic vocabulary, themes, and timeless guidance.',
    benefits: [
      'Build familiarity with common Quranic Arabic vocabulary',
      'Connect verses to everyday spiritual reflection and practice',
      'Explore central themes of mercy, patience, gratitude, and ethics',
      'Calm, respectful discussion paced for thoughtful understanding',
    ],
    suitableFor: 'Teens and adults who read the Quran and seek a deeper connection with its message.',
    feeLabel: 'Fee arranged by academy upon enrollment inquiry',
    scheduleLabel: 'Flexible schedule coordinated with your time zone',
    featured: true,
    published: true,
    sortOrder: 7,
  },
];

export const OFFICIAL_EMAIL = 'info.ayatpathquranacademy@gmail.com';
export const OFFICIAL_MAILTO_URL = 'mailto:info.ayatpathquranacademy@gmail.com';
const LEGACY_PLACEHOLDER_EMAILS = new Set([
  'info@ayatpathacademy.example',
  'ayatpathquranacademy@gmail.com',
]);

export function resolveOfficialEmail(rawEmail?: string | null): string {
  const trimmed = (rawEmail ?? '').trim();
  if (!trimmed || LEGACY_PLACEHOLDER_EMAILS.has(trimmed.toLowerCase())) {
    return OFFICIAL_EMAIL;
  }
  return trimmed;
}

export const OFFICIAL_YOUTUBE_URL = 'https://www.youtube.com/@AyatPathQuranAcademy';
export const OFFICIAL_FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61595287620842';
export const OFFICIAL_INSTAGRAM_URL = 'https://www.instagram.com/learn_quran_with_ayatpath/';
export const OFFICIAL_WHATSAPP_NUMBER = '+923435423751';
export const OFFICIAL_WHATSAPP_DIRECT_URL = 'https://wa.me/923435423751';
export const OFFICIAL_WHATSAPP_MESSAGE =
  'Assalamu Alaikum! I would like to know more about AyatPath Quran Academy and its online Quran courses.';

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  email: OFFICIAL_EMAIL,
  whatsappNumber: OFFICIAL_WHATSAPP_NUMBER,
  whatsappMessage: OFFICIAL_WHATSAPP_MESSAGE,
  academyLocationText: 'Online Worldwide Academy · Serving students across global time zones',
  supportHoursText: 'Flexible response hours configured by the academy administrator',
  facebookUrl: OFFICIAL_FACEBOOK_URL,
  instagramUrl: OFFICIAL_INSTAGRAM_URL,
  youtubeUrl: OFFICIAL_YOUTUBE_URL,
};

/**
 * Clearly marked sample testimonials for demonstration until replaced by verified family reviews.
 */
export interface SampleTestimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  course: string;
  quote: string;
}

export const SAMPLE_TESTIMONIALS: SampleTestimonial[] = [
  {
    id: 'sample-1',
    name: 'Amina Rahman',
    role: 'Parent of Two Students (Sample)',
    location: 'United Kingdom',
    course: 'Quran Reading & Daily Duas',
    quote:
      'Our children look forward to every lesson. The teacher is patient, calm, and celebrates small milestones, which helped both of them build steady confidence with Arabic reading.',
  },
  {
    id: 'sample-2',
    name: 'Yusuf Al-Mansoor',
    role: 'Adult Learner (Sample)',
    location: 'Canada',
    course: 'Quran with Tajweed',
    quote:
      'Fitting Quran classes around work always felt difficult until we joined an online academy with flexible scheduling. My pronunciation and understanding of Tajweed rules have improved noticeably.',
  },
  {
    id: 'sample-3',
    name: 'Fatima Siddiqui',
    role: 'Parent (Sample)',
    location: 'Australia',
    course: 'Islamic Stories for Kids',
    quote:
      'Pairing Tajweed recitation with short stories from the Seerah keeps my daughter genuinely engaged. She loves sharing the moral lesson from each class at the dinner table.',
  },
];
