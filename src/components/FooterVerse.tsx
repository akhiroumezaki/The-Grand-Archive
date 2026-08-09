import React from 'react';

export const FooterVerse: React.FC = () => {
  return (
    <footer className="mt-16 pt-8 pb-12 border-t border-[#C5A059]/20 text-center space-y-3">
      {/* Quranic Verse Arabic */}
      <p className="font-arabic text-xl md:text-2xl text-[#D4AF37] font-bold tracking-wide">
        وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِّـلْـعَالَمِينَ
      </p>

      {/* English Translation */}
      <p className="text-xs sm:text-sm text-[#A3C2B6] font-medium max-w-xl mx-auto italic">
        &ldquo;And We have not sent you, [O Muhammad], except as a mercy to the worlds.&rdquo;
        <span className="not-italic font-semibold text-[#C5A059] ml-1.5">(Qur&apos;an 21:107)</span>
      </p>

      {/* Copyright line */}
      <div className="pt-4 text-[11px] text-[#526B60]">
        Sunan Life Portal • Dedicated to preserving & sharing authentic Prophetic Hadiths
      </div>
    </footer>
  );
};
