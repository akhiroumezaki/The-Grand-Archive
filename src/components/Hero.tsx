import React from 'react';
import { Search, Sparkles } from 'lucide-react';
import { Biography } from '../types';

interface HeroProps {
  biographies: Biography[];
  onSelectBiography: (bio: Biography) => void;
  onSearchQueryChange: (query: string) => void;
  searchQuery: string;
}

export default function Hero({ biographies, onSelectBiography, onSearchQueryChange, searchQuery }: HeroProps) {
  const [suggestions, setSuggestions] = React.useState<Biography[]>([]);
  const [isFocused, setIsFocused] = React.useState(false);

  React.useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const filtered = biographies.filter(b => 
      b.isPublished && (
        b.fullName.toLowerCase().includes(query) ||
        b.biographyTitle.toLowerCase().includes(query) ||
        b.occupation.toLowerCase().includes(query) ||
        b.nationality.toLowerCase().includes(query) ||
        b.category.toLowerCase().includes(query)
      )
    );
    setSuggestions(filtered.slice(0, 5));
  }, [searchQuery, biographies]);

  const handleSuggestionClick = (bio: Biography) => {
    onSelectBiography(bio);
    onSearchQueryChange('');
    setSuggestions([]);
  };

  const popularSearches = ["Albert Einstein", "Nikola Tesla", "Leonardo da Vinci", "Mahatma Gandhi", "Marie Curie"];

  return (
    <section 
      className="relative overflow-hidden border-b border-gold/20 py-20 md:py-32 flex flex-col items-center justify-center text-center px-4 bg-gradient-to-b from-leather to-parchment dark:from-[#3B2A1E] dark:to-charcoal transition-colors duration-350"
    >
      {/* Absolute vintage background bookshelves look */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-luminosity"></div>
      
      {/* Dot grid pattern overlay */}
      <div className="absolute inset-0 opacity-10 sophisticated-dots-bg"></div>

      {/* Vignette effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-parchment/40 via-transparent dark:from-charcoal/40 dark:via-transparent"></div>

      <div className="relative z-10 max-w-3xl w-full mx-auto space-y-8 px-4 animate-fade-in">
        {/* Crown accent decoration of royal library */}
        <div className="flex justify-center mb-1">
          <div className="h-px w-20 bg-gradient-to-r from-transparent via-gold to-transparent"></div>
          <span className="text-gold mx-3 text-xs tracking-widest font-sans font-semibold">★ ARCHIVUM REGALE ★</span>
          <div className="h-px w-20 bg-gradient-to-r from-transparent via-gold to-transparent"></div>
        </div>

        {/* Brand Display Typography */}
        <div className="space-y-3">
          <h1 
            className="font-serif text-5xl sm:text-7xl font-bold mb-3 italic text-charcoal dark:text-ivory drop-shadow-lg tracking-tight"
            style={{ letterSpacing: '-2px' }}
          >
            The Grand Archive
          </h1>
          <p className="text-gold font-sans uppercase tracking-[0.4em] text-[10px] sm:text-xs max-w-xl mx-auto mb-8 font-medium">
            Discover the extraordinary lives that defined humanity
          </p>
        </div>

        {/* Elegant Search bar with absolute suggestion overlay */}
        <div className="relative max-w-2xl mx-auto w-full">
          <div className="relative">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => {
                onSearchQueryChange(e.target.value);
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 250)} // delay to allow clicks
              placeholder="Search for a person, empire, or epoch..." 
              className={`w-full bg-leather/85 dark:bg-charcoal/85 border-b-2 py-4 pl-6 pr-12 text-lg sm:text-xl text-charcoal dark:text-[#F8F5EF] focus:outline-none placeholder-charcoal/40 dark:placeholder-ivory/30 transition-all font-sans italic outline-none ${
                isFocused ? 'border-charcoal dark:border-ivory' : 'border-gold/80 hover:border-gold'
              }`}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gold">
              <Search className="w-6 h-6" />
            </div>
          </div>

          {/* Suggestions Dropdown */}
          {isFocused && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 rounded border border-gold/30 bg-leather dark:bg-charcoal shadow-2xl overflow-hidden z-40 text-left animate-fade-in">
              <div className="p-2 border-b border-gold/10 text-[10px] uppercase tracking-wider text-gold/60 font-medium px-4 flex items-center justify-between">
                <span>Direct Matches Found</span>
                <Sparkles className="w-3.5 h-3.5 text-gold/50" />
              </div>
              <ul className="divide-y divide-gold/10 bg-leather dark:bg-charcoal">
                {suggestions.map((bio) => (
                  <li key={bio.id || bio.fullName}>
                    <button 
                      type="button"
                      onMouseDown={() => handleSuggestionClick(bio)}
                      className="w-full px-4 py-3 hover:bg-gold/10 text-left flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <img 
                        src={bio.portraitImage} 
                        alt={bio.fullName} 
                        className="w-8 h-8 rounded-full object-cover border border-gold/30/30"
                      />
                      <div>
                        <div className="font-serif font-bold text-xs text-gold">{bio.fullName}</div>
                        <div className="text-[10px] text-charcoal/60 dark:text-ivory/60 font-sans">{bio.occupation} • {bio.nationality}</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Popular searches suggestions */}
        <div className="text-xs text-charcoal/70 dark:text-ivory/60 space-y-2 select-none sm:block">
          <span className="mr-2">Popular Searches:</span>
          <div className="inline-flex flex-wrap justify-center gap-2 mt-1 sm:mt-0">
            {popularSearches.map((term) => (
              <button
                key={term}
                onClick={() => {
                  onSearchQueryChange(term);
                }}
                className="px-2.5 py-1 rounded-full border border-gold/15 bg-gold/5 text-gold hover:bg-gold hover:text-leather transition-all text-[11px] cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
