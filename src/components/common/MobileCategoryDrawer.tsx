import React, { useEffect } from 'react';
import {
  X,
  Compass,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Trash2,
  Sun,
  Moon,
  ChevronRight,
  MessageCircle,
  Sparkles
} from 'lucide-react';
import { Language, Theme } from '../../types/index.ts';
import { SriYantraMotif } from '../SriYantraMotif.tsx';

interface MobileCategoryDrawerProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  currentTheme: Theme;
  onThemeToggle: () => void;
  onNavigateHomeAudit: () => void;
  onOpenVastuGuidance: () => void;
  onOpenVastuCourses: () => void;
  onOpenUserManual: () => void;
  onOpenDeleteData: () => void;
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const MobileCategoryDrawer: React.FC<MobileCategoryDrawerProps> = ({
  currentLang,
  onLanguageChange,
  currentTheme,
  onThemeToggle,
  onNavigateHomeAudit,
  onOpenVastuGuidance,
  onOpenVastuCourses,
  onOpenUserManual,
  onOpenDeleteData,
  isOpen,
  onClose
}) => {
  const isHi = currentLang === 'hi';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const navItems = [
    {
      id: 'home-audit',
      icon: Compass,
      titleEn: '1. Home & Vastu Audit',
      titleHi: '1. होम व वास्तु ऑडिट',
      subEn: 'Live Compass, Plot Shape & 16-Zone Audit',
      subHi: 'लाइव कंपास, भूखंड ज्यामिति व 16-ज़ोन जांच',
      onClick: onNavigateHomeAudit,
      tone: 'default' as const
    },
    {
      id: 'vastu-guidance',
      icon: ShieldCheck,
      titleEn: '2. Vedic Vastu Guidance',
      titleHi: '2. 16-ज़ोन व 32-पद मार्गदर्शन',
      subEn: '32-Pada Main Entrance & Panchtatva Rules',
      subHi: '32-पद मुख्य द्वार एवं पंचतत्व नियम',
      onClick: onOpenVastuGuidance,
      tone: 'default' as const
    },
    {
      id: 'vastu-courses',
      icon: GraduationCap,
      titleEn: '3. Vedic Vastu Courses',
      titleHi: '3. वैदिक वास्तु पाठ्यक्रम',
      subEn: 'Basic, Intermediate, Advance, Professional & Astro Vastu',
      subHi: 'बेसिक, मध्यम, उन्नत, व्यावसायिक एवं एस्ट्रो वास्तु',
      onClick: onOpenVastuCourses,
      tone: 'default' as const
    },
    {
      id: 'user-manual',
      icon: BookOpen,
      titleEn: '4. User Manual',
      titleHi: '4. उपयोग मार्गदर्शिका',
      subEn: 'Step-by-step Compass, 32-Pada & PDF Guide',
      subHi: 'कंपास, 32-पद व PDF रिपोर्ट उपयोग निर्देशिका',
      onClick: onOpenUserManual,
      tone: 'gold' as const
    },
    {
      id: 'delete-data',
      icon: Trash2,
      titleEn: '5. Privacy & Delete All My Data',
      titleHi: '5. गोपनीयता व मेरा सारा डेटा हटाएं',
      subEn: 'Zero-retention instant cloud & local wipe',
      subHi: 'एक क्लिक में क्लाउड व ब्राउज़र डेटा स्थायी हटाएं',
      onClick: onOpenDeleteData,
      tone: 'danger' as const
    }
  ];

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex justify-start animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={isHi ? 'नेविगेशन मेनू' : 'Pure Vedic Vastu Navigation Menu'}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#4A2E16]/50 backdrop-blur-xs cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-[86vw] max-w-sm h-full bg-[#FDFBF5] border-r-2 border-[#DEC07C] shadow-2xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-4 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-1 rounded-xl bg-[#FFFDF8] border border-[#DEC07C]">
              <SriYantraMotif className="w-7 h-7" animate={false} />
            </div>
            <div>
              <div className="font-serif text-base font-extrabold text-[#4A2E16]">
                {isHi ? 'वास्तुवेद एआई' : 'VASTUVEDA '}
                {!isHi && <span className="text-[#B88628]">AI</span>}
              </div>
              <div className="text-[11px] font-bold text-[#8B4513]">
                {isHi ? 'वैदिक विज़डम • शुद्ध वैदिक वास्तु' : 'Vedic Wisdom • Pure Vedic Vastu'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] flex items-center justify-center cursor-pointer"
            aria-label={isHi ? 'मेनू बंद करें' : 'Close menu'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const styleCls =
              item.tone === 'danger'
                ? 'bg-rose-50 border-rose-300 text-rose-900 hover:bg-rose-100'
                : item.tone === 'gold'
                ? 'bg-[#FAF0D7] border-[#B88628] text-[#4A2E16] hover:bg-[#F3E3C3]'
                : 'bg-[#FFFDF8] border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClose();
                  item.onClick();
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${styleCls}`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] flex items-center justify-center shrink-0">
                    <Icon
                      className={`w-4 h-4 ${item.tone === 'danger' ? 'text-rose-600' : 'text-[#B88628]'}`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold leading-snug">
                      {isHi ? item.titleHi : item.titleEn}
                    </div>
                    <div className="text-[11px] opacity-80 leading-snug mt-0.5">
                      {isHi ? item.subHi : item.subEn}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 opacity-60" />
              </button>
            );
          })}

          {/* Language & Theme Controls */}
          <div className="pt-3 border-t border-[#DEC07C]/70 flex items-center justify-between gap-2">
            <div className="flex items-center bg-[#FAF0D7] rounded-xl p-1 border border-[#DEC07C]">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#3B2410]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                  currentLang === 'hi'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#3B2410]'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={onThemeToggle}
              className="px-3 py-1.5 rounded-xl bg-[#FAF0D7] border border-[#DEC07C] text-xs font-bold text-[#4A2E16] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {currentTheme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#B88628]" />
                  <span>{isHi ? 'आइवरी' : 'Ivory'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#4A2E16]" />
                  <span>{isHi ? 'पर्चमेंट' : 'Parchment'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer WhatsApp Specialist Desk */}
        <div className="p-4 bg-[#FAF0D7] border-t border-[#DEC07C] space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#4A2E16]">
            <Sparkles className="w-3.5 h-3.5 text-[#B88628]" />
            <span>
              {isHi
                ? '100% बिना तोड़फोड़ शुद्ध वैदिक वास्तु'
                : '100% Zero-Demolition Pure Vedic Vastu'}
            </span>
          </div>
          <a
            href="https://wa.me/919039757766"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              {isHi ? 'व्हाट्सएप डेस्क: +91 9039757766' : 'WhatsApp Desk: +91 9039757766'}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};
