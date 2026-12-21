export interface TajweedExample {
  arabic: string;
  surahNumber: number;
  ayahNumber: number;
  citation: string;
  highlightNote: string;
  pronunciation: string;
}

export interface TajweedLesson {
  id: string;
  lessonNumber: number;
  title: string;
  definition: string;
  highlightLetters: string[];
  englishExplanation: string;
  romanUrduExplanation: string;
  examples: TajweedExample[];
}

/**
 * 15 foundational Tajweed Rules lessons with authentic Quranic references.
 * Live ayah audio is fetched directly from verified Al-Quran Cloud editions.
 */
export const DEFAULT_TAJWEED_LESSONS: TajweedLesson[] = [
  {
    id: 'tajweed-01-makharij',
    lessonNumber: 1,
    title: 'Makharij (Points of Articulation)',
    definition: 'The exact physical origin point from which the sound of each Arabic letter emerges.',
    highlightLetters: ['ا و ي', 'ء ه ع ح غ خ', 'ق ك', 'ف ب م و'],
    englishExplanation:
      'Giving every letter its correct Makhraj prevents letters from blending into one another or changing the meaning of Quranic words. There are 5 primary areas: Al-Jawf (oral/throat cavity), Al-Halq (throat), Al-Lisaan (tongue), Ash-Shafataan (lips), and Al-Khayshoom (nasal cavity).',
    romanUrduExplanation:
      'Har harf ko us ke sahi makhraj (nikalne ki jagah) se ada karna Tajweed ki pehli shart hai. Sahi makhraj se huroof aapas mein mix nahi hote aur Quran ke maani mehfooz rehte hain.',
    examples: [
      {
        arabic: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ',
        surahNumber: 1,
        ayahNumber: 6,
        citation: 'Surah Al-Fatiha 1:6',
        highlightNote: 'Notice throat ه in ٱهْدِنَا, heavy tongue ص in ٱلصِّرَٰطَ, and deep back-of-tongue ق in ٱلْمُسْتَقِيمَ.',
        pronunciation: 'Keep ه breathy from the deepest throat and differentiate clearly between heavy ص/ق and light س/ت.',
      },
    ],
  },
  {
    id: 'tajweed-02-sifaat',
    lessonNumber: 2,
    title: 'Sifaat (Characteristics of Letters)',
    definition: 'The intrinsic qualities that give each Arabic letter its distinctive acoustic character.',
    highlightLetters: ['خ ص ض ط ظ غ ق', 'ف ح ث ه ش خ ص س ك ت'],
    englishExplanation:
      'Two letters can share nearly the same articulation point yet sound distinct because of Sifaat—such as heaviness (Isti’laa) vs. lightness (Istifaal), gentle whisper/airflow (Hams) vs. clarity (Jahr), and tightness (Shiddah) vs. flow (Rakhawah).',
    romanUrduExplanation:
      'Sifaat huroof ki woh khoobiyan hain jo ek hi makhraj ke huroof ko ek doosre se alag pehchan deti hain—jese mota (pur) ya bareek parhna, saans jaari rehna (Hams) ya rukna (Jahr).',
    examples: [
      {
        arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
        surahNumber: 1,
        ayahNumber: 5,
        citation: 'Surah Al-Fatiha 1:5',
        highlightNote: 'Feel the soft airflow (Hams) on س and ت in نَسْتَعِينُ, contrasted with the resonant throat ع.',
        pronunciation: 'Release س smoothly with steady airflow without turning it into ص.',
      },
    ],
  },
  {
    id: 'tajweed-03-izhar',
    lessonNumber: 3,
    title: 'Izhar (Clear Pronunciation)',
    definition: 'Reading Noon Sakin (نْ) or Tanween clearly without extra nasal holding before the 6 throat letters.',
    highlightLetters: ['ء', 'ه', 'ع', 'ح', 'غ', 'خ'],
    englishExplanation:
      'When Noon Sakin or Tanween is immediately followed by any of the six throat letters (Huroof-e-Halqi: ء ه ع ح غ خ), pronounce the Noon clearly from its Makhraj with NO extra Ghunnah or merging.',
    romanUrduExplanation:
      'Jab Noon Sakin (نْ) ya Tanween ke baad Huroof-e-Halqi (ء ه ع ح غ خ) mein se koi harf aaye, to Noon ko bilkul saaf aur wazeh parha jaata hai—izafi ghunnah ya rukawat ke baghair.',
    examples: [
      {
        arabic: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',
        surahNumber: 112,
        ayahNumber: 4,
        citation: 'Surah Al-Ikhlas 112:4',
        highlightNote: 'كُفُوًا أَحَدٌۢ — Tanween followed directly by Hamza (أ).',
        pronunciation: 'Read "kufuwan ahad" with a crisp, clear "n" and no prolonged nasal hold.',
      },
    ],
  },
  {
    id: 'tajweed-04-idgham',
    lessonNumber: 4,
    title: 'Idgham (Merging)',
    definition: 'Merging Noon Sakin or Tanween into the following letter from ي ر م ل و ن.',
    highlightLetters: ['ي', 'ن', 'م', 'و', 'ل', 'ر'],
    englishExplanation:
      'Idgham divides into two branches: (1) Idgham bi-Ghunnah (merging with ~2 counts of nasalization) before ي ن م و (remembered as يَنْمُو), and (2) Idgham bila-Ghunnah (complete merging without nasalization) before ل and ر.',
    romanUrduExplanation:
      'Idgham ki do qismein hain: Idgham ma’al Ghunnah (ي ن م و ke saath 2 harakaat ghunnah ke saath milana) aur Idgham bila Ghunnah (ل aur ر ke saath baghair ghunnah ke mukammal mila dena).',
    examples: [
      {
        arabic: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ',
        surahNumber: 112,
        ayahNumber: 4,
        citation: 'Surah Al-Ikhlas 112:4',
        highlightNote: 'يَكُن لَّهُۥ — Noon Sakin merges completely into Laam without Ghunnah.',
        pronunciation: 'Read smoothly as "yakul-lahoo" with no "n" sound heard.',
      },
      {
        arabic: 'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًۭا يَرَهُۥ',
        surahNumber: 99,
        ayahNumber: 7,
        citation: 'Surah Az-Zalzalah 99:7',
        highlightNote: 'فَمَن يَعْمَلْ and خَيْرًۭا يَرَهُۥ — Noon Sakin and Tanween merge into ي with ~2 counts of Ghunnah.',
        pronunciation: 'Blend smoothly through the nose into ي as "famay-ya‘mal" and "khayray-yarah".',
      },
    ],
  },
  {
    id: 'tajweed-05-iqlab',
    lessonNumber: 5,
    title: 'Iqlab (Conversion)',
    definition: 'Converting Noon Sakin or Tanween into a light Meem sound with Ghunnah before ب.',
    highlightLetters: ['ب'],
    englishExplanation:
      'There is only one letter for Iqlab: Baa (ب). Whenever Noon Sakin or Tanween is followed by ب, the sound changes into a concealed Meem accompanied by ~2 counts of gentle nasal Ghunnah. In Uthmani Mushafs, a small م indicator marks this spot.',
    romanUrduExplanation:
      'Iqlab ka sirf ek harf hai: ب. Jab Noon Sakin ya Tanween ke baad ب aaye to Noon ki aawaz ko halki Meem mein badal kar taqreeban 2 harakaat ghunnah ke saath parhte hain. Mushaf mein is par chhoti "م" likhi hoti hai.',
    examples: [
      {
        arabic: 'سَمِيعًۢا بَصِيرًۭا',
        surahNumber: 4,
        ayahNumber: 58,
        citation: 'Surah An-Nisa 4:58',
        highlightNote: 'Notice the small Meem symbol on the Tanween meeting بَصِيرًۭا (end of Ayah 4:58).',
        pronunciation: 'Let the lips meet softly while holding a calm nasal hum before releasing ب.',
      },
    ],
  },
  {
    id: 'tajweed-06-ikhfa',
    lessonNumber: 6,
    title: 'Ikhfa (Concealment)',
    definition: 'Concealing Noon Sakin or Tanween between Izhar and Idgham with Ghunnah before 15 letters.',
    highlightLetters: ['ت', 'ث', 'ج', 'د', 'ذ', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ف', 'ق', 'ك'],
    englishExplanation:
      'Before the remaining 15 Arabic letters, hide the tip of the tongue away from the Noon point and hold a gentle ~2-count nasal Ghunnah while preparing the mouth for the next letter. The Ghunnah sounds heavy if the following letter is heavy (ص ض ط ظ ق) and light otherwise.',
    romanUrduExplanation:
      'Baqi 15 huroof se pehle Noon Sakin ya Tanween ko Izhar aur Idgham ke darmiyan chhupa kar taqreeban 2 harakaat ghunnah ke saath parha jaata hai. Bhari huroof (ص ض ط ظ ق) ke aage ghunnah bhari aur baqi par halka hota hai.',
    examples: [
      {
        arabic: 'مِن شَرِّ مَا خَلَقَ',
        surahNumber: 113,
        ayahNumber: 2,
        citation: 'Surah Al-Falaq 113:2',
        highlightNote: 'مِن شَرِّ — Noon Sakin followed by ش (light Ikhfa).',
        pronunciation: 'Hold a light nasal hum while bringing the tongue near the ش position.',
      },
      {
        arabic: 'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ',
        surahNumber: 114,
        ayahNumber: 4,
        citation: 'Surah An-Naas 114:4',
        highlightNote: 'Practice both light Ikhfa (مِن شَرِّ) and Ghunnah Mushaddadah (ٱلْخَنَّاسِ).',
        pronunciation: 'Smoothly transition from soft Ikhfa into ش, then hold نّ for ~2 counts.',
      },
    ],
  },
  {
    id: 'tajweed-07-ghunnah',
    lessonNumber: 7,
    title: 'Ghunnah (Nasalization)',
    definition: 'A pleasant humming resonance emerging from the nasal passage (Al-Khayshoom) lasting ~2 counts.',
    highlightLetters: ['نّ', 'مّ'],
    englishExplanation:
      'Ghunnah is an essential characteristic of Noon and Meem. It reaches its fullest, mandatory length (about 2 counts) whenever Noon or Meem carries a Shaddah (نّ or مّ), as well as inside Idgham bi-Ghunnah, Iqlab, and Ikhfa.',
    romanUrduExplanation:
      'Ghunnah naak ke baans (Khayshoom) se nikalne wali khoobsurat goonj hai. Jab bhi نّ ya مّ (Shaddah ke saath) aayein to taqreeban 2 harakaat tak ghunnah karna zaroori hai.',
    examples: [
      {
        arabic: 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ',
        surahNumber: 108,
        ayahNumber: 1,
        citation: 'Surah Al-Kawthar 108:1',
        highlightNote: 'Hold the nasal sound on إِنَّآ for approximately 2 counts before stretching the Madd.',
        pronunciation: 'Let the sound vibrate smoothly in the nose before opening into the vowel.',
      },
    ],
  },
  {
    id: 'tajweed-08-qalqalah',
    lessonNumber: 8,
    title: 'Qalqalah (Echoing Resonance)',
    definition: 'A brief, crisp bouncing sound applied to ق ط ب ج د when carrying Sukoon.',
    highlightLetters: ['ق', 'ط', 'ب', 'ج', 'د'],
    englishExplanation:
      'Qalqalah has two common levels in daily recitation: Qalqalah Sughra (minor echo in the middle of a word or continuous sentence) and Qalqalah Kubra (stronger echo when stopping on a Qalqalah letter at the end of an ayah).',
    romanUrduExplanation:
      'Jab حروفِ قلقلہ (ق ط ب ج د) saakin hon to unhein halki goonj (echo) ke saath ada kiya jaata hai. Darmiyan mein halka (Sughra) aur ayat ke aakhir mein rukte waqt numayan (Kubra) echo hota hai.',
    examples: [
      {
        arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ',
        surahNumber: 112,
        ayahNumber: 1,
        citation: 'Surah Al-Ikhlas 112:1',
        highlightNote: 'Stopping on أَحَدٌ produces a crisp Qalqalah Kubra on د.',
        pronunciation: 'Do not add an extra "a" vowel—simply bounce cleanly off the د Makhraj.',
      },
      {
        arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ',
        surahNumber: 113,
        ayahNumber: 1,
        citation: 'Surah Al-Falaq 113:1',
        highlightNote: 'Heavy echoing stop on ق at the end of ٱلْفَلَقِ.',
        pronunciation: 'Keep the back of the tongue lifted for a full-mouthed Qalqalah.',
      },
    ],
  },
  {
    id: 'tajweed-09-madd-asli',
    lessonNumber: 9,
    title: 'Madd-e-Asli (Natural Elongation)',
    definition: 'The foundational 2-count stretch of Madd letters with no Hamza or Sukoon after them.',
    highlightLetters: ['ـَا', 'ـِي', 'ـُو'],
    englishExplanation:
      'Madd-e-Asli (Tabee’i) is the natural lengthening of Alif preceded by Fatha, Yaa Sakin preceded by Kasra, or Waw Sakin preceded by Damma. It lasts exactly 2 counts (Harakaat)—neither shortened to 1 count nor overly dragged.',
    romanUrduExplanation:
      'Madd-e-Asli (Tabee’i) 2 harakaat ka qudrati khinchao hai jab حروفِ مدہ (ا و ي) ke baad koi Hamza ya Sukoon na ho. Isay na kam karein aur na hi bohot zyada lamba kheenchein.',
    examples: [
      {
        arabic: 'مَٰلِكِ يَوْمِ ٱلدِّينِ',
        surahNumber: 1,
        ayahNumber: 4,
        citation: 'Surah Al-Fatiha 1:4',
        highlightNote: 'Standing Fatha in مَٰلِكِ stretches naturally for 2 counts.',
        pronunciation: 'Maintain steady volume across the 2 counts before transitioning cleanly to لِ.',
      },
    ],
  },
  {
    id: 'tajweed-10-madd-muttasil',
    lessonNumber: 10,
    title: 'Madd-e-Muttasil (Connected Elongation)',
    definition: 'Mandatory elongation (4–5 counts) when a Madd letter is followed by a Hamza in the SAME word.',
    highlightLetters: ['ـَآء', 'ـِيٓء', 'ـُوٓء'],
    englishExplanation:
      'Muttasil means "joined". When a Madd letter and a Hamza appear inside the very same word, classical reciters stretch the vowel for 4 to 5 counts (Wajib / obligatory elongation).',
    romanUrduExplanation:
      'Jab harf-e-maddah aur us ke baad Hamza EK HI lafz mein hon, to usay Madd-e-Muttasil (Wajib) kehte hain. Isay 4 se 5 harakaat tak kheench kar parhna zaroori hai.',
    examples: [
      {
        arabic: 'إِذَا جَآءَ نَصْرُ ٱللَّهِ وَٱلْفَتْحُ',
        surahNumber: 110,
        ayahNumber: 1,
        citation: 'Surah An-Nasr 110:1',
        highlightNote: 'جَآءَ — Alif Maddah followed by Hamza inside the same word.',
        pronunciation: 'Stretch evenly for 4–5 counts before articulating a clean Hamza.',
      },
    ],
  },
  {
    id: 'tajweed-11-madd-munfasil',
    lessonNumber: 11,
    title: 'Madd-e-Munfasil (Separated Elongation)',
    definition: 'Elongation (4–5 counts in Hafs by Shatibiyyah) when a Madd letter ends one word and Hamza starts the next.',
    highlightLetters: ['ـَآ أ', 'ـِيٓ إ', 'ـُوٓ أ'],
    englishExplanation:
      'Munfasil means "separated". When a Madd letter stands at the end of a word and the very next word begins with a Hamza, lengthen the Madd consistently (typically 4–5 counts in the common Hafs ‘an Asim reading).',
    romanUrduExplanation:
      'Jab harf-e-maddah pehle lafz ke aakhir mein ho aur agla lafz Hamza se shuru ho, to isay Madd-e-Munfasil kehte hain. Hafs ki mashhoor qiraat mein isay 4 se 5 harakaat kheench kar parhte hain.',
    examples: [
      {
        arabic: 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ',
        surahNumber: 108,
        ayahNumber: 1,
        citation: 'Surah Al-Kawthar 108:1',
        highlightNote: 'إِنَّآ أَعْطَيْنَٰكَ — Madd letter ends إِنَّآ and Hamza begins أَعْطَيْنَٰكَ.',
        pronunciation: 'Keep your count balanced across the entire recitation session.',
      },
    ],
  },
  {
    id: 'tajweed-12-madd-lazim',
    lessonNumber: 12,
    title: 'Madd-e-Lazim (Compulsory Elongation)',
    definition: 'Full 6-count stretch when a Madd letter is followed by a permanent Sukoon or Shaddah.',
    highlightLetters: ['ـَآلّ', 'ـُوٓنّ', 'آلٓمٓ'],
    englishExplanation:
      'Lazim means "compulsory/permanent". When an original Sukoon or doubled Shaddah follows a Madd letter in the same word (or in disconnected Surah opening letters like الٓمٓ), every major reciter stretches the Madd for a full 6 counts.',
    romanUrduExplanation:
      'Jab harf-e-maddah ke baad asli Sukoon ya Tashdeed ho (ek hi lafz mein ya Huroof-e-Muqatta’at jese الٓمٓ mein), to isay Madd-e-Lazim kehte hain. Isay poore 6 harakaat lamba kheench kar parhna lazmi hai.',
    examples: [
      {
        arabic: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ',
        surahNumber: 1,
        ayahNumber: 7,
        citation: 'Surah Al-Fatiha 1:7',
        highlightNote: 'وَلَا ٱلضَّآلِّينَ — Madd-e-Lazim Kalimi Muthaqqal: Alif Maddah followed by Laam Mushaddad (لّ).',
        pronunciation: 'Stretch heavy ضَآ steadily for 6 counts, then land firmly onto doubled لّ.',
      },
    ],
  },
  {
    id: 'tajweed-13-meem-sakin',
    lessonNumber: 13,
    title: 'Rules of Meem Sakin',
    definition: 'Three lip-based Tajweed rules governing Meem with Sukoon (مْ).',
    highlightLetters: ['م', 'ب', 'باقی حروف'],
    englishExplanation:
      'Meem Sakin takes: (1) Idgham Shafawi with Ghunnah before another م, (2) Ikhfa Shafawi with gentle Ghunnah before ب, and (3) Izhar Shafawi (clear, short pronunciation) before all remaining 26 Arabic letters.',
    romanUrduExplanation:
      'Meem Sakin (مْ) ke 3 qawaid hain: م ke aage Idgham Shafawi, ب ke aage Ikhfa Shafawi (dono mein ghunnah), aur baqi tamaam huroof ke aage Izhar Shafawi (saaf parhna).',
    examples: [
      {
        arabic: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ',
        surahNumber: 1,
        ayahNumber: 7,
        citation: 'Surah Al-Fatiha 1:7',
        highlightNote: 'عَلَيْهِمْ غَيْرِ and عَلَيْهِمْ وَلَا — Izhar Shafawi; keep مْ crisp and clear before غ and و.',
        pronunciation: 'Close the lips briefly for مْ without stretching or nasalizing before و.',
      },
    ],
  },
  {
    id: 'tajweed-14-laam-sakin',
    lessonNumber: 14,
    title: 'Rules of Laam Sakin (Qamari & Shamsi)',
    definition: 'Knowing when the definite article Laam (الـ) is pronounced clearly or merged into the next letter.',
    highlightLetters: ['ا ب غ ح ج ك و خ ف ع ق ي م ه', 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن'],
    englishExplanation:
      'Before the 14 Moon Letters (Huroof-e-Qamariyah), Laam is read clearly (Izhar Qamari, e.g. ٱلْحَمْدُ). Before the 14 Sun Letters (Huroof-e-Shamsiyah), Laam merges completely into the next letter which carries a Shaddah (Idgham Shamsi, e.g. ٱلرَّحْمَٰنِ).',
    romanUrduExplanation:
      'Huroof-e-Qamari (14 huroof) se pehle Laam saaf parha jaata hai (jese ٱلْحَمْدُ). Huroof-e-Shamsi (14 huroof) se pehle Laam agle harf mein mudgham ho jaata hai aur agla harf tashdeed ke saath parha jaata hai (jese ٱلرَّحْمَٰنِ).',
    examples: [
      {
        arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ',
        surahNumber: 1,
        ayahNumber: 2,
        citation: 'Surah Al-Fatiha 1:2',
        highlightNote: 'ٱلْحَمْدُ and ٱلْعَٰلَمِينَ are both clear Moon-letter Laams (Qamariyah).',
        pronunciation: 'Say the ل cleanly before ح and ع without blending.',
      },
      {
        arabic: 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
        surahNumber: 1,
        ayahNumber: 3,
        citation: 'Surah Al-Fatiha 1:3',
        highlightNote: 'ٱلرَّحْمَٰنِ is a Sun-letter Laam (Shamsiyah) merged into رّ.',
        pronunciation: 'Skip directly from Hamzat-ul-Wasl onto doubled رّ ("Ar-Rahmaan").',
      },
    ],
  },
  {
    id: 'tajweed-15-waqf',
    lessonNumber: 15,
    title: 'Waqf and Ibtida (Stopping and Starting)',
    definition: 'Thoughtful pausing and resuming that preserve the exact meaning and rhythm of Quranic verses.',
    highlightLetters: ['مـ', 'ط', 'ج', 'ز', 'صلى', 'قلى', 'لا'],
    englishExplanation:
      'Waqf means pausing on a word with a breath to rest; Ibtida means resuming gracefully. Common Mushaf stop signs include: مـ (compulsory stop), ط (complete pause), ج (permissible pause), صلى (preferable to continue), قلى (preferable to stop), and لا (do not stop here). On stopping, final short vowels become Sukoon, while Do Zabar changes to a 2-count Alif (Madd-e-Iwad).',
    romanUrduExplanation:
      'Waqf ka matlab hai saans le kar theharna aur Ibtida ka matlab hai sahi jagah se dobara shuru karna. Mushaf ki mashhoor alamaat: مـ (lazmi waqf), ج (jaaiz), قلى (rukna behtar), صلى (mila kar parhna behtar), اور لا (na rukein).',
    examples: [
      {
        arabic: 'وَٱلْعَصْرِ',
        surahNumber: 103,
        ayahNumber: 1,
        citation: 'Surah Al-Asr 103:1',
        highlightNote: 'Stopping drops the final Kasra on ر, reading it as a calm resting Sukoon.',
        pronunciation: 'Pause gently without dropping the clear articulation of ص.',
      },
    ],
  },
];
