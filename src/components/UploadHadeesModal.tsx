import React, { useState } from 'react';
import { X, Upload, Sparkles, Check, AlertCircle } from 'lucide-react';
import { GradeType, UploadHadeesInput } from '../types';

interface UploadHadeesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: UploadHadeesInput) => Promise<void>;
}

export const UploadHadeesModal: React.FC<UploadHadeesModalProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState<UploadHadeesInput>({
    book: 'Sahih Bukhari',
    bookNumber: '1',
    hadithNumber: '',
    chapterName: '',
    arabicText: '',
    englishTranslation: '',
    urduTranslation: '',
    narrator: '',
    grade: 'Sahih',
    category: 'Intentions & Sincerity',
    tags: '',
    uploaderName: ''
  });

  if (!isOpen) return null;

  // Insert Arabic Tashkeel / Diacritic at cursor position
  const handleInsertChar = (char: string) => {
    setForm(prev => ({ ...prev, arabicText: prev.arabicText + char }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.arabicText.trim() || !form.englishTranslation.trim() || !form.hadithNumber.trim()) {
      setErrorMsg('Please fill in required fields (Arabic text, English translation, and Hadith number).');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await onSubmit(form);
      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        onClose();
        // Reset form
        setForm({
          book: 'Sahih Bukhari',
          bookNumber: '1',
          hadithNumber: '',
          chapterName: '',
          arabicText: '',
          englishTranslation: '',
          urduTranslation: '',
          narrator: '',
          grade: 'Sahih',
          category: 'Intentions & Sincerity',
          tags: '',
          uploaderName: ''
        });
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to upload Hadees. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl my-8 rounded-2xl bg-[#081B15] border border-[#D4AF37]/40 shadow-2xl shadow-black text-[#FAF6EE] overflow-hidden">
        
        {/* Modal Top Header */}
        <div className="px-6 py-5 border-b border-[#C5A059]/20 flex items-center justify-between bg-gradient-to-r from-[#061712] to-[#0A2920]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-[#FAF6EE] tracking-wide">
                Upload Authentic Hadees
              </h2>
              <p className="text-xs text-[#8AA89B]">
                Share authentic Hadith traditions with the global ummah.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8AA89B] hover:text-[#FAF6EE] hover:bg-[#0E352B] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="m-6 p-4 rounded-xl bg-emerald-900/60 border border-emerald-500 text-emerald-200 text-sm flex items-center gap-3">
            <Check className="w-5 h-5 text-emerald-400" />
            <span>JazakAllah Khair! The Hadees has been uploaded and published successfully.</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="mx-6 mt-6 p-4 rounded-xl bg-rose-900/60 border border-rose-500 text-rose-200 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto scrollbar-none">
          
          {/* Row 1: Book Collection & Grade */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Hadith Book *
              </label>
              <select
                value={form.book}
                onChange={(e) => setForm({ ...form, book: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="Sahih Bukhari">Sahih Bukhari</option>
                <option value="Sahih Muslim">Sahih Muslim</option>
                <option value="Sunan Abu Dawud">Sunan Abu Dawud</option>
                <option value="Jami' at-Tirmidhi">Jami&apos; at-Tirmidhi</option>
                <option value="Sunan an-Nasa'i">Sunan an-Nasa&apos;i</option>
                <option value="Sunan Ibn Majah">Sunan Ibn Majah</option>
                <option value="Riyad as-Salihin">Riyad as-Salihin</option>
                <option value="Muwatta Malik">Muwatta Malik</option>
                <option value="Other / Custom">Other / Custom</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Book / Volume #
              </label>
              <input
                type="text"
                value={form.bookNumber}
                onChange={(e) => setForm({ ...form, bookNumber: e.target.value })}
                placeholder="e.g. 1"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Hadith Number *
              </label>
              <input
                type="text"
                required
                value={form.hadithNumber}
                onChange={(e) => setForm({ ...form, hadithNumber: e.target.value })}
                placeholder="e.g. 1 or 52"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Row 2: Chapter Name & Narrator */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Chapter / Topic Title
              </label>
              <input
                type="text"
                value={form.chapterName}
                onChange={(e) => setForm({ ...form, chapterName: e.target.value })}
                placeholder="e.g. Book of Revelation, Book of Belief"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Narrator Attribution
              </label>
              <input
                type="text"
                value={form.narrator}
                onChange={(e) => setForm({ ...form, narrator: e.target.value })}
                placeholder="e.g. Narrated by Abu Hurairah (RA)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Row 3: Arabic Text Entry & Tashkeel Toolbar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#C5A059] uppercase tracking-wider">
                Arabic Text (with Tashkeel) *
              </label>
              {/* Virtual Diacritics Helper */}
              <div className="flex items-center gap-1 text-[11px] font-arabic bg-[#051611] px-2 py-1 rounded-lg border border-[#C5A059]/20">
                <span className="text-[#8AA89B] font-sans text-[10px] mr-1">Quick Tashkeel:</span>
                {['َ', 'ُ', 'ِ', 'ً', 'ٌ', 'ٍ', 'ّ', 'ْ', 'ﷺ'].map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => handleInsertChar(sym)}
                    className="px-1.5 py-0.5 rounded bg-[#0A261F] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#061712] transition-colors"
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              required
              rows={4}
              dir="rtl"
              value={form.arabicText}
              onChange={(e) => setForm({ ...form, arabicText: e.target.value })}
              placeholder="إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ..."
              className="w-full p-4 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xl font-arabic text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37] leading-loose"
            />
          </div>

          {/* Row 4: English Translation */}
          <div>
            <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
              English Translation *
            </label>
            <textarea
              required
              rows={3}
              value={form.englishTranslation}
              onChange={(e) => setForm({ ...form, englishTranslation: e.target.value })}
              placeholder="Actions are but by intentions..."
              className="w-full p-3.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Row 5: Urdu Translation (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
              Urdu Translation (Optional)
            </label>
            <textarea
              rows={2}
              dir="rtl"
              value={form.urduTranslation}
              onChange={(e) => setForm({ ...form, urduTranslation: e.target.value })}
              placeholder="اعمال کا دارومدار نیتوں پر ہے..."
              className="w-full p-3.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-sm font-urdu text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Row 6: Grade, Category & Contributor */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Authenticity Grade
              </label>
              <select
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value as GradeType })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="Sahih">Sahih (Authentic)</option>
                <option value="Hasan">Hasan (Good)</option>
                <option value="Da'if">Da&apos;if (Weak reference)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Topic Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="Intentions & Sincerity">Intentions & Sincerity</option>
                <option value="Faith & Belief (Iman)">Faith & Belief (Iman)</option>
                <option value="Prayer & Worship (Salah)">Prayer & Worship (Salah)</option>
                <option value="Character & Manners (Akhlaq)">Character & Manners (Akhlaq)</option>
                <option value="Charity & Generosity (Zakat)">Charity & Generosity (Zakat)</option>
                <option value="Knowledge & Wisdom">Knowledge & Wisdom</option>
                <option value="Family & Relationships">Family & Relationships</option>
                <option value="Supplication & Dhikr">Supplication & Dhikr</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C5A059] uppercase tracking-wider mb-1.5">
                Your Name / Handle
              </label>
              <input
                type="text"
                value={form.uploaderName}
                onChange={(e) => setForm({ ...form, uploaderName: e.target.value })}
                placeholder="e.g. Brother Ahmad"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#051611] border border-[#C5A059]/30 text-xs text-[#FAF6EE] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Form Actions Footer */}
          <div className="pt-4 border-t border-[#C5A059]/20 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-[#C5A059]/30 text-xs font-medium text-[#8AA89B] hover:text-[#FAF6EE] hover:bg-[#0A261F] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#E5C365] text-[#061712] font-semibold text-xs tracking-wide shadow-md shadow-[#D4AF37]/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#061712] border-t-transparent rounded-full animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Publish Hadees</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
