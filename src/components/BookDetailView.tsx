import React, { useState, useMemo, useEffect } from 'react';
import { 
  ArrowLeft, 
  Search, 
  Bookmark, 
  Share2, 
  Volume2, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  BookMarked, 
  Hash, 
  ListOrdered,
  Filter,
  UserCheck,
  ShieldCheck,
  Download,
  Loader2,
  GraduationCap
} from 'lucide-react';

import { HadeesItem, HadithBook } from '../types';
import { fetchHadithByNumber, fetchHadithRange, fetchFullBookEdition, BOOK_API_KEYS } from '../services/hadithApi';
import { getHadithExplanation } from '../utils/hadithExplanation';

interface BookDetailViewProps {
  bookName: string;
  bookInfo?: HadithBook;
  allHadees: HadeesItem[];
  onBack: () => void;
  favorites: string[];
  onToggleFavorite: (item: HadeesItem) => void;
  onReadFull: (item: HadeesItem) => void;
}

export const BookDetailView: React.FC<BookDetailViewProps> = ({
  bookName,
  bookInfo,
  allHadees,
  onBack,
  favorites,
  onToggleFavorite,
  onReadFull
}) => {
  // Navigation & Filtering within this book
  const [jumpHadithNum, setJumpHadithNum] = useState<string>('');
  const [searchInBook, setSearchInBook] = useState<string>('');
  const [selectedChapter, setSelectedChapter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Audio & API state
  const [extraApiItems, setExtraApiItems] = useState<HadeesItem[]>([]);
  const [isFetchingApi, setIsFetchingApi] = useState<boolean>(false);
  const [fullLoadingProgress, setFullLoadingProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [apiFetchError, setApiFetchError] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pagination state (20 Hadiths per page)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 20;

  // Book metadata config
  const normBookName = bookName.toLowerCase().trim();
  const apiConfig = BOOK_API_KEYS[normBookName] || BOOK_API_KEYS['bukhari'];

  // Auto-load full edition from API on mount whenever bookName changes
  useEffect(() => {
    let isMounted = true;
    const loadFull = async () => {
      setIsFetchingApi(true);
      setApiFetchError(null);
      setFullLoadingProgress({ loaded: 0, total: apiConfig.totalHadiths });
      try {
        const items = await fetchFullBookEdition(bookName, (loaded, total) => {
          if (isMounted) setFullLoadingProgress({ loaded, total });
        });
        if (isMounted && items.length > 0) {
          setExtraApiItems(items);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) setApiFetchError(`Could not load complete ${bookName} collection.`);
      } finally {
        if (isMounted) {
          setIsFetchingApi(false);
          setFullLoadingProgress(null);
        }
      }
    };
    loadFull();
    return () => {
      isMounted = false;
    };
  }, [bookName]);

  // Handle fetching single Hadith by number live from API CDN
  const handleFetchHadithFromApi = async (numToFetch: string) => {
    if (!numToFetch.trim()) return;
    setIsFetchingApi(true);
    setApiFetchError(null);
    try {
      const fetched = await fetchHadithByNumber(bookName, numToFetch.trim());
      if (fetched) {
        setExtraApiItems(prev => {
          if (prev.some(x => x.hadithNumber === fetched.hadithNumber)) return prev;
          return [...prev, fetched];
        });
      } else {
        setApiFetchError(`Hadith #${numToFetch} was not found in digital archive for ${bookName}.`);
      }
    } catch {
      setApiFetchError(`Unable to retrieve Hadith #${numToFetch} at this moment.`);
    } finally {
      setIsFetchingApi(false);
    }
  };

  // Handle fetching next range of Hadiths
  const handleFetchNextRange = async (startNum: number, count: number = 20) => {
    setIsFetchingApi(true);
    setApiFetchError(null);
    try {
      const rangeItems = await fetchHadithRange(bookName, startNum, count);
      if (rangeItems.length > 0) {
        setExtraApiItems(prev => {
          const existing = new Set(prev.map(x => x.hadithNumber));
          const newItems = rangeItems.filter(x => !existing.has(x.hadithNumber));
          return [...prev, ...newItems];
        });
      }
    } catch {
      setApiFetchError(`Failed to fetch Hadiths #${startNum}-${startNum + count - 1}.`);
    } finally {
      setIsFetchingApi(false);
    }
  };

  // Handle loading full collection into memory
  const handleLoadFullCollection = async () => {
    setIsFetchingApi(true);
    setApiFetchError(null);
    setFullLoadingProgress({ loaded: 0, total: apiConfig.totalHadiths });
    try {
      const items = await fetchFullBookEdition(bookName, (loaded, total) => {
        setFullLoadingProgress({ loaded, total });
      });
      if (items.length > 0) {
        setExtraApiItems(items);
      }
    } catch (err) {
      console.error(err);
      setApiFetchError(`Could not load complete ${bookName} collection.`);
    } finally {
      setIsFetchingApi(false);
      setFullLoadingProgress(null);
    }
  };

  // Helper for normalized book matching
  const normName = (s: string) => s.toLowerCase().replace(/[\s\-_']/g, '');
  const matchBookName = (b1: string, b2: string) => {
    const n1 = normName(b1);
    const n2 = normName(b2);
    return n1 === n2 || n1.includes(n2) || n2.includes(n1);
  };

  // Reset pagination when filters or book change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedChapter, jumpHadithNum, searchInBook, sortOrder, bookName]);

  // Combine props and extra API fetched items
  const combinedHadees = useMemo(() => {
    const map = new Map<string, HadeesItem>();
    // API items first
    extraApiItems.forEach(item => {
      const key = `${normName(item.book)}-${item.hadithNumber}`;
      map.set(key, item);
    });
    // App/Firestore items on top
    allHadees.forEach(item => {
      const key = `${normName(item.book)}-${item.hadithNumber}`;
      map.set(key, item);
    });
    return Array.from(map.values());
  }, [allHadees, extraApiItems]);

  // Filter Hadiths belonging to this specific book
  const bookHadeesList = useMemo(() => {
    // Filter by book name
    let items = combinedHadees.filter(
      item => matchBookName(item.book, bookName)
    );

    // Filter by Chapter if selected
    if (selectedChapter !== 'All') {
      items = items.filter(
        item => item.chapterName?.toLowerCase().includes(selectedChapter.toLowerCase()) ||
                item.bookNumber?.toString() === selectedChapter
      );
    }

    // Filter by Jump Hadith Number
    if (jumpHadithNum.trim()) {
      const targetNum = jumpHadithNum.trim();
      items = items.filter(
        item => item.hadithNumber.toString() === targetNum ||
                item.hadithNumber.toString().includes(targetNum)
      );
    }

    // Filter by search keyword within book
    if (searchInBook.trim()) {
      const q = searchInBook.toLowerCase();
      items = items.filter(item => {
        return (
          item.arabicText.includes(q) ||
          item.englishTranslation.toLowerCase().includes(q) ||
          (item.urduTranslation && item.urduTranslation.toLowerCase().includes(q)) ||
          item.narrator.toLowerCase().includes(q) ||
          (item.chapterName && item.chapterName.toLowerCase().includes(q))
        );
      });
    }

    // Sort in order (ascending or descending by Hadith Number)
    items.sort((a, b) => {
      const numA = parseInt(a.hadithNumber.toString(), 10) || 0;
      const numB = parseInt(b.hadithNumber.toString(), 10) || 0;
      return sortOrder === 'asc' ? numA - numB : numB - numA;
    });

    return items;
  }, [combinedHadees, bookName, selectedChapter, jumpHadithNum, searchInBook, sortOrder]);

  // Extract unique chapters available in this book
  const availableChapters = useMemo(() => {
    const rawItems = combinedHadees.filter(
      item => matchBookName(item.book, bookName)
    );
    const chapterMap = new Map<string, string>();
    rawItems.forEach(item => {
      if (item.chapterName) {
        chapterMap.set(item.chapterName, item.chapterName);
      }
    });
    return Array.from(chapterMap.values());
  }, [combinedHadees, bookName]);

  // Paginated list
  const totalPages = Math.max(1, Math.ceil(bookHadeesList.length / ITEMS_PER_PAGE));
  const currentPaginatedHadees = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return bookHadeesList.slice(start, start + ITEMS_PER_PAGE);
  }, [bookHadeesList, currentPage]);

  // Speech handler
  const handleSpeakAudio = (item: HadeesItem, itemId: string) => {
    if (!('speechSynthesis' in window)) return;

    if (playingId === itemId) {
      window.speechSynthesis.cancel();
      setPlayingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.arabicText);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85;

    utterance.onend = () => setPlayingId(null);
    utterance.onerror = () => setPlayingId(null);

    setPlayingId(itemId);
    window.speechSynthesis.speak(utterance);
  };

  // Share handler
  const handleShare = (item: HadeesItem, itemId: string) => {
    const formatted = `${item.book} (Hadith #${item.hadithNumber})\n\nArabic:\n${item.arabicText}\n\nEnglish:\n${item.englishTranslation}\n\nUrdu:\n${item.urduTranslation || ''}\n\nNarrated by: ${item.narrator}\nGrade: ${item.grade}\n\nVia Sunan Life Portal`;
    navigator.clipboard.writeText(formatted);
    setCopiedId(itemId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* Back Button & Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#061712] border border-[#C5A059]/30 text-xs font-semibold text-[#FAF6EE] hover:bg-[#0A2920] hover:border-[#D4AF37] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
          <span>Back to Collections</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#8AA89B]">
          <BookMarked className="w-4 h-4 text-[#D4AF37]" />
          <span>Complete Sequential Book View</span>
        </div>
      </div>

      {/* Book Banner Header */}
      <div className="relative rounded-2xl bg-gradient-to-br from-[#061712] via-[#09221B] to-[#0D3529] border border-[#C5A059]/40 p-6 md:p-8 shadow-xl overflow-hidden">
        {/* Subtle Decorative Arch */}
        <div className="absolute right-4 top-2 bottom-2 pointer-events-none opacity-20">
          <span className="font-arabic text-8xl md:text-9xl text-[#D4AF37] select-none">
            {bookInfo?.arabicName || 'كتاب'}
          </span>
        </div>

        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold tracking-wider uppercase">
              Canonical Hadith Book
            </span>
            <span className="text-xs text-[#8AA89B]">•</span>
            <span className="text-xs text-[#D4AF37] font-semibold">{bookInfo?.author || 'Authentic Scholar Collection'}</span>
          </div>

          <div className="flex items-baseline gap-4 flex-wrap">
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#FAF6EE]">
              {bookName}
            </h1>
            {bookInfo?.arabicName && (
              <span className="font-arabic text-3xl md:text-4xl text-[#D4AF37] font-bold">
                {bookInfo.arabicName}
              </span>
            )}
          </div>

          <p className="text-sm text-[#A3C2B6] leading-relaxed">
            {bookInfo?.description || `Explore all authentic Hadith traditions recorded in ${bookName}, presented sequentially in exact numerical order.`}
          </p>

          {/* Statistics & Full Archive Loader Summary */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-3 text-xs text-[#D4AF37] font-semibold flex-wrap">
              <div className="flex items-center gap-1.5 bg-[#051611] px-3 py-1.5 rounded-lg border border-[#C5A059]/30">
                <Hash className="w-4 h-4 text-[#C5A059]" />
                <span>{bookHadeesList.length.toLocaleString()} Hadiths Loaded</span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#051611] px-3 py-1.5 rounded-lg border border-[#C5A059]/30">
                <Sparkles className="w-4 h-4 text-[#C5A059]" />
                <span>{apiConfig.totalHadiths.toLocaleString()} Full Book Collection Count</span>
              </div>
            </div>

            {/* Live Collection Loader Action Bar */}
            <div className="pt-2 border-t border-[#C5A059]/20 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#A3C2B6] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>
                  {bookHadeesList.length >= apiConfig.totalHadiths
                    ? `Entire ${bookName} Collection (${apiConfig.totalHadiths.toLocaleString()} Hadiths) Fully Loaded!`
                    : `Access any Hadith from #1 to #${apiConfig.totalHadiths.toLocaleString()}`}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  disabled={isFetchingApi}
                  onClick={() => handleFetchNextRange(bookHadeesList.length + 1, 30)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#051611] border border-[#C5A059]/40 text-[#D4AF37] hover:bg-[#0D3529] hover:border-[#D4AF37] transition-all text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isFetchingApi ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4AF37]" /> : <Download className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  <span>Fetch Next 30 Hadiths</span>
                </button>

                <button
                  disabled={isFetchingApi}
                  onClick={handleLoadFullCollection}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C365] to-[#C5A059] text-[#061712] font-bold hover:opacity-95 transition-all text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md"
                >
                  {fullLoadingProgress ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#061712]" />
                      <span>Loading {fullLoadingProgress.loaded} / {fullLoadingProgress.total}...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[#061712]" />
                      <span>Load Complete Collection ({apiConfig.totalHadiths.toLocaleString()} Hadiths)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Book Search & Sequential Controls Bar */}
      <div className="p-4 md:p-5 rounded-2xl bg-[#061712] border border-[#C5A059]/30 space-y-4 shadow-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Jump to Hadith Number */}
          <div className="relative">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#C5A059] mb-1">
              Jump to Hadith #
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8AA89B]" />
              <input
                type="text"
                value={jumpHadithNum}
                onChange={(e) => {
                  setJumpHadithNum(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="e.g. 1, 13, 223..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] placeholder-[#8AA89B] focus:outline-none focus:border-[#D4AF37]"
              />
              {jumpHadithNum && (
                <button
                  onClick={() => setJumpHadithNum('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[#C5A059] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Search Text within Book */}
          <div className="relative">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#C5A059] mb-1">
              Search inside {bookName}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8AA89B]" />
              <input
                type="text"
                value={searchInBook}
                onChange={(e) => {
                  setSearchInBook(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search word or narrator..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] placeholder-[#8AA89B] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Filter by Chapter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#C5A059] mb-1">
              Filter by Chapter
            </label>
            <select
              value={selectedChapter}
              onChange={(e) => {
                setSelectedChapter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="All">All Chapters in Book</option>
              {availableChapters.map(chap => (
                <option key={chap} value={chap}>{chap}</option>
              ))}
            </select>
          </div>

          {/* Sort Order Toggle */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#C5A059] mb-1">
              Hadith Sequence Order
            </label>
            <button
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="w-full px-3 py-2 rounded-xl bg-[#0A2920] border border-[#C5A059]/30 text-xs font-semibold text-[#D4AF37] flex items-center justify-between hover:bg-[#0E352B]"
            >
              <div className="flex items-center gap-1.5">
                <ListOrdered className="w-4 h-4" />
                <span>{sortOrder === 'asc' ? 'Order: 1 → N (Ascending)' : 'Order: N → 1 (Descending)'}</span>
              </div>
            </button>
          </div>

        </div>

        {/* Active Chapter Pills */}
        {availableChapters.length > 0 && (
          <div className="pt-2 border-t border-[#C5A059]/15 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-[10px] font-bold uppercase text-[#8AA89B] whitespace-nowrap mr-1">
              Chapters:
            </span>
            <button
              onClick={() => { setSelectedChapter('All'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-lg border text-[11px] whitespace-nowrap transition-colors ${
                selectedChapter === 'All'
                  ? 'bg-[#D4AF37] text-[#061712] font-bold border-[#D4AF37]'
                  : 'bg-[#051611] text-[#FAF6EE] border-[#C5A059]/20 hover:border-[#D4AF37]'
              }`}
            >
              All Chapters
            </button>
            {availableChapters.map(chap => (
              <button
                key={chap}
                onClick={() => { setSelectedChapter(chap); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] whitespace-nowrap transition-colors ${
                  selectedChapter === chap
                    ? 'bg-[#D4AF37] text-[#061712] font-bold border-[#D4AF37]'
                    : 'bg-[#051611] text-[#FAF6EE] border-[#C5A059]/20 hover:border-[#D4AF37]'
                }`}
              >
                {chap}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sequential Hadiths Count Header */}
      <div className="flex items-center justify-between px-1 text-xs text-[#8AA89B]">
        <span>
          Displaying <strong className="text-[#D4AF37]">{currentPaginatedHadees.length}</strong> of{' '}
          <strong className="text-[#FAF6EE]">{bookHadeesList.length}</strong> Hadiths in {bookName}
        </span>

        {totalPages > 1 && (
          <span>
            Page <strong className="text-[#D4AF37]">{currentPage}</strong> of {totalPages}
          </span>
        )}
      </div>

      {/* Hadith List Cards Feed */}
      <div className="space-y-6">
        {currentPaginatedHadees.length === 0 ? (
          <div className="p-8 md:p-12 text-center rounded-2xl bg-[#061712] border border-[#C5A059]/30 space-y-4">
            <p className="text-base font-serif text-[#FAF6EE]">No Hadith matching your current filters in local index.</p>

            {(jumpHadithNum.trim() || searchInBook.trim()) && (
              <div className="pt-2 flex flex-col items-center justify-center gap-3">
                <p className="text-xs text-[#8AA89B]">
                  Looking for Hadith #{jumpHadithNum.trim() || searchInBook.trim()} in {bookName}?
                </p>
                <button
                  disabled={isFetchingApi}
                  onClick={() => handleFetchHadithFromApi(jumpHadithNum.trim() || searchInBook.trim())}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#061712] font-bold text-xs hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isFetchingApi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#061712]" />
                      <span>Fetching from Digital Archive...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 text-[#061712]" />
                      <span>Fetch Hadith #{jumpHadithNum.trim() || searchInBook.trim()} Live from Digital Archive</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {apiFetchError && (
              <p className="text-xs text-rose-400 font-medium">{apiFetchError}</p>
            )}

            <div>
              <button
                onClick={() => {
                  setJumpHadithNum('');
                  setSearchInBook('');
                  setSelectedChapter('All');
                  setApiFetchError(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#0A2920] border border-[#C5A059]/40 text-[#D4AF37] font-semibold text-xs hover:bg-[#0D382C]"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          currentPaginatedHadees.map((item) => {
            const itemId = item.id || `${item.book}-${item.hadithNumber}`;
            const isFavorited = favorites.includes(itemId);
            const isPlaying = playingId === itemId;
            const isCopied = copiedId === itemId;

            return (
              <div
                key={itemId}
                className="relative rounded-2xl bg-[#061712] border border-[#C5A059]/30 hover:border-[#D4AF37]/60 p-6 md:p-7 shadow-xl space-y-5 transition-all group"
              >
                {/* Hadith Card Header */}
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#C5A059]/15 pb-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0A2920] text-[#D4AF37] font-bold border border-[#D4AF37]/30">
                      Hadith #{item.hadithNumber}
                    </span>
                    {item.chapterName && (
                      <span className="text-[#A3C2B6] font-medium hidden sm:inline">
                        • {item.chapterName}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      item.grade === 'Sahih' ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800' : 'bg-amber-950/80 text-amber-400 border-amber-800'
                    }`}>
                      {item.grade}
                    </span>

                    <button
                      onClick={() => onToggleFavorite(item)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isFavorited
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#D4AF37]'
                          : 'bg-[#051611] border-[#C5A059]/20 text-[#8AA89B] hover:text-[#FAF6EE]'
                      }`}
                      title={isFavorited ? 'Remove bookmark' : 'Bookmark Hadith'}
                    >
                      <Bookmark className={`w-4 h-4 ${isFavorited ? 'fill-[#D4AF37]' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Arabic Text */}
                <div className="bg-[#04120D] p-5 md:p-6 rounded-xl border border-[#C5A059]/20 text-center space-y-2">
                  <p className="font-arabic text-2xl md:text-3xl text-[#FAF6EE] leading-[2.2] text-right md:text-center select-all">
                    {item.arabicText}
                  </p>
                </div>

                {/* Translations */}
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-[#09221B]/80 border border-[#C5A059]/20">
                    <h4 className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider mb-1">
                      English Translation
                    </h4>
                    <p className="text-sm md:text-base text-[#E8DFCE] font-medium leading-relaxed font-sans">
                      &ldquo;{item.englishTranslation}&rdquo;
                    </p>
                  </div>

                  {item.urduTranslation && (
                    <div className="p-4 rounded-xl bg-[#09221B]/80 border border-[#C5A059]/20">
                      <h4 className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider mb-1">
                        Urdu Translation (اردو)
                      </h4>
                      <p className="font-urdu text-sm md:text-base text-[#D4AF37] leading-loose text-right">
                        &ldquo;{item.urduTranslation}&rdquo;
                      </p>
                    </div>
                  )}

                  {/* Explanation & What You Should Learn Section */}
                  {(() => {
                    const exp = getHadithExplanation(item);
                    return (
                      <div className="p-4 rounded-xl bg-[#051611] border border-[#D4AF37]/30 space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#C5A059]/20 pb-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
                            <GraduationCap className="w-4 h-4 text-[#D4AF37]" />
                            <span>What You Should Learn / اس حدیث سے سبق</span>
                          </div>
                        </div>

                        {/* English Lessons */}
                        <div className="space-y-1.5">
                          <p className="text-xs text-[#A3C2B6] leading-relaxed italic border-l-2 border-[#D4AF37] pl-2">
                            {exp.overview}
                          </p>
                          <ul className="space-y-1 pt-1">
                            {exp.lessons.map((lesson, idx) => (
                              <li key={idx} className="text-xs text-[#FAF6EE] flex items-start gap-2 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mt-1.5 shrink-0" />
                                <span>{lesson}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Urdu Lessons */}
                        <div className="space-y-1.5 pt-2 border-t border-[#C5A059]/20 text-right dir-rtl">
                          <p className="font-arabic text-xs text-[#FAF6EE] leading-relaxed font-semibold border-r-2 border-[#D4AF37] pr-2">
                            {exp.overviewUrdu}
                          </p>
                          <ul className="space-y-1 pt-1">
                            {exp.lessonsUrdu.map((lesson, idx) => (
                              <li key={idx} className="font-arabic text-xs text-[#E4DFD3] flex items-start justify-end gap-2 leading-relaxed">
                                <span>{lesson}</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] mt-1.5 shrink-0" />
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Narrator & Action Bar */}
                <div className="pt-3 border-t border-[#C5A059]/15 flex items-center justify-between flex-wrap gap-3 text-xs text-[#8AA89B]">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#D4AF37]" />
                    <span><strong className="text-[#FAF6EE]">Narrator:</strong> {item.narrator || 'Authentic Chain'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSpeakAudio(item, itemId)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isPlaying
                          ? 'bg-[#D4AF37] text-[#061712] border-[#D4AF37]'
                          : 'bg-[#051611] text-[#FAF6EE] border-[#C5A059]/30 hover:border-[#D4AF37]'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{isPlaying ? 'Stop' : 'Listen Audio'}</span>
                    </button>

                    <button
                      onClick={() => handleShare(item, itemId)}
                      className="px-3 py-1.5 rounded-lg bg-[#051611] border border-[#C5A059]/30 text-xs font-semibold text-[#FAF6EE] hover:border-[#D4AF37] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-[#D4AF37]" />}
                      <span>{isCopied ? 'Copied' : 'Share'}</span>
                    </button>

                    <button
                      onClick={() => onReadFull(item)}
                      className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#061712] font-bold text-xs hover:bg-[#E5C365] transition-colors cursor-pointer"
                    >
                      Full Details
                    </button>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="pt-4 flex items-center justify-center gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            className="p-2 rounded-xl bg-[#061712] border border-[#C5A059]/30 text-[#FAF6EE] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#0A2920]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="px-4 py-2 rounded-xl bg-[#061712] border border-[#C5A059]/30 text-xs font-bold text-[#D4AF37]">
            Page {currentPage} of {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            className="p-2 rounded-xl bg-[#061712] border border-[#C5A059]/30 text-[#FAF6EE] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#0A2920]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Bottom Continuous Reading Bar */}
      <div className="mt-6 p-6 rounded-2xl bg-[#061712] border border-[#C5A059]/30 text-center space-y-3">
        <p className="text-xs text-[#A3C2B6]">
          Reading <strong className="text-[#D4AF37]">{bookName}</strong> archive. Currently loaded <strong className="text-[#FAF6EE]">{bookHadeesList.length}</strong> of <strong className="text-[#D4AF37]">{apiConfig.totalHadiths.toLocaleString()}</strong> Hadiths.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <button
            disabled={isFetchingApi}
            onClick={() => handleFetchNextRange(bookHadeesList.length + 1, 30)}
            className="px-5 py-2.5 rounded-xl bg-[#0D3529] border border-[#C5A059]/40 text-[#D4AF37] hover:bg-[#061712] hover:border-[#D4AF37] transition-all text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isFetchingApi ? <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" /> : <Download className="w-4 h-4 text-[#D4AF37]" />}
            <span>Fetch Next 30 Hadiths (#{bookHadeesList.length + 1} - #{bookHadeesList.length + 30})</span>
          </button>

          <button
            disabled={isFetchingApi}
            onClick={handleLoadFullCollection}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#061712] font-bold text-xs hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-lg"
          >
            {fullLoadingProgress ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#061712]" />
                <span>Loading All ({fullLoadingProgress.loaded} / {fullLoadingProgress.total})...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#061712]" />
                <span>Load Complete Collection ({apiConfig.totalHadiths.toLocaleString()} Hadiths)</span>
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
};
