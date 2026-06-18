import React from 'react';
import { 
  FlaskConical, 
  Lightbulb, 
  Briefcase, 
  TrendingUp, 
  Building2, 
  History, 
  BookOpen, 
  Brain, 
  Palette, 
  Tv, 
  Trophy, 
  Compass, 
  ShieldCheck, 
  Crown, 
  Award, 
  ChevronRight,
  UserCheck
} from 'lucide-react';

interface CategoryGridProps {
  onSelectCategory: (category: string) => void;
  selectedCategory: string | null;
}

// Map category name to icon
export const categoryIcons: Record<string, React.ComponentType<any>> = {
  "Scientists": FlaskConical,
  "Inventors": Lightbulb,
  "Entrepreneurs": TrendingUp,
  "Business Leaders": Briefcase,
  "Politicians": Building2,
  "Kings & Queens": Crown,
  "Historical Figures": History,
  "Military Leaders": ShieldCheck,
  "Explorers": Compass,
  "Authors": BookOpen,
  "Philosophers": Brain,
  "Artists": Palette,
  "Actors": Tv,
  "Athletes": Trophy,
  "Nobel Prize Winners": Award,
  "Featured Biographies": UserCheck
};

export default function CategoryGrid({ onSelectCategory, selectedCategory }: CategoryGridProps) {
  const categories = Object.keys(categoryIcons);

  return (
    <div className="py-12 border-b border-gold/15 bg-[#1a1a1a] px-4 md:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Title / Section Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="h-0.5 w-12 bg-gold"></div>
          <h2 className="font-serif text-2xl md:text-3xl text-gold font-bold tracking-wide">
            Explore Categories
          </h2>
          <p className="text-xs text-ivory/60 font-sans tracking-widest uppercase">
            Browse extraordinary profiles by historical discipline
          </p>
        </div>

        {/* Elegant Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-w-5xl mx-auto">
          {categories.map((catName) => {
            const IconComponent = categoryIcons[catName] || FlaskConical;
            const isSelected = selectedCategory === catName;
            
            return (
              <button
                key={catName}
                onClick={() => onSelectCategory(catName)}
                className={`group flex flex-col items-center justify-center p-5 rounded-lg border text-center transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-gold/15 border-gold shadow-[0_4px_20px_rgba(201,162,39,0.15)]' 
                    : 'bg-leather border-gold/15 hover:border-gold hover:bg-gold/5'
                }`}
              >
                <div className={`p-3 rounded-full mb-3 border transition-transform group-hover:scale-110 ${
                  isSelected 
                    ? 'border-gold bg-gold/10 text-gold' 
                    : 'border-gold/10 bg-black/45 text-gold/80 group-hover:text-gold group-hover:border-gold/40'
                }`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                
                <span className={`text-[11px] md:text-xs font-sans font-bold uppercase tracking-wider ${
                  isSelected ? 'text-gold' : 'text-ivory/80 group-hover:text-gold'
                }`}>
                  {catName}
                </span>
                
                <span className="text-[9px] text-ivory/40 mt-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                  Browse archive <ChevronRight className="w-2.5 h-2.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
