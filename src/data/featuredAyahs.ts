export interface CuratedAyahSeed {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  reflection: string;
  sortOrder: number;
}

/**
 * Authentic Surah:Ayah references paired with short educational reflections.
 * Arabic Uthmani script, English & Urdu translations, and recitation audio
 * are always loaded live from Al-Quran Cloud API (never hardcoded/invented).
 */
export const DEFAULT_FEATURED_AYAHS: CuratedAyahSeed[] = [
  {
    id: 'ayah-94-5',
    surahNumber: 94,
    ayahNumber: 5,
    reflection:
      'Even in moments that feel heavy, Allah reminds every believer that ease arrives alongside hardship—not merely distant from it.',
    sortOrder: 1,
  },
  {
    id: 'ayah-2-286',
    surahNumber: 2,
    ayahNumber: 286,
    reflection:
      'A comforting reminder that Allah’s mercy matches our capacity and invites us to turn to Him in humble supplication.',
    sortOrder: 2,
  },
  {
    id: 'ayah-13-28',
    surahNumber: 13,
    ayahNumber: 28,
    reflection:
      'Lasting tranquility enters the heart through calm, sincere remembrance of Allah and connection with His Book.',
    sortOrder: 3,
  },
  {
    id: 'ayah-39-53',
    surahNumber: 39,
    ayahNumber: 53,
    reflection:
      'The door of mercy never closes; every step back toward the Quran and sincere repentance is welcomed with hope.',
    sortOrder: 4,
  },
  {
    id: 'ayah-20-114',
    surahNumber: 20,
    ayahNumber: 114,
    reflection:
      'A short, heartfelt dua that every Quran student can keep close: asking Allah continually for beneficial knowledge.',
    sortOrder: 5,
  },
  {
    id: 'ayah-1-5',
    surahNumber: 1,
    ayahNumber: 5,
    reflection:
      'Recited in every unit of prayer, this verse anchors our worship and our daily reliance exclusively upon Allah.',
    sortOrder: 6,
  },
  {
    id: 'ayah-55-13',
    surahNumber: 55,
    ayahNumber: 13,
    reflection:
      'Surah Ar-Rahman gently repeats this invitation to notice gratitude in every breath, family blessing, and moment of guidance.',
    sortOrder: 7,
  },
];

export const HIGHLIGHTED_SURAH_NUMBERS = [1, 112, 113, 114, 108, 103, 67, 55];
