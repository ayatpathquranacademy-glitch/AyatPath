import type { TeacherProfileDoc } from '../types/academy';

/**
 * Official AyatPath Quran Academy teacher profiles.
 * Contains strictly the verified details provided by academy leadership —
 * no photographs, no invented universities, certificates, or extra experience.
 */
export const DEFAULT_TEACHERS: Omit<TeacherProfileDoc, 'updatedAt'>[] = [
  {
    id: 'aftab-ahmed-mughal',
    name: 'Hafiz o Alim Aftab Ahmed Mughal',
    qualification: "Master's in Islamic Studies (Shahadat-ul-Alamiyah)",
    experience: 'Approximately 15 years, including international teaching experience',
    gender: 'male',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'azra-asad',
    name: 'Hafiza Alima Azra Asad',
    qualification: "Master's in Shahadat-ul-Alamiyah",
    experience: 'Approximately 5 years, including international teaching experience',
    gender: 'female',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'kiran-akbar',
    name: 'Hafiza Alima Muftiya Kiran Akbar',
    qualification: "Master's in Shahadat-ul-Alamiyah",
    experience: 'Approximately 6 years, including international teaching experience',
    gender: 'female',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'sami-mughal',
    name: 'Hafiz Sami Mughal',
    qualification: '',
    experience: 'Approximately 3 years',
    gender: 'male',
    published: true,
    sortOrder: 4,
  },
];

/**
 * Deduplicates teacher records by ID or normalized name to prevent duplicate entries.
 */
export function deduplicateTeachers(list: TeacherProfileDoc[]): TeacherProfileDoc[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const result: TeacherProfileDoc[] = [];
  for (const item of [...list].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const normName = item.name.trim().toLowerCase().replace(/\s+/g, ' ');
    if (seenIds.has(item.id) || seenNames.has(normName)) continue;
    seenIds.add(item.id);
    seenNames.add(normName);
    result.push(item);
  }
  return result;
}
