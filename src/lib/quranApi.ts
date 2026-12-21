/**
 * Client for Al-Quran Cloud API (https://alquran.cloud/api)
 * Provides authentic Uthmani Quran script, Sahih International English translation,
 * Fateh Muhammad Jalandhry Urdu translation, and verified ayah-by-ayah recitation audio.
 * Source attribution is displayed in the Quran Reader & Ayah of the Day interfaces.
 */

export interface ReciterOption {
  id: string;
  name: string;
  arabicName: string;
  description: string;
  bitrate: 64 | 128;
}

// Verified HTTP 200 OK editions tested against cdn.islamic.network
export const VERIFIED_RECITERS: ReciterOption[] = [
  {
    id: 'ar.husary',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    description: 'Clear, measured recitation ideal for Tajweed learners',
    bitrate: 128,
  },
  {
    id: 'ar.alafasy',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    description: 'Melodious and widely cherished recitation',
    bitrate: 128,
  },
  {
    id: 'ar.minshawi',
    name: 'Mohamed Siddiq Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    description: 'Reflective classical Murattal recitation',
    bitrate: 128,
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'Abdul Basit Abdus Samad',
    arabicName: 'عبد الباسط عبد الصمد',
    description: 'Traditional Murattal recitation',
    bitrate: 64,
  },
];

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface QuranAyah {
  number: number; // Global ayah index (1..6236)
  numberInSurah: number;
  arabicText: string;
  englishText: string;
  urduText: string;
  audioUrl: string;
  juz: number;
  page: number;
}

export interface SurahBundle {
  meta: SurahMeta;
  reciterId: string;
  ayahs: QuranAyah[];
}

export interface SingleAyahBundle {
  surah: SurahMeta;
  ayah: QuranAyah;
  reciterId: string;
}

const API_BASE = 'https://api.alquran.cloud/v1';

let cachedSurahs: SurahMeta[] | null = null;
const surahCache = new Map<string, SurahBundle>();
const ayahCache = new Map<string, SingleAyahBundle>();

function stripBom(text: string): string {
  return text.replace(/^\uFEFF/, '');
}

function getCanonicalAudioUrl(globalAyahNumber: number, reciterId: string, apiAudio?: string): string {
  if (apiAudio && apiAudio.startsWith('https://')) {
    return apiAudio;
  }
  const reciter = VERIFIED_RECITERS.find((r) => r.id === reciterId);
  const bitrate = reciter?.bitrate ?? 128;
  return `https://cdn.islamic.network/quran/audio/${bitrate}/${reciterId}/${globalAyahNumber}.mp3`;
}

export async function fetchAllSurahs(): Promise<SurahMeta[]> {
  if (cachedSurahs) return cachedSurahs;
  const res = await fetch(`${API_BASE}/surah`);
  if (!res.ok) {
    throw new Error('Unable to load the Surah directory right now.');
  }
  const json = await res.json();
  if (!json?.data || !Array.isArray(json.data)) {
    throw new Error('Unexpected response from Quran library service.');
  }
  cachedSurahs = json.data.map((s: Record<string, unknown>) => ({
    number: Number(s.number),
    name: String(s.name ?? ''),
    englishName: String(s.englishName ?? ''),
    englishNameTranslation: String(s.englishNameTranslation ?? ''),
    numberOfAyahs: Number(s.numberOfAyahs ?? 0),
    revelationType: s.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
  }));
  return cachedSurahs!;
}

