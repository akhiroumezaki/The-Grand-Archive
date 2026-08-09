import React, { useState } from 'react';
import { X, Bookmark, Share2, Volume2, Check, BookOpen, Sparkles, UserCheck, ShieldCheck, GraduationCap } from 'lucide-react';
import { HadeesItem } from '../types';
import { getHadithExplanation } from '../utils/hadithExplanation';

interface HadeesDetailModalProps {
  item: HadeesItem | null;
  onClose: () => void;
  isFavorited: boolean;
  onToggleFavorite: (item: HadeesItem) => void;
}

export const HadeesDetailModal: React.FC<HadeesDetailModalProps> = ({
  item,
  onClose,
  isFavorited,
  onToggleFavorite
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [langMode, setLangMode] = useState<'en' | 'ur' | 'both'>('both');

  if (!item) return null;

  const explanationData = getHadithExplanation(item);

  const handleShare = () => {
    const formattedText = `${item.book} (${item.hadithNumber})\n\nArabic:\n${item.arabicText}\n\nEnglish:\n${item.englishTranslation}\n\nUrdu:\n${item.urduTranslation || ''}\n\nNarrated by: ${item.narrator}\nGrade: ${item.grade}\n\nShared via Sunan Life - Learn. Live. Share.`;
    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSpeakAudio = () => {
    if (!('speechSynthesis' in window)) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(item.arabicText);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl my-8 rounded-2xl bg-[#FAF6EE] border border-[#D4AF37] shadow-2xl text-[#09221B] overflow-hidden">
        
        {/* Top Header */}
        <div className="px-6 py-4 bg-[#081B15] text-[#FAF6EE] border-b border-[#D4AF37]/30 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-[#D4AF37]">{item.book}</span>
            <span>•</span>
            <span>Book {item.bookNumber || '1'}</span>
            <span>•</span>
            <span>Hadith {item.hadithNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(item)}
              className={`p-1.5 rounded-lg transition-colors ${
                isFavorited ? 'text-[#D4AF37] bg-[#D4AF37]/20' : 'text-[#8AA89B] hover:text-[#FAF6EE]'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${isFavorited ? 'fill-[#D4AF37]' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#8AA89B] hover:text-[#FAF6EE] hover:bg-[#0E352B] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 md:p-8 space-y-6">
          {/* Metadata badges */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs font-medium border-b border-[#E8DFCE] pb-3">
            <div className="flex items-center gap-2">
              <span className="text-neutral-500 uppercase tracking-wider text-[10px]">Category:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#0E352B] text-[#FAF6EE] text-[11px] font-semibold">
                {item.category}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-neutral-500 uppercase tracking-wider text-[10px]">Grade:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px] font-bold">
                {item.grade}
              </span>
            </div>
          </div>

          {/* Arabic Text */}
          <div className="bg-[#FAF6EE] p-6 rounded-xl border border-[#C5A059]/30 text-center">
            <p className="font-arabic text-3xl md:text-4xl text-[#081B15] leading-[2.3] text-right md:text-center">
              {item.arabicText}
            </p>
          </div>

          {/* English Translation */}
          <div className="p-4 rounded-xl bg-[#F3ECE0] border border-[#E8DFCE]">
            <h4 className="text-xs font-bold text-[#8A6A1E] uppercase tracking-wider mb-2">
              English Translation
            </h4>
            <p className="text-base md:text-lg text-[#1A2823] font-medium leading-relaxed font-sans">
              &ldquo;{item.englishTranslation}&rdquo;
            </p>
          </div>

          {/* Urdu Translation */}
          {item.urduTranslation && (
            <div className="p-4 rounded-xl bg-[#F3ECE0] border border-[#E8DFCE]">
              <h4 className="text-xs font-bold text-[#8A6A1E] uppercase tracking-wider mb-2">
                Urdu Translation (اردو ترجمہ)
              </h4>
              <p className="font-urdu text-base md:text-lg text-[#2A3E36] leading-loose text-right">
                &ldquo;{item.urduTranslation}&rdquo;
              </p>
            </div>
          )}

          {/* Explanation & What You Should Learn Section */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#081B15] to-[#0E352B] border border-[#D4AF37]/50 text-[#FAF6EE] space-y-4 shadow-lg">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#D4AF37]/30 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-[#D4AF37] tracking-wide">
                    What You Should Learn / اس حدیث سے سبق
                  </h3>
                  <p className="text-[11px] text-[#8AA89B]">Spiritual insight & daily guidance</p>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-[#051611] p-1 rounded-lg border border-[#C5A059]/30">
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
              <div className="space-y-3">
                <p className="text-xs text-[#E4DFD3] leading-relaxed italic border-l-2 border-[#D4AF37] pl-3">
                  {explanationData.overview}
                </p>

                <div className="space-y-2 pt-1">
                  <span className="block text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider">
                    Key Takeaways (English):
                  </span>
                  <ul className="space-y-2">
                    {explanationData.lessons.map((lesson, idx) => (
                      <li key={idx} className="text-xs text-[#E4DFD3] flex items-start gap-2.5 leading-relaxed bg-[#051611]/60 p-2.5 rounded-xl border border-[#C5A059]/20">
                        <span className="w-2 h-2 rounded-full bg-[#D4AF37] mt-1 shrink-0" />
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Urdu Section */}
            {(langMode === 'ur' || langMode === 'both') && (
              <div className={`space-y-3 ${langMode === 'both' ? 'pt-4 border-t border-[#D4AF37]/20' : ''}`}>
                <p className="font-arabic text-sm text-[#FAF6EE] leading-relaxed text-right dir-rtl font-semibold border-r-2 border-[#D4AF37] pr-3">
                  {explanationData.overviewUrdu}
                </p>

                <div className="space-y-2 pt-1 text-right dir-rtl">
                  <span className="block text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider">
                    اہم سبق اور نکات (اردو):
                  </span>
                  <ul className="space-y-2">
                    {explanationData.lessonsUrdu.map((lesson, idx) => (
                      <li key={idx} className="font-arabic text-xs text-[#FAF6EE] flex items-start justify-end gap-2.5 leading-relaxed bg-[#051611]/60 p-2.5 rounded-xl border border-[#C5A059]/20">
                        <span>{lesson}</span>
                        <span className="w-2 h-2 rounded-full bg-[#C5A059] mt-1.5 shrink-0" />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Narrator & Contributor info */}
          <div className="grid sm:grid-cols-2 gap-3 text-xs text-[#526B60] pt-2 border-t border-[#E8DFCE]">
            <div className="flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#C5A059]" />
              <span><strong>Narrator:</strong> {item.narrator || 'Authentic Chain (Isnad)'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
              <span><strong>Uploaded by:</strong> {item.uploaderName || 'Sunan Life Archives'}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-[#F3ECE0] border-t border-[#E8DFCE] flex items-center justify-between">
          <button
            onClick={handleSpeakAudio}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#081B15] text-[#FAF6EE] hover:bg-[#0D2820] text-xs font-semibold transition-colors"
          >
            <Volume2 className="w-4 h-4 text-[#D4AF37]" />
            <span>{isPlayingAudio ? 'Stop Arabic Audio' : 'Listen Arabic Recitation'}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#061712] font-bold text-xs hover:bg-[#E5C365] transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard' : 'Share Hadees'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
