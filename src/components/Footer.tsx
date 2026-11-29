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
}

export const Footer: React.FC<FooterProps> = ({
  currentLang,
  onLanguageChange,
  currentTheme,
  onThemeToggle,
  onOpenLegalDoc,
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
      className="bg-[#0D0B0A] text-stone-300 border-t border-amber-500/20 pt-16 pb-12 transition-colors relative"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        
        {/* Main 3-Column Structured Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-stone-800">
          
          {/* Column 1: Brand & Bio of Sandeep K. Tripathi (Col span 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-1 rounded-xl bg-amber-500/20 border border-amber-500/40">
                <SriYantraMotif className="w-8 h-8" />
              </div>
              <span className="font-serif text-xl font-bold text-white tracking-wide">
                VEDIC <span className="text-amber-400">WISDOM</span>
              </span>
            </div>

            <p className="text-xs text-amber-200/90 font-medium">
              {isHi
                ? "१०+ वर्षों का शोध व अनुभव — १००% गैर-तोड़फोड़ एवं तार्किक वास्तु समाधान"
                : "10+ Years of Research & Experience — 100% Non-Demolition & Logical Vastu Solutions"}
            </p>

            <p className="text-xs text-stone-400 leading-relaxed">
              {isHi
                ? "संदीप के. त्रिपाठी (Astro-Vastu Researcher & Business Consultant) द्वारा विकसित। आवासीय व व्यावसायिक संपत्तियों के लिए बिना किसी दीवार या निर्माण को तोड़े, रंगों, धातुओं व दिशा संतुलन द्वारा शांति व समृद्धि लाने की प्रामाणिक पद्धति।"
                : "Developed by Sandeep K. Tripathi — Astro-Vastu Researcher & Business Consultant. Providing authentic, non-invasive spatial alignment, element balancing, and practical zero-demolition guidance for residential and commercial spaces globally."}
            </p>

            <div className="pt-2 flex items-center space-x-2 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{isHi ? "शून्य तोड़फोड़ गारंटी (Zero Demolition Guarantee)" : "100% Zero-Demolition Spatial Remedies"}</span>
            </div>
          </div>

          {/* Column 2: Contact Us Block (Col span 4) */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-serif text-xs font-bold text-white tracking-wider uppercase border-b border-stone-800 pb-2">
              {isHi ? "संपर्क केंद्र" : "Contact & Advisory Desk"}
            </h3>
            
            <div className="space-y-3 text-xs text-stone-400">
              <div className="flex items-start space-x-2.5 text-stone-300">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  121, Maple Heights, Hoshangabad Road, Bhopal, Madhya Pradesh, India
                </span>
              </div>

              <div className="flex items-center space-x-2.5 text-stone-300">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a 
                  href="https://wa.me/919039757766" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-emerald-300 font-semibold transition-colors"
                >
                  WhatsApp / Call: +91 9039757766
                </a>
              </div>

              <div className="flex items-center space-x-2.5 text-stone-300">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a 
                  href="mailto:ask.sandeepktripathi@gmail.com" 
                  className="hover:text-amber-300 font-medium transition-colors"
                >
                  ask.sandeepktripathi@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Column 3: Legal & Compliance (Col span 3) */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-serif text-xs font-bold text-white tracking-wider uppercase border-b border-stone-800 pb-2">
              {isHi ? "कानूनी एवं नीतियां" : "Legal & Compliance"}
            </h3>
            
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('disclaimer')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer text-amber-300 font-medium"
                >
                  ⚖️ {isHi ? "कानूनी अस्वीकरण" : "Statutory Disclaimer"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('privacy')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                >
                  🔒 {isHi ? "गोपनीयता नीति (DPDP/GDPR)" : "Privacy Policy (DPDP & GDPR)"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('terms')}
                  className="hover:text-amber-400 transition-colors text-left cursor-pointer"
                >
                  📄 {isHi ? "सेवा की शर्तें (Terms of Service)" : "Terms of Service"}
                </button>
              </li>
            </ul>

            {/* Language & Theme Controls */}
            <div className="pt-3 flex items-center space-x-2">
              <div className="flex items-center bg-stone-900 rounded-lg p-0.5 border border-stone-800">
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`px-2 py-1 text-[11px] font-semibold rounded cursor-pointer ${
                    currentLang === 'en' ? 'bg-[#4A0E17] text-white font-bold' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('hi')}
                  className={`px-2 py-1 text-[11px] font-semibold rounded cursor-pointer ${
                    currentLang === 'hi' ? 'bg-[#4A0E17] text-white font-bold' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <div className="flex items-center bg-stone-900 rounded-lg p-0.5 border border-stone-800">
                <button
                  type="button"
                  onClick={onThemeToggle}
                  className="px-2 py-1 text-[11px] font-bold rounded flex items-center space-x-1 cursor-pointer text-stone-300 hover:text-white"
                >
                  {currentTheme === 'dark' ? (
                    <>
                      <Sun className="w-3 h-3 text-amber-400" />
                      <span>{isHi ? 'दिन' : 'Day'}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3 h-3 text-amber-400" />
                      <span>{isHi ? 'रात' : 'Night'}</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={scrollToTop}
                className="p-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-800 transition-colors ml-auto cursor-pointer"
                title="Back to Top"
                aria-label="Scroll back to top of page"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* TRUST BADGES STRIP */}
        <div className="py-6 border-b border-stone-800/80 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-semibold text-stone-400">
          <div className="flex items-center space-x-2 text-emerald-400">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{isHi ? "गोपनीय डेटा (DPDP अनुपालन)" : "Confidential Client Data"}</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-400">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>{isHi ? "गैर-तोड़फोड़ स्थान संतुलन" : "Zero-Demolition Spatial Vastu"}</span>
          </div>
          <div className="flex items-center space-x-2 text-stone-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>{isHi ? "१००% सुरक्षित व विश्वसनीय" : "100% Safe & Logical"}</span>
          </div>
        </div>

        {/* MANDATORY STATUTORY DISCLAIMER BOX */}
        <div className="my-8 p-4 sm:p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-stone-300 text-xs leading-relaxed space-y-1.5">
          <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs tracking-wide uppercase">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {isHi ? "सांविधिक कानूनी अस्वीकरण (Statutory Notice)" : "Statutory Legal Disclaimer & Advisory Notice"}
            </span>
          </div>
          <p className="text-stone-400 text-xs leading-relaxed font-normal">
            {statutoryDisclaimerText}
          </p>
        </div>

        {/* DYNAMIC COPYRIGHT & ATTRIBUTION */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
          <div>
            © 2026 <span className="text-amber-200 font-semibold">Vedic Wisdom – AI Vastu Pro</span>. {isHi ? "सर्वाधिकार सुरक्षित।" : "All rights reserved."}
          </div>
          <div className="text-[11px] text-amber-300/90 font-medium text-center sm:text-right">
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
