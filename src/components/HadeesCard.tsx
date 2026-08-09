import React, { useState } from 'react';
import { Bookmark, Share2, BookOpen, Volume2, Check, Sparkles, UserCheck, GraduationCap, ChevronDown, ChevronUp } from 'lucide-react';
import { HadeesItem } from '../types';
import { getHadithExplanation } from '../utils/hadithExplanation';

interface HadeesCardProps {
  item: HadeesItem;
  isFavorited: boolean;
  onToggleFavorite: (item: HadeesItem) => void;
  onReadFull: (item: HadeesItem) => void;
}

export const HadeesCard: React.FC<HadeesCardProps> = ({
  item,
  isFavorited,
  onToggleFavorite,
  onReadFull
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showExplanation, setShowExplanation] = useState(true);
  const [langMode, setLangMode] = useState<'en' | 'ur' | 'both'>('both');

  const explanationData = getHadithExplanation(item);

  // Copy Hadees text to clipboard
  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const formattedText = `${item.book} (${item.hadithNumber})\n\nArabic:\n${item.arabicText}\n\nEnglish:\n${item.englishTranslation}\n\nUrdu:\n${item.urduTranslation || ''}\n\nNarrated by: ${item.narrator}\nGrade: ${item.grade}\n\nShared via Sunan Life - Learn. Live. Share.`;
    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Text-To-Speech for Arabic text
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

    const utterance = new SpeechSynthesisUtterance(item.arabicText);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85; // slower, respectful pace for Quran/Hadith

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="rounded-2xl bg-[#FAF6EE] border border-[#D4AF37]/35 p-6 md:p-8 shadow-xl shadow-black/20 text-[#09221B] relative overflow-hidden transition-all hover:shadow-2xl hover:border-[#D4AF37]/60 group">
      {/* Subtle Corner Ornamental Motifs */}
      <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#C5A059]/40 pointer-events-none" />
      <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#C5A059]/40 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#C5A059]/40 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#C5A059]/40 pointer-events-none" />

      {/* Top Header Metadata Bar */}
      <div className="flex items-center justify-between border-b border-[#E8DFCE] pb-3 mb-6">
        <div className="flex items-center gap-2 flex-wrap text-xs font-semibold text-[#0E352B]">
          <span className="text-emerald-800 font-bold hover:underline cursor-pointer">
            {item.book}
          </span>
          <span className="text-[#C5A059]">•</span>
          {item.bookNumber && (
            <>
              <span className="text-neutral-600">Book {item.bookNumber}</span>
              <span className="text-[#C5A059]">•</span>
            </>
          )}
          <span className="text-neutral-700">Hadith {item.hadithNumber}</span>

          {/* Grade Badge */}
          <span className={`ml-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
            item.grade === 'Sahih' 
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
              : item.grade === 'Hasan' 
              ? 'bg-amber-100 text-amber-800 border border-amber-300' 
              : 'bg-rose-100 text-rose-800 border border-rose-300'
          }`}>
            {item.grade}
          </span>
        </div>

        {/* Bookmark Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item);
          }}
          className={`p-2 rounded-full transition-colors cursor-pointer ${
            isFavorited 
              ? 'text-[#C5A059] bg-[#C5A059]/15' 
              : 'text-neutral-400 hover:text-[#C5A059] hover:bg-neutral-100'
          }`}
          title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Bookmark className={`w-5 h-5 ${isFavorited ? 'fill-[#C5A059]' : ''}`} />
        </button>
      </div>

      {/* Main Content Body */}
      <div className="space-y-6 text-center md:px-4">
        {/* Arabic Text with Vocalization */}
        <div className="py-2">
          <p className="font-arabic text-2xl sm:text-3xl md:text-4xl text-[#081B15] leading-[2.2] tracking-wide text-right md:text-center dir-rtl font-semibold">
            {item.arabicText}
          </p>
        </div>

        {/* English Translation */}
        <div className="py-1">
          <p className="text-base sm:text-lg text-[#1A2E26] font-medium leading-relaxed font-sans max-w-3xl mx-auto">
            &ldquo;{item.englishTranslation}&rdquo;
          </p>
        </div>

        {/* Urdu Translation */}
        {item.urduTranslation && (
          <div className="pt-2 border-t border-[#E8DFCE]/80 max-w-2xl mx-auto">
            <p className="font-urdu text-base sm:text-lg text-[#2A3E36] leading-loose text-right md:text-center">
              &ldquo;{item.urduTranslation}&rdquo;
            </p>
          </div>
        )}

        {/* Narrator Attribution */}
        {item.narrator && (
          <div className="pt-2 inline-flex items-center gap-1.5 text-xs text-[#526B60] font-medium italic">
            <UserCheck className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{item.narrator}</span>
          </div>
        )}

        {/* Explanation & What You Should Learn Section */}
        <div className="pt-3">
          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F0E6D2] border border-[#D4AF37]/50 text-xs font-bold text-[#7A5A12] hover:bg-[#E8DFCE] transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#C5A059]" />
              <span>What You Should Learn / اس حدیث سے سبق</span>
            </div>
            {showExplanation ? <ChevronUp className="w-4 h-4 text-[#C5A059]" /> : <ChevronDown className="w-4 h-4 text-[#C5A059]" />}
          </button>

          {showExplanation && (
            <div className="mt-2.5 p-4 rounded-xl bg-[#F6F0E4] border border-[#D4AF37]/35 text-left space-y-4 animate-fadeIn">
              {/* Language Selector Pills */}
              <div className="flex items-center justify-between border-b border-[#E2D6C1] pb-2 text-[11px] font-bold">
                <span className="text-[#8A6A1E] uppercase tracking-wider">Lessons & Takeaways</span>
                <div className="flex items-center gap-1 bg-[#E8DFCE] p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setLangMode('en')}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${langMode === 'en' ? 'bg-[#0E352B] text-white shadow-sm' : 'text-[#526B60] hover:text-[#09221B]'}`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLangMode('ur')}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${langMode === 'ur' ? 'bg-[#0E352B] text-white shadow-sm' : 'text-[#526B60] hover:text-[#09221B]'}`}
                  >
                    اردو
                  </button>
                  <button
                    type="button"
                    onClick={() => setLangMode('both')}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${langMode === 'both' ? 'bg-[#0E352B] text-white shadow-sm' : 'text-[#526B60] hover:text-[#09221B]'}`}
                  >
                    Both / دونوں
                  </button>
                </div>
              </div>

              {/* English Section */}
              {(langMode === 'en' || langMode === 'both') && (
                <div className="space-y-2">
                  <p className="text-xs text-[#2C4037] leading-relaxed italic border-l-2 border-[#D4AF37] pl-2.5">
                    {explanationData.overview}
                  </p>
                  <ul className="space-y-1.5 pt-1">
                    {explanationData.lessons.map((lesson, idx) => (
                      <li key={idx} className="text-xs text-[#1A2E26] flex items-start gap-2 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mt-1.5 shrink-0" />
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Urdu Section */}
              {(langMode === 'ur' || langMode === 'both') && (
                <div className={`space-y-2 ${langMode === 'both' ? 'pt-3 border-t border-[#E2D6C1]' : ''}`}>
                  <p className="font-arabic text-sm text-[#09221B] leading-relaxed text-right dir-rtl font-semibold border-r-2 border-[#D4AF37] pr-2.5">
                    {explanationData.overviewUrdu}
                  </p>
                  <ul className="space-y-1.5 text-right dir-rtl pt-1">
                    {explanationData.lessonsUrdu.map((lesson, idx) => (
                      <li key={idx} className="font-arabic text-xs text-[#1A2E26] flex items-start justify-end gap-2 leading-relaxed">
                        <span>{lesson}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] mt-2 shrink-0" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Actions Footer Bar */}
      <div className="mt-8 pt-4 border-t border-[#E8DFCE] flex items-center justify-between text-xs font-semibold text-[#09221B]">
        {/* Read Full Hadees */}
        <button
          onClick={() => onReadFull(item)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E352B] text-[#FAF6EE] hover:bg-[#124236] transition-all cursor-pointer shadow-sm"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Read Full Hadees</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Audio TTS Button */}
          <button
            onClick={handleSpeakAudio}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              isPlayingAudio 
                ? 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse' 
                : 'border-[#C5A059]/40 text-[#09221B] hover:bg-[#E8DFCE]'
            }`}
            title="Listen Arabic Recitation"
          >
            <Volume2 className={`w-3.5 h-3.5 ${isPlayingAudio ? 'text-amber-600' : 'text-[#C5A059]'}`} />
            <span className="hidden sm:inline">{isPlayingAudio ? 'Stop Audio' : 'Listen'}</span>
          </button>

          {/* Share / Copy Button */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5A059]/40 text-[#09221B] hover:bg-[#E8DFCE] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
