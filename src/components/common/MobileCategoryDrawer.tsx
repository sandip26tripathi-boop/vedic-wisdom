import React, { useEffect } from 'react';
import {
  X,
  Compass,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Trash2,
  Phone,
  MessageCircle,
  Sun,
  Moon,
  ChevronRight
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
  onOpen?: () => void;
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
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navItems = [
    {
      id: 'home-audit',
      titleEn: '1. Home & Vastu Audit Tool',
      titleHi: '1. होम और वास्तु ऑडिट टूल',
      descEn: '16-Zone Compass, Floor Plan & 32-Pada Check',
      descHi: '16-ज़ोन कंपास, नक्शा और 32-पद जांच',
      icon: Compass,
      action: onNavigateHomeAudit,
      tone: 'default'
    },
    {
      id: 'vastu-guidance',
      titleEn: '2. Vedic Vastu Guidance',
      titleHi: '2. वैदिक वास्तु मार्गदर्शन',
      descEn: '16-Zone Panchtatva & 32-Pada Spatial Analysis',
      descHi: '16-ज़ोन पंचतत्व एवं 32-पद वास्तु पुरुष मंडल',
      icon: ShieldCheck,
      action: onOpenVastuGuidance,
      tone: 'default'
    },
    {
      id: 'vastu-courses',
      titleEn: '3. Vedic Vastu Shastra Courses',
      titleHi: '3. वैदिक वास्तु शास्त्र पाठ्यक्रम',
      descEn: 'Educational Curriculum & Practical Geometry',
      descHi: 'शास्त्रीय वास्तु शिक्षा एवं व्यावहारिक प्रशिक्षण',
      icon: GraduationCap,
      action: onOpenVastuCourses,
      tone: 'default'
    },
    {
      id: 'user-manual',
      titleEn: '4. User Manual (उपयोग मार्गदर्शिका)',
      titleHi: '4. उपयोग मार्गदर्शिका (User Manual)',
      descEn: 'Illustrated guide for Compass, Shapes, 32-Pada & PDF',
      descHi: 'कंपास, आकार, 32-पद और PDF रिपोर्ट मार्गदर्शिका',
      icon: BookOpen,
      action: onOpenUserManual,
      tone: 'gold'
    },
    {
      id: 'privacy-delete',
      titleEn: '5. Privacy & Delete All My Data',
      titleHi: '5. गोपनीयता एवं मेरा सारा डेटा हटाएं',
      descEn: 'Erase Firestore reports, local storage & sign out',
      descHi: 'क्लाउड रिपोर्ट व ब्राउज़र डेटा स्थायी रूप से मिटाएं',
      icon: Trash2,
      action: onOpenDeleteData,
      tone: 'danger'
    }
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3B2410]/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <aside
        aria-label="VastuVeda AI Navigation Drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm h-full bg-[#FDFBF5] border-l-2 border-[#DEC07C] shadow-2xl flex flex-col justify-between text-[#3B2410]"
      >
        {/* Header */}
        <div className="px-4 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C]">
              <SriYantraMotif className="w-7 h-7" animate={false} />
            </div>
            <div>
              <div className="font-serif text-base font-extrabold text-[#4A2E16]">VastuVeda AI</div>
              <div className="text-[11px] font-bold text-[#8B4513]">Vedic Wisdom • Pure Vastu</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Navigation Menu"
            className="p-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pure Vastu 5-Item Navigation List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const cardClasses =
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
                  item.action();
                }}
                className={`w-full p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${cardClasses}`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-white/80 border border-[#DEC07C]/60 shrink-0">
                    <Icon className={`w-4 h-4 ${item.tone === 'danger' ? 'text-rose-600' : 'text-[#B88628]'}`} />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold">{isHi ? item.titleHi : item.titleEn}</div>
                    <div className="text-[11px] font-medium opacity-85 mt-0.5">
                      {isHi ? item.descHi : item.descEn}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 opacity-60" />
              </button>
            );
          })}
        </div>

        {/* Footer Desk Controls */}
        <div className="p-4 border-t border-[#DEC07C] bg-[#FAF0D7] space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <a
              href="tel:+919039757766"
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? 'कॉल करें' : 'Call Now'}</span>
            </a>

            <a
              href="https://wa.me/919039757766?text=Namaste%20Vedic%20Wisdom%20Specialist%20Desk%2C%20I%20would%20like%20assistance%20with%20VastuVeda%20AI%20and%20Abhimantrit%20Vastu%20Samagri."
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Desk</span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex-1 flex items-center bg-[#FFFDF8] rounded-xl p-0.5 border border-[#DEC07C]">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#4A2E16]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                  currentLang === 'hi'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#4A2E16]'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={onThemeToggle}
              className="p-2.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] cursor-pointer"
              aria-label="Toggle theme"
            >
              {currentTheme === 'dark' ? <Sun className="w-4 h-4 text-[#B88628]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
