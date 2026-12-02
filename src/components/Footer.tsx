import React, { useState } from 'react';
import { Language, Theme } from '../types/index.ts';
import { SriYantraMotif } from './SriYantraMotif.tsx';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Sun, 
  Moon, 
  ShieldCheck, 
  ArrowUp, 
  Lock, 
  Compass, 
  CheckCircle2
} from 'lucide-react';
import type { LegalDocType } from './legal/LegalModal.tsx';

const LegalModal = React.lazy(() => import('./legal/LegalModal.tsx').then(m => ({ default: m.LegalModal })));

interface FooterProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  currentTheme: Theme;
  onThemeToggle: () => void;
  onOpenBooking?: (serviceType?: string) => void;
  onScrollTo?: (elementId: string) => void;
  onOpenLegalDoc?: (doc: LegalDocType) => void;
  onOpenCompassModal?: () => void;
  onOpenCookieSettings?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentLang,
  onLanguageChange,
  currentTheme,
  onThemeToggle,
  onOpenLegalDoc,
  onOpenCookieSettings,
}) => {
  const isHi = currentLang === 'hi';
  const [internalLegalDoc, setInternalLegalDoc] = useState<LegalDocType | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLegalClick = (doc: LegalDocType) => {
    if (onOpenLegalDoc) {
      onOpenLegalDoc(doc);
    } else {
      setInternalLegalDoc(doc);
    }
  };

  const statutoryDisclaimerText = isHi
    ? "अस्वीकरण: वास्तु शास्त्र प्राचीन भारतीय प्रेक्षणात्मक स्थापत्य एवं दिशा-विज्ञान पर आधारित एक पारंपरिक ज्ञान प्रणाली है और यह वैज्ञानिक रूप से सिद्ध नहीं है। यह केवल व्यक्तिगत, दिशात्मक और गृह-सज्जा योजना हेतु पारंपरिक मार्गदर्शक पद्धति है। यह किसी भी प्रकार से प्रमाणित सिविल इंजीनियरिंग, आर्किटेक्चरल, चिकित्सा अथवा कानूनी सलाह का विकल्प नहीं है।"
    : "Disclaimer: Vastu Shastra is a traditional knowledge system and cultural advisory practice rooted in ancient Indian spatial geometry; it is not scientifically proven or a substitute for licensed architectural, structural engineering, medical, or legal advice. Consultations and spatial reports are intended solely for personal, directional, and traditional planning purposes.";

  return (
    <footer 
      id="contact" 
      aria-label="Site Footer and Legal Disclaimers"
      className="bg-gradient-to-br from-[#161210] via-[#220D11] to-[#2E0A11] text-[#F9F5EE] border-t-2 border-[#D4AF37] pt-16 pb-12 transition-colors relative"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        
        {/* Main 3-Column Structured Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-[#D4AF37]/30">
          
          {/* Column 1: About Us & Bio of Sandeep K. Tripathi (Col span 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/60 shadow-sm">
                <SriYantraMotif className="w-9 h-9" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold text-[#F9F5EE] tracking-wide">
                  VEDIC <span className="text-[#E8C872]">WISDOM</span>
                </span>
                <span className="text-xs font-bold tracking-widest uppercase text-[#E8C872]/90">
                  {isHi ? 'हमारे बारे में • About Us' : 'About Us • AI Vastu Pro'}
                </span>
              </div>
            </div>

            <p className="text-[17px] leading-[1.6] text-[#E8C872] font-semibold">
              {isHi
                ? "१०+ वर्षों का शोध व अनुभव — १००% गैर-तोड़फोड़ एवं तार्किक वास्तु समाधान"
                : "10+ Years of Research & Experience — 100% Non-Demolition & Logical Vastu Solutions"}
            </p>

            <p className="text-[16px] sm:text-[17px] text-[#F9F5EE]/95 leading-[1.65]">
              {isHi
                ? "संदीप के. त्रिपाठी (Astro-Vastu Researcher & Business Consultant) द्वारा विकसित। आवासीय व व्यावसायिक संपत्तियों के लिए बिना किसी दीवार या निर्माण को तोड़े, रंगों, धातुओं व दिशा संतुलन द्वारा शांति व समृद्धि लाने की प्रामाणिक पद्धति।"
                : "Developed by Sandeep K. Tripathi — Astro-Vastu Researcher & Business Consultant. Providing authentic, non-invasive spatial alignment, element balancing, and practical zero-demolition guidance for residential and commercial spaces globally."}
            </p>

            <div className="pt-2 flex items-center space-x-2.5 text-[16px] font-semibold text-emerald-300">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>{isHi ? "शून्य तोड़फोड़ गारंटी (Zero Demolition Guarantee)" : "100% Zero-Demolition Spatial Remedies"}</span>
            </div>
          </div>

          {/* Column 2: Contact Us Block (Col span 4) */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#E8C872] tracking-wider uppercase border-b border-[#D4AF37]/30 pb-2.5">
              {isHi ? "संपर्क केंद्र (Contact Us)" : "Contact Us & Advisory Desk"}
            </h3>
            
            <div className="space-y-3 text-[16px] sm:text-[17px] leading-[1.6] text-[#F9F5EE]">
              <div className="flex items-start space-x-3 py-1">
                <MapPin className="w-5 h-5 text-[#E8C872] shrink-0 mt-1" />
                <span>
                  121, Maple Heights, Hoshangabad Road, Bhopal, MP, India
                </span>
              </div>

              <a 
                href="https://wa.me/919039757766" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="min-h-[48px] flex items-center space-x-3 text-[#F9F5EE] hover:text-[#E8C872] font-semibold transition-colors py-1"
              >
                <Phone className="w-5 h-5 text-emerald-300 shrink-0" />
                <span>WhatsApp / Call: +91 9039757766</span>
              </a>

              <a 
                href="mailto:ask.sandeepktripathi@gmail.com" 
                className="min-h-[48px] flex items-center space-x-3 text-[#F9F5EE] hover:text-[#E8C872] font-medium transition-colors py-1 break-all"
              >
                <Mail className="w-5 h-5 text-[#E8C872] shrink-0" />
                <span>ask.sandeepktripathi@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Column 3: Legal & Compliance (Col span 3) */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#E8C872] tracking-wider uppercase border-b border-[#D4AF37]/30 pb-2.5">
              {isHi ? "कानूनी एवं नीतियां" : "Legal & Compliance"}
            </h3>
            
            <ul className="space-y-1.5 text-[16px] sm:text-[17px]">
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('disclaimer')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#E8C872] transition-colors text-left cursor-pointer text-[#E8C872] font-semibold"
                >
                  ⚖️ {isHi ? "पारंपरिक ज्ञान अस्वीकरण" : "Traditional Knowledge Disclaimer"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('privacy')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#E8C872] transition-colors text-left cursor-pointer text-[#F9F5EE]"
                >
                  🔒 {isHi ? "गोपनीयता नीति (Privacy Policy)" : "Privacy Policy (DPDP & GDPR)"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('terms')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#E8C872] transition-colors text-left cursor-pointer text-[#F9F5EE]"
                >
                  📄 {isHi ? "सेवा की शर्तें (Terms of Service)" : "Terms of Service"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('cookies')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#E8C872] transition-colors text-left cursor-pointer text-[#F9F5EE]"
                >
                  🍪 {isHi ? "कुकी नीति (Cookie Policy)" : "Cookie Policy"}
                </button>
              </li>
              {onOpenCookieSettings && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookieSettings}
                    className="min-h-[48px] w-full flex items-center hover:text-[#E8C872] transition-colors text-left cursor-pointer text-[#E8C872]/90 font-medium"
                  >
                    ⚙️ {isHi ? "कुकी सेटिंग्स (Cookie Settings)" : "Cookie Settings"}
                  </button>
                </li>
              )}
            </ul>

            {/* Language & Theme Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <div className="flex items-center bg-[#161210] rounded-xl p-1 border border-[#D4AF37]/40">
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg cursor-pointer transition-colors ${
                    currentLang === 'en' ? 'bg-[#D4AF37] text-[#161210]' : 'text-[#F9F5EE]/80 hover:text-[#F9F5EE]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('hi')}
                  className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg cursor-pointer transition-colors ${
                    currentLang === 'hi' ? 'bg-[#D4AF37] text-[#161210]' : 'text-[#F9F5EE]/80 hover:text-[#F9F5EE]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <button
                type="button"
                onClick={onThemeToggle}
                className="min-h-[48px] px-3.5 py-2 text-sm font-bold rounded-xl bg-[#161210] border border-[#D4AF37]/40 flex items-center space-x-1.5 cursor-pointer text-[#F9F5EE] hover:border-[#D4AF37]"
              >
                {currentTheme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-[#E8C872]" />
                    <span>{isHi ? 'दिन' : 'Day'}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#E8C872]" />
                    <span>{isHi ? 'रात' : 'Night'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={scrollToTop}
                className="min-h-[48px] min-w-[48px] p-2.5 rounded-xl bg-[#161210] hover:bg-[#2E0A11] text-[#E8C872] border border-[#D4AF37]/40 transition-colors ml-auto cursor-pointer flex items-center justify-center"
                title="Back to Top"
                aria-label="Scroll back to top of page"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>

        {/* TRUST BADGES STRIP */}
        <div className="py-6 border-b border-[#D4AF37]/25 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-[16px] font-semibold text-[#F9F5EE]">
          <div className="flex items-center space-x-2 text-emerald-300">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{isHi ? "गोपनीय डेटा (DPDP अनुपालन)" : "Confidential Client Data"}</span>
          </div>
          <div className="flex items-center space-x-2 text-[#E8C872]">
            <Compass className="w-4 h-4 shrink-0" />
            <span>{isHi ? "गैर-तोड़फोड़ स्थान संतुलन" : "Zero-Demolition Spatial Vastu"}</span>
          </div>
          <div className="flex items-center space-x-2 text-[#F9F5EE]">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{isHi ? "१००% सुरक्षित व विश्वसनीय" : "100% Safe & Logical"}</span>
          </div>
        </div>

        {/* MANDATORY STATUTORY / TRADITIONAL KNOWLEDGE DISCLAIMER BOX */}
        <div className="my-8 p-5 sm:p-6 rounded-2xl bg-[#161210]/80 border border-[#D4AF37]/40 text-[#F9F5EE] space-y-2">
          <div className="flex items-center space-x-2 text-[#E8C872] font-bold text-[16px] tracking-wide uppercase">
            <ShieldCheck className="w-5 h-5 text-[#E8C872] shrink-0" />
            <span>
              {isHi ? "पारंपरिक ज्ञान एवं सांविधिक अस्वीकरण" : "Traditional Knowledge & Statutory Disclaimer"}
            </span>
          </div>
          <p className="text-[#F9F5EE]/90 text-[15px] sm:text-[16px] leading-[1.65] font-normal">
            {statutoryDisclaimerText}
          </p>
        </div>

        {/* DYNAMIC COPYRIGHT & ATTRIBUTION */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-[15px] text-[#F9F5EE]/85 gap-3">
          <div>
            © 2026 <span className="text-[#E8C872] font-bold">Vedic Wisdom – AI Vastu Pro</span>. {isHi ? "सर्वाधिकार सुरक्षित।" : "All rights reserved."}
          </div>
          <div className="text-[15px] text-[#E8C872] font-semibold text-center sm:text-right">
            Developed by Sandeep K. Tripathi — Astro-Vastu Researcher & Business Consultant
          </div>
        </div>

      </div>

      {/* Internal Legal Modal */}
      {internalLegalDoc && (
        <React.Suspense fallback={null}>
          <LegalModal
            isOpen={Boolean(internalLegalDoc)}
            onClose={() => setInternalLegalDoc(null)}
            initialDoc={internalLegalDoc}
            currentLang={currentLang}
          />
        </React.Suspense>
      )}
    </footer>
  );
};
