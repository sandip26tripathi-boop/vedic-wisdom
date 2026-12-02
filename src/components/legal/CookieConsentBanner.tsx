import React from 'react';
import { Cookie, ShieldCheck, CheckCircle2, FileText, X } from 'lucide-react';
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
      aria-modal="true"
      aria-label={isHi ? 'कुकी, गोपनीयता एवं पारंपरिक ज्ञान सहमति' : 'Cookie, Privacy & Legal Consent'}
      className="fixed inset-x-0 bottom-0 z-[70] p-3 sm:p-5 bg-black/45 backdrop-blur-xs flex justify-center"
    >
      <div className="w-full max-w-4xl rounded-3xl bg-[#FAF6F0] dark:bg-[#1A1816] border-2 border-[#D4AF37] shadow-2xl p-5 sm:p-6 text-[#1A1715] dark:text-[#F7F2EA] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#4A0E17] text-[#E8C872] shrink-0">
              <Cookie className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#4A0E17] dark:text-[#E8C872]">
                {isHi
                  ? 'कुकी, गोपनीयता (DPDP/GDPR) एवं पारंपरिक ज्ञान सहमति'
                  : 'Cookie, Privacy (DPDP & GDPR) & Traditional Knowledge Consent'}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#8B4513] dark:text-[#D4AF37]">
                Vedic Wisdom – AI Vastu Pro • www.vedicwisdom.world
              </p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss"
              className="p-2 rounded-xl text-stone-500 hover:text-stone-800 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="space-y-2 text-[15px] sm:text-[16px] leading-[1.6]">
          <p>
            {isHi
              ? 'हम आपकी थीम, भाषा, कंपास सेंसर कैलिब्रेशन और सुरक्षित Gmail रिपोर्ट सेव करने के लिए आवश्यक कुकीज़ का उपयोग करते हैं (भारत DPDP अधिनियम एवं EU/UK GDPR के अनुरूप)।'
              : 'We use essential cookies & local storage for your theme, language, compass sensor preferences, and secure Gmail report saving (India DPDP Act & EU/UK GDPR compliant).'}
          </p>
          <div className="p-3 rounded-2xl bg-amber-100/70 dark:bg-[#2E0A11]/70 border border-[#D4AF37]/40 flex items-start gap-2.5 text-[14px] sm:text-[15px]">
            <ShieldCheck className="w-5 h-5 text-[#4A0E17] dark:text-[#E8C872] shrink-0 mt-0.5" />
            <span>
              {isHi
                ? 'पारंपरिक ज्ञान अस्वीकरण: वास्तु शास्त्र एक पारंपरिक सांस्कृतिक ज्ञान प्रणाली है, जो केवल शैक्षिक एवं दिशा-संतुलन मार्गदर्शन हेतु है; यह सिविल इंजीनियरिंग, चिकित्सा, वित्तीय या कानूनी सलाह का विकल्प नहीं है।'
                : 'Traditional Knowledge Disclaimer: Vastu Shastra is a traditional cultural knowledge system provided for educational and spatial harmony guidance, not a substitute for architectural, structural, medical, financial, or legal advice.'}
            </span>
          </div>
        </div>

        {/* Clickable Legal Document Links */}
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-[#4A0E17] dark:text-[#E8C872]">
          <button
            type="button"
            onClick={() => onOpenLegalDoc('cookies')}
            className="inline-flex items-center gap-1 underline hover:opacity-80 cursor-pointer py-1"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{isHi ? 'कुकी नीति' : 'Cookie Policy'}</span>
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('privacy')}
            className="underline hover:opacity-80 cursor-pointer py-1"
          >
            {isHi ? 'गोपनीयता नीति' : 'Privacy Policy'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('terms')}
            className="underline hover:opacity-80 cursor-pointer py-1"
          >
            {isHi ? 'सेवा की शर्तें' : 'Terms of Service'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('disclaimer')}
            className="underline hover:opacity-80 cursor-pointer py-1"
          >
            {isHi ? 'अस्वीकरण' : 'Disclaimer'}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={onAcceptAll}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#6E1B27] hover:from-[#5E131E] hover:to-[#872332] text-[#F9F5EE] font-bold text-[16px] shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5 text-[#E8C872]" />
            <span>{isHi ? 'सभी स्वीकार करें (Accept All)' : 'Accept All (स्वीकार करें)'}</span>
          </button>

          <button
            type="button"
            onClick={onEssentialOnly}
            className="min-h-[48px] px-5 py-3 rounded-2xl border-2 border-[#D4AF37]/70 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-[#1A1715] dark:text-[#F7F2EA] font-bold text-[16px] cursor-pointer"
          >
            {isHi ? 'केवल आवश्यक (Essential Only)' : 'Essential Only'}
          </button>
        </div>
      </div>
    </div>
  );
};
