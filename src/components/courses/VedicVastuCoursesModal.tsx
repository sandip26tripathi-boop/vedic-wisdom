import React from 'react';
import { X, GraduationCap, ShieldCheck, MessageCircle } from 'lucide-react';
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
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B2410]/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="vastu-courses-modal-title"
        className="w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-3xl bg-[#FDFBF5] border-2 border-[#C89632] shadow-2xl flex flex-col text-[#3B2410]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#4A2E16] text-[#F3E5AB]">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="vastu-courses-modal-title"
                className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]"
              >
                {isHi
                  ? 'वैदिक वास्तु शास्त्र पाठ्यक्रम (5-Tier Curriculum)'
                  : 'Vedic Vastu Shastra Courses (5-Tier Curriculum)'}
              </h2>
              <p className="text-xs font-semibold text-[#8B4513]">
                VastuVeda AI — Vedic Wisdom •{' '}
                {isHi
                  ? 'वैदिक वास्तु शास्त्र शिक्षक एवं शोध डेस्क'
                  : 'Vedic Vastu Shastra Educator & Researcher'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Courses Modal"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          <VedicVastuCoursesPanel currentLang={currentLang} compact />
        </div>

        <div className="px-5 py-3.5 bg-[#FAF0D7] border-t border-[#DEC07C] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A2E16]">
            <ShieldCheck className="w-4 h-4 text-[#B88628]" />
            <span>
              {isHi
                ? 'प्रवेश व संपूर्ण पाठ्यक्रम जानकारी:'
                : 'Academic Enrollment & Syllabus Desk:'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="https://wa.me/919039757766?text=Namaste%20VastuVeda%20AI%20-%20Vedic%20Wisdom%2C%20I%20would%20like%20full%20syllabus%20details%20for%20the%205-Tier%20Vedic%20Vastu%20Shastra%20Courses."
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp +91 9039757766</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] text-xs font-bold cursor-pointer"
            >
              {isHi ? 'बंद करें' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
