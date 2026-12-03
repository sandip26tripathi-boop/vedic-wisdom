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
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF8] dark:bg-[#1E2E26] border border-[#C9A654] shadow-2xl p-5 sm:p-6 text-[#36423A] dark:text-[#FBF8F1] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#E4EFE2] dark:bg-[#25382E] border border-[#7FA37C] dark:border-[#C9A654] text-[#1B4332] dark:text-[#D4AF5A] shrink-0">
              <Cookie className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1B2B22] dark:text-[#FBF8F1]">
                {isHi
                  ? 'कुकी, गोपनीयता (DPDP/GDPR) एवं पारंपरिक ज्ञान सहमति'
                  : 'Cookie, Privacy (DPDP & GDPR) & Traditional Knowledge Consent'}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#1B4332] dark:text-[#B7D7B4]">
                Vedic Wisdom – AI Vastu Pro • www.vedicwisdom.world
              </p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss"
              className="p-2 rounded-xl text-[#556359] hover:text-[#1B2B22] dark:hover:text-[#FBF8F1] cursor-pointer"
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
          <div className="p-3 rounded-2xl bg-[#F8F1DC] dark:bg-[#16221C] border border-[#C9A654]/70 flex items-start gap-2.5 text-[14px] sm:text-[15px]">
            <ShieldCheck className="w-5 h-5 text-[#1B4332] dark:text-[#B7D7B4] shrink-0 mt-0.5" />
            <span>
              {isHi
                ? 'पारंपरिक ज्ञान अस्वीकरण: वास्तु शास्त्र एक पारंपरिक सांस्कृतिक ज्ञान प्रणाली है, जो केवल शैक्षिक एवं दिशा-संतुलन मार्गदर्शन हेतु है; यह सिविल इंजीनियरिंग, चिकित्सा, वित्तीय या कानूनी सलाह का विकल्प नहीं है।'
                : 'Traditional Knowledge Disclaimer: Vastu Shastra is a traditional cultural knowledge system provided for educational and spatial harmony guidance, not a substitute for architectural, structural, medical, financial, or legal advice.'}
            </span>
          </div>
        </div>

        {/* Clickable Legal Document Links */}
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-[#1E4D3B] dark:text-[#D4AF5A]">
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
            className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#1E4D3B] hover:bg-[#163A2C] dark:bg-[#D4AF5A] dark:hover:bg-[#DFBE6F] border-[1.5px] border-[#C9A654] text-[#FFFDF8] dark:text-[#16221C] font-semibold dark:font-bold text-[16px] shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{isHi ? 'सभी स्वीकार करें (Accept All)' : 'Accept All (स्वीकार करें)'}</span>
          </button>

          <button
            type="button"
            onClick={onEssentialOnly}
            className="min-h-[48px] px-5 py-3 rounded-2xl border-[1.5px] border-[#6E8B6B] dark:border-[#C9A654] bg-[#FAF3DF] hover:bg-[#EEF4EB] dark:bg-[#25382E] dark:hover:bg-[#1E2E26] text-[#1F2D24] dark:text-[#FBF8F1] font-semibold text-[16px] cursor-pointer"
          >
            {isHi ? 'केवल आवश्यक (Essential Only)' : 'Essential Only'}
          </button>
        </div>
      </div>
    </div>
  );
};
