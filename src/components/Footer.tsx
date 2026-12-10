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
  CheckCircle2,
  BookOpen,
  GraduationCap,
  Trash2
} from 'lucide-react';
import type { LegalDocType } from './legal/LegalModal.tsx';

const LegalModal = React.lazy(() => import('./legal/LegalModal.tsx').then(m => ({ default: m.LegalModal })));

interface FooterProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  currentTheme: Theme;
  onThemeToggle: () => void;
  onOpenLegalDoc?: (doc: LegalDocType) => void;
  onOpenCookieSettings?: () => void;
  onOpenUserManual?: () => void;
  onOpenVastuCourses?: () => void;
  onOpenDeleteData?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentLang,
  onLanguageChange,
  currentTheme,
  onThemeToggle,
  onOpenLegalDoc,
  onOpenCookieSettings,
  onOpenUserManual,
  onOpenVastuCourses,
  onOpenDeleteData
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
    : "Disclaimer: Vastu Shastra is a traditional knowledge system and cultural research practice rooted in ancient Indian spatial geometry; it is not scientifically proven or a substitute for licensed architectural, structural engineering, medical, or legal advice. Spatial reports and educational guides are provided free of charge for personal, directional, and traditional cultural study purposes only.";

  return (
    <footer 
      id="contact" 
      aria-label="Site Footer and Legal Disclaimers"
      className="bg-gradient-to-br from-[#F3E2C1] via-[#EEDAB3] to-[#EAD2A4] text-[#3B2410] border-t-2 border-[#C89632] pt-16 pb-12 transition-colors relative"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">

        {/* DEVELOPED BY / संस्थापक एवं शोध संस्थान — Vedic Wisdom */}
        <section
          aria-label={isHi ? 'डेवलप्ड बाय वैदिक विज़डम' : 'Developed By Vedic Wisdom'}
          className="mb-12 p-5 sm:p-7 rounded-3xl bg-[#FFFDF8] border border-[#DEC07C] shadow-[0_8px_28px_rgba(198,139,44,0.12)]"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Vedic Wisdom Brand Emblem */}
            <div className="shrink-0 flex flex-col items-center space-y-2">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-[#C89632] shadow-md bg-[#FAF0D7] flex items-center justify-center p-3">
                <SriYantraMotif className="w-full h-full" />
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F3E3C3] border border-[#DEC07C] text-xs font-bold tracking-wider uppercase text-[#4A2E16]">
                {isHi ? 'डेवलप्ड बाय' : 'Developed By'}
              </span>
            </div>

            {/* Organization Profile (Bilingual) */}
            <div className="flex-1 text-center sm:text-left space-y-2.5">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A2E16]">
                  {isHi ? 'वास्तुवेद एआई — वैदिक विज़डम' : 'VastuVeda AI — Vedic Wisdom'}
                </h2>
                <p className="text-[16px] sm:text-[17px] font-bold text-[#B88628] mt-0.5">
                  {isHi
                    ? 'पारंपरिक वास्तु शास्त्र, 32-पद मुख्य द्वार एवं पंचतत्व ऊर्जा अनुसंधान मंच'
                    : 'Traditional Vastu Shastra, 32-Pada Entrance & Panchtatva Spatial Research Platform'}
                </p>
              </div>

              <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#3B2410]">
                <strong className="text-[#4A2E16]">
                  {isHi ? 'शोध एवं पद्धति: ' : 'Research & Methodology: '}
                </strong>
                {isHi
                  ? 'वैदिक विज़डम द्वारा विकसित एक आधुनिक, तार्किक और 100% बिना-तोड़फोड़ वास्तु विश्लेषण मंच — जो प्राचीन 16-ज़ोन, 32-पद मुख्य द्वार और पंचतत्व सिद्धांतों को सभी के लिए सरल और सुलभ बनाता है।'
                  : 'Developed by Vedic Wisdom — an international-standard, zero-demolition Vastu diagnostic platform uniting classical 16-zone geometry, 32-Pada main entrance mapping, and Panchtatva balancing for homes and enterprises.'}
              </p>

              <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#3B2410]">
                <strong className="text-[#4A2E16]">
                  {isHi ? 'आधिकारिक विशेषज्ञ डेस्क: ' : 'Official Specialist Desk: '}
                </strong>
                {isHi
                  ? 'अभिमंत्रित वास्तु सामग्री एवं सटीक मार्गदर्शन के लिए सीधे संपर्क करें: व्हाट्सएप +91 9039757766'
                  : 'For verified direction-specific Vastu corrections and energized Vastu Samagri, contact Vedic Wisdom directly on WhatsApp: +91 9039757766.'}
              </p>
            </div>
          </div>
        </section>
        
        {/* Main 3-Column Structured Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-[#D6B778]">
          
          {/* Column 1: About Us & Vedic Wisdom (Col span 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] shadow-sm">
                <SriYantraMotif className="w-9 h-9" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold text-[#4A2E16] tracking-wide">
                  {isHi ? (
                    <>वास्तुवेद <span className="text-[#B88628]">एआई</span></>
                  ) : (
                    <>VASTUVEDA <span className="text-[#B88628]">AI</span></>
                  )}
                </span>
                <span className="text-xs font-bold tracking-widest uppercase text-[#4A2E16]/80">
                  {isHi ? 'हमारे बारे में • वैदिक विज़डम' : 'About Us • Vedic Wisdom'}
                </span>
              </div>
            </div>

            <p className="text-[17px] leading-[1.6] text-[#4A2E16] font-bold">
              {isHi
                ? "१०+ वर्षों का शोध व अनुभव — १००% गैर-तोड़फोड़ एवं तार्किक वास्तु समाधान"
                : "10+ Years of Research & Experience — 100% Non-Demolition & Logical Vastu Solutions"}
            </p>

            <p className="text-[16px] sm:text-[17px] text-[#3B2410] leading-[1.65]">
              {isHi
                ? "वैदिक विज़डम द्वारा विकसित। आवासीय व व्यावसायिक स्थानों के लिए बिना तोड़फोड़ रंगों, धातुओं व दिशा संतुलन पर आधारित पारंपरिक एवं सांस्कृतिक वास्तु मार्गदर्शन।"
                : "Developed by Vedic Wisdom. Providing authentic zero-demolition spatial harmony analysis, 32-Pada main entrance diagnostics, and cultural Vastu insights for residential and commercial spaces."}
            </p>

            <div className="pt-2 flex items-center space-x-2.5 text-[16px] font-bold text-[#1B6B50]">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>{isHi ? "100% शून्य तोड़फोड़ स्थानिक उपाय" : "100% Zero-Demolition Spatial Remedies"}</span>
            </div>
          </div>

          {/* Column 2: Contact Us Block (Col span 4) */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#4A2E16] tracking-wider uppercase border-b border-[#D6B778] pb-2.5">
              {isHi ? "संपर्क एवं वास्तु विशेषज्ञ डेस्क" : "Contact & Vastu Specialist Desk"}
            </h3>
            
            <div className="space-y-3 text-[16px] sm:text-[17px] leading-[1.6] text-[#3B2410]">
              <div className="flex items-start space-x-3 py-1">
                <MapPin className="w-5 h-5 text-[#B88628] shrink-0 mt-1" />
                <span>
                  {isHi
                    ? '121, मेपल हाइट्स, होशंगाबाद रोड, भोपाल, मध्य प्रदेश, भारत'
                    : '121, Maple Heights, Hoshangabad Road, Bhopal, MP, India'}
                </span>
              </div>

              <a 
                href="https://wa.me/919039757766" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="min-h-[48px] flex items-center space-x-3 text-[#3B2410] hover:text-[#4A2E16] font-bold transition-colors py-1"
              >
                <Phone className="w-5 h-5 text-[#1B6B50] shrink-0" />
                <span>{isHi ? 'व्हाट्सएप / कॉल: +91 9039757766' : 'WhatsApp / Call: +91 9039757766'}</span>
              </a>

              <a 
                href="mailto:ask.vedicwisdom@gmail.com" 
                className="min-h-[48px] flex items-center space-x-3 text-[#3B2410] hover:text-[#4A2E16] font-semibold transition-colors py-1 break-all"
              >
                <Mail className="w-5 h-5 text-[#B88628] shrink-0" />
                <span>ask.vedicwisdom@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Column 3: Legal & Compliance (Col span 3) */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#4A2E16] tracking-wider uppercase border-b border-[#D6B778] pb-2.5">
              {isHi ? "कानूनी एवं नीतियां" : "Legal & Compliance"}
            </h3>
            
            <ul className="space-y-1.5 text-[16px] sm:text-[17px]">
              {onOpenUserManual && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenUserManual}
                    className="min-h-[48px] w-full flex items-center gap-2 hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#4A2E16] font-extrabold"
                  >
                    <BookOpen className="w-4 h-4 text-[#B88628] shrink-0" />
                    <span>{isHi ? 'उपयोग मार्गदर्शिका' : 'User Manual (Step-by-Step Guide)'}</span>
                  </button>
                </li>
              )}
              {onOpenVastuCourses && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenVastuCourses}
                    className="min-h-[48px] w-full flex items-center gap-2 hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#4A2E16] font-bold"
                  >
                    <GraduationCap className="w-4 h-4 text-[#B88628] shrink-0" />
                    <span>{isHi ? 'वैदिक वास्तु पाठ्यक्रम' : 'Vedic Vastu Shastra Courses'}</span>
                  </button>
                </li>
              )}
              {onOpenDeleteData && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenDeleteData}
                    className="min-h-[48px] w-full flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50/90 hover:bg-rose-100 border border-rose-300 text-rose-800 transition-colors text-left cursor-pointer font-extrabold text-[15px]"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{isHi ? 'मेरा सारा डेटा हटाएं' : 'Delete All My Data'}</span>
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('disclaimer')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#4A2E16] font-bold"
                >
                  ⚖️ {isHi ? 'पारंपरिक ज्ञान अस्वीकरण' : 'Traditional Knowledge Disclaimer'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('privacy')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#3B2410] font-semibold"
                >
                  🔒 {isHi ? 'गोपनीयता नीति (DPDP)' : 'Privacy Policy (DPDP & GDPR)'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('terms')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#3B2410] font-semibold"
                >
                  📄 {isHi ? 'सेवा की शर्तें' : 'Terms of Service'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('cookies')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#3B2410] font-semibold"
                >
                  🍪 {isHi ? 'कुकी नीति' : 'Cookie Policy'}
                </button>
              </li>
              {onOpenCookieSettings && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookieSettings}
                    className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#4A2E16] font-semibold"
                  >
                    ⚙️ {isHi ? 'कुकी सेटिंग्स' : 'Cookie Settings'}
                  </button>
                </li>
              )}
            </ul>

            {/* Language & Theme Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <div className="flex items-center bg-[#FFFDF8] rounded-xl p-1 border border-[#DEC07C]">
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg cursor-pointer transition-colors ${
                    currentLang === 'en' ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]' : 'text-[#3B2410] hover:bg-[#FAF0D7]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('hi')}
                  className={`min-h-[40px] px-3 py-1.5 text-sm font-bold rounded-lg cursor-pointer transition-colors ${
                    currentLang === 'hi' ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]' : 'text-[#3B2410] hover:bg-[#FAF0D7]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              <button
                type="button"
                onClick={onThemeToggle}
                className="min-h-[48px] px-3.5 py-2 text-sm font-bold rounded-xl bg-[#FFFDF8] border border-[#DEC07C] flex items-center space-x-1.5 cursor-pointer text-[#3B2410] hover:bg-[#FAF0D7]"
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

              <button
                type="button"
                onClick={scrollToTop}
                className="min-h-[48px] min-w-[48px] p-2.5 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF0D7] text-[#4A2E16] border border-[#DEC07C] transition-colors ml-auto cursor-pointer flex items-center justify-center"
                title="Back to Top"
                aria-label="Scroll back to top of page"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>

        {/* TRUST BADGES STRIP */}
        <div className="py-6 border-b border-[#D6B778] flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-[16px] font-bold text-[#3B2410]">
          <div className="flex items-center space-x-2 text-[#1B6B50]">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{isHi ? "गोपनीय डेटा (DPDP अनुपालन)" : "Confidential Client Data"}</span>
          </div>
          <div className="flex items-center space-x-2 text-[#4A2E16]">
            <Compass className="w-4 h-4 text-[#B88628] shrink-0" />
            <span>{isHi ? "गैर-तोड़फोड़ स्थान संतुलन" : "Zero-Demolition Spatial Vastu"}</span>
          </div>
          <div className="flex items-center space-x-2 text-[#1B6B50]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{isHi ? "१००% सुरक्षित व विश्वसनीय" : "100% Safe & Logical"}</span>
          </div>
        </div>

        {/* MANDATORY STATUTORY / TRADITIONAL KNOWLEDGE DISCLAIMER BOX */}
        <div className="my-8 p-5 sm:p-6 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] text-[#3B2410] space-y-2 shadow-xs">
          <div className="flex items-center space-x-2 text-[#4A2E16] font-bold text-[16px] tracking-wide uppercase">
            <ShieldCheck className="w-5 h-5 text-[#B88628] shrink-0" />
            <span>
              {isHi ? "पारंपरिक ज्ञान एवं सांविधिक अस्वीकरण" : "Traditional Knowledge & Statutory Disclaimer"}
            </span>
          </div>
          <p className="text-[#3B2410] text-[15px] sm:text-[16px] leading-[1.65] font-normal">
            {statutoryDisclaimerText}
          </p>
        </div>

        {/* DYNAMIC COPYRIGHT & ATTRIBUTION */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-[15px] text-[#3B2410] gap-3">
          <div>
            © 2026{' '}
            <span className="text-[#4A2E16] font-bold">
              {isHi ? 'वास्तुवेद एआई — वैदिक विज़डम' : 'VastuVeda AI — Vedic Wisdom'}
            </span>
            . {isHi ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}
          </div>
          <div className="text-[15px] text-[#4A2E16] font-bold text-center sm:text-right">
            {isHi
              ? 'विकासकर्ता: वैदिक विज़डम • व्हाट्सएप: +91 9039757766'
              : 'Developed By: Vedic Wisdom • WhatsApp: +91 9039757766'}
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