export async function fetchSurahBundle(
  surahNumber: number,
  reciterId = 'ar.husary'
): Promise<SurahBundle> {
  const key = `${surahNumber}:${reciterId}`;
  const hit = surahCache.get(key);
  if (hit) return hit;

  const editions = `quran-uthmani,en.sahih,ur.jalandhry,${reciterId}`;
  const res = await fetch(`${API_BASE}/surah/${surahNumber}/editions/${editions}`);
  if (!res.ok) {
    throw new Error(`Unable to load Surah ${surahNumber}. Please check your connection.`);
  }
  const json = await res.json();
  const data = json?.data;
  if (!Array.isArray(data) || data.length < 4) {
    throw new Error('Incomplete Quran edition data received.');
  }

  const [arEd, enEd, urEd, audioEd] = data;
  const meta: SurahMeta = {
    number: Number(arEd.number),
    name: String(arEd.name ?? ''),
    englishName: String(arEd.englishName ?? ''),
    englishNameTranslation: String(arEd.englishNameTranslation ?? ''),
    numberOfAyahs: Number(arEd.numberOfAyahs ?? arEd.ayahs?.length ?? 0),
    revelationType: arEd.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
  };

  const ayahs: QuranAyah[] = (arEd.ayahs ?? []).map(
    (arAyah: Record<string, unknown>, idx: number) => {
      const globalNum = Number(arAyah.number);
      const apiAudio =
        typeof audioEd?.ayahs?.[idx]?.audio === 'string'
          ? audioEd.ayahs[idx].audio
          : undefined;
      return {
        number: globalNum,
        numberInSurah: Number(arAyah.numberInSurah ?? idx + 1),
        arabicText: stripBom(String(arAyah.text ?? '')),
        englishText: String(enEd?.ayahs?.[idx]?.text ?? ''),
        urduText: String(urEd?.ayahs?.[idx]?.text ?? ''),
        audioUrl: getCanonicalAudioUrl(globalNum, reciterId, apiAudio),
        juz: Number(arAyah.juz ?? 1),
        page: Number(arAyah.page ?? 1),
      };
    }
  );

  const bundle: SurahBundle = { meta, reciterId, ayahs };
  surahCache.set(key, bundle);
  return bundle;
}

export async function fetchSingleAyahBundle(
  surahNumber: number,
  ayahNumber: number,
  reciterId = 'ar.husary'
): Promise<SingleAyahBundle> {
  const key = `${surahNumber}:${ayahNumber}:${reciterId}`;
  const hit = ayahCache.get(key);
  if (hit) return hit;

  const editions = `quran-uthmani,en.sahih,ur.jalandhry,${reciterId}`;
  const res = await fetch(`${API_BASE}/ayah/${surahNumber}:${ayahNumber}/editions/${editions}`);
  if (!res.ok) {
    throw new Error(`Unable to load Ayah ${surahNumber}:${ayahNumber}.`);
  }
  const json = await res.json();
  const data = json?.data;
  if (!Array.isArray(data) || data.length < 4) {
    throw new Error('Incomplete Ayah edition data received.');
  }

  const [arEd, enEd, urEd, audioEd] = data;
  const globalNum = Number(arEd.number);
  const surah: SurahMeta = {
    number: Number(arEd.surah?.number ?? surahNumber),
    name: String(arEd.surah?.name ?? ''),
    englishName: String(arEd.surah?.englishName ?? ''),
    englishNameTranslation: String(arEd.surah?.englishNameTranslation ?? ''),
    numberOfAyahs: Number(arEd.surah?.numberOfAyahs ?? 0),
    revelationType: arEd.surah?.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
  };

  const ayah: QuranAyah = {
    number: globalNum,
    numberInSurah: Number(arEd.numberInSurah ?? ayahNumber),
    arabicText: stripBom(String(arEd.text ?? '')),
    englishText: String(enEd?.text ?? ''),
    urduText: String(urEd?.text ?? ''),
    audioUrl: getCanonicalAudioUrl(
      globalNum,
      reciterId,
      typeof audioEd?.audio === 'string' ? audioEd.audio : undefined
    ),
    juz: Number(arEd.juz ?? 1),
    page: Number(arEd.page ?? 1),
  };

  const bundle: SingleAyahBundle = { surah, ayah, reciterId };
  ayahCache.set(key, bundle);
  return bundle;
}
