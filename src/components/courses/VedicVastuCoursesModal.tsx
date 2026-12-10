import React, { useEffect } from 'react';
import { X, GraduationCap, MessageCircle } from 'lucide-react';
import { Language } from '../../types/index.ts';
import { VedicVastuCoursesPanel } from './VedicVastuCoursesPanel.tsx';

interface VedicVastuCoursesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
}

export const VedicVastuCoursesModal: React.FC<VedicVastuCoursesModalProps> = ({
  isOpen,
  onClose,
  currentLang
}) => {
  const isHi = currentLang === 'hi';

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const waMessage = isHi
    ? 'नमस्ते वैदिक विज़डम विशेषज्ञ डेस्क, मुझे सभी 5 वैदिक वास्तु शास्त्र पाठ्यक्रमों के विवरण और प्रवेश जानकारी की आवश्यकता है।'
    : 'Namaste Vedic Wisdom Specialist Desk, I would like details about your 5-tier Vedic Vastu Shastra Courses.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#4A2E16]/55 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vastu-courses-modal-title"
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] rounded-3xl bg-[#FDFBF5] border-2 border-[#DEC07C] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-[#B88628]" />
            </div>
            <div>
              <h2
                id="vastu-courses-modal-title"
                className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]"
              >
                {isHi
                  ? 'वैदिक वास्तु शास्त्र पाठ्यक्रम — 5-स्तरीय शिक्षण प्रणाली'
                  : 'Vedic Vastu Shastra Courses — 5-Tier Curriculum'}
              </h2>
              <p className="text-xs font-semibold text-[#3B2410]">
                {isHi
                  ? 'वास्तुवेद एआई — वैदिक विज़डम • बेसिक से व्यावसायिक व एस्ट्रो वास्तु'
                  : 'VastuVeda AI — Vedic Wisdom • Basic to Professional & Astro Vastu'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] min-w-[42px] p-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] flex items-center justify-center cursor-pointer"
            aria-label={isHi ? 'वास्तु पाठ्यक्रम बंद करें' : 'Close Vastu Courses'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <VedicVastuCoursesPanel currentLang={currentLang} compact />
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#FAF0D7] border-t border-[#DEC07C] flex flex-wrap items-center justify-between gap-3">
          <a
            href={`https://wa.me/919039757766?text=${encodeURIComponent(waMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isHi ? 'व्हाट्सएप डेस्क: +91 9039757766' : 'WhatsApp +91 9039757766'}</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] text-xs sm:text-sm font-bold hover:bg-[#F3E3C3] cursor-pointer"
          >
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
