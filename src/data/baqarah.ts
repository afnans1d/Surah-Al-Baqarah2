import rawData from './baqarahRaw.json';
import tafsirRaw from './baqarahTafsir.json';

export interface Verse {
  number: number;
  text: string;
}

export interface BaqarahPageData {
  page: number;
  verses: Verse[];
}

export type ReciterId =
  | 'badr'
  | 'maher'
  | 'hudhaify'
  | 'dibirov'
  | 'khader'
  | 'sudais'
  | 'ajamy'
  | 'akhdar';

export type ReciterAudioMode = 'verse' | 'timed-surah' | 'surah' | 'youtube';

export interface ReciterInfo {
  id: ReciterId;
  name: string;
  shortName: string;
  qualityLabel: string;
  chipColor: string;
  chipOnFill: string;
  audioMode: ReciterAudioMode;
  buildAudioUrl: (verseNumber: number) => string;
  surahAudioUrl?: string;
  ayatTimingUrl?: string;
  youtubeVideoId?: string;
}

export type RepeatMode =
  | 'once'
  | 'repeat-2'
  | 'repeat-3'
  | 'repeat-infinite'
  | 'continuous';

export interface ThemePalette {
  accentPrimary: string;
  accentSecondary: string;
  accentOnFill: string;
  bgImage: string;
  bgImageFilter: string;
  bgOverlay: string;
  pageBackground: string;
  cardSurface: string;
  cardBorder: string;
  cardTopWash: string;
  ambientGlow: string;
  pageNumberColor: string;
  verseColors: string[];
  medallionFill: string;
  medallionStroke: string;
  medallionText: string;
  medallionAltFill: string;
  medallionAltStroke: string;
  medallionAltText: string;
  selectionBg: string;
  bookmarkBg: string;
  selectionUnderline: string;
  selectionAccent: string;
  selectionText: string;
  selectionGlow: string;
  barSurface: string;
  barSolidSurface: string;
  barBorder: string;
  barText: string;
  barMutedText: string;
  barControlBg: string;
  ornamentPrimary: string;
  ornamentSecondary: string;
  ornamentAccent: string;
  duaHeadingColor: string;
  duaTextColor: string;
  duaDividerColor: string;
}

export interface PageTheme {
  page: number;
  light: ThemePalette;
  dark: ThemePalette;
}

export const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicIndic(value: number): string {
  return String(value)
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 48;
      return code >= 0 && code <= 9 ? ARABIC_DIGITS[code] : ch;
    })
    .join('');
}

