import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, FileText, Lock, AlertCircle, RefreshCw, Mail, Phone, MapPin, Cookie } from 'lucide-react';
import { Language } from '../../types/index.ts';

export type LegalDocType = 'cookies' | 'privacy' | 'terms' | 'refund' | 'disclaimer' | 'contact';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDoc?: LegalDocType;
  currentLang?: Language;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  initialDoc = 'disclaimer',
  currentLang = 'en'
}) => {
  const isHi = currentLang === 'hi';
  const [activeDoc, setActiveDoc] = useState<LegalDocType>(initialDoc);

  useEffect(() => {
    if (isOpen) {
      setActiveDoc(initialDoc);
    }
  }, [initialDoc, isOpen]);

  if (!isOpen) return null;

  const docs = [
    { id: 'disclaimer' as LegalDocType, titleEn: 'Statutory Disclaimer', titleHi: 'सांविधिक अस्वीकरण' },
    { id: 'cookies' as LegalDocType, titleEn: 'Cookie Policy', titleHi: 'कुकी नीति' },
    { id: 'privacy' as LegalDocType, titleEn: 'Privacy & DPDP Policy', titleHi: 'गोपनीयता नीति (DPDP)' },
    { id: 'terms' as LegalDocType, titleEn: 'Terms of Service', titleHi: 'सेवा की शर्तें' },
    { id: 'refund' as LegalDocType, titleEn: 'Rescheduling & Refund', titleHi: 'रिशेड्यूलिंग व रिफंड' },
    { id: 'contact' as LegalDocType, titleEn: 'Grievance & Contact', titleHi: 'संपर्क व शिकायत निवारण' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl bg-white dark:bg-[#16221C] rounded-3xl border border-amber-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-[#25382E] flex items-center justify-between bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-amber-600" />
            <h2 id="legal-modal-title" className="text-base sm:text-lg font-serif font-bold text-[#16221C] dark:text-slate-100">
              {isHi ? "वैधानिक अनुपालन एवं नीतियां" : "Statutory Compliance & Legal Framework"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#25382E] transition-colors"
            aria-label="Close legal modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="px-6 py-2.5 border-b border-slate-200 dark:border-[#25382E] bg-white dark:bg-[#16221C] flex flex-wrap gap-2 overflow-x-auto">
          {docs.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setActiveDoc(doc.id)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeDoc === doc.id
                  ? 'bg-amber-600 text-white font-bold shadow-sm'
                  : 'bg-slate-100 dark:bg-[#25382E] text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {isHi ? doc.titleHi : doc.titleEn}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          
          {/* 1. DISCLAIMER */}
          {activeDoc === 'disclaimer' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[#16221C] dark:text-[#F3E5AB]">
                <h3 className="font-bold text-sm mb-1.5 flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>Mandatory Statutory Positioning</span>
                </h3>
                <p className="leading-relaxed">
                  "Disclaimer: Spatial reports and educational guides are traditional cultural research practices rooted in classical Indian observational sciences. They are provided free of charge for personal, directional, and educational study purposes only. They do not substitute for certified medical, psychological, legal, financial, or licensed structural engineering advice."
                </p>
              </div>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">1. Educational Research Scope</h4>
              <p>
                All spatial energy balancing (Vastu) and astrological studies provided by Vedic Wisdom and Sandeep K. Tripathi (Vastu & Astrology Researcher & App Developer) are free educational and cultural research guides. They do not make promises regarding future events, fixed financial yields, employment assurances, or medical treatments.
              </p>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">2. Non-Structural & Architectural Clarification</h4>
              <p>
                Recommendations regarding elemental placements (metallic strips, colors, room orientations) are intended as non-invasive spatial harmony study notes. They do not constitute certified civil engineering, structural stability certifications, or municipal building code authorisations. Users must consult licensed architects and civil engineers before any physical alteration.
              </p>
            </div>
          )}

          {/* 2. PRIVACY POLICY */}
          {activeDoc === 'privacy' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-950 dark:text-emerald-200">
                <h3 className="font-bold text-sm mb-1 flex items-center space-x-1.5">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  <span>DPDP Act (India) & Global GDPR Compliance Commitment</span>
                </h3>
                <p className="text-xs leading-relaxed">
                  "Client Confidentiality Commitment: All uploaded blueprints, sketches, and personal natal details are strictly confidential, protected via end-to-end encrypted storage, and never published or shared with third parties."
                </p>
              </div>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">1. Data Minimization & Usage</h4>
              <p>
                We only collect data strictly necessary to generate and save your educational spatial report: (a) Floor plan sketches (processed locally in browser), (b) Signed-in Gmail identity for saving your report, and (c) WhatsApp number for sending your report summary upon your explicit request.
              </p>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">2. Permanent Anonymization in Case Studies</h4>
              <p>
                Any educational references, before-and-after studies, or anonymized examples used on our website have user names, apartment numbers, street addresses, and identifiable CAD markers completely redacted.
              </p>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">3. Right to Erasure</h4>
              <p>
                Users may request the permanent deletion of their saved reports and contact details at any time by emailing us at <span className="font-mono text-amber-600">ask.sandeepktripathi@gmail.com</span>.
              </p>
            </div>
          )}

          {/* 3. TERMS OF SERVICE */}
          {activeDoc === 'terms' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">1. Educational Platform Agreement</h4>
              <p>
                By using Vedic Wisdom – AI Vastu Pro or downloading a spatial report, you acknowledge that you are accessing a free educational and cultural research tool based on traditional Indian Vastu literature.
              </p>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">2. Intellectual Property</h4>
              <p>
                All custom blueprints, calculation matrices, and written reports generated by Vedic Wisdom are copyrighted works provided for personal educational study. Commercial redistribution or republishing without written consent is strictly prohibited.
              </p>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">3. Limitation of Liability</h4>
              <p>
                In no event shall Vedic Wisdom or Sandeep K. Tripathi (Vastu & Astrology Researcher & App Developer) be liable for business decisions, personal investments, emotional outcomes, or architectural actions undertaken independently by the user.
              </p>
            </div>
          )}

          {/* 4. FREE EDUCATIONAL ACCESS */}
          {activeDoc === 'refund' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">1. 100% Free Educational Platform</h4>
              <p>
                Vedic Wisdom – AI Vastu Pro provides free educational spatial harmony diagnostics, daily Vastu tips, and downloadable PDF reports with zero commercial charges.
              </p>

              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">2. No Commercial Charges</h4>
              <p>
                No payment is collected on this educational research platform. Any informational study materials referenced in reports are strictly for traditional cultural learning.
              </p>
            </div>
          )}

          {/* 5. CONTACT & GRIEVANCE */}
          {activeDoc === 'contact' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">Direct Advisory Desk & Grievance Redressal</h4>
              <p>
                For official correspondence, enterprise queries, or privacy compliance requests, contact our central research desk:
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#25382E]/80 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center space-x-2.5">
                  <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                  <span><strong>Official Email:</strong> ask.sandeepktripathi@gmail.com</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Direct WhatsApp / Helpline:</strong> +91 9039757766</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <MapPin className="w-4 h-4 text-cyan-600 shrink-0" />
                  <span><strong>Central Research Desk:</strong> 121, Maple Heights, Hoshangabad Road, Bhopal, Madhya Pradesh, India</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span><strong>Grievance Officer:</strong> Sandeep K. Tripathi, Vedic Wisdom Advisory</span>
                </div>
              </div>
            </div>
          )}

          {/* 6. COOKIE POLICY */}
          {activeDoc === 'cookies' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-[#16221C]/30 border border-amber-500/30 flex items-start space-x-3">
                <Cookie className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#16221C] dark:text-amber-200 font-medium">
                  {isHi
                    ? 'वैदिक विज़डम (www.vedicwisdom.world) भारत के DPDP अधिनियम एवं EU/UK GDPR के अनुरूप केवल आवश्यक कुकीज़ व स्थानीय स्टोरेज का उपयोग करता है।'
                    : 'Vedic Wisdom (www.vedicwisdom.world) complies with India’s DPDP Act and EU/UK GDPR, using minimal essential cookies and local storage.'}
                </p>
              </div>
              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">
                {isHi ? '1. आवश्यक कुकीज़ एवं स्थानीय स्टोरेज (Essential)' : '1. Essential Cookies & Local Storage'}
              </h4>
              <p>
                {isHi
                  ? 'हम केवल आपकी थीम (Day/Night), भाषा (EN/हिन्दी), कंपास सेंसर कैलिब्रेशन और सुरक्षित Firebase Google Sign-In सत्र को बनाए रखने के लिए आवश्यक स्टोरेज का उपयोग करते हैं।'
                  : 'We use essential storage strictly for your theme preference (Day/Night), language (EN/HI), compass calibration offset, cookie consent record, and secure Firebase Google Sign-In session.'}
              </p>
              <h4 className="font-bold text-[#16221C] dark:text-slate-100 text-sm">
                {isHi ? '2. कोई तृतीय-पक्ष विज्ञापन ट्रैकिंग नहीं' : '2. Zero Third-Party Ad Tracking'}
              </h4>
              <p>
                {isHi
                  ? 'हम आपका व्यक्तिगत डेटा या प्रॉपर्टी रिपोर्ट किसी भी विज्ञापन नेटवर्क को नहीं बेचते या साझा नहीं करते। आप फ़ुटर में "Cookie Settings" द्वारा कभी भी अपनी सहमति बदल सकते हैं।'
                  : 'We never sell or share your personal data or property floor plans with third-party advertising networks. You may update your consent preferences anytime via "Cookie Settings" in the footer.'}
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-[#25382E] bg-slate-50 dark:bg-slate-950 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#25382E] cursor-pointer"
          >
            {isHi ? "समझ लिया (बंद करें)" : "Close & Acknowledge"}
          </button>
        </div>

      </div>
    </div>
  );
};
