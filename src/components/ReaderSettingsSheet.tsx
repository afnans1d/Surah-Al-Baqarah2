import React, {useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  CloudDownload,
  Download,
  Loader2,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {
  BAQARAH_PAGES,
  PAGE_THEMES,
  parseArabicOrLatinNumber,
  RECITERS,
  ReciterId,
  toArabicIndic,
} from '../data/baqarah';
import {
  CachedCountMap,
  DownloadProgress,
  getReciterOfflineTotal,
  TOTAL_VERSES,
} from '../hooks/useOfflineAudio';
import {ThemeMode, VerseBookmark} from '../hooks/useReadingPreferences';
import {SegmentedControl} from './ui/SegmentedControl';
import {Slider} from './ui/Slider';
import {ToggleSwitch} from './ui/ToggleSwitch';

interface ReaderSettingsSheetProps {
  isOpen: boolean;
  currentPage: number;
  theme: ThemeMode;
  fontScale: number;
  tajweedEnabled: boolean;
  bookmarkedVerse: VerseBookmark | null;
  isInstalled: boolean;
  isOnline: boolean;
  isOfflineReady: boolean;
  isPreparingOffline: boolean;
  reciterId: ReciterId;
  offlineSupported: boolean;
  cachedCounts: CachedCountMap;
  downloadProgress: DownloadProgress | null;
  downloadError: string | null;
  onClose: () => void;
  onSelectPage: (page: number) => void;
  onJumpToVerse: (verseNumber: number) => void;
  onGoToDua: () => void;
  onResumeBookmark: () => void;
  onChangeFontScale: (scale: number) => void;
  onResetFont: () => void;
  onToggleTajweed: () => void;
  onSetTheme: (mode: ThemeMode) => void;
  onInstallClick: () => void;
  onPrepareOffline: () => void;
  onSelectReciter: (id: ReciterId) => void;
  onDownloadReciter: (id: ReciterId) => void;
  onCancelDownload: () => void;
  onRemoveReciterCache: (id: ReciterId) => void;
}

const MIN_SCALE = 0.7;
const MAX_SCALE = 1.6;

export const ReaderSettingsSheet: React.FC<ReaderSettingsSheetProps> = ({
  isOpen,
  currentPage,
  theme,
  fontScale,
  tajweedEnabled,
  bookmarkedVerse,
  isInstalled,
  isOnline,
  isOfflineReady,
  isPreparingOffline,
  reciterId,
  offlineSupported,
  cachedCounts,
  downloadProgress,
  downloadError,
  onClose,
  onSelectPage,
  onJumpToVerse,
  onGoToDua,
  onResumeBookmark,
  onChangeFontScale,
  onResetFont,
  onToggleTajweed,
  onSetTheme,
  onInstallClick,
  onPrepareOffline,
  onSelectReciter,
  onDownloadReciter,
  onCancelDownload,
  onRemoveReciterCache,
}) => {
  const [verseInput, setVerseInput] = useState('');
  const [verseError, setVerseError] = useState<string | null>(null);

  const palette = (PAGE_THEMES[currentPage] ?? PAGE_THEMES[1])[theme];
  const zoomPercent = Math.round(fontScale * 100);

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseArabicOrLatinNumber(verseInput);
    if (parsed === null || parsed < 1 || parsed > 286) {
      setVerseError('أدخل رقم آية بين ١ و ٢٨٦');
      return;
    }
    setVerseError(null);
    setVerseInput('');
    onJumpToVerse(parsed);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.14}}
          className="fixed inset-0 z-50 flex items-end sm:items-start sm:justify-end bg-black/22 backdrop-blur-[4px] sm:p-5 sm:pt-16"
          role="dialog"
          aria-modal="true"
          aria-label="إعدادات القراءة والفهرس"
          onClick={onClose}
        >
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 14, scale: 0.98}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            className="ios-sheet-surface relative w-full sm:w-[408px] max-h-[86vh] rounded-t-[28px] sm:rounded-[28px] overflow-hidden flex flex-col"
            style={{color: palette.barText}}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile iOS Sheet Grabber */}
            <div
              className="relative z-10 pt-2.5 pb-1 flex justify-center sm:hidden shrink-0"
              aria-hidden="true"
            >
              <span
                className="w-10 h-1 rounded-full opacity-25"
                style={{backgroundColor: palette.barText}}
              />
            </div>

            {/* Sheet Header */}
            <div
              className="relative z-10 flex items-center justify-between px-5 py-3.5 border-b shrink-0"
              style={{borderColor: 'var(--apple-divider)'}}
            >
              <h2 className="font-editorial text-base font-bold m-0">
                المظهر والصفحات
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                style={{color: palette.barText}}
                className="ios-liquid-pill w-11 h-11 sm:w-9 sm:h-9 rounded-full flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2.1} />
              </button>
            </div>

            {/* Scrollable Apple Inset Grouped Glass List */}
            <div className="relative z-10 overflow-y-auto apple-inner-scroll px-4 py-4 space-y-3.5">
              {/* Section 1: Theme & Font Size */}
              <div className="ios-liquid-tile rounded-[20px] overflow-hidden">
                <div
                  className="p-3.5 border-b"
                  style={{borderColor: 'var(--apple-divider)'}}
                >
                  <SegmentedControl<ThemeMode>
                    ariaLabel="المظهر"
                    value={theme}
                    onChange={onSetTheme}
                    activeTextColor={theme === 'dark' ? '#FFFFFF' : '#141416'}
                    inactiveTextColor={palette.barMutedText}
                    options={[
                      {
                        id: 'light',
                        label: 'نهاري',
                        icon: <Sun className="w-3.5 h-3.5" strokeWidth={2} />,
                      },
                      {
                        id: 'dark',
                        label: 'ليلي',
                        icon: <Moon className="w-3.5 h-3.5" strokeWidth={2} />,
                      },
                    ]}
                  />
                </div>

                {/* Font Size Row */}
                <div className="p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-editorial text-[13px] font-bold">
                      حجم الخط
                    </span>
                    <button
                      type="button"
                      onClick={onResetFont}
                      title="إعادة حجم الخط إلى الافتراضي (١٠٠٪)"
                      style={{color: palette.selectionText}}
                      className="inline-flex items-center gap-1 min-h-[32px] px-2 rounded-lg text-xs font-editorial font-bold tabular-nums cursor-pointer hover:opacity-80"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{toArabicIndic(zoomPercent)}٪</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeFontScale(Math.max(MIN_SCALE, fontScale - 0.08))
                      }
                      aria-label="تصغير الخط"
                      style={{
                        backgroundColor: 'var(--apple-track-bg)',
                        color: palette.barText,
                      }}
                      className="w-11 h-11 rounded-[12px] text-sm font-editorial font-bold active:scale-95 transition-transform cursor-pointer shrink-0"
                    >
                      أ-
                    </button>

                    <Slider
                      value={fontScale}
                      min={MIN_SCALE}
                      max={MAX_SCALE}
                      step={0.02}
                      onChange={onChangeFontScale}
                      ariaLabel="شريط حجم الخط"
                      accentPrimary={palette.accentPrimary}
                      accentSecondary={palette.accentSecondary}
                      thumbSize="md"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        onChangeFontScale(Math.min(MAX_SCALE, fontScale + 0.08))
                      }
                      aria-label="تكبير الخط"
                      style={{
                        backgroundColor: 'var(--apple-track-bg)',
                        color: palette.barText,
                      }}
                      className="w-11 h-11 rounded-[12px] text-base font-editorial font-bold active:scale-95 transition-transform cursor-pointer shrink-0"
                    >
                      أ+
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 2: Tajweed Toggle */}
              <div className="ios-liquid-tile rounded-[20px] overflow-hidden">
                <ToggleSwitch
                  checked={tajweedEnabled}
                  onToggle={onToggleTajweed}
                  title="ألوان أحكام التجويد"
                  subtitle="تمييز المدود والغنة والإخفاء والقلقلة"
                  accentColor={palette.accentPrimary}
                  theme={theme}
                  titleColor={palette.barText}
                  subtitleColor={palette.barMutedText}
                />
              </div>

              {/* Section 3: 5-Page Index & Quick Verse Jump */}
              <div className="ios-liquid-tile rounded-[20px] overflow-hidden p-3.5">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-editorial text-[13px] font-bold">
                    صفحات السورة
                  </span>
                  <span
                    className="font-editorial text-[11.5px]"
                    style={{color: palette.barMutedText}}
                  >
                    اضغط للانتقال
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {BAQARAH_PAGES.map((p) => {
                    const pTheme = PAGE_THEMES[p.page][theme];
                    const isCurrent = p.page === currentPage;
                    const startV = p.verses[0]?.number ?? 1;
                    const endV = p.verses[p.verses.length - 1]?.number ?? 1;

                    const tileFill =
                      theme === 'dark'
                        ? `rgba(255, 255, 255, ${isCurrent ? '0.12' : '0.05'})`
                        : `rgba(255, 255, 255, ${isCurrent ? '0.88' : '0.56'})`;

                    return (
                      <button
                        key={p.page}
                        type="button"
                        onClick={() => {
                          onSelectPage(p.page);
                          onClose();
                        }}
                        style={{
                          background: tileFill,
                          boxShadow: isCurrent
                            ? `0 0 0 1.5px ${pTheme.accentPrimary}`
                            : undefined,
                        }}
                        className={`relative rounded-[14px] p-2.5 text-start border border-black/[0.05] dark:border-white/[0.08] active:scale-[0.96] transition-all cursor-pointer overflow-hidden ${
                          p.page === 5 ? 'col-span-2' : ''
                        }`}
                      >
                        <div
                          className="h-1.5 w-full rounded-full mb-2 opacity-90"
                          style={{
                            background: `linear-gradient(to left, ${pTheme.accentPrimary}, ${pTheme.accentSecondary})`,
                          }}
                        />
                        <div
                          className="font-editorial text-xs font-bold tabular-nums"
                          style={{color: palette.barText}}
                        >
                          صفحة {toArabicIndic(p.page)}
                        </div>
                        <div
                          className="font-editorial text-[10.5px] tabular-nums mt-0.5"
                          style={{color: palette.barMutedText}}
                        >
                          {toArabicIndic(startV)}–{toArabicIndic(endV)}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Jump to Specific Verse (1-286) */}
                <form
                  onSubmit={handleJumpSubmit}
                  className="mt-3 pt-3 border-t"
                  style={{borderColor: 'var(--apple-divider)'}}
                >
                  <label
                    htmlFor="verse-jump-input"
                    className="block font-editorial text-[11.5px] font-bold mb-1.5"
                    style={{color: palette.barMutedText}}
                  >
                    الانتقال المباشر إلى آية (١ – ٢٨٦)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="verse-jump-input"
                      type="text"
                      inputMode="numeric"
                      value={verseInput}
                      onChange={(e) => {
                        setVerseInput(e.target.value);
                        if (verseError) setVerseError(null);
                      }}
                      placeholder="مثال: ٢٥٥"
                      className="flex-1 min-w-0 min-h-[44px] px-3 rounded-[12px] text-xs font-editorial font-bold border border-black/[0.07] dark:border-white/[0.10] bg-white/75 dark:bg-white/[0.06] placeholder:opacity-50"
                      style={{color: palette.barText}}
                    />
                    <button
                      type="submit"
                      style={{
                        backgroundColor: palette.accentPrimary,
                        color: palette.accentOnFill,
                      }}
                      className="min-h-[44px] px-3.5 rounded-[12px] inline-flex items-center justify-center gap-1 text-xs font-editorial font-bold active:scale-[0.97] transition-transform cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>انتقال</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {verseError && (
                    <p
                      role="alert"
                      className="font-editorial text-[11px] font-bold mt-1.5 m-0"
                      style={{color: 'var(--color-danger)'}}
                    >
                      {verseError}
                    </p>
                  )}
                </form>

                <div
                  className="mt-3 pt-3 border-t flex items-center gap-2"
                  style={{borderColor: 'var(--apple-divider)'}}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onGoToDua();
                      onClose();
                    }}
                    style={{color: palette.barText}}
                    className="ios-liquid-pill flex-1 min-h-[44px] rounded-[12px] px-3 inline-flex items-center justify-center gap-2 text-xs font-editorial font-bold active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>دعاء الختمة</span>
                  </button>

                  {bookmarkedVerse && (
                    <button
                      type="button"
                      onClick={() => {
                        onResumeBookmark();
                        onClose();
                      }}
                      style={{
                        backgroundColor: palette.accentPrimary,
                        color: palette.accentOnFill,
                      }}
                      className="flex-1 min-h-[44px] rounded-[12px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-editorial font-bold active:scale-[0.98] transition-transform cursor-pointer tabular-nums"
                    >
                      <Bookmark className="w-3.5 h-3.5" fill="currentColor" />
                      <span>آية {toArabicIndic(bookmarkedVerse.verse)}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Section 4: Offline Reading & Audio Downloads */}
              <div className="ios-liquid-tile rounded-[20px] overflow-hidden p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <WifiOff
                      className="w-4 h-4 shrink-0"
                      style={{color: palette.selectionAccent}}
                    />
                    <span className="font-editorial text-[13px] font-bold">
                      العمل بدون إنترنت
                    </span>
                  </div>

                  {!isOnline ? (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-editorial font-bold"
                      style={{
                        backgroundColor: 'var(--color-warning-tint)',
                        color: 'var(--color-warning)',
                      }}
                    >
                      أنت الآن أوفلاين
                    </span>
                  ) : isOfflineReady ? (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-editorial font-bold"
                      style={{
                        backgroundColor: 'var(--color-success-tint)',
                        color: 'var(--color-success)',
                      }}
                    >
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>جاهز بدون نت</span>
                    </span>
                  ) : (
                    <span
                      className="font-editorial text-[11px]"
                      style={{color: palette.barMutedText}}
                    >
                      غير محفوظ بالكامل
                    </span>
                  )}
                </div>

                {/* Mushaf Text, Tafsir, Fonts & Backdrops Cache Button */}
                <div
                  className="pt-2.5 border-t flex items-center justify-between gap-2.5"
                  style={{borderColor: 'var(--apple-divider)'}}
                >
                  <div className="min-w-0">
                    <div className="font-editorial text-xs font-bold">
                      السورة والتفسير والخلفيات
                    </div>
                    <div
                      className="font-editorial text-[11px] mt-0.5"
                      style={{color: palette.barMutedText}}
                    >
                      {isOfflineReady
                        ? 'محفوظة على جهازك للقراءة في أي وقت'
                        : 'احفظ النصوص والخطوط للقراءة بدون شبكة'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isPreparingOffline}
                    onClick={onPrepareOffline}
                    style={{
                      backgroundColor: isOfflineReady
                        ? 'var(--apple-track-bg)'
                        : palette.accentPrimary,
                      color: isOfflineReady
                        ? palette.barText
                        : palette.accentOnFill,
                    }}
                    className="min-h-[38px] px-3 rounded-[12px] inline-flex items-center gap-1.5 text-[11.5px] font-editorial font-bold active:scale-95 disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isPreparingOffline ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isOfflineReady ? (
                      <RotateCcw className="w-3.5 h-3.5" />
                    ) : (
                      <CloudDownload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isPreparingOffline
                        ? 'جاري الحفظ...'
                        : isOfflineReady
                          ? 'تحديث'
                          : 'حفظ الآن'}
                    </span>
                  </button>
                </div>

                {/* Offline Audio Reciters Manager */}
                {offlineSupported && (
                  <div
                    className="pt-2.5 border-t space-y-2"
                    style={{borderColor: 'var(--apple-divider)'}}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-editorial text-xs font-bold">
                        تحميل التلاوة بدون إنترنت
                      </span>
                      <span
                        className="font-editorial text-[10.5px]"
                        style={{color: palette.barMutedText}}
                      >
                        اختر القارئ للتنزيل
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {RECITERS.filter((r) => r.audioMode !== 'youtube').map(
                        (reciter) => {
                          const total = getReciterOfflineTotal(reciter.id);
                          const cached = cachedCounts[reciter.id] ?? 0;
                          const isReady = total > 0 && cached >= total;
                          const isDownloadingThis =
                            downloadProgress?.reciterId === reciter.id;
                          const isDownloadingOther =
                            downloadProgress !== null && !isDownloadingThis;
                          const pct =
                            isDownloadingThis && downloadProgress.total > 0
                              ? Math.round(
                                  (downloadProgress.completed /
                                    downloadProgress.total) *
                                    100
                                )
                              : 0;
                          const isActive = reciter.id === reciterId;

                          return (
                            <div
                              key={reciter.id}
                              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[12px] border border-black/[0.05] dark:border-white/[0.08]"
                              style={{
                                backgroundColor: isActive
                                  ? theme === 'dark'
                                    ? 'rgba(255,255,255,0.09)'
                                    : 'rgba(255,255,255,0.75)'
                                  : theme === 'dark'
                                    ? 'rgba(255,255,255,0.03)'
                                    : 'rgba(255,255,255,0.42)',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => onSelectReciter(reciter.id)}
                                className="flex items-center gap-2 min-w-0 flex-1 text-start cursor-pointer"
                              >
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{backgroundColor: reciter.chipColor}}
                                />
                                <div className="min-w-0">
                                  <div className="font-editorial text-xs font-bold truncate">
                                    {reciter.name}
                                  </div>
                                  <div
                                    className="font-editorial text-[10px] truncate"
                                    style={{color: palette.barMutedText}}
                                  >
                                    {reciter.qualityLabel}
                                  </div>
                                </div>
                              </button>

                              {isDownloadingThis ? (
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="font-editorial text-[11px] font-bold tabular-nums">
                                    {downloadProgress.total > 1
                                      ? `${toArabicIndic(pct)}٪`
                                      : 'جاري...'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={onCancelDownload}
                                    style={{
                                      backgroundColor: 'var(--apple-track-bg)',
                                      color: palette.barText,
                                    }}
                                    className="min-h-[30px] px-2 rounded-lg text-[10.5px] font-editorial font-bold cursor-pointer"
                                  >
                                    إيقاف
                                  </button>
                                </div>
                              ) : isReady ? (
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span
                                    className="inline-flex items-center gap-1 text-[10.5px] font-editorial font-bold"
                                    style={{color: 'var(--color-success)'}}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>محفوظ</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onRemoveReciterCache(reciter.id)
                                    }
                                    aria-label={`حذف تلاوة ${reciter.name}`}
                                    style={{color: palette.barMutedText}}
                                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/10 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isDownloadingOther}
                                  onClick={() => onDownloadReciter(reciter.id)}
                                  style={{color: palette.selectionText}}
                                  className="ios-liquid-pill min-h-[32px] px-2.5 rounded-full inline-flex items-center gap-1 text-[10.5px] font-editorial font-bold active:scale-95 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  <CloudDownload className="w-3 h-3 shrink-0" />
                                  <span>
                                    {cached > 0 && total > 1
                                      ? `${toArabicIndic(cached)}/${toArabicIndic(TOTAL_VERSES)}`
                                      : 'تحميل'}
                                  </span>
                                </button>
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>

                    {downloadError && (
                      <p
                        role="alert"
                        className="flex items-center gap-1.5 text-[11px] font-editorial font-bold m-0 pt-1"
                        style={{color: 'var(--color-danger)'}}
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{downloadError}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Section 5: Install PWA Row */}
              {!isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInstallClick();
                  }}
                  style={{color: palette.selectionText}}
                  className="ios-liquid-tile w-full min-h-[48px] rounded-[18px] px-4 flex items-center justify-between font-editorial text-[13px] font-bold active:scale-[0.99] transition-transform cursor-pointer"
                >
                  <span>تثبيت التطبيق على الشاشة الرئيسية</span>
                  <Download className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
