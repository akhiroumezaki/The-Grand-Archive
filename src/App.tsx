import React, { useState, useEffect, useMemo } from 'react';
import { 
  Menu, 
  Sparkles, 
  Plus, 
  BookOpen, 
  Filter, 
  Layers, 
  BookMarked, 
  Heart, 
  Search, 
  ChevronRight,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

import { Sidebar } from './components/Sidebar';
import { HeroBanner } from './components/HeroBanner';
import { DailyHadithCard } from './components/DailyHadithCard';
import { BooksRow } from './components/BooksRow';
import { HadeesCard } from './components/HadeesCard';
import { UploadHadeesModal } from './components/UploadHadeesModal';
import { HadeesDetailModal } from './components/HadeesDetailModal';
import { BookDetailView } from './components/BookDetailView';
import { CollectionsGrid } from './components/CollectionsGrid';
import { AboutUs } from './components/AboutUs';
import { ContactView } from './components/ContactView';
import { FooterVerse } from './components/FooterVerse';

import { HadeesItem, GradeType, UploadHadeesInput } from './types';
import { INITIAL_BOOKS, INITIAL_CATEGORIES, SEED_HADEES } from './seedData';
import { subscribeToHadees, addHadeesToFirestore } from './firebaseHadees';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'all' | 'collections' | 'books' | 'book-detail' | 'favorites' | 'daily' | 'search' | 'about' | 'contact'>('home');
  
  // Mobile drawer state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Firestore & local state
  const [hadeesList, setHadeesList] = useState<HadeesItem[]>(SEED_HADEES);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sunan_favorites');
      return saved ? JSON.parse(saved) : ['bukhari-1', 'bukhari-13'];
    } catch {
      return ['bukhari-1'];
    }
  });

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<GradeType | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [activeDetailItem, setActiveDetailItem] = useState<HadeesItem | null>(null);

  // Subscribe to realtime updates from Firestore
  useEffect(() => {
    const unsubscribe = subscribeToHadees((data) => {
      if (data && data.length > 0) {
        setHadeesList(data);
      }
    });
    return () => unsubscribe();
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('sunan_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Toggle favorite
  const handleToggleFavorite = (item: HadeesItem) => {
    const itemId = item.id || `${item.book}-${item.hadithNumber}`;
    setFavorites(prev => 
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  // Upload submission
  const handleUploadSubmit = async (input: UploadHadeesInput) => {
    await addHadeesToFirestore(input);
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedBook(null);
    setSelectedGrade(null);
    setSelectedCategory(null);
  };

  // Filtered Hadiths computation
  const filteredHadees = useMemo(() => {
    return hadeesList.filter(item => {
      // View mode filters
      if (currentView === 'favorites') {
        const itemId = item.id || `${item.book}-${item.hadithNumber}`;
        if (!favorites.includes(itemId)) return false;
      }

      if (currentView === 'daily' && !item.isFeatured) {
        // Daily view prioritizes featured or first items
      }

      // Book filter
      if (selectedBook && item.book.toLowerCase() !== selectedBook.toLowerCase()) {
        return false;
      }

      // Category filter
      if (selectedCategory && item.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      // Grade filter
      if (selectedGrade && item.grade !== selectedGrade) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesArabic = item.arabicText.includes(searchQuery);
        const matchesEnglish = item.englishTranslation.toLowerCase().includes(query);
        const matchesUrdu = item.urduTranslation?.toLowerCase().includes(query);
        const matchesNarrator = item.narrator.toLowerCase().includes(query);
        const matchesBook = item.book.toLowerCase().includes(query);
        const matchesHadithNum = item.hadithNumber.toString().includes(query);
        const matchesCategory = item.category?.toLowerCase().includes(query);

        return matchesArabic || matchesEnglish || matchesUrdu || matchesNarrator || matchesBook || matchesHadithNum || matchesCategory;
      }

      return true;
    });
  }, [hadeesList, favorites, currentView, selectedBook, selectedCategory, selectedGrade, searchQuery]);

  // Featured Hadees list (first 3 or marked as featured)
  const featuredHadeesList = useMemo(() => {
    const featured = hadeesList.filter(h => h.isFeatured);
    return featured.length > 0 ? featured : hadeesList.slice(0, 3);
  }, [hadeesList]);

  return (
    <div className="min-h-screen bg-[#081B15] text-[#FAF6EE] flex font-sans selection:bg-[#D4AF37]/30 selection:text-[#FAF6EE] antialiased">
      
      {/* Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view === 'all') handleResetFilters();
        }}
        onOpenUpload={() => setIsUploadOpen(true)}
        favoritesCount={favorites.length}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Screen Layout Container */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        
        {/* Mobile Header Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#061712]/95 backdrop-blur-md border-b border-[#C5A059]/20 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 rounded-lg text-[#FAF6EE] hover:bg-[#0A2920] border border-[#C5A059]/30"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2" onClick={() => setCurrentView('home')}>
              <span className="font-serif font-bold text-base text-[#FAF6EE] tracking-wide">
                SUNAN LIFE
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#061712] font-semibold text-xs flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Upload</span>
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 md:px-8 py-6 space-y-8">
          
          {/* VIEW: HOME */}
          {currentView === 'home' && (
            <>
              {/* Hero Banner with Search & Filters */}
              <HeroBanner
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedBook={selectedBook}
                onBookSelect={(b) => {
                  setSelectedBook(b);
                  if (b) setCurrentView('book-detail');
                }}
                selectedGrade={selectedGrade}
                onGradeSelect={setSelectedGrade}
                selectedCategory={selectedCategory}
                onCategorySelect={setSelectedCategory}
                onResetFilters={handleResetFilters}
                onOpenUpload={() => setIsUploadOpen(true)}
              />

              {/* 24-Hour Daily Hadees Card */}
              <DailyHadithCard
                allHadees={hadeesList}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onReadFull={(selected) => setActiveDetailItem(selected)}
              />

              {/* Quick Hadith Books Row */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-sm font-bold text-[#C5A059] uppercase tracking-wider">
                    Major Collections
                  </h3>
                  <button 
                    onClick={() => setCurrentView('books')}
                    className="text-xs text-[#8AA89B] hover:text-[#D4AF37] flex items-center gap-1 font-medium cursor-pointer"
                  >
                    All Books <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <BooksRow
                  books={INITIAL_BOOKS}
                  selectedBook={selectedBook}
                  onSelectBook={(b) => {
                    setSelectedBook(b);
                    setCurrentView('book-detail');
                  }}
                  onViewAllBooks={() => setCurrentView('books')}
                />
              </div>

              {/* Active Search / Filter Status bar */}
              {(searchQuery || selectedBook || selectedCategory || selectedGrade) && (
                <div className="p-3.5 rounded-xl bg-[#09251D] border border-[#D4AF37]/30 flex items-center justify-between text-xs text-[#FAF6EE]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[#D4AF37] font-semibold">Active Filters:</span>
                    {selectedBook && <span className="px-2 py-0.5 rounded bg-[#0A2E23] text-[#FAF6EE] border border-[#C5A059]/30">{selectedBook}</span>}
                    {selectedCategory && <span className="px-2 py-0.5 rounded bg-[#0A2E23] text-[#FAF6EE] border border-[#C5A059]/30">{selectedCategory}</span>}
                    {selectedGrade && <span className="px-2 py-0.5 rounded bg-[#0A2E23] text-[#FAF6EE] border border-[#C5A059]/30">{selectedGrade}</span>}
                    {searchQuery && <span className="px-2 py-0.5 rounded bg-[#0A2E23] text-[#FAF6EE] border border-[#C5A059]/30">&ldquo;{searchQuery}&rdquo;</span>}
                  </div>
                  <button onClick={handleResetFilters} className="text-[#D4AF37] hover:underline font-semibold text-[11px] ml-2">Clear All</button>
                </div>
              )}

              {/* Featured Hadees Section */}
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3">
                  <div className="flex items-center gap-2">
                    {/* Golden Islamic Star Emblem */}
                    <div className="w-6 h-6 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#FAF6EE] tracking-wide">
                      Featured Hadees
                    </h2>
                  </div>

                  <button
                    onClick={() => setCurrentView('all')}
                    className="px-3 py-1.5 rounded-lg border border-[#C5A059]/30 bg-[#061712] hover:bg-[#0A2920] text-xs font-semibold text-[#FAF6EE] transition-colors cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                <div className="space-y-6">
                  {filteredHadees.length === 0 ? (
                    <div className="p-12 text-center rounded-2xl bg-[#061712] border border-[#C5A059]/20 space-y-3">
                      <p className="text-base font-serif text-[#C5A059]">No Hadees found matching your current filter criteria.</p>
                      <button
                        onClick={handleResetFilters}
                        className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#061712] font-bold text-xs"
                      >
                        Reset Search Filters
                      </button>
                    </div>
                  ) : (
                    filteredHadees.slice(0, 5).map((item) => (
                      <HadeesCard
                        key={item.id || `${item.book}-${item.hadithNumber}`}
                        item={item}
                        isFavorited={favorites.includes(item.id || `${item.book}-${item.hadithNumber}`)}
                        onToggleFavorite={handleToggleFavorite}
                        onReadFull={(selected) => setActiveDetailItem(selected)}
                      />
                    ))
                  )}
                </div>
              </section>

              {/* Browse Categories Overview */}
              <section className="pt-4">
                <CollectionsGrid
                  categories={INITIAL_CATEGORIES}
                  selectedCategory={selectedCategory}
                  onSelectCategory={(catName) => {
                    setSelectedCategory(catName);
                    setCurrentView('all');
                  }}
                />
              </section>
            </>
          )}

          {/* VIEW: ALL HADEES or SEARCH */}
          {(currentView === 'all' || currentView === 'search') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#FAF6EE]">
                    {currentView === 'search' ? 'Search Hadees Catalog' : 'All Authentic Hadees'}
                  </h1>
                  <p className="text-xs text-[#8AA89B] mt-1">
                    Showing {filteredHadees.length} {filteredHadees.length === 1 ? 'Hadith' : 'Hadiths'}
                  </p>
                </div>

                <button
                  onClick={handleResetFilters}
                  className="px-3 py-1.5 rounded-lg border border-[#C5A059]/30 text-xs text-[#D4AF37] hover:bg-[#0E352B]"
                >
                  Clear Filters
                </button>
              </div>

              {/* Search Bar Input */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8AA89B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Arabic, English, Urdu text, narrator, or topic..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#061712] border border-[#C5A059]/40 text-[#FAF6EE] placeholder-[#8AA89B] text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Hadees List Feed */}
              <div className="space-y-6">
                {filteredHadees.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl bg-[#061712] border border-[#C5A059]/20 space-y-3">
                    <p className="text-base font-serif text-[#C5A059]">No Hadees found matching &ldquo;{searchQuery}&rdquo;</p>
                    <button
                      onClick={handleResetFilters}
                      className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#061712] font-bold text-xs"
                    >
                      Clear Search Filters
                    </button>
                  </div>
                ) : (
                  filteredHadees.map((item) => (
                    <HadeesCard
                      key={item.id || `${item.book}-${item.hadithNumber}`}
                      item={item}
                      isFavorited={favorites.includes(item.id || `${item.book}-${item.hadithNumber}`)}
                      onToggleFavorite={handleToggleFavorite}
                      onReadFull={(selected) => setActiveDetailItem(selected)}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* VIEW: COLLECTIONS */}
          {currentView === 'collections' && (
            <CollectionsGrid
              categories={INITIAL_CATEGORIES}
              selectedCategory={selectedCategory}
              onSelectCategory={(catName) => {
                setSelectedCategory(catName);
                setCurrentView('all');
              }}
            />
          )}

          {/* VIEW: BOOKS */}
          {currentView === 'books' && (
            <div className="space-y-6">
              <div className="border-b border-[#C5A059]/20 pb-4">
                <h1 className="font-serif text-2xl font-bold text-[#FAF6EE]">
                  The Six Major Hadith Canonical Books (Kutub al-Sittah)
                </h1>
                <p className="text-xs text-[#8AA89B] mt-1">
                  Select a book collection to explore its documented traditions sequentially.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {INITIAL_BOOKS.map((book) => (
                  <div
                    key={book.id}
                    onClick={() => {
                      setSelectedBook(book.name);
                      setCurrentView('book-detail');
                    }}
                    className="p-6 rounded-2xl bg-[#061712] border border-[#C5A059]/30 hover:border-[#D4AF37] transition-all cursor-pointer space-y-3 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#0A2920] border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center group-hover:scale-105 transition-transform">
                        <BookMarked className="w-5 h-5" />
                      </div>
                      <span className="font-arabic text-[#D4AF37] text-xl font-bold">
                        {book.arabicName}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-lg text-[#FAF6EE] group-hover:text-[#D4AF37] transition-colors">
                      {book.name}
                    </h3>

                    <p className="text-xs text-[#8AA89B] leading-relaxed">
                      {book.description}
                    </p>

                    <div className="pt-3 border-t border-[#C5A059]/15 flex items-center justify-between text-xs text-[#C5A059] font-medium">
                      <span>{book.count.toLocaleString()} Total Hadiths</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: BOOK DETAIL (SEQUENTIAL READER) */}
          {currentView === 'book-detail' && selectedBook && (
            <BookDetailView
              bookName={selectedBook}
              allHadees={hadeesList}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onReadFull={(selected) => setActiveDetailItem(selected)}
              onBack={() => {
                setSelectedBook(null);
                setCurrentView('books');
              }}
            />
          )}

          {/* VIEW: FAVORITES */}
          {currentView === 'favorites' && (
            <div className="space-y-6">
              <div className="border-b border-[#C5A059]/20 pb-4">
                <h1 className="font-serif text-2xl font-bold text-[#FAF6EE] flex items-center gap-2">
                  <Heart className="w-6 h-6 text-[#D4AF37] fill-[#D4AF37]" />
                  <span>Saved Favorites</span>
                </h1>
                <p className="text-xs text-[#8AA89B] mt-1">
                  {favorites.length} {favorites.length === 1 ? 'Hadith' : 'Hadiths'} bookmarked for quick daily reading.
                </p>
              </div>

              <div className="space-y-6">
                {filteredHadees.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl bg-[#061712] border border-[#C5A059]/20 space-y-3">
                    <Heart className="w-12 h-12 text-[#C5A059]/40 mx-auto" />
                    <p className="text-base font-serif text-[#C5A059]">No favorited Hadiths yet.</p>
                    <p className="text-xs text-[#8AA89B]">Click the bookmark icon on any Hadith card to save it here.</p>
                    <button
                      onClick={() => setCurrentView('all')}
                      className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#061712] font-bold text-xs"
                    >
                      Browse Hadees Catalog
                    </button>
                  </div>
                ) : (
                  filteredHadees.map((item) => (
                    <HadeesCard
                      key={item.id || `${item.book}-${item.hadithNumber}`}
                      item={item}
                      isFavorited={true}
                      onToggleFavorite={handleToggleFavorite}
                      onReadFull={(selected) => setActiveDetailItem(selected)}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* VIEW: DAILY HADEES */}
          {currentView === 'daily' && (
            <div className="space-y-6">
              <div className="border-b border-[#C5A059]/20 pb-4 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Daily Reflection</span>
                </div>
                <h1 className="font-serif text-3xl font-bold text-[#FAF6EE]">
                  Daily Hadees of Guidance
                </h1>
                <p className="text-xs text-[#8AA89B] mt-1">
                  Reflect upon a selected Hadith for spiritual encouragement today.
                </p>
              </div>

              {hadeesList.length > 0 && (
                <HadeesCard
                  item={hadeesList[0]}
                  isFavorited={favorites.includes(hadeesList[0].id || `${hadeesList[0].book}-${hadeesList[0].hadithNumber}`)}
                  onToggleFavorite={handleToggleFavorite}
                  onReadFull={(selected) => setActiveDetailItem(selected)}
                />
              )}
            </div>
          )}

          {/* VIEW: ABOUT */}
          {currentView === 'about' && <AboutUs />}

          {/* VIEW: CONTACT */}
          {currentView === 'contact' && <ContactView />}

          {/* Quranic Verse Footer */}
          <FooterVerse />

        </main>
      </div>

      {/* Upload Hadees Modal Form */}
      <UploadHadeesModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSubmit={handleUploadSubmit}
      />

      {/* Hadees Detail Full View Modal */}
      <HadeesDetailModal
        item={activeDetailItem}
        onClose={() => setActiveDetailItem(null)}
        isFavorited={activeDetailItem ? favorites.includes(activeDetailItem.id || `${activeDetailItem.book}-${activeDetailItem.hadithNumber}`) : false}
        onToggleFavorite={handleToggleFavorite}
      />

    </div>
  );
}
