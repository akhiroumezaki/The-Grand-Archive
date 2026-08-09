import React from 'react';
import { BookOpen, ChevronRight, Grid } from 'lucide-react';
import { HadithBook } from '../types';

interface BooksRowProps {
  books: HadithBook[];
  selectedBook: string | null;
  onSelectBook: (bookName: string | null) => void;
  onViewAllBooks: () => void;
}

export const BooksRow: React.FC<BooksRowProps> = ({
  books,
  selectedBook,
  onSelectBook,
  onViewAllBooks
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
      {books.slice(0, 5).map((book) => {
        const isSelected = selectedBook === book.name;
        return (
          <button
            key={book.id}
            onClick={() => onSelectBook(isSelected ? null : book.name)}
            className={`
              p-3.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all cursor-pointer group relative overflow-hidden
              ${isSelected
                ? 'bg-[#103E32] border-[#D4AF37] ring-1 ring-[#D4AF37] shadow-lg shadow-[#D4AF37]/10'
                : 'bg-[#09221B]/90 border-[#C5A059]/25 hover:border-[#D4AF37]/60 hover:bg-[#0D3026]'}
            `}
          >
            {/* Islamic Icon Emblem */}
            <div className={`w-8 h-8 rounded-lg mb-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-[#D4AF37] text-[#061712]' : 'bg-[#04120D] text-[#D4AF37] group-hover:scale-105'}`}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                <path d="M12 6v6" />
                <path d="M15 9h-6" />
              </svg>
            </div>

            <h3 className="font-serif font-bold text-xs text-[#FAF6EE] group-hover:text-[#D4AF37] transition-colors line-clamp-1 mb-0.5">
              {book.name}
            </h3>

            <span className="text-[10px] text-[#8AA89B] font-medium">
              {book.count.toLocaleString()} Hadees
            </span>
          </button>
        );
      })}

      {/* "More / View All" Card */}
      <button
        onClick={onViewAllBooks}
        className="p-3.5 rounded-xl border border-[#C5A059]/25 bg-[#09221B]/90 hover:bg-[#0D3026] hover:border-[#D4AF37] text-center flex flex-col items-center justify-center transition-all cursor-pointer group"
      >
        <div className="w-8 h-8 rounded-lg mb-2 bg-[#04120D] text-[#D4AF37] flex items-center justify-center group-hover:scale-105 transition-transform">
          <Grid className="w-4 h-4" />
        </div>
        <h3 className="font-serif font-bold text-xs text-[#FAF6EE] group-hover:text-[#D4AF37] transition-colors mb-0.5">
          More
        </h3>
        <span className="text-[10px] text-[#C5A059] font-medium flex items-center gap-0.5">
          View All <ChevronRight className="w-3 h-3" />
        </span>
      </button>
    </div>
  );
};
