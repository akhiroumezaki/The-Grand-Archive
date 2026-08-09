import React from 'react';
import { Sparkles, ShieldCheck, HeartHandshake, Smile, Coins, BookOpen, Users, Flame, ChevronRight } from 'lucide-react';
import { HadithCategory } from '../types';

interface CollectionsGridProps {
  categories: HadithCategory[];
  selectedCategory: string | null;
  onSelectCategory: (categoryName: string) => void;
}

export const CollectionsGrid: React.FC<CollectionsGridProps> = ({
  categories,
  selectedCategory,
  onSelectCategory
}) => {
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles': return Sparkles;
      case 'ShieldCheck': return ShieldCheck;
      case 'HeartHandshake': return HeartHandshake;
      case 'Smile': return Smile;
      case 'Coins': return Coins;
      case 'BookOpen': return BookOpen;
      case 'Users': return Users;
      case 'Flame': return Flame;
      default: return BookOpen;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#FAF6EE] tracking-wide">
            Thematic Collections
          </h2>
          <p className="text-xs text-[#8AA89B] mt-0.5">
            Browse authentic Hadith traditions curated by topic and practical guidance.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => {
          const IconComponent = getCategoryIcon(cat.icon);
          const isSelected = selectedCategory === cat.name;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.name)}
              className={`
                p-5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer group relative overflow-hidden
                ${isSelected
                  ? 'bg-[#0E352B] border-[#D4AF37] ring-1 ring-[#D4AF37] shadow-xl'
                  : 'bg-[#061712] border-[#C5A059]/25 hover:border-[#D4AF37] hover:bg-[#0A2920]'}
              `}
            >
              {/* Category Header */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${isSelected ? 'bg-[#D4AF37] text-[#061712]' : 'bg-[#0A2920] text-[#D4AF37] border border-[#C5A059]/30'}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <span className="font-arabic text-[#D4AF37] text-lg font-bold">
                    {cat.arabicName}
                  </span>
                </div>

                <h3 className="font-serif text-base font-bold text-[#FAF6EE] group-hover:text-[#D4AF37] transition-colors mb-1">
                  {cat.name}
                </h3>

                <p className="text-xs text-[#8AA89B] line-clamp-2 leading-relaxed mb-4">
                  {cat.description}
                </p>
              </div>

              {/* Bottom Count Tag */}
              <div className="flex items-center justify-between pt-3 border-t border-[#C5A059]/15 text-xs text-[#C5A059] font-medium">
                <span>{cat.count} Hadiths</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
