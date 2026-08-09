import React from 'react';
import { 
  Home, 
  BookOpen, 
  Layers, 
  BookMarked, 
  Heart, 
  Sparkles, 
  Search, 
  Upload, 
  Info, 
  Mail,
  X,
  Plus
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: any) => void;
  onOpenUpload: () => void;
  favoritesCount: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onOpenUpload,
  favoritesCount,
  isOpenMobile = false,
  onCloseMobile
}) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'all', label: 'Hadees', icon: BookOpen },
    { id: 'collections', label: 'Collections', icon: Layers },
    { id: 'books', label: 'Books', icon: BookMarked },
    { id: 'favorites', label: 'Favorites', icon: Heart, badge: favoritesCount > 0 ? favoritesCount : null },
    { id: 'daily', label: 'Daily Hadees', icon: Sparkles },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'about', label: 'About Us', icon: Info },
    { id: 'contact', label: 'Contact', icon: Mail },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#061712] border-r border-[#C5A059]/20 
        flex flex-col justify-between transition-transform duration-300 ease-in-out
        ${isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Top Header & Brand Logo */}
        <div className="p-5 flex flex-col items-center border-b border-[#C5A059]/15 relative">
          {/* Mobile Close Button */}
          <button 
            onClick={onCloseMobile}
            className="lg:hidden absolute top-4 right-4 text-emerald-300 hover:text-amber-400 p-1"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Golden Crescent & Arch Logo Emblem */}
          <div className="flex flex-col items-center text-center group cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="w-16 h-16 mb-2 rounded-full border border-[#D4AF37]/40 bg-gradient-to-b from-[#0A2E23] to-[#04120D] flex items-center justify-center shadow-lg shadow-[#D4AF37]/10 group-hover:border-[#D4AF37] transition-all">
              <svg className="w-10 h-10 text-[#D4AF37]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Crescent Moon & Arch Emblem */}
                <path d="M50 15 C30 15, 18 32, 18 52 C18 72, 32 85, 52 85 C40 82, 30 70, 30 52 C30 35, 40 20, 50 15 Z" fill="#D4AF37"/>
                <path d="M50 25 C62 25, 72 35, 72 48 C72 61, 62 71, 50 71 C45 71, 40 68, 37 64 C42 66, 47 66, 52 64 C60 60, 65 52, 65 43 C65 34, 58 27, 50 25 Z" fill="#F4EFE3" opacity="0.8"/>
                <polygon points="62,28 65,34 71,35 66,39 68,45 62,41 56,45 58,39 53,35 59,34" fill="#D4AF37"/>
                <path d="M42 85 L58 85 L58 60 C58 52, 42 52, 42 60 Z" fill="#D4AF37" opacity="0.9"/>
              </svg>
            </div>
            <h1 className="font-serif text-xl tracking-wider font-bold text-[#FAF6EE] group-hover:text-[#D4AF37] transition-colors">
              SUNAN LIFE
            </h1>
            <p className="text-[11px] uppercase tracking-widest text-[#C5A059] font-medium mt-0.5">
              Learn. Live. Share.
            </p>
          </div>
        </div>

        {/* Upload Hadees CTA Button */}
        <div className="px-4 pt-4">
          <button
            onClick={() => {
              onOpenUpload();
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#E5C365] text-[#061712] font-semibold text-xs tracking-wide shadow-md shadow-[#D4AF37]/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Upload Hadees</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-1 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`
                  w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium tracking-wide transition-all cursor-pointer
                  ${isActive 
                    ? 'bg-[#0E352B] text-[#FAF6EE] border-l-3 border-[#D4AF37] shadow-sm shadow-black/20 font-semibold' 
                    : 'text-[#B0C4BC] hover:bg-[#0A261F] hover:text-[#FAF6EE]'}
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#D4AF37]' : 'text-[#8AA89B]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#D4AF37] text-[#061712]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Silhouette Graphic: Mosque & Crescent Moon */}
        <div className="relative h-28 border-t border-[#C5A059]/15 overflow-hidden bg-gradient-to-b from-[#061712] to-[#030d0a] flex items-end justify-center pointer-events-none">
          {/* Subtle starry background */}
          <div className="absolute inset-0 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
          
          {/* Crescent Glow */}
          <div className="absolute top-2 right-6 w-8 h-8 rounded-full border border-[#D4AF37]/50 shadow-md shadow-[#D4AF37]/30 flex items-center justify-center opacity-80">
            <div className="w-6 h-6 rounded-full border-r-2 border-[#D4AF37]" />
          </div>

          {/* Mosque Silhouette SVG */}
          <svg className="w-full h-20 text-[#092B21] fill-current" viewBox="0 0 300 100" preserveAspectRatio="none">
            {/* Main Center Dome */}
            <path d="M 120 100 L 120 50 Q 150 20 180 50 L 180 100 Z" />
            <polygon points="150,15 147,22 153,22" />
            
            {/* Left Minaret */}
            <rect x="80" y="30" width="12" height="70" />
            <polygon points="86,10 80,30 92,30" />
            <circle cx="86" cy="8" r="2" />

            {/* Right Minaret */}
            <rect x="208" y="30" width="12" height="70" />
            <polygon points="214,10 208,30 220,30" />
            <circle cx="214" cy="8" r="2" />

            {/* Smaller Side Domes */}
            <path d="M 40 100 L 40 70 Q 60 50 80 70 L 80 100 Z" opacity="0.8" />
            <path d="M 220 100 L 220 70 Q 240 50 260 70 L 260 100 Z" opacity="0.8" />
          </svg>
        </div>
      </aside>
    </>
  );
};
