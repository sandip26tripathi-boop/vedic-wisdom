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
  const [devPhotoError, setDevPhotoError] = useState(false);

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

        {/* FOUNDER & RESEARCHER / संस्थापक एवं शोधकर्ता — Photo & Short Bio-Data Card */}
        <section
          aria-label={isHi ? 'संस्थापक एवं शोधकर्ता परिचय' : 'Founder and Researcher Profile'}
          className="mb-12 p-5 sm:p-7 rounded-3xl bg-[#FFFDF8] border border-[#DEC07C] shadow-[0_8px_28px_rgba(198,139,44,0.12)]"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Developer Portrait with Graceful Fallback */}
            <div className="shrink-0 flex flex-col items-center space-y-2">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-[#C89632] shadow-md bg-[#FAF0D7] flex items-center justify-center">
                {!devPhotoError ? (
                  <img
                    src="/images/sandeep-tripathi.jpg"
                    alt="Sandeep K. Tripathi — Vastu & Astrology Researcher & App Developer"
                    width={128}
                    height={128}
                    loading="lazy"
                    decoding="async"
                    onError={() => setDevPhotoError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-serif text-2xl font-bold text-[#4A2E16]">SKT</span>
                )}
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F3E3C3] border border-[#DEC07C] text-xs font-bold tracking-wider uppercase text-[#4A2E16]">
                {isHi ? 'संस्थापक एवं शोधकर्ता' : 'Founder & Researcher'}
              </span>
            </div>

            {/* Short Bio-Data (Bilingual: 100% Hindi & 100% English) */}
            <div className="flex-1 text-center sm:text-left space-y-2.5">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A2E16]">
                  {isHi ? 'संदीप के. त्रिपाठी' : 'Sandeep K. Tripathi'}
                </h2>
                <p className="text-[16px] sm:text-[17px] font-bold text-[#B88628] mt-0.5">
                  {isHi
                    ? 'वास्तु एवं ज्योतिष शोधकर्ता तथा ऐप डेवलपर'
                    : 'Vastu & Astrology Researcher & App Developer'}
                </p>
              </div>

              <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#3B2410]">
                <strong className="text-[#4A2E16]">
                  {isHi ? 'शैक्षणिक एवं शोध योग्यता: ' : 'Academic & Research Credentials: '}
                </strong>
                {isHi
                  ? 'एम.एससी. (गणित), एम.ए. (इतिहास एवं समाजशास्त्र), बी.एड. — 2018 से पारंपरिक वास्तु शास्त्र, पंचतत्व स्थान-संतुलन और शास्त्रीय भविष्य-कथन प्रणालियों के वरिष्ठ शिक्षक एवं स्वतंत्र शोधकर्ता।'
                  : 'M.Sc. (Mathematics), M.A. (History & Sociology), B.Ed. — Senior Educator & Independent Researcher in Traditional Vastu Shastra, Panchtatva Spatial Harmony, and Classical Predictive Systems since 2018.'}
              </p>

              <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#3B2410]">
                <strong className="text-[#4A2E16]">
                  {isHi ? 'लेखक एवं सृजनकर्ता: ' : 'Author & Creator: '}
                </strong>
                {isHi
                  ? '4 प्रकाशित पुस्तकों (मैं मेरी दुनिया और मेरे अनुभव, सफलता की सोच, छोटे अनुभव बड़ी जीत, Digital Marketing Hacks) के लेखक तथा वैदिक विज़डम (www.vedicwisdom.world) के सृजनकर्ता — एक शैक्षिक डिजिटल मंच जो पारंपरिक वास्तु अध्ययन को सभी के लिए सरल, व्यवस्थित और सुलभ बनाता है।'
                  : 'Author of 4 published books (Mai Meri Duniya Aur Mere Anubhav, Safalta Ki Soch, Chhote Anubhav Badi Jeet, Digital Marketing Hacks) and creator of Vedic Wisdom (www.vedicwisdom.world), an educational digital platform designed to make traditional Vastu spatial study accessible, scientific-structured, and easy to understand for everyone.'}
              </p>
            </div>
          </div>
        </section>
        
        {/* Main 3-Column Structured Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-[#D6B778]">
          
          {/* Column 1: About Us & Bio of Sandeep K. Tripathi (Col span 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] shadow-sm">
                <SriYantraMotif className="w-9 h-9" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold text-[#4A2E16] tracking-wide">
                  VEDIC <span className="text-[#B88628]">WISDOM</span>
                </span>
                <span className="text-xs font-bold tracking-widest uppercase text-[#4A2E16]/80">
                  {isHi ? 'हमारे बारे में • About Us' : 'About Us • AI Vastu Pro'}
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
                ? "संदीप के. त्रिपाठी — वास्तु एवं ज्योतिष शोधकर्ता तथा ऐप डेवलपर द्वारा विकसित। आवासीय व व्यावसायिक स्थानों के लिए बिना तोड़फोड़ रंगों, धातुओं व दिशा संतुलन पर आधारित निःशुल्क शैक्षिक एवं सांस्कृतिक शोध मार्गदर्शन।"
                : "Founder & Researcher: Sandeep K. Tripathi — Vastu & Astrology Researcher & App Developer. Providing free educational and cultural spatial harmony research guidance, element balancing, and practical zero-demolition study insights."}
            </p>

            <div className="pt-2 flex items-center space-x-2.5 text-[16px] font-bold text-[#1B6B50]">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>{isHi ? "शून्य तोड़फोड़ गारंटी (Zero Demolition Guarantee)" : "100% Zero-Demolition Spatial Remedies"}</span>
            </div>
          </div>

          {/* Column 2: Contact Us Block (Col span 4) */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#4A2E16] tracking-wider uppercase border-b border-[#D6B778] pb-2.5">
              {isHi ? "संपर्क एवं शैक्षिक शोध केंद्र" : "Contact & Educational Research Desk"}
            </h3>
            
            <div className="space-y-3 text-[16px] sm:text-[17px] leading-[1.6] text-[#3B2410]">
              <div className="flex items-start space-x-3 py-1">
                <MapPin className="w-5 h-5 text-[#B88628] shrink-0 mt-1" />
                <span>
                  121, Maple Heights, Hoshangabad Road, Bhopal, MP, India
                </span>
              </div>

              <a 
                href="https://wa.me/919039757766" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="min-h-[48px] flex items-center space-x-3 text-[#3B2410] hover:text-[#4A2E16] font-bold transition-colors py-1"
              >
                <Phone className="w-5 h-5 text-[#1B6B50] shrink-0" />
                <span>WhatsApp / Call: +91 9039757766</span>
              </a>

              <a 
                href="mailto:ask.sandeepktripathi@gmail.com" 
                className="min-h-[48px] flex items-center space-x-3 text-[#3B2410] hover:text-[#4A2E16] font-semibold transition-colors py-1 break-all"
              >
                <Mail className="w-5 h-5 text-[#B88628] shrink-0" />
                <span>ask.sandeepktripathi@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Column 3: Legal & Compliance (Col span 3) */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#4A2E16] tracking-wider uppercase border-b border-[#D6B778] pb-2.5">
              {isHi ? "कानूनी एवं नीतियां" : "Legal & Compliance"}
            </h3>
            
            <ul className="space-y-1.5 text-[16px] sm:text-[17px]">
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('disclaimer')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#4A2E16] font-bold"
                >
                  ⚖️ {isHi ? "पारंपरिक ज्ञान अस्वीकरण" : "Traditional Knowledge Disclaimer"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('privacy')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#3B2410] font-semibold"
                >
                  🔒 {isHi ? "गोपनीयता नीति (Privacy Policy)" : "Privacy Policy (DPDP & GDPR)"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('terms')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#3B2410] font-semibold"
                >
                  📄 {isHi ? "सेवा की शर्तें (Terms of Service)" : "Terms of Service"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleLegalClick('cookies')}
                  className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#3B2410] font-semibold"
                >
                  🍪 {isHi ? "कुकी नीति (Cookie Policy)" : "Cookie Policy"}
                </button>
              </li>
              {onOpenCookieSettings && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCookieSettings}
                    className="min-h-[48px] w-full flex items-center hover:text-[#B88628] transition-colors text-left cursor-pointer text-[#4A2E16] font-semibold"
                  >
                    ⚙️ {isHi ? "कुकी सेटिंग्स (Cookie Settings)" : "Cookie Settings"}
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
            © 2026 <span className="text-[#4A2E16] font-bold">Vedic Wisdom – AI Vastu Pro</span>. {isHi ? "सर्वाधिकार सुरक्षित।" : "All rights reserved."}
          </div>
          <div className="text-[15px] text-[#4A2E16] font-bold text-center sm:text-right">
            Founder &amp; Researcher: Sandeep K. Tripathi — Vastu &amp; Astrology Researcher &amp; App Developer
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
