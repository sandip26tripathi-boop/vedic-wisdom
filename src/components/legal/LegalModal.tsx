import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Lock, AlertCircle, Mail, Phone, MapPin, Cookie } from 'lucide-react';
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
    { id: 'privacy' as LegalDocType, titleEn: 'Privacy & DPDP Policy', titleHi: 'गोपनीयता एवं DPDP नीति' },
    { id: 'terms' as LegalDocType, titleEn: 'Terms of Service', titleHi: 'सेवा की शर्तें' },
    { id: 'refund' as LegalDocType, titleEn: 'Free Educational Access', titleHi: 'निःशुल्क शैक्षिक नीति' },
    { id: 'contact' as LegalDocType, titleEn: 'Grievance & Contact', titleHi: 'संपर्क व शिकायत निवारण' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#FAF0D7]/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-[#F3E6CE] rounded-3xl border border-amber-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-[#DEC07C] flex items-center justify-between bg-slate-50 dark:bg-[#FAF0D7]">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-amber-600" />
            <h2 id="legal-modal-title" className="text-base sm:text-lg font-serif font-bold text-[#4A2E16]">
              {isHi ? 'वैधानिक अनुपालन एवं नीतियां' : 'Statutory Compliance & Legal Framework'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={isHi ? 'विंडो बंद करें' : 'Close legal modal'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="px-6 py-2.5 border-b border-slate-200 dark:border-[#DEC07C] bg-white dark:bg-[#F3E6CE] flex flex-wrap gap-2 overflow-x-auto">
          {docs.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setActiveDoc(doc.id)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeDoc === doc.id
                  ? 'bg-amber-600 text-white font-bold shadow-sm'
                  : 'bg-slate-100 dark:bg-[#F3E3C3] text-slate-700 dark:text-[#3B2410] hover:bg-slate-200'
              }`}
            >
              {isHi ? doc.titleHi : doc.titleEn}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-4 text-xs sm:text-sm text-[#3B2410] leading-relaxed">
          {/* 1. DISCLAIMER */}
          {activeDoc === 'disclaimer' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[#4A2E16]">
                <h3 className="font-bold text-sm mb-1.5 flex items-center space-x-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>{isHi ? 'अनिवार्य सांविधिक स्पष्टीकरण' : 'Mandatory Statutory Positioning'}</span>
                </h3>
                <p className="leading-relaxed">
                  {isHi
                    ? '"अस्वीकरण: वास्तु रिपोर्ट और शैक्षिक मार्गदर्शिकाएँ प्राचीन भारतीय प्रेक्षणात्मक स्थापत्य एवं दिशा-विज्ञान पर आधारित पारंपरिक सांस्कृतिक शोध अभ्यास हैं। ये केवल व्यक्तिगत, दिशात्मक और शैक्षिक अध्ययन के उद्देश्य से निःशुल्क प्रदान किए जाते हैं। ये प्रमाणित चिकित्सा, मनोवैज्ञानिक, कानूनी, वित्तीय या लाइसेंस प्राप्त संरचनात्मक इंजीनियरिंग सलाह का विकल्प नहीं हैं।"'
                    : '"Disclaimer: Spatial reports and educational guides are traditional cultural research practices rooted in classical Indian observational sciences. They are provided free of charge for personal, directional, and educational study purposes only. They do not substitute for certified medical, psychological, legal, financial, or licensed structural engineering advice."'}
                </p>
              </div>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '1. शैक्षिक शोध का दायरा' : '1. Educational Research Scope'}
              </h4>
              <p>
                {isHi
                  ? 'वास्तुवेद एआई — वैदिक विज़डम द्वारा प्रदान किए गए सभी स्थानिक ऊर्जा संतुलन (वास्तु) और ज्योतिष अध्ययन शैक्षिक एवं सांस्कृतिक शोध मार्गदर्शिकाएँ हैं। ये भविष्य की घटनाओं, निश्चित वित्तीय लाभ, रोजगार की गारंटी या चिकित्सा उपचार का कोई दावा नहीं करते।'
                  : 'All spatial energy balancing (Vastu) and astrological studies provided by VastuVeda AI — Vedic Wisdom are educational and cultural research guides. They do not make promises regarding future events, fixed financial yields, employment assurances, or medical treatments.'}
              </p>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '2. गैर-संरचनात्मक एवं वास्तुशिल्प स्पष्टीकरण' : '2. Non-Structural & Architectural Clarification'}
              </h4>
              <p>
                {isHi
                  ? 'तत्व संतुलन (धातु की पट्टियाँ, रंग, कक्षों की दिशा) से संबंधित सुझाव केवल बिना-तोड़फोड़ स्थानिक सामंजस्य के अध्ययन नोट्स हैं। ये प्रमाणित सिविल इंजीनियरिंग, संरचनात्मक स्थिरता प्रमाणपत्र या स्थानीय नगर निकाय भवन मानकों की स्वीकृति नहीं हैं। किसी भी भौतिक परिवर्तन से पूर्व लाइसेंस प्राप्त वास्तुकार एवं सिविल इंजीनियर से परामर्श अवश्य लें।'
                  : 'Recommendations regarding elemental placements (metallic strips, colors, room orientations) are intended as non-invasive spatial harmony study notes. They do not constitute certified civil engineering, structural stability certifications, or municipal building code authorisations. Users must verify with licensed architects and civil engineers before any physical alteration.'}
              </p>
            </div>
          )}

          {/* 2. PRIVACY POLICY */}
          {activeDoc === 'privacy' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-950">
                <h3 className="font-bold text-sm mb-1 flex items-center space-x-1.5">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  <span>
                    {isHi
                      ? 'भारत DPDP अधिनियम एवं वैश्विक GDPR अनुपालन प्रतिबद्धता'
                      : 'DPDP Act (India) & Global GDPR Compliance Commitment'}
                  </span>
                </h3>
                <p className="text-xs leading-relaxed">
                  {isHi
                    ? '"गोपनीयता प्रतिबद्धता: सभी अपलोड किए गए नक्शे, स्केच और व्यक्तिगत विवरण पूर्णतः गोपनीय रहते हैं, सुरक्षित रूप से संग्रहीत किए जाते हैं और कभी किसी तीसरे पक्ष के साथ प्रकाशित या साझा नहीं किए जाते।"'
                    : '"Client Confidentiality Commitment: All uploaded blueprints, sketches, and personal details are strictly confidential, protected via encrypted storage, and never published or shared with third parties."'}
                </p>
              </div>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '1. न्यूनतम डेटा संग्रह एवं उपयोग' : '1. Data Minimization & Usage'}
              </h4>
              <p>
                {isHi
                  ? 'हम केवल आपकी शैक्षिक वास्तु रिपोर्ट बनाने और सहेजने के लिए आवश्यक न्यूनतम जानकारी एकत्र करते हैं: (क) फ्लोर प्लान छवि (जो पूरी तरह आपके ब्राउज़र में स्थानीय रूप से प्रोसेस होती है), (ख) रिपोर्ट सहेजने हेतु साइन-इन पहचान, और (ग) आपके अनुरोध पर रिपोर्ट सारांश भेजने हेतु व्हाट्सएप नंबर।'
                  : 'We only collect data strictly necessary to generate and save your educational spatial report: (a) Floor plan sketches (processed locally in browser), (b) Signed-in email identity for saving your report, and (c) WhatsApp number for sending your report summary upon your explicit request.'}
              </p>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '2. उदाहरणों में पूर्ण गोपनीयता' : '2. Permanent Anonymization in Examples'}
              </h4>
              <p>
                {isHi
                  ? 'वेबसाइट पर प्रदर्शित किसी भी शैक्षिक उदाहरण या नमूना रिपोर्ट में वास्तविक उपयोगकर्ता नाम, पता और पहचान योग्य विवरण पूर्णतः हटाए जाते हैं।'
                  : 'Any educational references or sample reports displayed on our website have real user names, apartment numbers, street addresses, and identifiable markers completely redacted.'}
              </p>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '3. डेटा हटाने का अधिकार' : '3. Right to Erasure'}
              </h4>
              <p>
                {isHi ? (
                  <>
                    आप किसी भी समय ऐप में "मेरा सारा डेटा हटाएं" विकल्प का उपयोग करके या हमें{' '}
                    <span className="font-mono text-amber-700">ask.vedicwisdom@gmail.com</span> पर ईमेल करके अपनी सहेजी गई रिपोर्ट्स और संपर्क विवरण स्थायी रूप से हटा सकते हैं।
                  </>
                ) : (
                  <>
                    Users may permanently delete their saved reports and contact details at any time using the in-app "Delete All My Data" control or by emailing us at{' '}
                    <span className="font-mono text-amber-700">ask.vedicwisdom@gmail.com</span>.
                  </>
                )}
              </p>
            </div>
          )}

          {/* 3. TERMS OF SERVICE */}
          {activeDoc === 'terms' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '1. शैक्षिक मंच समझौता' : '1. Educational Platform Agreement'}
              </h4>
              <p>
                {isHi
                  ? 'वास्तुवेद एआई — वैदिक विज़डम का उपयोग करने या वास्तु रिपोर्ट डाउनलोड करने पर आप स्वीकार करते हैं कि आप पारंपरिक भारतीय वास्तु साहित्य पर आधारित एक शैक्षिक और सांस्कृतिक शोध उपकरण का उपयोग कर रहे हैं।'
                  : 'By using VastuVeda AI — Vedic Wisdom or downloading a spatial report, you acknowledge that you are accessing an educational and cultural research tool based on traditional Indian Vastu literature.'}
              </p>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '2. बौद्धिक संपदा अधिकार' : '2. Intellectual Property'}
              </h4>
              <p>
                {isHi
                  ? 'वैदिक विज़डम द्वारा तैयार सभी गणना मैट्रिक्स, चार्ट और लिखित रिपोर्ट व्यक्तिगत शैक्षिक अध्ययन के लिए हैं। लिखित अनुमति के बिना व्यावसायिक पुनर्वितरण या पुनःप्रकाशन निषिद्ध है।'
                  : 'All calculation matrices, charts, and written reports generated by Vedic Wisdom are copyrighted works provided for personal educational study. Commercial redistribution or republishing without written consent is strictly prohibited.'}
              </p>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '3. दायित्व की सीमा' : '3. Limitation of Liability'}
              </h4>
              <p>
                {isHi
                  ? 'उपयोगकर्ता द्वारा स्वतंत्र रूप से लिए गए किसी भी व्यावसायिक निर्णय, व्यक्तिगत निवेश या वास्तुशिल्प कार्यवाही के लिए वास्तुवेद एआई या वैदिक विज़डम उत्तरदायी नहीं होगा।'
                  : 'In no event shall VastuVeda AI or Vedic Wisdom be liable for business decisions, personal investments, emotional outcomes, or architectural actions undertaken independently by the user.'}
              </p>
            </div>
          )}

          {/* 4. FREE EDUCATIONAL ACCESS */}
          {activeDoc === 'refund' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '1. 100% निःशुल्क शैक्षिक मंच' : '1. 100% Free Educational Platform'}
              </h4>
              <p>
                {isHi
                  ? 'वैदिक विज़डम — एआई वास्तु प्रो बिना किसी व्यावसायिक शुल्क के निःशुल्क शैक्षिक वास्तु मूल्यांकन, दैनिक वास्तु सूत्र और डाउनलोड योग्य PDF रिपोर्ट प्रदान करता है।'
                  : 'Vedic Wisdom – AI Vastu Pro provides free educational spatial harmony diagnostics, daily Vastu tips, and downloadable PDF reports with zero commercial charges.'}
              </p>

              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '2. कोई व्यावसायिक शुल्क नहीं' : '2. No Commercial Charges'}
              </h4>
              <p>
                {isHi
                  ? 'इस शैक्षिक शोध मंच पर कोई ऑनलाइन भुगतान एकत्र नहीं किया जाता। रिपोर्ट में उल्लिखित अध्ययन सामग्री केवल पारंपरिक सांस्कृतिक शिक्षा के उद्देश्य से है।'
                  : 'No payment is collected on this educational research platform. Any informational study materials referenced in reports are strictly for traditional cultural learning.'}
              </p>
            </div>
          )}

          {/* 5. CONTACT & GRIEVANCE */}
          {activeDoc === 'contact' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? 'आधिकारिक विशेषज्ञ डेस्क एवं शिकायत निवारण' : 'Direct Advisory Desk & Grievance Redressal'}
              </h4>
              <p>
                {isHi
                  ? 'आधिकारिक पत्राचार, शैक्षिक प्रश्नों या गोपनीयता अनुपालन अनुरोधों के लिए हमारे केंद्रीय शोध डेस्क से संपर्क करें:'
                  : 'For official correspondence, educational inquiries, or privacy compliance requests, contact our central research desk:'}
              </p>

              <div className="p-4 rounded-2xl bg-[#FAF0D7]/60 border border-[#DEC07C] space-y-3">
                <div className="flex items-center space-x-2.5">
                  <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    <strong>{isHi ? 'आधिकारिक ईमेल:' : 'Official Email:'}</strong> ask.vedicwisdom@gmail.com
                  </span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>{isHi ? 'सीधा व्हाट्सएप / हेल्पलाइन:' : 'Direct WhatsApp / Helpline:'}</strong> +91 9039757766
                  </span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <MapPin className="w-4 h-4 text-cyan-600 shrink-0" />
                  <span>
                    <strong>{isHi ? 'केंद्रीय शोध डेस्क:' : 'Central Research Desk:'}</strong>{' '}
                    {isHi
                      ? '121, मेपल हाइट्स, होशंगाबाद रोड, भोपाल, मध्य प्रदेश, भारत'
                      : '121, Maple Heights, Hoshangabad Road, Bhopal, Madhya Pradesh, India'}
                  </span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    <strong>{isHi ? 'शिकायत अधिकारी:' : 'Grievance Officer:'}</strong>{' '}
                    {isHi ? 'वैदिक विज़डम विशेषज्ञ डेस्क' : 'Vedic Wisdom Specialist Desk'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 6. COOKIE POLICY */}
          {activeDoc === 'cookies' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-[#FAF0D7] border border-amber-500/30 flex items-start space-x-3">
                <Cookie className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#4A2E16] font-medium">
                  {isHi
                    ? 'वैदिक विज़डम (www.vedicwisdom.world) भारत के DPDP अधिनियम एवं EU/UK GDPR के अनुरूप केवल आवश्यक कुकीज़ व स्थानीय स्टोरेज का उपयोग करता है।'
                    : 'Vedic Wisdom (www.vedicwisdom.world) complies with India’s DPDP Act and EU/UK GDPR, using minimal essential cookies and local storage.'}
                </p>
              </div>
              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '1. आवश्यक कुकीज़ एवं स्थानीय स्टोरेज' : '1. Essential Cookies & Local Storage'}
              </h4>
              <p>
                {isHi
                  ? 'हम केवल आपकी थीम, भाषा चयन, कंपास सेंसर कैलिब्रेशन और सुरक्षित साइन-इन सत्र को बनाए रखने के लिए आवश्यक स्टोरेज का उपयोग करते हैं।'
                  : 'We use essential storage strictly for your theme preference, language choice, compass calibration offset, cookie consent record, and secure sign-in session.'}
              </p>
              <h4 className="font-bold text-[#4A2E16] text-sm">
                {isHi ? '2. कोई तृतीय-पक्ष विज्ञापन ट्रैकिंग नहीं' : '2. Zero Third-Party Ad Tracking'}
              </h4>
              <p>
                {isHi
                  ? 'हम आपका व्यक्तिगत डेटा या प्रॉपर्टी रिपोर्ट किसी भी विज्ञापन नेटवर्क को नहीं बेचते या साझा नहीं करते। आप फ़ुटर में "कुकी सेटिंग्स" द्वारा कभी भी अपनी सहमति बदल सकते हैं।'
                  : 'We never sell or share your personal data or property floor plans with third-party advertising networks. You may update your consent preferences anytime via "Cookie Settings" in the footer.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-[#DEC07C] bg-slate-50 dark:bg-[#FAF0D7] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#4A2E16] hover:bg-[#F3E3C3] cursor-pointer"
          >
            {isHi ? 'समझ लिया और बंद करें' : 'Close & Acknowledge'}
          </button>
        </div>
      </div>
    </div>
  );
};
