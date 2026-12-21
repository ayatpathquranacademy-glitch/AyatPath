export interface QaidaExample {
  arabic: string;
  transliteration: string;
  note: string;
}

export interface QaidaLesson {
  id: string;
  lessonNumber: number;
  title: string;
  summary: string;
  arabicFocus: string[];
  englishExplanation: string;
  romanUrduExplanation: string;
  pronunciationGuide: string;
  examples: QaidaExample[];
  practiceExercises: string[];
}

/**
 * 15 foundational Noorani Qaida / Quran Qaida lessons designed for beginners,
 * children, and adults. Reviewed for traditional Arabic & Tajweed accuracy.
 */
export const DEFAULT_QAIDA_LESSONS: QaidaLesson[] = [
  {
    id: 'qaida-01-alphabet',
    lessonNumber: 1,
    title: 'Arabic Alphabet (Huroof-e-Tahajji)',
    summary: 'Learn the 29 letters of the Arabic alphabet in their isolated forms.',
    arabicFocus: [
      'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر',
      'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف',
      'ق', 'ك', 'ل', 'م', 'ن', 'و', 'ه', 'ء', 'ي',
    ],
    englishExplanation:
      'Arabic is read from right to left and contains 29 letters (counting Hamza alongside Alif). Every letter has a distinct name and sound. Learning the letters clearly before joining them builds a strong foundation for fluent Quran recitation.',
    romanUrduExplanation:
      'Arabic daayen se baayen (right to left) parhi jaati hai aur is mein 29 huroof hain (Alif aur Hamza ko shamil kar ke). Har harf ka apna khaas naam aur aawaz hoti hai. In ko saaf aur durust pehchanna Quran seekhne ki bunyaad hai.',
    pronunciationGuide:
      'Notice the 7 heavy (bold/full-mouth) letters: خ ص ض ط ظ غ ق — keep the back of the tongue raised slightly for these. Pronounce all remaining letters softly and lightly.',
    examples: [
      { arabic: 'ا', transliteration: 'Alif', note: 'Empty/light vertical letter; carries vowels as Hamza.' },
      { arabic: 'ح', transliteration: 'Haa', note: 'Smooth, breathy sound from the middle of the throat.' },
      { arabic: 'ع', transliteration: 'Ayn', note: 'Clear sound from the middle of the throat.' },
      { arabic: 'ق', transliteration: 'Qaaf', note: 'Heavy sound from the deepest back of the tongue.' },
    ],
    practiceExercises: [
      'Read all 29 letters slowly from right to left three times.',
      'Point to the 7 heavy letters (خ ص ض ط ظ غ ق) and say each with a full mouth.',
      'Distinguish carefully between pairs: ت / ط, س / ص, د / ض, ذ / ظ, ح / ه, ك / ق.',
    ],
  },
  {
    id: 'qaida-02-recognition',
    lessonNumber: 2,
    title: 'Arabic Letter Recognition',
    summary: 'Recognize how letters change shape at the start, middle, and end of a word.',
    arabicFocus: ['بـ ـبـ ـب', 'جـ ـجـ ـج', 'عـ ـعـ ـع', 'مـ ـمـ ـم', 'هـ ـهـ ـه'],
    englishExplanation:
      'In Quranic writing, most Arabic letters join smoothly to form words. Although their tails shorten or connect, their dots (nuqta) and core shapes stay recognizable. Six letters (ا د ذ ر ز و) connect from the right side only and never join to the letter after them.',
    romanUrduExplanation:
      'Quran mein aksar Arabic huroof aapas mein mil kar lafz banate hain. Harf ki shakal shuru, darmiyan aur aakhir mein thori badalti hai lekin nuqte hamesha wohi rehte hain. Chhe huroof (ا د ذ ر ز و) apne baad wale harf se nahi milte.',
    pronunciationGuide:
      'Focus first on counting dots: ب has 1 dot below, ت has 2 dots above, ث has 3 dots above, ن has 1 dot above, and ي has 2 dots below.',
    examples: [
      { arabic: 'بَتَ', transliteration: 'Ba-Ta', note: 'Baa in initial form joined with Taa in final form.' },
      { arabic: 'عَلَمَ', transliteration: 'A-La-Ma', note: 'Ayn (initial), Laam (medial), Meem (final).' },
      { arabic: 'كَتَبَ', transliteration: 'Ka-Ta-Ba', note: 'Kaaf changes shape when connected to the left.' },
      { arabic: 'دَرَسَ', transliteration: 'Da-Ra-Sa', note: 'Daal and Raa do not connect to letters after them.' },
    ],
    practiceExercises: [
      'Spot the difference in dots between ب, ت, ث, ن, and ي when joined inside words.',
      'Circle the six non-connecting letters (ا د ذ ر ز و) inside a short Mushaf line.',
      'Trace each compound shape out loud from right to left naming every letter separately.',
    ],
  },
  {
    id: 'qaida-03-makharij',
    lessonNumber: 3,
    title: 'Makharij-ul-Huroof',
    summary: 'Discover the five primary articulation areas where Arabic letter sounds originate.',
    arabicFocus: ['ا و ي', 'ء ه ع ح غ خ', 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث', 'ف و ب م', 'م ن'],
    englishExplanation:
      'Makhraj means the exact point of exit for a letter’s sound. The classical scholars organize all letters into five major regions: Al-Jawf (empty space of mouth/throat for Madd letters), Al-Halq (throat), Al-Lisaan (tongue), Ash-Shafataan (lips), and Al-Khayshoom (nasal passage).',
    romanUrduExplanation:
      'Makhraj ka matlab hai woh jagah jahan se kisi harf ki aawaz nikalti hai. Ulma-e-Tajweed ne 5 aham hisse bataye hain: Al-Jawf (muh aur halaq ka khali hissa), Al-Halq (halaq), Al-Lisaan (zubaan), Ash-Shafataan (honth), aur Al-Khayshoom (naak ka baans/ghunnah).',
    pronunciationGuide:
      'Test a letter’s exact Makhraj by placing a Hamza with Fatha before it and giving the letter a Sukoon (e.g., أَبْ , أَخْ , أَقْ). Where the sound stops is its Makhraj.',
    examples: [
      { arabic: 'أَءْ / أَهْ', transliteration: 'Hamza / Haa', note: 'Deepest part of the throat (Aqsal Halq).' },
      { arabic: 'أَعْ / أَحْ', transliteration: 'Ayn / Haa', note: 'Middle of the throat (Wasatul Halq).' },
      { arabic: 'أَغْ / أَخْ', transliteration: 'Ghayn / Khaa', note: 'Top/closest part of the throat (Adnal Halq).' },
      { arabic: 'أَبْ / أَمْ', transliteration: 'Baa / Meem', note: 'Both lips meeting gently (Ash-Shafataan).' },
    ],
    practiceExercises: [
      'Practice the six throat letters slowly: ء ه — ع ح — غ خ.',
      'Place your fingers lightly on your nose while saying أَمْ and أَنْ to feel nasal resonance (Khayshoom).',
      'Compare the lip letters: ف (upper teeth touch lower lip) vs. ب م (both lips meet).',
    ],
  },
  {
    id: 'qaida-04-harakaat',
    lessonNumber: 4,
    title: 'Harakaat (Zabar, Zer, Pesh)',
    summary: 'Learn the three short vowels that bring motion and sound to Arabic letters.',
    arabicFocus: ['بَ', 'بِ', 'بُ', 'سَ', 'سِ', 'سُ', 'لَ', 'لِ', 'لُ'],
    englishExplanation:
      'Harakaat are short vowel marks placed above or below a letter. Fatha (Zabar) is a slanted dash above giving a short "a" sound; Kasra (Zer) is below giving a short "i" sound; Damma (Pesh) is a small curled mark above giving a short "u" sound. Keep each vowel brief—about 1 count—without stretching.',
    romanUrduExplanation:
      'Harakaat chhoti aawazein hain jo huroof par lagti hain. Zabar (Fatha) upar hota hai aur halka "a" nikalta hai. Zer (Kasra) neeche hota hai aur halka "i" nikalta hai. Pesh (Damma) upar hota hai aur halka "u" nikalta hai. Kisi bhi harakat ko lamba nahi khenchna chahiye.',
    pronunciationGuide:
      'Avoid turning Zabar into "aa", Zer into "ee", or Pesh into "oo". Say each briskly, smoothly, and clearly.',
    examples: [
      { arabic: 'ذَهَبَ', transliteration: 'Dha-ha-ba', note: 'Three quick Fatha (Zabar) sounds.' },
      { arabic: 'سَمِعَ', transliteration: 'Sa-mi-a', note: 'Mix of Zabar and Zer without stretching.' },
      { arabic: 'كُتِبَ', transliteration: 'Ku-ti-ba', note: 'Round the lips for Pesh (كُ), flatten for Zer (تِ).' },
      { arabic: 'رُسُلُ', transliteration: 'Ru-su-lu', note: 'Three clear Damma (Pesh) vowels.' },
    ],
    practiceExercises: [
      'Read any row of letters with Zabar, then Zer, then Pesh (e.g., تَ تِ تُ).',
      'Read 3-letter words smoothly without pausing between letters.',
      'Check that your lips return to neutral immediately after every Pesh.',
    ],
  },
  {
    id: 'qaida-05-tanween',
    lessonNumber: 5,
    title: 'Tanween',
    summary: 'Master double vowel marks producing a clear "n" sound at the end of nouns.',
    arabicFocus: ['بً', 'بٍ', 'بٌ', 'مً', 'مٍ', 'مٌ', 'نً', 'نٍ', 'نٌ'],
    englishExplanation:
      'Tanween means doubling a short vowel: Do Zabar (Fathatayn ً) produces "-an", Do Zer (Kasratayn ٍ) produces "-in", and Do Pesh (Dammatayn ٌ) produces "-un". It actually ends with a hidden Noon Sakin (نْ) sound that is pronounced but not written as a separate letter.',
    romanUrduExplanation:
      'Tanween ka matlab hai do zabar (ً), do zer (ٍ), ya do pesh (ٌ). In ko parhne par lafz ke aakhir mein halki "n" (Noon Sakin) ki aawaz aati hai: "an", "in", "un". Yeh likhne mein do harakaat hain lekin aawaz mein chhupa hua Noon hota hai.',
    pronunciationGuide:
      'Remember that Do Zabar is usually accompanied by a silent supporting Alif at the end (e.g., كِتَابًا). Do not stretch the sound unnecessarily when continuing.',
    examples: [
      { arabic: 'مَثَلًا', transliteration: 'Ma-tha-lan', note: 'Do Zabar giving the "-an" ending.' },
      { arabic: 'صُحُفٍ', transliteration: 'Su-hu-fin', note: 'Do Zer giving the "-in" ending.' },
      { arabic: 'كُتُبٌ', transliteration: 'Ku-tu-bun', note: 'Do Pesh giving the "-un" ending.' },
      { arabic: 'عَمَلًا', transliteration: 'A-ma-lan', note: 'Practice keeping Ayn clear before "lan".' },
    ],
    practiceExercises: [
      'Recite the alphabet with Do Zabar, Do Zer, and Do Pesh: اً اٍ اٌ, بً بٍ بٌ.',
      'Explain out loud which letter sound is secretly present at the end of Tanween (Noon Sakin).',
    ],
  },
  {
    id: 'qaida-06-sukoon',
    lessonNumber: 6,
    title: 'Sukoon / Jazm',
    summary: 'Connect a moving letter directly onto a resting (vowelless) letter.',
    arabicFocus: ['أَبْ', 'أَتْ', 'أَثْ', 'أَمْ', 'أَنْ', 'مِنْ', 'قُلْ'],
    englishExplanation:
      'Sukoon (also called Jazm ْ) indicates a letter has no vowel. It cannot be started on its own; instead, the previous vowel-bearing letter smoothly joins into it and stops gently on its Makhraj.',
    romanUrduExplanation:
      'Sukoon ya Jazm (ْ) ka matlab hai ke harf saakin (thehra hua) hai aur us par koi zabar/zer/pesh nahi. Saakin harf ko pichle mutaharrik (harkat wale) harf ke saath mila kar parha jaata hai.',
    pronunciationGuide:
      'Avoid adding an extra bouncing vowel after non-Qalqalah letters. For example, read الْحَمْدُ as "Al-ham-du", not "Al-ha-ma-du".',
    examples: [
      { arabic: 'مِنْ', transliteration: 'Min', note: 'Meem with Kasra stops directly on Noon Sakin.' },
      { arabic: 'قُلْ', transliteration: 'Qul', note: 'Heavy Qaaf with Damma joins smoothly to Laam Sakin.' },
      { arabic: 'يَدْعُ', transliteration: 'Yad-u', note: 'Daal Sakin receives slight Qalqalah echo.' },
      { arabic: 'تَكْ', transliteration: 'Tak', note: 'Soft breath release (Hams) on Kaaf Sakin.' },
    ],
    practiceExercises: [
      'Practice joining Hamza with Zabar, Zer, and Pesh onto every letter with Sukoon.',
      'Read Bismillah slowly and identify every letter carrying Sukoon.',
    ],
  },
  {
    id: 'qaida-07-tashdeed',
    lessonNumber: 7,
    title: 'Tashdeed (Shaddah)',
    summary: 'Read doubled letters smoothly with firm emphasis and clarity.',
    arabicFocus: ['بّ', 'تّ', 'مّ', 'نّ', 'رّ', 'أَبَّ', 'إِنَّ', 'ثُمَّ'],
    englishExplanation:
      'Tashdeed (ّ) marks a doubled consonant: the first occurrence is Saakin (resting) and the second carries a vowel (Zabar, Zer, or Pesh). You join into the letter firmly and then release it with its vowel.',
    romanUrduExplanation:
      'Tashdeed (ّ) ka matlab hai ek harf do baar parha jaata hai: pehla saakin aur doosra harkat wala. Jis harf par Tashdeed ho us par halke zor ke saath thehar kar phir aage parhein. Noon Mushaddad (نّ) aur Meem Mushaddad (مّ) par Ghunnah zaroori hota hai.',
    pronunciationGuide:
      'Whenever you see نّ or مّ (Noon or Meem with Shaddah), hold the pleasant nasal sound (Ghunnah) for approximately 2 counts.',
    examples: [
      { arabic: 'رَبِّ', transliteration: 'Rab-bi', note: 'Firm double Baa ending on Kasra.' },
      { arabic: 'إِنَّ', transliteration: 'In-na', note: 'Noon Mushaddad: hold nasal Ghunnah ~2 counts.' },
      { arabic: 'ثُمَّ', transliteration: 'Thum-ma', note: 'Meem Mushaddad: hold nasal Ghunnah ~2 counts.' },
      { arabic: 'تَبَّتْ', transliteration: 'Tab-bat', note: 'Clear doubled Baa before Taa Sakin.' },
    ],
    practiceExercises: [
      'Recite أَبَّ أَبِّ أَبُّ keeping the hold steady before releasing.',
      'Locate every نّ and مّ in Surah An-Naas and practice holding Ghunnah calmly.',
    ],
  },
  {
    id: 'qaida-08-madd',
    lessonNumber: 8,
    title: 'Madd (Stretching)',
    summary: 'Understand natural stretching with Alif, Waw, and Yaa Maddah plus standing vowels.',
    arabicFocus: ['بَا', 'بِي', 'بُو', 'بٰ', 'بٖ', 'بٗ'],
    englishExplanation:
      'Madd means lengthening the sound of a vowel. The three Madd letters are: Alif Sakin preceded by Fatha (بَا), Yaa Sakin preceded by Kasra (بِي), and Waw Sakin preceded by Damma (بُو). Natural stretching (Madd-e-Asli) lasts 2 counts (Harakaat).',
    romanUrduExplanation:
      'Madd ka matlab hai aawaz ko lamba khenchna. Huroof-e-Maddah teen hain: Alif se pehle Zabar (بَا), Yaa saakin se pehle Zer (بِي), aur Waw saakin se pehle Pesh (بُو). In ko aur khari zabar/zer/ulta pesh ko 2 harakaat (qareeban 1 alif) ke barabar kheench kar parhte hain.',
    pronunciationGuide:
      'Keep your mouth steady during the stretch—do not close into a "w" or "y" sound abruptly.',
    examples: [
      { arabic: 'قَالَ', transliteration: 'Qaa-la', note: 'Alif Maddah stretched for 2 counts after heavy Qaaf.' },
      { arabic: 'قِيلَ', transliteration: 'Qee-la', note: 'Yaa Maddah stretched for 2 counts.' },
      { arabic: 'يَقُولُ', transliteration: 'Ya-qoo-lu', note: 'Waw Maddah stretched for 2 counts.' },
      { arabic: 'مٰلِكِ', transliteration: 'Maa-li-ki', note: 'Standing Fatha (Khari Zabar) also stretches 2 counts.' },
    ],
    practiceExercises: [
      'Compare short vowels vs. Madd vowels side-by-side: بَ / بَا, بِ / بِي, بُ / بُو.',
      'Spot the standing vowels (Khari Zabar) in Surah Al-Fatiha.',
    ],
  },
  {
    id: 'qaida-09-noon-sakin',
    lessonNumber: 9,
    title: 'Noon Sakin and Tanween',
    summary: 'An introduction to the four core Tajweed pathways for نْ and Tanween.',
    arabicFocus: ['إِظْهَار', 'إِدْغَام', 'إِقْلَاب', 'إِخْفَاء'],
    englishExplanation:
      'Whenever Noon Sakin (نْ) or Tanween (ً ٍ ٌ) meets the following letter, one of four classical Tajweed rules applies: Izhar (clear reading before throat letters), Idgham (merging into ي ر م ل و ن), Iqlab (changing into a light nasal Meem before ب), or Ikhfa (soft hidden nasal sound before the remaining 15 letters).',
    romanUrduExplanation:
      'Jab bhi Noon Sakin (نْ) ya Tanween (ً ٍ ٌ) ke baad koi harf aaye, to 4 qawaid lagte hain: Izhar (saaf parhna), Idgham (aage milana), Iqlab (ب se pehle Meem mein badalna), aur Ikhfa (15 huroof se pehle naak mein chhupa kar parhna).',
    pronunciationGuide:
      'Learn the exact rule name first, then practice reading each short pair without rushing.',
    examples: [
      { arabic: 'مِنْ خَوْفٍ', transliteration: 'Min khawfin', note: 'Izhar: pronounce نْ clearly before throat letter خ.' },
      { arabic: 'مِن يَّقُولُ', transliteration: 'Miy-yaqoolu', note: 'Idgham with Ghunnah before ي.' },
      { arabic: 'مِن بَعْدِ', transliteration: 'Mim-ba’di', note: 'Iqlab: light closed/soft Meem with Ghunnah before ب.' },
      { arabic: 'مِنْ قَبْلُ', transliteration: 'Min qablu', note: 'Ikhfa: conceal نْ with heavy nasal sound before ق.' },
    ],
    practiceExercises: [
      'Memorize the 6 throat letters for Izhar: ء ه ع ح غ خ.',
      'Memorize the 6 Idgham letters with the word يَرْمَلُونَ (ي ر م ل و ن).',
    ],
  },
  {
    id: 'qaida-10-meem-sakin',
    lessonNumber: 10,
    title: 'Meem Sakin',
    summary: 'Apply the three clear rules when Meem carries Sukoon (مْ).',
    arabicFocus: ['لَهُم مَّا', 'تَرْمِيهِم بِحِجَارَةٍ', 'عَلَيْهِمْ وَلَا'],
    englishExplanation:
      'Meem Sakin (مْ) has three straightforward rules depending on the letter after it: Idgham Shafawi (merge with Ghunnah when followed by م), Ikhfa Shafawi (soft hidden nasal sound when followed by ب), and Izhar Shafawi (clear pronunciation with no extra hold before all other 26 letters).',
    romanUrduExplanation:
      'Meem Sakin (مْ) ke sirf 3 qawaid hain: agar baad mein م ho to Idgham Shafawi (ghunnah ke saath mila kar), agar ب ho to Ikhfa Shafawi (halke ghunnah ke saath), aur baqi 26 huroof ke aage Izhar Shafawi (bilkul saaf parhein).',
    pronunciationGuide:
      'Be especially careful to pronounce مْ clearly before و and ف (such as عَلَيْهِمْ وَلَا), avoiding accidental hiding.',
    examples: [
      { arabic: 'لَهُم مَّغْفِرَةٌ', transliteration: 'Lahum-maghfiratun', note: 'Idgham Shafawi with Ghunnah.' },
      { arabic: 'وَمَا هُم بِمُؤْمِنِينَ', transliteration: 'Wa maa hum bimu’mineen', note: 'Ikhfa Shafawi before ب.' },
      { arabic: 'أَنْعَمْتَ', transliteration: 'An-am-ta', note: 'Izhar Shafawi: clear مْ before ت.' },
    ],
    practiceExercises: [
      'Find two examples of Izhar Shafawi inside Surah Al-Fatiha.',
      'Practice keeping both lips relaxed during Ikhfa Shafawi without clenching tightly.',
    ],
  },
  {
    id: 'qaida-11-laam',
    lessonNumber: 11,
    title: 'Rules of Laam (Lafz-ul-Jalalah)',
    summary: 'Know when the Laam in the Name of Allah (الله) is read heavy or light.',
    arabicFocus: ['بِسْمِ ٱللَّهِ', 'عَبْدُ ٱللَّهِ', 'رَسُولُ ٱللَّهِ', 'تَاللَّهِ'],
    englishExplanation:
      'The letter Laam is normally light (Tarqeeq). The special exception is the Laam in the Name of Allah (الله): if the letter right before it has Fatha (Zabar) or Damma (Pesh), pronounce it heavy (Tafkheem); if the letter before it has Kasra (Zer), pronounce it light (Tarqeeq).',
    romanUrduExplanation:
      'Aam tor par harf Laam halka (bareek) parha jaata hai. Sirf lafz "Allah" (الله) ke Laam mein do sooratein hain: agar us se pehle Zabar ya Pesh ho to bhari (pur) parhein; aur agar us se pehle Zer ho to bareek (halka) parhein.',
    pronunciationGuide:
      'Listen carefully to the difference between "bismil-laahi" (light after Kasra) and "rasoolul-laahi" (heavy after Damma).',
    examples: [
      { arabic: 'بِسْمِ ٱللَّهِ', transliteration: 'Bismillaahi', note: 'Light Laam because of Kasra on Meem.' },
      { arabic: 'قُلْ هُوَ ٱللَّهُ', transliteration: 'Qul huwallaahu', note: 'Heavy Laam because of Fatha on Waw.' },
      { arabic: 'نَصْرُ ٱللَّهِ', transliteration: 'Nasrullaahi', note: 'Heavy Laam because of Damma on Raa.' },
    ],
    practiceExercises: [
      'Recite بِسْمِ ٱللَّهِ followed by ٱلْحَمْدُ لِلَّهِ and compare the lightness of both Laams.',
      'Recite Surah Al-Ikhlas ayah 1 and notice the heavy Laam in ٱللَّهُ.',
    ],
  },
  {
    id: 'qaida-12-raa',
    lessonNumber: 12,
    title: 'Rules of Raa',
    summary: 'Identify the primary conditions for reading Raa heavy (Tafkheem) or light (Tarqeeq).',
    arabicFocus: ['رَبِّ', 'رِزْقًا', 'رُزِقْنَا', 'قِرْطَاسٍ', 'خَبِيرٌ'],
    englishExplanation:
      'Raa (ر) is read heavy (with a full mouth) when it carries Fatha or Damma, or when it is Saakin preceded by Fatha or Damma. It is read light (thin/soft) when it carries Kasra, or when it is Saakin preceded by a genuine Kasra (with no heavy letter immediately after in the same word).',
    romanUrduExplanation:
      'Raa (ر) agar Zabar ya Pesh wali ho to bhari (pur) parhi jaati hai; agar Zer wali ho to bareek (halki) parhi jaati hai. Raa saakin mein pichle harf ki harkat dekhi jaati hai (agar Zabar/Pesh ho to pur, agar asli Zer ho to bareek, ba-shart ke baad mein koi bhari harf na ho).',
    pronunciationGuide:
      'Raise the back of the tongue slightly for heavy Raa without over-rolling or trilling the tip excessively.',
    examples: [
      { arabic: 'رَبَّنَا', transliteration: 'Rabbanaa', note: 'Heavy Raa (Fatha).' },
      { arabic: 'رِزْقًا', transliteration: 'Rizqaa', note: 'Light Raa (Kasra).' },
      { arabic: 'فِرْعَوْنَ', transliteration: 'Fir-awna', note: 'Light Raa Saakin (preceded by Kasra).' },
      { arabic: 'ٱلْقُرْءَانُ', transliteration: 'Al-Qur’aan', note: 'Heavy Raa Saakin (preceded by Damma).' },
    ],
    practiceExercises: [
      'Spot heavy vs. light Raa inside Surah Al-Fatiha (رَبِّ , ٱلرَّحْمَٰنِ , غَيْرِ).',
      'Practice avoiding multiple tongue taps on Raa Mushaddad.',
    ],
  },
  {
    id: 'qaida-13-qalqalah',
    lessonNumber: 13,
    title: 'Qalqalah (Echoing Letters)',
    summary: 'Apply the gentle echoing bounce on the five letters ق ط ب ج د.',
    arabicFocus: ['ق', 'ط', 'ب', 'ج', 'د'],
    englishExplanation:
      'Qalqalah is a brief, clear echoing vibration produced when one of the five letters (ق ط ب ج د — remembered as قُطْبُ جَدٍّ) carries Sukoon, whether in the middle of a word or when stopping at the end of a verse.',
    romanUrduExplanation:
      'Qalqalah ke 5 huroof hain: ق ط ب ج د (majmua: قُطْبُ جَدٍّ). Jab yeh huroof saakin hon (beech mein ya aakhir mein waqf ki wajah se) to un ki aawaz ko halka sa hila kar / goonj ke saath parha jaata hai.',
    pronunciationGuide:
      'Never turn Qalqalah into a full Fatha sound (avoid saying "Ahad-a"). Keep the bounce clean and crisp.',
    examples: [
      { arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', transliteration: 'Qul huwallaahu Ahad', note: 'Strong stop echo on د when pausing.' },
      { arabic: 'ٱلْفَلَقِ', transliteration: 'Al-Falaq', note: 'Clear heavy Qalqalah on ق when pausing.' },
      { arabic: 'خَلَقْنَا', transliteration: 'Khalaqnaa', note: 'Minor Qalqalah on ق in the middle of a word.' },
      { arabic: 'يَجْعَلُ', transliteration: 'Yaj-alu', note: 'Minor Qalqalah on ج in mid-word position.' },
    ],
    practiceExercises: [
      'Recite Surah Al-Ikhlas slowly and emphasize the echoing stop on every ayah ending.',
      'Practice light mid-word Qalqalah on أَبْ , أَطْ , أَجْ , أَدْ , أَقْ.',
    ],
  },
  {
    id: 'qaida-14-basic-tajweed',
    lessonNumber: 14,
    title: 'Basic Tajweed Practice',
    summary: 'Bring vowels, Ghunnah, Madd, and stopping rules together in short lines.',
    arabicFocus: ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'],
    englishExplanation:
      'Now that you recognize letters, vowels, Sukoon, Tashdeed, Madd, and key rules, practice combining them smoothly. Notice how pausing at the end of a verse drops the final short vowel and changes it into a resting Sukoon.',
    romanUrduExplanation:
      'Ab tamaam bunyaadi qawaid ko ikattha parhne ki mashq karein. Jab kisi ayat ke aakhir mein rukte hain (waqf), to aakhiri harf ki harkat gir jaati hai aur woh saakin ho jaata hai.',
    pronunciationGuide:
      'Take a calm breath, maintain consistent tempo, and prioritize accuracy over reading quickly.',
    examples: [
      { arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', transliteration: 'Iyyaaka na’budu wa iyyaaka nasta’een', note: 'Firm Shaddah on يّ and calm stop stretch on يْن.' },
      { arabic: 'إِنَّا أَعْطَيْنَاكَ ٱلْكَوْثَرَ', transliteration: 'Innaa a’taynaakal-kawthar', note: 'Ghunnah on نّ, elongated Madd before Hamza, clear Ayn.' },
    ],
    practiceExercises: [
      'Recite Bismillah marking every light/heavy letter aloud.',
      'Practice stopping gracefully on the last word of Surah Al-Kawthar.',
    ],
  },
  {
    id: 'qaida-15-reading-practice',
    lessonNumber: 15,
    title: 'Quran Reading Practice',
    summary: 'Transition from Qaida exercises into calm, verified Mushaf recitation.',
    arabicFocus: ['سُورَةُ ٱلْفَاتِحَةِ', 'سُورَةُ ٱلْإِخْلَاصِ', 'سُورَةُ ٱلْعَصْرِ'],
    englishExplanation:
      'Congratulations on completing the core Noorani Qaida pathway! Begin reciting complete short Surahs from the Quran Reader tab alongside a verified reciter (such as Sheikh Mahmoud Khalil Al-Husary) and repeat each ayah calmly until your reading feels confident.',
    romanUrduExplanation:
      'Mubarak ho! Aap ne Qaida ke 15 bunyaadi asbaaq mukammal kar liye hain. Ab "Quran Reading" section mein ja kar Surah Al-Fatiha aur chhoti Suraton ki tilawat qari sahab (jese Sheikh Al-Husary) ki aawaz ke saath repeat kar ke mashq karein.',
    pronunciationGuide:
      'Listen first to one full ayah, repeat it slowly watching every diacritic mark, and then read with steady flow.',
    examples: [
      { arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', transliteration: 'Al-hamdu lillaahi Rabbil-aalameen', note: 'Open the Quran Reader to hear full ayah-by-ayah recitation.' },
      { arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ', transliteration: 'Qul a’oodhu bi-rabbil-falaq', note: 'Short Surah ideal for daily fluency practice.' },
    ],
    practiceExercises: [
      'Open the Quran Reading tab and recite Surah Al-Fatiha at 0.75× or 1× speed.',
      'Practice Surah Al-Ikhlas, Al-Falaq, and An-Naas three times daily.',
    ],
  },
];
