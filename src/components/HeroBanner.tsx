import React, { useState } from 'react';
import { Search, SlidersHorizontal, Sparkles, X, Check, BookMarked, Filter } from 'lucide-react';
import { GradeType } from '../types';

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedBook: string | null;
  onBookSelect: (book: string | null) => void;
  selectedGrade: GradeType | null;
  onGradeSelect: (grade: GradeType | null) => void;
  selectedCategory: string | null;
  onCategorySelect: (cat: string | null) => void;
  onResetFilters: () => void;
  onOpenUpload: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  searchQuery,
  onSearchChange,
  selectedBook,
  onBookSelect,
  selectedGrade,
  onGradeSelect,
  selectedCategory,
  onCategorySelect,
  onResetFilters,
  onOpenUpload
}) => {
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const booksList = [
    'Sahih Bukhari',
    'Sahih Muslim',
    'Sunan Abu Dawud',
    'Jami\' at-Tirmidhi',
    'Sunan an-Nasa\'i',
    'Sunan Ibn Majah'
  ];

  const categoriesList = [
    'Intentions & Sincerity',
    'Faith & Belief (Iman)',
    'Prayer & Worship (Salah)',
    'Character & Manners (Akhlaq)',
    'Charity & Generosity (Zakat)',
    'Knowledge & Wisdom',
    'Family & Relationships',
    'Supplication & Dhikr'
  ];

  const activeFilterCount = (selectedBook ? 1 : 0) + (selectedGrade ? 1 : 0) + (selectedCategory ? 1 : 0);

  return (
    <div className="relative rounded-2xl bg-gradient-to-r from-[#071F18] via-[#0A2920] to-[#0D3529] border border-[#C5A059]/30 p-6 md:p-10 shadow-xl shadow-black/40 overflow-hidden">
      {/* Background Decorative Arch and Lantern Glow Pattern */}
      <div className="absolute right-0 top-0 bottom-0 w-1/3 pointer-events-none opacity-25 md:opacity-40 flex items-center justify-end pr-4">
        {/* Islamic Arch Framework SVG */}
        <svg className="h-full w-auto text-[#D4AF37]" viewBox="0 0 200 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 0 0 L 200 0 L 200 300 L 0 300 Z" fill="none" />
          <path d="M 40 300 L 40 120 Q 100 20 160 120 L 160 300" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M 20 300 L 20 100 Q 100 0 180 100 L 180 300" stroke="currentColor" strokeWidth="1" />
          {/* Hanging Lantern */}
          <line x1="100" y1="0" x2="100" y2="80" stroke="currentColor" strokeWidth="1.5" />
          <polygon points="100,80 90,95 110,95" fill="currentColor" />
          <path d="M 88 95 Q 100 125 112 95 Z" fill="#F4EFE3" opacity="0.8" />
          <polygon points="100,125 93,135 107,135" fill="currentColor" />
          <circle cx="100" cy="110" r="8" fill="#FFD700" opacity="0.7" className="animate-pulse" />
        </svg>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Authentic Hadith Knowledge Base</span>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-[#FAF6EE] tracking-tight leading-tight mb-3">
          The Prophet&apos;s <span className="inline-block text-[#D4AF37] px-1 font-arabic text-3xl md:text-4xl">ﷲ</span> Words
          <br />
          <span className="text-[#E8DFCE]">A Light for Every Heart</span>
        </h1>

        <p className="text-[#A3C2B6] text-sm md:text-base font-medium mb-6">
          Read Authentic Hadees. Understand Islam Deeply. Share knowledge with the ummah.
        </p>

        {/* Search Bar Input */}
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8AA89B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Hadees by keyword, book, narrator, or topic..."
              className="w-full pl-11 pr-10 py-3.5 rounded-xl bg-[#051611]/90 border border-[#C5A059]/40 text-[#FAF6EE] placeholder-[#8AA89B] text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8AA89B] hover:text-[#FAF6EE] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilterPanel(!showFilterPanel)}
            className={`
              px-4 py-3.5 rounded-xl border font-medium text-xs flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap
              ${showFilterPanel || activeFilterCount > 0
                ? 'bg-[#D4AF37] text-[#061712] border-[#D4AF37] font-semibold' 
                : 'bg-[#0A261F] text-[#FAF6EE] border-[#C5A059]/40 hover:border-[#D4AF37]'}
            `}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#061712] text-[#D4AF37] text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Filter Popup Panel */}
        {showFilterPanel && (
          <div className="mt-4 p-5 rounded-xl bg-[#061712] border border-[#C5A059]/30 space-y-4 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#C5A059]/15 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5" /> Filter Hadiths
              </span>
              <button 
                onClick={onResetFilters}
                className="text-[11px] text-[#A3C2B6] hover:text-[#D4AF37] underline"
              >
                Reset All
              </button>
            </div>

            {/* Book Filter */}
            <div>
              <label className="block text-[11px] font-semibold text-[#8AA89B] uppercase tracking-wider mb-2">
                By Book Collection
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => onBookSelect(null)}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${selectedBook === null ? 'bg-[#D4AF37] text-[#061712] font-semibold border-[#D4AF37]' : 'border-[#C5A059]/20 text-[#FAF6EE] hover:bg-[#0E352B]'}`}
                >
                  All Books
                </button>
                {booksList.map(book => (
                  <button
                    key={book}
                    onClick={() => onBookSelect(selectedBook === book ? null : book)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${selectedBook === book ? 'bg-[#D4AF37] text-[#061712] font-semibold border-[#D4AF37]' : 'border-[#C5A059]/20 text-[#FAF6EE] hover:bg-[#0E352B]'}`}
                  >
                    {book}
                  </button>
                ))}
              </div>
            </div>

            {/* Authenticity Grade Filter */}
            <div>
              <label className="block text-[11px] font-semibold text-[#8AA89B] uppercase tracking-wider mb-2">
                Authenticity Grade
              </label>
              <div className="flex gap-2">
                {(['Sahih', 'Hasan', 'Da\'if'] as GradeType[]).map((grade) => (
                  <button
                    key={grade}
                    onClick={() => onGradeSelect(selectedGrade === grade ? null : grade)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      selectedGrade === grade
                        ? grade === 'Sahih' ? 'bg-emerald-600 text-white border-emerald-500' : grade === 'Hasan' ? 'bg-amber-600 text-white border-amber-500' : 'bg-rose-700 text-white border-rose-600'
                        : 'border-[#C5A059]/20 text-[#FAF6EE] hover:bg-[#0E352B]'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-[11px] font-semibold text-[#8AA89B] uppercase tracking-wider mb-2">
                Category
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => onCategorySelect(null)}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${selectedCategory === null ? 'bg-[#D4AF37] text-[#061712] font-semibold border-[#D4AF37]' : 'border-[#C5A059]/20 text-[#FAF6EE] hover:bg-[#0E352B]'}`}
                >
                  All Topics
                </button>
                {categoriesList.map(cat => (
                  <button
                    key={cat}
                    onClick={() => onCategorySelect(selectedCategory === cat ? null : cat)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${selectedCategory === cat ? 'bg-[#D4AF37] text-[#061712] font-semibold border-[#D4AF37]' : 'border-[#C5A059]/20 text-[#FAF6EE] hover:bg-[#0E352B]'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
