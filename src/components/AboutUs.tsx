import React from 'react';
import { BookOpen, ShieldCheck, Heart, Users, Sparkles } from 'lucide-react';

export const AboutUs: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>About Sunan Life</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF6EE]">
          Learn. Live. Share.
        </h1>
        <p className="text-sm text-[#A3C2B6] max-w-xl mx-auto leading-relaxed">
          Sunan Life is a open-access digital sanctuary dedicated to preserving, organizing, and broadcasting authentic Prophetic Hadiths (Hadees) with accuracy and beauty.
        </p>
      </div>

      {/* Core Mission Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-[#061712] border border-[#C5A059]/30 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-xl bg-[#0A2920] border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-serif font-bold text-base text-[#FAF6EE]">Authenticity First</h3>
          <p className="text-xs text-[#8AA89B] leading-relaxed">
            All Hadiths are indexed with original Arabic vocalization, narrator chains, and scholar grade classifications (Sahih, Hasan).
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#061712] border border-[#C5A059]/30 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-xl bg-[#0A2920] border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="font-serif font-bold text-base text-[#FAF6EE]">Multi-lingual Access</h3>
          <p className="text-xs text-[#8AA89B] leading-relaxed">
            Every tradition is translated into clear English and Urdu, enabling Muslims around the world to study and reflect deeply.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#061712] border border-[#C5A059]/30 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-xl bg-[#0A2920] border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-serif font-bold text-base text-[#FAF6EE]">Community Driven</h3>
          <p className="text-xs text-[#8AA89B] leading-relaxed">
            Scholars and seekers can submit authentic Hadith entries to expand our searchable digital database collaboratively.
          </p>
        </div>
      </div>
    </div>
  );
};
