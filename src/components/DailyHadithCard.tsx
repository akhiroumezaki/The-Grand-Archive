import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, Bookmark, Share2, Volume2, Clock, RefreshCw, BookOpen, Check, ShieldCheck, GraduationCap } from 'lucide-react';
import { HadeesItem } from '../types';
import { getHadithExplanation } from '../utils/hadithExplanation';

interface DailyHadithCardProps {
  allHadees: HadeesItem[];
  favorites: string[];
  onToggleFavorite: (item: HadeesItem) => void;
  onReadFull: (item: HadeesItem) => void;
}

export const DailyHadithCard: React.FC<DailyHadithCardProps> = ({
  allHadees,
  favorites,
  onToggleFavorite,
  onReadFull
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [manualIndex, setManualIndex] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [langMode, setLangMode] = useState<'en' | 'ur' | 'both'>('both');

  // Calculate 24-hour daily selected Hadith
  const todayDateStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const dailyItem = useMemo(() => {
    if (!allHadees || allHadees.length === 0) return null;

    // If user clicked manual refresh on this session
    if (manualIndex !== null && allHadees[manualIndex]) {
      return allHadees[manualIndex];
    }

    try {
      const savedDate = localStorage.getItem('sunan_daily_hadees_date');
      const savedId = localStorage.getItem('sunan_daily_hadees_id');

      if (savedDate === todayDateStr && savedId) {
        const found = allHadees.find(h => (h.id || `${h.book}-${h.hadithNumber}`) === savedId);
        if (found) return found;
      }

      // Deterministic hash based on date string
      let hash = 0;
      for (let i = 0; i < todayDateStr.length; i++) {
        hash = (hash << 5) - hash + todayDateStr.charCodeAt(i);
        hash |= 0;
      }
      const selectedIndex = Math.abs(hash) % allHadees.length;
      const selected = allHadees[selectedIndex];

      if (selected) {
        localStorage.setItem('sunan_daily_hadees_date', todayDateStr);
        localStorage.setItem('sunan_daily_hadees_id', selected.id || `${selected.book}-${selected.hadithNumber}`);
      }

      return selected || allHadees[0];
    } catch {
      return allHadees[0];
    }
  }, [allHadees, todayDateStr, manualIndex]);

  // Countdown timer until next 24h reset (midnight)
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);

      const diffMs = midnight.getTime() - now.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      setTimeRemaining(`${hours}h ${minutes}m`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!dailyItem) return null;

  const isFavorited = favorites.includes(dailyItem.id || `${dailyItem.book}-${dailyItem.hadithNumber}`);

  // Handle Share / Copy
  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const formattedText = `🌟 Daily Hadees Reflection 🌟\n\n${dailyItem.book} (${dailyItem.hadithNumber})\n\nArabic:\n${dailyItem.arabicText}\n\nEnglish:\n${dailyItem.englishTranslation}\n\nNarrated by: ${dailyItem.narrator}\nGrade: ${dailyItem.grade}\n\nShared via Sunan Life - Learn. Live. Share.`;
    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Text-To-Speech
  const handleSpeakAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(dailyItem.arabicText);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  // Handle Pick Another Random Hadith
  const handlePickRandom = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (allHadees.length <= 1) return;
    const randomIndex = Math.floor(Math.random() * allHadees.length);
    setManualIndex(randomIndex);
  };

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-[#071F18] via-[#0B2E24] to-[#0D382C] border-2 border-[#D4AF37]/50 p-6 sm:p-8 md:p-10 shadow-2xl shadow-black/50 text-[#FAF6EE] overflow-hidden group">
      {/* Decorative Gold Arch Background Graphic */}
      <div className="absolute top-0 right-0 left-0 bottom-0 pointer-events-none opacity-10 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-[#D4AF37] via-transparent to-transparent" />

      {/* Subtle Corner Ornamental Motifs */}
      <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#D4AF37]/60 pointer-events-none" />
      <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#D4AF37]/60 pointer-events-none" />
      <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#D4AF37]/60 pointer-events-none" />
      <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#D4AF37]/60 pointer-events-none" />

      {/* Header Badge & Countdown Bar */}
      <div className="relative z-10 flex items-center justify-between flex-wrap gap-3 pb-6 border-b border-[#C5A059]/30 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#C5A059] flex items-center justify-center text-[#061712] shadow-md font-bold">
            <Sparkles className="w-4 h-4 fill-[#061712]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#FAF6EE] tracking-wide">
                Daily Hadees
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider">
                Hadith of the Day
              </span>
            </div>
            <p className="text-xs text-[#8AA89B]">Automatically selected every 24 hours for daily contemplation</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {timeRemaining && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#051611]/80 border border-[#C5A059]/30 text-xs text-[#C5A059] font-medium">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Next in {timeRemaining}</span>
            </div>
          )}

          <button
            onClick={handlePickRandom}
            className="p-2 rounded-xl bg-[#051611]/80 hover:bg-[#092D22] border border-[#C5A059]/40 text-[#D4AF37] hover:text-[#FAF6EE] transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            title="Randomize another Hadith reflection"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Randomize</span>
          </button>
        </div>
      </div>

      {/* Hadith Content */}
      <div className="relative z-10 space-y-6 text-center">
        {/* Book & Metadata Info */}
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#D4AF37] flex-wrap">
          <span className="bg-[#051611] px-3 py-1 rounded-lg border border-[#C5A059]/30 text-[#FAF6EE]">
            {dailyItem.book}
          </span>
          <span>•</span>
          <span className="text-[#A3C2B6]">Hadith #{dailyItem.hadithNumber}</span>
          <span>•</span>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
            dailyItem.grade === 'Sahih'
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
              : 'bg-amber-950 text-amber-300 border border-amber-500/40'
          }`}>
            {dailyItem.grade}
          </span>
        </div>

        {/* Arabic Calligraphy */}
        <div className="py-2 px-2 sm:px-6">
          <p className="font-arabic text-2xl sm:text-3xl md:text-4xl text-[#FAF6EE] leading-[2.3] tracking-wide text-right md:text-center dir-rtl font-semibold drop-shadow-sm">
            {dailyItem.arabicText}
          </p>
        </div>

        {/* English Translation */}
        <div className="py-2 max-w-3xl mx-auto px-2 space-y-4">
          <p className="text-base sm:text-lg text-[#E4DFD3] font-serif leading-relaxed italic">
            &ldquo;{dailyItem.englishTranslation}&rdquo;
          </p>
          {dailyItem.narrator && (
            <div className="inline-flex items-center gap-1.5 text-xs text-[#8AA89B] font-medium bg-[#051611]/60 px-3 py-1 rounded-full border border-[#C5A059]/20">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Narrated by: {dailyItem.narrator}</span>
            </div>
          )}

          {/* Explanation & Lessons Learned Card */}
          {(() => {
            const exp = getHadithExplanation(dailyItem);
            return (
              <div className="mt-4 p-5 rounded-2xl bg-[#051611]/90 border border-[#D4AF37]/40 text-left space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#C5A059]/20 pb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4 text-[#D4AF37]" />
                    <span>What You Should Learn / اس حدیث سے سبق</span>
                  </div>
                  <div className="flex items-center gap-1 bg-[#0A261D] p-1 rounded-lg border border-[#C5A059]/30">
                    <button
                      type="button"
                      onClick={() => setLangMode('en')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${langMode === 'en' ? 'bg-[#D4AF37] text-[#051611]' : 'text-[#8AA89B] hover:text-[#FAF6EE]'}`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setLangMode('ur')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${langMode === 'ur' ? 'bg-[#D4AF37] text-[#051611]' : 'text-[#8AA89B] hover:text-[#FAF6EE]'}`}
                    >
                      اردو
                    </button>
                    <button
                      type="button"
                      onClick={() => setLangMode('both')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${langMode === 'both' ? 'bg-[#D4AF37] text-[#051611]' : 'text-[#8AA89B] hover:text-[#FAF6EE]'}`}
                    >
                      Both / دونوں
                    </button>
                  </div>
                </div>

                {/* English Section */}
                {(langMode === 'en' || langMode === 'both') && (
                  <div className="space-y-2">
                    <p className="text-xs text-[#A3C2B6] leading-relaxed italic border-l-2 border-[#D4AF37] pl-2.5">
                      {exp.overview}
                    </p>
                    <ul className="space-y-1.5 pt-1">
                      {exp.lessons.map((lesson, idx) => (
                        <li key={idx} className="text-xs text-[#FAF6EE] flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mt-1.5 shrink-0" />
                          <span>{lesson}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Urdu Section */}
                {(langMode === 'ur' || langMode === 'both') && (
                  <div className={`space-y-2 ${langMode === 'both' ? 'pt-3 border-t border-[#C5A059]/20' : ''}`}>
                    <p className="font-arabic text-sm text-[#FAF6EE] leading-relaxed text-right dir-rtl font-semibold border-r-2 border-[#D4AF37] pr-2.5">
                      {exp.overviewUrdu}
                    </p>
                    <ul className="space-y-1.5 text-right dir-rtl pt-1">
                      {exp.lessonsUrdu.map((lesson, idx) => (
                        <li key={idx} className="font-arabic text-xs text-[#E4DFD3] flex items-start justify-end gap-2">
                          <span>{lesson}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] mt-2 shrink-0" />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Bottom Actions Bar */}
        <div className="pt-6 border-t border-[#C5A059]/25 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSpeakAudio}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer ${
                isPlayingAudio
                  ? 'bg-[#D4AF37] text-[#061712] border-[#D4AF37] animate-pulse'
                  : 'bg-[#051611] text-[#D4AF37] border-[#C5A059]/40 hover:bg-[#0A2E23]'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isPlayingAudio ? 'Playing Arabic...' : 'Listen Audio'}</span>
            </button>

            <button
              onClick={handleShare}
              className="px-3.5 py-2 rounded-xl bg-[#051611] border border-[#C5A059]/40 text-[#FAF6EE] hover:bg-[#0A2E23] hover:text-[#D4AF37] transition-all text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#D4AF37]" />
                  <span>Share Hadees</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(dailyItem)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isFavorited
                  ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#D4AF37]'
                  : 'bg-[#051611] border-[#C5A059]/40 text-[#A3C2B6] hover:text-[#D4AF37]'
              }`}
              title={isFavorited ? 'Remove bookmark' : 'Bookmark Daily Hadith'}
            >
              <Bookmark className={`w-4 h-4 ${isFavorited ? 'fill-[#D4AF37]' : ''}`} />
            </button>

            <button
              onClick={() => onReadFull(dailyItem)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C365] to-[#C5A059] text-[#061712] font-bold text-xs hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer shadow-md"
            >
              <BookOpen className="w-4 h-4 text-[#061712]" />
              <span>Read Full Detail</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