export function parseArabicOrLatinNumber(raw: string): number | null {
  const normalized = raw
    .trim()
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  if (!/^\d+$/.test(normalized)) return null;
  const parsed = Number.parseInt(normalized, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export const APP_LOGO_URL = '/assets/aistudio/Watercolor_Pink_Plumeria_Blossom_ae6cee42.png';
export const SURAH_TITLE: string = rawData.surahTitle;
export const SURAH_UTHMANI_TITLE = 'سُورَةُ ٱلۡبَقَرَةِ';
export const BISMILLAH_TEXT = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
export const BAQARAH_PAGES: BaqarahPageData[] = rawData.pages as BaqarahPageData[];
export const TOTAL_PAGES: number = BAQARAH_PAGES.length;
export const DUA_TITLE: string = rawData.duaTitle;
export const DUA_TEXT: string = rawData.duaText;
export const TAFSIR_BY_VERSE: Record<string, string> = tafsirRaw as Record<string, string>;

export interface PageTafsirEntry {
  verse: number;
  text: string;
}

export const TAFSIR_BY_PAGE: Record<number, PageTafsirEntry[]> = Object.fromEntries(
  BAQARAH_PAGES.map((pageData) => [
    pageData.page,
    pageData.verses.map((v) => ({
      verse: v.number,
      text: TAFSIR_BY_VERSE[String(v.number)] ?? '',
    })),
  ])
);

export function getPageTafsir(page: number): PageTafsirEntry[] {
  return TAFSIR_BY_PAGE[page] ?? [];
}

export function getPageForVerse(verseNumber: number): number {
  for (const page of BAQARAH_PAGES) {
    if (page.verses.some((v) => v.number === verseNumber)) {
      return page.page;
    }
  }
  return 1;
}

function padVerse(num: number): string {
  return `002${String(num).padStart(3, '0')}`;
}

export const RECITERS: ReciterInfo[] = [
  {
    id: 'maher',
    name: 'ماهر المعيقلي',
    shortName: 'ماهر المعيقلي',
    qualityLabel: '١٢٨ kbps · بالآية',
    chipColor: '#F54C91',
    chipOnFill: '#240210',
    audioMode: 'verse',
    buildAudioUrl: (verse) =>
      `https://everyayah.com/data/MaherAlMuaiqly128kbps/${padVerse(verse)}.mp3`,
  },
  {
    id: 'badr',
    name: 'بدر التركي',
    shortName: 'بدر التركي',
    qualityLabel: 'صوت نقي · السورة كاملة',
    chipColor: '#7CD5D9',
    chipOnFill: '#08292C',
    audioMode: 'surah',
    surahAudioUrl: 'https://cdn.mp3quran.net/audio/badr-turki/r1/002.mp3',
    buildAudioUrl: () => 'https://cdn.mp3quran.net/audio/badr-turki/r1/002.mp3',
  },
  {
    id: 'hudhaify',
    name: 'علي بن عبد الرحمن الحذيفي',
    shortName: 'علي الحذيفي',
    qualityLabel: '١٢٨ kbps · بالآية',
    chipColor: '#99ADFF',
    chipOnFill: '#0E1740',
    audioMode: 'verse',
    buildAudioUrl: (verse) =>
      `https://everyayah.com/data/Hudhaify_128kbps/${padVerse(verse)}.mp3`,
  },
  {
    id: 'dibirov',
    name: 'محمد ديبيروف',
    shortName: 'محمد ديبيروف',
    qualityLabel: 'جودة فائقة · السورة كاملة',
    chipColor: '#C4E02F',
    chipOnFill: '#1A2400',
    audioMode: 'surah',
    surahAudioUrl: 'https://cdn.mp3quran.net/audio/muhammad-dibirov/r1/002.mp3',
    buildAudioUrl: () => 'https://cdn.mp3quran.net/audio/muhammad-dibirov/r1/002.mp3',
  },
  {
    id: 'khader',
    name: 'أحمد خضر',
    shortName: 'أحمد خضر',
    qualityLabel: 'سورة البقرة · صوت خاشع',
    chipColor: '#FFA547',
    chipOnFill: '#241000',
    audioMode: 'youtube',
    youtubeVideoId: 'JEfm_GwZqsE',
    buildAudioUrl: () => '',
  },
  {
    id: 'sudais',
    name: 'عبد الرحمن السديس',
    shortName: 'السديس',
    qualityLabel: 'جودة عالية · بالآية',
    chipColor: '#B696E3',
    chipOnFill: '#170B2E',
    audioMode: 'timed-surah',
    surahAudioUrl: 'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/002.mp3',
    ayatTimingUrl: 'https://www.mp3quran.net/api/v3/ayat_timing?surah=2&read=54',
    buildAudioUrl: (verse) =>
      `https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/${padVerse(verse)}.mp3`,
  },
  {
    id: 'ajamy',
    name: 'أحمد بن علي العجمي',
    shortName: 'أحمد العجمي',
    qualityLabel: '١٢٨ kbps · بالآية',
    chipColor: '#FFA9DD',
    chipOnFill: '#33061D',
    audioMode: 'verse',
    buildAudioUrl: (verse) =>
      `https://everyayah.com/data/Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net/${padVerse(verse)}.mp3`,
  },
  {
    id: 'akhdar',
    name: 'إبراهيم الأخضر',
    shortName: 'إبراهيم الأخضر',
    qualityLabel: 'صوت نقي · بالآية',
    chipColor: '#FEB700',
    chipOnFill: '#241B00',
    audioMode: 'timed-surah',
    surahAudioUrl: 'https://cdn.mp3quran.net/audio/ibrahim-akhdar/r1/002.mp3',
    ayatTimingUrl: 'https://www.mp3quran.net/api/v3/ayat_timing?surah=2&read=1',
    buildAudioUrl: (verse) =>
      `https://everyayah.com/data/Ibrahim_Akhdar_32kbps/${padVerse(verse)}.mp3`,
  },
];

export const PAGE_THEMES: Record<number, PageTheme> = {
  // 1: Rose Pink — Dreamy Pastel Rose Glow (Verses 1–66)
  1: {
    page: 1,
    light: {
      accentPrimary: '#F54C91',
      accentSecondary: '#FFA9DD',
      accentOnFill: '#FFFFFF',
      bgImage: '/assets/aistudio/Dreamy_Pastel_Rose_and_Lavender_Glow_7bb9dbdd.png',
      bgImageFilter: 'brightness(1.08) saturate(0.86)',
      bgOverlay:
        'linear-gradient(180deg, rgba(255, 250, 253, 0.40) 0%, rgba(255, 248, 252, 0.48) 50%, rgba(255, 250, 254, 0.44) 100%)',
      pageBackground: '#FFF4FA',
      cardSurface: '#FFF5FA',
      cardBorder: 'rgba(245, 76, 145, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(255, 169, 221, 0.48) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(245, 76, 145, 0.24) 0%, transparent 74%)',
      ambientGlow: 'rgba(245, 76, 145, 0.36)',
      pageNumberColor: '#8A0F44',
      verseColors: ['#0C0D12'],
      medallionFill: 'rgba(255, 232, 246, 0.72)',
      medallionStroke: '#F54C91',
      medallionText: '#850E41',
      medallionAltFill: 'rgba(255, 245, 251, 0.78)',
      medallionAltStroke: '#FFA9DD',
      medallionAltText: '#9E1450',
      selectionBg: 'rgba(255, 169, 221, 0.44)',
      bookmarkBg: 'rgba(255, 169, 221, 0.28)',
      selectionUnderline: 'rgba(245, 76, 145, 0.60)',
      selectionAccent: '#F54C91',
      selectionText: '#850E41',
      selectionGlow: 'rgba(245, 76, 145, 0.38)',
      barSurface: 'rgba(255, 255, 255, 0.26)',
      barSolidSurface: '#FFFFFF',
      barBorder: 'rgba(255, 255, 255, 0.78)',
      barText: '#141416',
      barMutedText: 'rgba(20, 20, 24, 0.72)',
      barControlBg: 'rgba(255, 255, 255, 0.34)',
      ornamentPrimary: '#FFA9DD',
      ornamentSecondary: '#FF86CC',
      ornamentAccent: '#F54C91',
      duaHeadingColor: '#850E41',
      duaTextColor: '#141416',
      duaDividerColor: '#F54C91',
    },
    dark: {
      accentPrimary: '#FFA9DD',
      accentSecondary: '#F54C91',
      accentOnFill: '#1A0812',
      bgImage: '/assets/aistudio/Dreamy_Pastel_Rose_and_Lavender_Glow_7bb9dbdd.png',
      bgImageFilter: 'brightness(0.42) saturate(1.24) contrast(1.08)',
      bgOverlay:
        'linear-gradient(180deg, rgba(16, 8, 22, 0.50) 0%, rgba(12, 6, 18, 0.56) 100%)',
      pageBackground: '#130916',
      cardSurface: '#140B10',
      cardBorder: 'rgba(255, 169, 221, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(255, 169, 221, 0.26) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(245, 76, 145, 0.22) 0%, transparent 74%)',
      ambientGlow: 'rgba(255, 169, 221, 0.28)',
      pageNumberColor: '#FFA9DD',
      verseColors: ['#F8F8FA'],
      medallionFill: 'rgba(46, 17, 33, 0.72)',
      medallionStroke: '#FFA9DD',
      medallionText: '#FFD6EE',
      medallionAltFill: 'rgba(34, 12, 24, 0.72)',
      medallionAltStroke: '#F54C91',
      medallionAltText: '#FFC2E4',
      selectionBg: 'rgba(255, 169, 221, 0.26)',
      bookmarkBg: 'rgba(245, 76, 145, 0.18)',
      selectionUnderline: 'rgba(255, 169, 221, 0.60)',
      selectionAccent: '#FFA9DD',
      selectionText: '#FFC9E9',
      selectionGlow: 'rgba(255, 169, 221, 0.44)',
      barSurface: 'rgba(24, 18, 22, 0.42)',
      barSolidSurface: '#1C1C1E',
      barBorder: 'rgba(255, 255, 255, 0.34)',
      barText: '#F8F8FA',
      barMutedText: 'rgba(235, 235, 245, 0.74)',
      barControlBg: 'rgba(255, 255, 255, 0.12)',
      ornamentPrimary: '#FFA9DD',
      ornamentSecondary: '#FF86CC',
      ornamentAccent: '#F54C91',
      duaHeadingColor: '#FFA9DD',
      duaTextColor: '#F8F8FA',
      duaDividerColor: '#FFA9DD',
    },
  },

  // 2: Sky Blue-Cyan — Soft Blue-Cyan Backdrop (Verses 67–121)
  2: {
    page: 2,
    light: {
      accentPrimary: '#0096C7',
      accentSecondary: '#48CAE4',
      accentOnFill: '#FFFFFF',
      bgImage: '/assets/aistudio/Soft_Blue-Cyan_Gradient_Backdrop_7163ace4.png',
      bgImageFilter: 'brightness(1.24) saturate(0.76) contrast(0.90)',
      bgOverlay:
        'linear-gradient(180deg, rgba(242, 251, 255, 0.62) 0%, rgba(245, 253, 255, 0.56) 50%, rgba(240, 251, 255, 0.60) 100%)',
      pageBackground: '#ECF9FC',
      cardSurface: '#F3FEFF',
      cardBorder: 'rgba(0, 150, 199, 0.26)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(72, 202, 228, 0.36) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(0, 150, 199, 0.28) 0%, transparent 74%)',
      ambientGlow: 'rgba(0, 150, 199, 0.34)',
      pageNumberColor: '#004D6B',
      verseColors: ['#0B0D12'],
      medallionFill: 'rgba(214, 245, 253, 0.78)',
      medallionStroke: '#0096C7',
      medallionText: '#00425C',
      medallionAltFill: 'rgba(235, 250, 254, 0.82)',
      medallionAltStroke: '#48CAE4',
      medallionAltText: '#004D6B',
      selectionBg: 'rgba(72, 202, 228, 0.30)',
      bookmarkBg: 'rgba(0, 150, 199, 0.16)',
      selectionUnderline: 'rgba(0, 119, 182, 0.58)',
      selectionAccent: '#0077B6',
      selectionText: '#00425C',
      selectionGlow: 'rgba(0, 150, 199, 0.36)',
      barSurface: 'rgba(255, 255, 255, 0.26)',
      barSolidSurface: '#FFFFFF',
      barBorder: 'rgba(255, 255, 255, 0.78)',
      barText: '#141416',
      barMutedText: 'rgba(20, 20, 24, 0.72)',
      barControlBg: 'rgba(255, 255, 255, 0.34)',
      ornamentPrimary: '#0096C7',
      ornamentSecondary: '#48CAE4',
      ornamentAccent: '#0077B6',
      duaHeadingColor: '#00425C',
      duaTextColor: '#141416',
      duaDividerColor: '#0096C7',
    },
    dark: {
      accentPrimary: '#48CAE4',
      accentSecondary: '#0096C7',
      accentOnFill: '#031D29',
      bgImage: '/assets/aistudio/Soft_Blue-Cyan_Gradient_Backdrop_7163ace4.png',
      bgImageFilter: 'brightness(0.50) saturate(1.16) contrast(1.06)',
      bgOverlay:
        'linear-gradient(180deg, rgba(4, 12, 24, 0.46) 0%, rgba(5, 16, 28, 0.54) 100%)',
      pageBackground: '#061522',
      cardSurface: '#091518',
      cardBorder: 'rgba(72, 202, 228, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(0, 150, 199, 0.24) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(72, 202, 228, 0.18) 0%, transparent 74%)',
      ambientGlow: 'rgba(72, 202, 228, 0.28)',
      pageNumberColor: '#7CE0F4',
      verseColors: ['#F8F8FA'],
      medallionFill: 'rgba(10, 38, 48, 0.74)',
      medallionStroke: '#48CAE4',
      medallionText: '#C2F3FC',
      medallionAltFill: 'rgba(7, 29, 38, 0.74)',
      medallionAltStroke: '#0096C7',
      medallionAltText: '#9EEBF9',
      selectionBg: 'rgba(0, 150, 199, 0.26)',
      bookmarkBg: 'rgba(72, 202, 228, 0.18)',
      selectionUnderline: 'rgba(72, 202, 228, 0.60)',
      selectionAccent: '#48CAE4',
      selectionText: '#C2F3FC',
      selectionGlow: 'rgba(0, 150, 199, 0.44)',
      barSurface: 'rgba(18, 24, 28, 0.42)',
      barSolidSurface: '#1C1C1E',
      barBorder: 'rgba(255, 255, 255, 0.34)',
      barText: '#F8F8FA',
      barMutedText: 'rgba(235, 235, 245, 0.74)',
      barControlBg: 'rgba(255, 255, 255, 0.12)',
      ornamentPrimary: '#48CAE4',
      ornamentSecondary: '#0096C7',
      ornamentAccent: '#7CE0F4',
      duaHeadingColor: '#7CE0F4',
      duaTextColor: '#F8F8FA',
      duaDividerColor: '#48CAE4',
    },
  },

  // 3: Warm Peach & Amber Gold — Warm Peach to Cream (Verses 122–176)
  3: {
    page: 3,
    light: {
      accentPrimary: '#F59E0B',
      accentSecondary: '#FFE26F',
      accentOnFill: '#2B1400',
      bgImage: '/assets/aistudio/Warm_Peach_to_Cream_Gradient_d70f64d8.png',
      bgImageFilter: 'brightness(1.08) saturate(0.84)',
      bgOverlay:
        'linear-gradient(180deg, rgba(255, 250, 244, 0.42) 0%, rgba(255, 252, 246, 0.48) 100%)',
      pageBackground: '#FFF6EB',
      cardSurface: '#FFFDF2',
      cardBorder: 'rgba(245, 158, 11, 0.26)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(255, 226, 111, 0.48) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(245, 158, 11, 0.28) 0%, transparent 74%)',
      ambientGlow: 'rgba(245, 158, 11, 0.34)',
      pageNumberColor: '#873900',
      verseColors: ['#0C0D12'],
      medallionFill: 'rgba(255, 241, 214, 0.76)',
      medallionStroke: '#EA7E00',
      medallionText: '#753100',
      medallionAltFill: 'rgba(255, 248, 229, 0.80)',
      medallionAltStroke: '#F59E0B',
      medallionAltText: '#873900',
      selectionBg: 'rgba(245, 158, 11, 0.28)',
      bookmarkBg: 'rgba(255, 226, 111, 0.34)',
      selectionUnderline: 'rgba(199, 93, 0, 0.58)',
      selectionAccent: '#C45B00',
      selectionText: '#753100',
      selectionGlow: 'rgba(245, 158, 11, 0.38)',
      barSurface: 'rgba(255, 255, 255, 0.26)',
      barSolidSurface: '#FFFFFF',
      barBorder: 'rgba(255, 255, 255, 0.78)',
      barText: '#141416',
      barMutedText: 'rgba(20, 20, 24, 0.72)',
      barControlBg: 'rgba(255, 255, 255, 0.34)',
      ornamentPrimary: '#F59E0B',
      ornamentSecondary: '#FFE26F',
      ornamentAccent: '#D46600',
      duaHeadingColor: '#753100',
      duaTextColor: '#141416',
      duaDividerColor: '#EA7E00',
    },
    dark: {
      accentPrimary: '#FBBF24',
      accentSecondary: '#F59E0B',
      accentOnFill: '#211102',
      bgImage: '/assets/aistudio/Warm_Peach_to_Cream_Gradient_d70f64d8.png',
      bgImageFilter: 'brightness(0.38) saturate(1.26) contrast(1.08)',
      bgOverlay:
        'linear-gradient(180deg, rgba(24, 11, 6, 0.52) 0%, rgba(18, 10, 5, 0.58) 100%)',
      pageBackground: '#1C0E06',
      cardSurface: '#150F09',
      cardBorder: 'rgba(251, 191, 36, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(251, 191, 36, 0.22) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(245, 158, 11, 0.16) 0%, transparent 74%)',
      ambientGlow: 'rgba(251, 191, 36, 0.26)',
      pageNumberColor: '#FFE26F',
      verseColors: ['#F8F8FA'],
      medallionFill: 'rgba(41, 24, 8, 0.74)',
      medallionStroke: '#FBBF24',
      medallionText: '#FFE499',
      medallionAltFill: 'rgba(30, 19, 6, 0.74)',
      medallionAltStroke: '#F59E0B',
      medallionAltText: '#FFDDB8',
      selectionBg: 'rgba(251, 191, 36, 0.24)',
      bookmarkBg: 'rgba(245, 158, 11, 0.18)',
      selectionUnderline: 'rgba(251, 191, 36, 0.60)',
      selectionAccent: '#FBBF24',
      selectionText: '#FFE499',
      selectionGlow: 'rgba(245, 158, 11, 0.44)',
      barSurface: 'rgba(26, 20, 16, 0.42)',
      barSolidSurface: '#1C1C1E',
      barBorder: 'rgba(255, 255, 255, 0.34)',
      barText: '#F8F8FA',
      barMutedText: 'rgba(235, 235, 245, 0.74)',
      barControlBg: 'rgba(255, 255, 255, 0.12)',
      ornamentPrimary: '#FBBF24',
      ornamentSecondary: '#FFE26F',
      ornamentAccent: '#F59E0B',
      duaHeadingColor: '#FFE26F',
      duaTextColor: '#F8F8FA',
      duaDividerColor: '#FBBF24',
    },
  },

  // 4: Emerald Spring Green — Soft Spring Green (Verses 177–218)
  4: {
    page: 4,
    light: {
      accentPrimary: '#22C55E',
      accentSecondary: '#00AE7D',
      accentOnFill: '#052912',
      bgImage: '/assets/aistudio/Soft_Spring_Green_Gradient_23f92f74.png',
      bgImageFilter: 'brightness(1.14) saturate(0.72) contrast(0.94)',
      bgOverlay:
        'linear-gradient(180deg, rgba(246, 253, 240, 0.52) 0%, rgba(248, 254, 244, 0.56) 100%)',
      pageBackground: '#F0FCF2',
      cardSurface: '#F6FEF8',
      cardBorder: 'rgba(34, 197, 94, 0.26)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(34, 197, 94, 0.32) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(0, 174, 125, 0.24) 0%, transparent 74%)',
      ambientGlow: 'rgba(34, 197, 94, 0.32)',
      pageNumberColor: '#14532D',
      verseColors: ['#0B0D12'],
      medallionFill: 'rgba(220, 249, 228, 0.78)',
      medallionStroke: '#008A63',
      medallionText: '#14532D',
      medallionAltFill: 'rgba(236, 253, 241, 0.82)',
      medallionAltStroke: '#22C55E',
      medallionAltText: '#166534',
      selectionBg: 'rgba(34, 197, 94, 0.26)',
      bookmarkBg: 'rgba(0, 174, 125, 0.18)',
      selectionUnderline: 'rgba(0, 122, 87, 0.56)',
      selectionAccent: '#007A57',
      selectionText: '#14532D',
      selectionGlow: 'rgba(34, 197, 94, 0.34)',
      barSurface: 'rgba(255, 255, 255, 0.26)',
      barSolidSurface: '#FFFFFF',
      barBorder: 'rgba(255, 255, 255, 0.78)',
      barText: '#141416',
      barMutedText: 'rgba(20, 20, 24, 0.72)',
      barControlBg: 'rgba(255, 255, 255, 0.34)',
      ornamentPrimary: '#22C55E',
      ornamentSecondary: '#00AE7D',
      ornamentAccent: '#007A57',
      duaHeadingColor: '#14532D',
      duaTextColor: '#141416',
      duaDividerColor: '#008A63',
    },
    dark: {
      accentPrimary: '#4ADE80',
      accentSecondary: '#00AE7D',
      accentOnFill: '#052210',
      bgImage: '/assets/aistudio/Soft_Spring_Green_Gradient_23f92f74.png',
      bgImageFilter: 'brightness(0.36) saturate(1.16) contrast(1.06)',
      bgOverlay:
        'linear-gradient(180deg, rgba(7, 18, 10, 0.52) 0%, rgba(5, 14, 8, 0.58) 100%)',
      pageBackground: '#07170C',
      cardSurface: '#0B160F',
      cardBorder: 'rgba(74, 222, 128, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(74, 222, 128, 0.20) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(0, 174, 125, 0.16) 0%, transparent 74%)',
      ambientGlow: 'rgba(74, 222, 128, 0.26)',
      pageNumberColor: '#86EFAC',
      verseColors: ['#F8F8FA'],
      medallionFill: 'rgba(14, 38, 22, 0.74)',
      medallionStroke: '#4ADE80',
      medallionText: '#DCFCE7',
      medallionAltFill: 'rgba(10, 30, 18, 0.74)',
      medallionAltStroke: '#00AE7D',
      medallionAltText: '#BBF7D0',
      selectionBg: 'rgba(74, 222, 128, 0.24)',
      bookmarkBg: 'rgba(0, 174, 125, 0.18)',
      selectionUnderline: 'rgba(74, 222, 128, 0.58)',
      selectionAccent: '#4ADE80',
      selectionText: '#DCFCE7',
      selectionGlow: 'rgba(74, 222, 128, 0.40)',
      barSurface: 'rgba(16, 24, 19, 0.42)',
      barSolidSurface: '#1C1C1E',
      barBorder: 'rgba(255, 255, 255, 0.34)',
      barText: '#F8F8FA',
      barMutedText: 'rgba(235, 235, 245, 0.74)',
      barControlBg: 'rgba(255, 255, 255, 0.12)',
      ornamentPrimary: '#4ADE80',
      ornamentSecondary: '#00AE7D',
      ornamentAccent: '#86EFAC',
      duaHeadingColor: '#86EFAC',
      duaTextColor: '#F8F8FA',
      duaDividerColor: '#4ADE80',
    },
  },

  // 5: Crimson Ruby Red — Dreamy Crimson Rose (Verses 219–252)
  5: {
    page: 5,
    light: {
      accentPrimary: '#D12C4A',
      accentSecondary: '#F15942',
      accentOnFill: '#FFFFFF',
      bgImage: '/assets/aistudio/Dreamy_Crimson_Rose_Gradient_5067f08b.png',
      bgImageFilter: 'brightness(1.30) saturate(0.66) contrast(0.88)',
      bgOverlay:
        'linear-gradient(180deg, rgba(255, 243, 245, 0.66) 0%, rgba(255, 247, 248, 0.62) 100%)',
      pageBackground: '#FFF0F2',
      cardSurface: '#FFF6F5',
      cardBorder: 'rgba(209, 44, 74, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(209, 44, 74, 0.28) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(241, 89, 66, 0.22) 0%, transparent 74%)',
      ambientGlow: 'rgba(209, 44, 74, 0.30)',
      pageNumberColor: '#881327',
      verseColors: ['#0C0D12'],
      medallionFill: 'rgba(254, 226, 232, 0.84)',
      medallionStroke: '#D12C4A',
      medallionText: '#7F1224',
      medallionAltFill: 'rgba(255, 237, 235, 0.86)',
      medallionAltStroke: '#F15942',
      medallionAltText: '#8A2116',
      selectionBg: 'rgba(209, 44, 74, 0.22)',
      bookmarkBg: 'rgba(241, 89, 66, 0.18)',
      selectionUnderline: 'rgba(184, 29, 58, 0.58)',
      selectionAccent: '#B81D3A',
      selectionText: '#7F1224',
      selectionGlow: 'rgba(209, 44, 74, 0.32)',
      barSurface: 'rgba(255, 255, 255, 0.26)',
      barSolidSurface: '#FFFFFF',
      barBorder: 'rgba(255, 255, 255, 0.78)',
      barText: '#141416',
      barMutedText: 'rgba(20, 20, 24, 0.72)',
      barControlBg: 'rgba(255, 255, 255, 0.34)',
      ornamentPrimary: '#D12C4A',
      ornamentSecondary: '#F15942',
      ornamentAccent: '#9F1239',
      duaHeadingColor: '#7F1224',
      duaTextColor: '#141416',
      duaDividerColor: '#D12C4A',
    },
    dark: {
      accentPrimary: '#FF6B81',
      accentSecondary: '#E11D48',
      accentOnFill: '#26050B',
      bgImage: '/assets/aistudio/Dreamy_Crimson_Rose_Gradient_5067f08b.png',
      bgImageFilter: 'brightness(0.54) saturate(1.08) contrast(1.05)',
      bgOverlay:
        'linear-gradient(180deg, rgba(22, 4, 8, 0.48) 0%, rgba(16, 3, 6, 0.56) 100%)',
      pageBackground: '#1D060A',
      cardSurface: '#14090B',
      cardBorder: 'rgba(255, 107, 129, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(255, 107, 129, 0.22) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(225, 29, 72, 0.18) 0%, transparent 74%)',
      ambientGlow: 'rgba(255, 107, 129, 0.26)',
      pageNumberColor: '#FFA3B1',
      verseColors: ['#F8F8FA'],
      medallionFill: 'rgba(54, 14, 22, 0.74)',
      medallionStroke: '#FF6B81',
      medallionText: '#FFE2E7',
      medallionAltFill: 'rgba(38, 10, 16, 0.74)',
      medallionAltStroke: '#E11D48',
      medallionAltText: '#FFC2CC',
      selectionBg: 'rgba(255, 107, 129, 0.24)',
      bookmarkBg: 'rgba(225, 29, 72, 0.18)',
      selectionUnderline: 'rgba(255, 107, 129, 0.58)',
      selectionAccent: '#FF6B81',
      selectionText: '#FFD1D9',
      selectionGlow: 'rgba(255, 107, 129, 0.40)',
      barSurface: 'rgba(24, 18, 19, 0.42)',
      barSolidSurface: '#1C1C1E',
      barBorder: 'rgba(255, 255, 255, 0.34)',
      barText: '#F8F8FA',
      barMutedText: 'rgba(235, 235, 245, 0.74)',
      barControlBg: 'rgba(255, 255, 255, 0.12)',
      ornamentPrimary: '#FF6B81',
      ornamentSecondary: '#E11D48',
      ornamentAccent: '#FFA3B1',
      duaHeadingColor: '#FFA3B1',
      duaTextColor: '#F8F8FA',
      duaDividerColor: '#FF6B81',
    },
  },

  // 6: Royal Lavender Violet — Dreamy Lavender Violet (Verses 253–286 + Khatmah Dua)
  6: {
    page: 6,
    light: {
      accentPrimary: '#7C3AED',
      accentSecondary: '#A78BFA',
      accentOnFill: '#FFFFFF',
      bgImage: '/assets/aistudio/Dreamy_Lavender_Violet_Gradient_ef05b53a.png',
      bgImageFilter: 'brightness(1.36) saturate(0.74) contrast(0.88)',
      bgOverlay:
        'linear-gradient(180deg, rgba(249, 245, 255, 0.66) 0%, rgba(251, 248, 255, 0.64) 100%)',
      pageBackground: '#F6F0FF',
      cardSurface: '#F8F4FF',
      cardBorder: 'rgba(124, 58, 237, 0.28)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(167, 139, 250, 0.40) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(124, 58, 237, 0.22) 0%, transparent 74%)',
      ambientGlow: 'rgba(124, 58, 237, 0.34)',
      pageNumberColor: '#4C1D95',
      verseColors: ['#0C0D12'],
      medallionFill: 'rgba(235, 222, 255, 0.78)',
      medallionStroke: '#7C3AED',
      medallionText: '#44208A',
      medallionAltFill: 'rgba(244, 237, 255, 0.82)',
      medallionAltStroke: '#A78BFA',
      medallionAltText: '#4C1D95',
      selectionBg: 'rgba(167, 139, 250, 0.34)',
      bookmarkBg: 'rgba(124, 58, 237, 0.18)',
      selectionUnderline: 'rgba(109, 40, 217, 0.56)',
      selectionAccent: '#6D28D9',
      selectionText: '#44208A',
      selectionGlow: 'rgba(124, 58, 237, 0.36)',
      barSurface: 'rgba(255, 255, 255, 0.26)',
      barSolidSurface: '#FFFFFF',
      barBorder: 'rgba(255, 255, 255, 0.78)',
      barText: '#141416',
      barMutedText: 'rgba(20, 20, 24, 0.72)',
      barControlBg: 'rgba(255, 255, 255, 0.34)',
      ornamentPrimary: '#7C3AED',
      ornamentSecondary: '#A78BFA',
      ornamentAccent: '#6D28D9',
      duaHeadingColor: '#44208A',
      duaTextColor: '#141416',
      duaDividerColor: '#7C3AED',
    },
    dark: {
      accentPrimary: '#C4B5FD',
      accentSecondary: '#8B5CF6',
      accentOnFill: '#1B0D36',
      bgImage: '/assets/aistudio/Dreamy_Lavender_Violet_Gradient_ef05b53a.png',
      bgImageFilter: 'brightness(0.60) saturate(1.12) contrast(1.04)',
      bgOverlay:
        'linear-gradient(180deg, rgba(14, 8, 24, 0.44) 0%, rgba(10, 6, 18, 0.52) 100%)',
      pageBackground: '#150C24',
      cardSurface: '#120D1C',
      cardBorder: 'rgba(196, 181, 253, 0.24)',
      cardTopWash:
        'radial-gradient(85% 110% at 85% 0%, rgba(167, 139, 250, 0.24) 0%, transparent 74%), radial-gradient(85% 110% at 15% 100%, rgba(139, 92, 246, 0.18) 0%, transparent 74%)',
      ambientGlow: 'rgba(167, 139, 250, 0.28)',
      pageNumberColor: '#DDD6FE',
      verseColors: ['#F8F8FA'],
      medallionFill: 'rgba(30, 21, 51, 0.74)',
      medallionStroke: '#C4B5FD',
      medallionText: '#EDE9FE',
      medallionAltFill: 'rgba(22, 15, 38, 0.74)',
      medallionAltStroke: '#8B5CF6',
      medallionAltText: '#DDD6FE',
      selectionBg: 'rgba(167, 139, 250, 0.26)',
      bookmarkBg: 'rgba(139, 92, 246, 0.18)',
      selectionUnderline: 'rgba(196, 181, 253, 0.60)',
      selectionAccent: '#C4B5FD',
      selectionText: '#EDE9FE',
      selectionGlow: 'rgba(167, 139, 250, 0.44)',
      barSurface: 'rgba(22, 19, 28, 0.42)',
      barSolidSurface: '#1C1C1E',
      barBorder: 'rgba(255, 255, 255, 0.34)',
      barText: '#F8F8FA',
      barMutedText: 'rgba(235, 235, 245, 0.74)',
      barControlBg: 'rgba(255, 255, 255, 0.12)',
      ornamentPrimary: '#C4B5FD',
      ornamentSecondary: '#8B5CF6',
      ornamentAccent: '#A78BFA',
      duaHeadingColor: '#DDD6FE',
      duaTextColor: '#F8F8FA',
      duaDividerColor: '#C4B5FD',
    },
  },
};

