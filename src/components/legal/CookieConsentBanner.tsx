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
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFFFF] dark:bg-[#1E293B] border-2 border-[#DFC48C] dark:border-[#D4AF37]/35 shadow-2xl p-5 sm:p-6 text-[#1F2937] dark:text-[#F8FAFC] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#14213D] text-[#E8C872] shrink-0">
              <Cookie className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#14213D] dark:text-[#F3E5AB]">
                {isHi
                  ? 'कुकी, गोपनीयता (DPDP/GDPR) एवं पारंपरिक ज्ञान सहमति'
                  : 'Cookie, Privacy (DPDP & GDPR) & Traditional Knowledge Consent'}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#1B6B50] dark:text-[#D4AF37]">
                Vedic Wisdom – AI Vastu Pro • www.vedicwisdom.world
              </p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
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
          <div className="p-3 rounded-2xl bg-[#F7F1E3] dark:bg-[#0F172A]/80 border border-[#DFC48C] dark:border-[#D4AF37]/35 flex items-start gap-2.5 text-[14px] sm:text-[15px]">
            <ShieldCheck className="w-5 h-5 text-[#1B6B50] dark:text-[#E8C872] shrink-0 mt-0.5" />
            <span>
              {isHi
                ? 'पारंपरिक ज्ञान अस्वीकरण: वास्तु शास्त्र एक पारंपरिक सांस्कृतिक ज्ञान प्रणाली है, जो केवल शैक्षिक एवं दिशा-संतुलन मार्गदर्शन हेतु है; यह सिविल इंजीनियरिंग, चिकित्सा, वित्तीय या कानूनी सलाह का विकल्प नहीं है।'
                : 'Traditional Knowledge Disclaimer: Vastu Shastra is a traditional cultural knowledge system provided for educational and spatial harmony guidance, not a substitute for architectural, structural, medical, financial, or legal advice.'}
            </span>
          </div>
        </div>

        {/* Clickable Legal Document Links */}
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-[#14213D] dark:text-[#E8C872]">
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
            className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#C59B27] to-[#D4AF37] hover:from-[#B58C1F] hover:to-[#C59B27] text-[#0F172A] font-extrabold text-[16px] shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5 text-[#0F172A]" />
            <span>{isHi ? 'सभी स्वीकार करें (Accept All)' : 'Accept All (स्वीकार करें)'}</span>
          </button>

          <button
            type="button"
            onClick={onEssentialOnly}
            className="min-h-[48px] px-5 py-3 rounded-2xl border-2 border-[#DFC48C] dark:border-[#D4AF37]/50 bg-[#FDFBF7] dark:bg-[#0F172A] hover:bg-[#F7F1E3] dark:hover:bg-slate-800 text-[#14213D] dark:text-[#F8FAFC] font-bold text-[16px] cursor-pointer"
          >
            {isHi ? 'केवल आवश्यक (Essential Only)' : 'Essential Only'}
          </button>
        </div>
      </div>
    </div>
  );
};
