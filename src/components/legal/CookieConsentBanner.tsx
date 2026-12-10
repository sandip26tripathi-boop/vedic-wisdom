import React from 'react';
import { Cookie, ShieldCheck, Check, SlidersHorizontal, X } from 'lucide-react';
import { Language } from '../../types/index.ts';
import type { LegalDocType } from './LegalModal.tsx';

export const COOKIE_CONSENT_STORAGE_KEY = 'vw_cookie_consent_v1';

export interface CookieConsentRecord {
  level: 'all' | 'essential';
  timestamp: string;
  language: Language;
}

interface CookieConsentBannerProps {
  isOpen: boolean;
  currentLang: Language;
  onAcceptAll: () => void;
  onEssentialOnly: () => void;
  onOpenLegalDoc: (doc: LegalDocType) => void;
  onClose?: () => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  isOpen,
  currentLang,
  onAcceptAll,
  onEssentialOnly,
  onOpenLegalDoc,
  onClose
}) => {
  if (!isOpen) return null;

  const isHi = currentLang === 'hi';

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      className="fixed bottom-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 w-auto sm:w-[94%] max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-200 print:hidden"
    >
      <div className="relative p-4 sm:p-6 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border-2 border-[#B88628] shadow-[0_14px_40px_rgba(74,46,22,0.22)] text-[#3B2410] space-y-4">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'कुकी बैनर बंद करें' : 'Dismiss cookie notice'}
            className="absolute top-3 right-3 min-h-[36px] min-w-[36px] p-1.5 rounded-xl text-[#4A2E16]/70 hover:text-[#4A2E16] hover:bg-[#FAF0D7] transition-colors flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-start gap-3.5 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-[#FAF0D7] border border-[#DEC07C] flex items-center justify-center shrink-0">
            <Cookie className="w-5 h-5 text-[#B88628]" />
          </div>
          <div className="space-y-1">
            <h2
              id="cookie-consent-title"
              className="font-serif text-base sm:text-lg font-extrabold text-[#4A2E16] flex items-center gap-2"
            >
              <span>
                {isHi ? 'कुकी एवं गोपनीयता सहमति' : 'Cookie & Privacy Preferences'}
              </span>
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B88628]">
              {isHi
                ? 'वैदिक विज़डम — एआई वास्तु प्रो • www.vedicwisdom.world'
                : 'Vedic Wisdom – AI Vastu Pro • www.vedicwisdom.world'}
            </p>
          </div>
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed text-[#3B2410]">
          {isHi
            ? 'हम आपके वास्तु अनुभव को सहज बनाने के लिए आवश्यक कुकीज़ एवं स्थानीय स्टोरेज का उपयोग करते हैं — जैसे भाषा, थीम, कंपास कैलिब्रेशन और सुरक्षित लॉगिन सत्र। हम आपका डेटा किसी भी तीसरे पक्ष को नहीं बेचते।'
            : 'We use essential cookies and local browser storage to preserve your language, theme, compass calibration, and secure sign-in session. We never sell your personal data or property details to third parties.'}
        </p>

        {/* Compliance + Policy Links */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-bold text-[#4A2E16]">
          <span className="inline-flex items-center gap-1.5 text-[#1B6B50]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{isHi ? 'DPDP व GDPR अनुरूप' : 'India DPDP & EU/UK GDPR Ready'}</span>
          </span>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('cookies')}
            className="underline decoration-[#B88628] underline-offset-2 hover:text-[#B88628] cursor-pointer"
          >
            {isHi ? 'कुकी नीति' : 'Cookie Policy'}
          </button>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('privacy')}
            className="underline decoration-[#B88628] underline-offset-2 hover:text-[#B88628] cursor-pointer"
          >
            {isHi ? 'गोपनीयता नीति' : 'Privacy Policy'}
          </button>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('terms')}
            className="underline decoration-[#B88628] underline-offset-2 hover:text-[#B88628] cursor-pointer"
          >
            {isHi ? 'सेवा की शर्तें' : 'Terms of Service'}
          </button>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('disclaimer')}
            className="underline decoration-[#B88628] underline-offset-2 hover:text-[#B88628] cursor-pointer"
          >
            {isHi ? 'अस्वीकरण' : 'Disclaimer'}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onAcceptAll}
            className="flex-1 min-h-[48px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] hover:opacity-95 border border-[#B88628] text-[#38210D] text-sm sm:text-base font-extrabold shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{isHi ? 'सभी स्वीकार करें' : 'Accept All'}</span>
          </button>

          <button
            type="button"
            onClick={onEssentialOnly}
            className="flex-1 min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FAF0D7] hover:bg-[#F3E3C3] border border-[#DEC07C] text-[#4A2E16] text-sm sm:text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>{isHi ? 'केवल आवश्यक कुकीज़' : 'Essential Only'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
