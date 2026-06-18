import React from 'react';

interface LogoProps {
  className?: string; // size for logo emblem
  showText?: boolean;
}

export default function Logo({ className = "w-12 h-12", showText = true }: LogoProps) {
  return (
    <div className="flex items-center gap-3">
      <div className={`relative ${className} flex-shrink-0 animate-fade-in`}>
        {/* SVG luxurious emblem combining: Golden Open Book, Majestic Tree, Vintage Compass background, and Royal Crown */}
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_2px_8px_rgba(201,162,39,0.3)]"
        >
          {/* Definitions for gorgeous gold gradients */}
          <defs>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F4E8C1" />
              <stop offset="50%" stopColor="#C9A227" />
              <stop offset="100%" stopColor="#A5801B" />
            </linearGradient>
            <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8A640F" />
              <stop offset="100%" stopColor="#3B2A1E" />
            </linearGradient>
          </defs>

          {/* Compass backing wheel */}
          <circle cx="50" cy="52" r="32" stroke="url(#goldGrad)" strokeWidth="0.75" strokeDasharray="3 3" opacity="0.4" />
          <circle cx="50" cy="52" r="26" stroke="url(#goldGrad)" strokeWidth="0.5" opacity="0.2" />
          {/* Compass pointer lines */}
          <line x1="50" y1="16" x2="50" y2="88" stroke="url(#goldGrad)" strokeWidth="0.5" opacity="0.3" />
          <line x1="14" y1="52" x2="86" y2="52" stroke="url(#goldGrad)" strokeWidth="0.5" opacity="0.3" />
          <line x1="24" y1="26" x2="76" y2="78" stroke="url(#goldGrad)" strokeWidth="0.3" opacity="0.25" />
          <line x1="24" y1="78" x2="76" y2="26" stroke="url(#goldGrad)" strokeWidth="0.3" opacity="0.25" />

          {/* Golden Open Book */}
          <path 
            d="M50 78 C57 73 72 73 84 75 V37 C72 35 57 35 50 40 C43 35 28 35 16 37 V75 C28 73 43 73 50 78 Z" 
            fill="#21160F" 
            stroke="url(#goldGrad)" 
            strokeWidth="2" 
            strokeLinejoin="round" 
          />
          {/* Book page details */}
          <path d="M19 41 C29 39 42 39 48 43 V73 C42 69 29 69 19 71 V41 Z" fill="rgba(253, 251, 247, 0.05)" />
          <path d="M81 41 C71 39 58 39 52 43 V73 C58 69 71 69 81 71 V41 Z" fill="rgba(253, 251, 247, 0.05)" />
          <line x1="50" y1="40" x2="50" y2="78" stroke="url(#goldGrad)" strokeWidth="1.5" />

          {/* Majestic Tree growing from the center of the book */}
          {/* Trunk */}
          <path 
            d="M48 68 C48 58 46 54 48 44 C48 42 52 42 52 44 C54 54 52 58 52 68 Z" 
            fill="url(#trunkGrad)" 
            stroke="url(#goldGrad)" 
            strokeWidth="0.75" 
          />
          {/* Roots branching slightly into pages */}
          <path d="M47 67 C44 69 41 71 39 72" stroke="url(#goldGrad)" strokeWidth="0.75" />
          <path d="M53 67 C56 69 59 71 61 72" stroke="url(#goldGrad)" strokeWidth="0.75" />

          {/* Tree Canopy Leaves (detailed high-prestige dots & swirls) */}
          <circle cx="50" cy="30" r="11" fill="url(#goldGrad)" opacity="0.15" />
          <circle cx="42" cy="34" r="8" fill="url(#goldGrad)" opacity="0.15" />
          <circle cx="58" cy="34" r="8" fill="url(#goldGrad)" opacity="0.15" />

          {/* Detailed golden organic foliage branches */}
          <path d="M50 42 C50 34 54 31 58 28" stroke="url(#goldGrad)" strokeWidth="0.75" strokeLinecap="round" />
          <path d="M50 40 C49 33 43 32 39 27" stroke="url(#goldGrad)" strokeWidth="0.75" strokeLinecap="round" />
          <path d="M49 35 C52 38 56 38 59 36" stroke="url(#goldGrad)" strokeWidth="0.5" />
          <path d="M51 33 C47 36 44 36 41 34" stroke="url(#goldGrad)" strokeWidth="0.5" />

          {/* Leaves represented by golden diamond sparkles */}
          <path d="M50 18 L51 21 L50 24 L49 21 Z" fill="url(#goldGrad)" />
          <path d="M37 25 L39 26 L37 27 L35 26 Z" fill="url(#goldGrad)" />
          <path d="M63 25 L65 26 L63 27 L61 26 Z" fill="url(#goldGrad)" />
          <path d="M43 30 L44 31 L43 32 L42 31 Z" fill="url(#goldGrad)" />
          <path d="M57 30 L58 31 L57 32 L56 31 Z" fill="url(#goldGrad)" />
          <circle cx="50" cy="31" r="1.5" fill="url(#goldGrad)" />
          <circle cx="45" cy="25" r="1.2" fill="url(#goldGrad)" />
          <circle cx="55" cy="25" r="1.2" fill="url(#goldGrad)" />
          <circle cx="40" cy="35" r="1" fill="url(#goldGrad)" />
          <circle cx="60" cy="35" r="1" fill="url(#goldGrad)" />

          {/* Royal Crown representing greatness above the tree */}
          <path 
            d="M44 14 L42 18 L47 17 L50 13 L53 17 L58 18 L56 14 Z" 
            fill="url(#goldGrad)" 
            stroke="url(#goldGrad)" 
            strokeWidth="0.5" 
          />
          <line x1="44" y1="19" x2="56" y2="19" stroke="url(#goldGrad)" strokeWidth="0.75" />
          <circle cx="50" cy="11.5" r="0.75" fill="url(#goldGrad)" />
          <circle cx="43.5" cy="13" r="0.5" fill="url(#goldGrad)" />
          <circle cx="56.5" cy="13" r="0.5" fill="url(#goldGrad)" />
        </svg>
      </div>
      
      {showText && (
        <div className="flex flex-col">
          <span className="font-serif text-lg md:text-xl font-bold tracking-wider text-gold">
            The Grand Archive
          </span>
          <span className="text-[9px] md:text-[10px] tracking-widest text-ivory/60 font-sans uppercase -mt-1 font-medium">
            Preserving the Lives That Shaped the World
          </span>
        </div>
      )}
    </div>
  );
}
