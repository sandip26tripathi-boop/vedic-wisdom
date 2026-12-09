import React, { useState, useMemo } from 'react';
import {
  X,
  BookOpen,
  Search,
  Compass,
  Square,
  DoorOpen,
  FileBarChart2,
  ShieldCheck,
  Volume2,
  Trash2,
  MessageCircle,
  CheckCircle2
} from 'lucide-react';
import { Language } from '../../types/index.ts';

interface UserManualModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
  onLanguageChange?: (lang: Language) => void;
  onOpenDeleteData?: () => void;
}

interface ManualChapter {
  id: string;
  stepNumber: string;
  icon: React.FC<{ className?: string }>;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  stepsEn: string[];
  stepsHi: string[];
  illustrationSvg: string;
  tipEn: string;
  tipHi: string;
}

const CHAPTERS: ManualChapter[] = [
  {
    id: 'calibrating-true-north',
    stepNumber: '01',
    icon: Compass,
    titleEn: 'Calibrating True North (3 Precision Modes)',
    titleHi: 'सटीक उत्तर दिशा (True North) कैलिब्रेट करना',
    summaryEn:
      'Choose Quick Facing, 1100ms Oil-Damped Compass, or Satellite Rooftop View for zero-deflection directional alignment.',
    summaryHi:
      'सटीक दिशा मापने के लिए क्विक फेसिंग, 1100ms ऑयल-डैम्प्ड कंपास या सैटेलाइट रूफटॉप व्यू का उपयोग करें।',
    stepsEn: [
      'Hold your phone completely flat (parallel to the floor) near the center of the room or main threshold.',
      'Stay at least 3–4 feet away from iron grills, heavy electronics, magnets, and magnetic phone cases to avoid compass deflection.',
      'Perform a gentle Figure-8 hand motion for 3 seconds if your browser asks to calibrate the magnetometer.',
      'Once aligned, tap Lock Bearing to capture a 2-second circular vector average, or choose Satellite Rooftop / Quick Facing if indoors.'
    ],
    stepsHi: [
      'फोन को फर्श के समानांतर (बिल्कुल सीधा) कमरे के मध्य या मुख्य द्वार पर पकड़ें।',
      'सही रीडिंग के लिए लोहे की ग्रिल, भारी इलेक्ट्रॉनिक्स, स्पीकर या चुंबकीय मोबाइल कवर से 3-4 फीट दूर रहें।',
      'यदि सेंसर अस्थिर हो, तो 3 सेकंड के लिए हवा में 8 (Figure-8) के आकार में फोन घुमाएं।',
      'दिशा तय होने पर Lock बटन दबाएं या इंडोर होने पर Satellite Rooftop / Quick Facing मोड चुनें।'
    ],
    illustrationSvg: `<svg viewBox="0 0 220 110" width="220" height="110" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="110" rx="12" fill="#FDFBF5" stroke="#DEC07C" stroke-width="1.5"/>
      <circle cx="62" cy="55" r="36" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <polygon points="62,25 68,55 62,49 56,55" fill="#B91C1C"/>
      <polygon points="62,85 68,55 62,61 56,55" fill="#4A2E16"/>
      <text x="62" y="21" text-anchor="middle" font-size="9" font-weight="800" fill="#B91C1C">N 0°</text>
      <text x="62" y="99" text-anchor="middle" font-size="8" font-weight="700" fill="#4A2E16">S 180°</text>
      <text x="160" y="34" text-anchor="middle" font-size="9" font-weight="800" fill="#4A2E16">1100ms Damping</text>
      <rect x="115" y="42" width="90" height="20" rx="6" fill="#FFFDF8" stroke="#DEC07C"/>
      <text x="160" y="55" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">Keep Away from Metal</text>
      <rect x="115" y="68" width="90" height="20" rx="6" fill="#F3E3C3" stroke="#B88628"/>
      <text x="160" y="81" text-anchor="middle" font-size="8.5" font-weight="700" fill="#4A2E16">Lock 2s Vector Avg</text>
    </svg>`,
    tipEn: 'Sensor Disclaimer: Smartphone compass sensors measure local magnetic north (not survey-grade Geographic True North). Indoors near steel/RCC, prefer Satellite Rooftop or Quick Facing.',
    tipHi: 'सेंसर अस्वीकरण: मोबाइल कंपास चुंबकीय उत्तर मापता है (यह सर्वे-ग्रेड उपकरण नहीं है)। आरसीसी या धातु के पास सटीक भौगोलिक उत्तर के लिए Satellite Rooftop या Quick Facing चुनें।'
  },
  {
    id: 'plot-shape-and-size',
    stepNumber: '02',
    icon: Square,
    titleEn: 'Selecting Plot Shape & Optional Dimensions (Length × Width)',
    titleHi: 'प्लॉट का आकार (Shape) और वैकल्पिक माप (Length × Width)',
    summaryEn:
      'Choose Regular, Irregular / L-Shape, Triangular, or Circular geometry to compute exact Brahmasthan centroid balance.',
    summaryHi:
      'सही ब्रह्मस्थान केंद्र और दिशात्मक क्षेत्र अनुपात जानने के लिए प्लॉट का आकार व लंबाई-चौड़ाई चुनें।',
    stepsEn: [
      'Regular (Square / Rectangle): Standard 4-corner plot where the Brahmasthan sits symmetrically at the geometric center.',
      'Irregular / L-Shape: Select the affected corner (NE, SE, SW, NW) and mark Cut or Extended; our engine calculates centroid shift & deficient/extended zones.',
      'Triangular & Circular / Oval: Computes polygon shoelace centroid or balanced radial distribution automatically.',
      'Optional Dimensions: Enter Length × Width in feet for exact wall length & doorway arc math, or leave blank for an automatic 30 × 40 ft estimation.'
    ],
    stepsHi: [
      'नियमित (वर्ग/आयात): मानक 4-कोने वाला प्लॉट जहां ब्रह्मस्थान ठीक ज्यामितीय केंद्र पर होता है।',
      'असम / L-आकार: प्रभावित कोना (NE, SE, SW, NW) और कटा (Cut) या बढ़ा (Extended) चुनें ताकि कोनों के असंतुलन की गणना हो सके।',
      'त्रिकोणीय एवं गोलाकार: स्वचालित रूप से वास्तविक केंद्रक (Centroid) और त्रिज्या अनुपात की गणना होती है।',
      'वैकल्पिक माप: यदि आकार ज्ञात न हो तो लंबाई-चौड़ाई खाली छोड़ दें; सिस्टम स्वतः 30 × 40 ft मानक अनुपात से गणना कर लेगा।'
    ],
    illustrationSvg: `<svg viewBox="0 0 220 110" width="220" height="110" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="110" rx="12" fill="#FDFBF5" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="14" y="20" width="40" height="44" fill="#FAF0D7" stroke="#4A2E16" stroke-width="1.8"/>
      <circle cx="34" cy="42" r="3" fill="#B88628"/>
      <text x="34" y="78" text-anchor="middle" font-size="8" font-weight="700" fill="#4A2E16">Regular</text>
      <path d="M68,20 H108 V38 H90 V64 H68 Z" fill="#FAF0D7" stroke="#B91C1C" stroke-width="1.8"/>
      <circle cx="83" cy="42" r="3" fill="#B91C1C"/>
      <text x="88" y="78" text-anchor="middle" font-size="8" font-weight="700" fill="#B91C1C">L-Shape</text>
      <polygon points="140,20 162,64 118,64" fill="#FAF0D7" stroke="#D97706" stroke-width="1.8"/>
      <circle cx="140" cy="49" r="3" fill="#D97706"/>
      <text x="140" y="78" text-anchor="middle" font-size="8" font-weight="700" fill="#92400E">Triangle</text>
      <circle cx="190" cy="42" r="21" fill="#FAF0D7" stroke="#059669" stroke-width="1.8"/>
      <circle cx="190" cy="42" r="3" fill="#059669"/>
      <text x="190" y="78" text-anchor="middle" font-size="8" font-weight="700" fill="#065F46">Circular</text>
      <text x="110" y="98" text-anchor="middle" font-size="8" font-weight="800" fill="#8B4513">Blank Length × Width → Auto 30 × 40 ft Standard</text>
    </svg>`,
    tipEn: 'Leaving Length × Width blank will display an "Estimated Std" note cleanly inside both your live dashboard and PDF report.',
    tipHi: 'माप खाली छोड़ने पर लाइव रिपोर्ट और PDF दोनों में स्पष्ट रूप से "अनुमानित मानक (30×40 ft)" अंकित होता है।'
  },
  {
    id: 'main-entrance-32-pada',
    stepNumber: '03',
    icon: DoorOpen,
    titleEn: 'Main Entrance Width (3.5 ft / Custom) & 32-Pada Logic',
    titleHi: 'मुख्य द्वार की चौड़ाई (3.5 ft / कस्टम) और 32-पद विज्ञान',
    summaryEn:
      'Every quadrant houses 8 Vedic Padas (11.25° each). Door width determines the exact angular span and % overlap across 1, 2, or 3 Padas.',
    summaryHi:
      '360° परिधि 32 वैदिक पदों (प्रत्येक 11.25°) में विभाजित है। द्वार की चौड़ाई से प्रत्येक स्पर्शित पद का सटीक % निकलता है।',
    stepsEn: [
      'Select your Main Door width: 3.5 ft (standard home door), 4 ft (wide entry), 8 ft (main gate), or enter a Custom width in feet.',
      'Our math engine treats your locked Entrance Degree as the door center and calculates angular span using 2 × atan((width / 2) / radius).',
      'Each 11.25° Vedic Pada touched by the door arc shows its exact Percentage Overlap (%), Vedic Deity, Characteristics, and Benefits/Losses.',
      'Only two Padas per quadrant — N3, N4, E3, E4, S3, S4, W3, W4 — are classically auspicious thresholds; remaining 24 Padas indicate specific adjustments.'
    ],
    stepsHi: [
      'अपने मुख्य द्वार की चौड़ाई चुनें: 3.5 ft (सामान्य), 4 ft (चौड़ा), 8 ft (मुख्य गेट), या कस्टम फ़ीट दर्ज करें।',
      'सिस्टम लॉक किए गए प्रवेश कोण को द्वार का केंद्र मानकर त्रिकोणमितीय सूत्र 2 × atan((width / 2) / radius) से द्वार का कोणीय विस्तार निकालता है।',
      'हर स्पर्शित पद (11.25°) का सटीक ओवरलैप प्रतिशत (%), वैदिक देवता नाम, पद की विशेषता और लाभ/हानि दिखाई जाती है।',
      'प्रत्येक दिशा में केवल 2 पद (N3, N4, E3, E4, S3, S4, W3, W4) ही पूर्णतः लाभदायक माने जाते हैं।'
    ],
    illustrationSvg: `<svg viewBox="0 0 220 110" width="220" height="110" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="110" rx="12" fill="#FDFBF5" stroke="#DEC07C" stroke-width="1.5"/>
      <path d="M 35 88 A 75 75 0 0 1 185 88" fill="none" stroke="#DEC07C" stroke-width="12"/>
      <path d="M 78 30 A 75 75 0 0 1 142 30" fill="none" stroke="#059669" stroke-width="13"/>
      <line x1="110" y1="90" x2="88" y2="23" stroke="#4A2E16" stroke-width="1.5" stroke-dasharray="3 2"/>
      <line x1="110" y1="90" x2="132" y2="23" stroke="#4A2E16" stroke-width="1.5" stroke-dasharray="3 2"/>
      <text x="110" y="20" text-anchor="middle" font-size="9" font-weight="800" fill="#065F46">N3 (62%) • N4 (38%)</text>
      <text x="110" y="102" text-anchor="middle" font-size="8" font-weight="700" fill="#4A2E16">Each Pada = 11.25° (360° / 32)</text>
    </svg>`,
    tipEn: 'Widening a gate to 8 ft spans multiple 11.25° Padas simultaneously—always verify the exact % distribution in your PDF.',
    tipHi: '8 फीट जैसा चौड़ा गेट एक साथ 2–3 पदों को छू सकता है—PDF रिपोर्ट में प्रत्येक पद का प्रतिशत अवश्य जांचें।'
  },
  {
    id: 'reading-15-20-page-report',
    stepNumber: '04',
    icon: FileBarChart2,
    titleEn: 'Reading Your 15–20 Page Report, Charts & Audio Summary',
    titleHi: 'अपनी 15–20 पेज रिपोर्ट, चार्ट और ऑडियो सारांश को समझना',
    summaryEn:
      'Get immediate clarity from Page 1 Executive Summary, 3 Pure-SVG Charts, 1-Tap Audio Read-Aloud, and clean multi-page A4 PDF export.',
    summaryHi:
      'Page 1 सारांश, 3 शुद्ध-SVG चार्ट, 1-टैप ऑडियो वाचन (Listen to Report) और बिना कटे 15–20 पेज A4 PDF का लाभ उठाएं।',
    stepsEn: [
      'Page 1 Executive Summary: Shows Prepared For [Client Name], 0–100 Harmony Score Gauge, Top 3 Takeaways, Traffic-Light Room Pills (Uttam / Samanya / Dhyan Yogya), and 32-Pada Quick Verdict.',
      '3 Pure-SVG Visual Charts: Inspect 16-Zone Spatial Balance bars against the 70–100 ideal band, Panchtatva 5-Element distribution ring, and Entrance 32-Pada overlap arc.',
      '1-Tap Listen to Report: Tap "Listen to Report" to hear a bilingual summary read aloud directly on your phone via speechSynthesis.',
      'Clean Multi-Page A4 PDF (15–20 Pages): Includes 2 zones per page across all 16 Vedic zones, full room cards never cut mid-page, and centered Mandala watermarks.'
    ],
    stepsHi: [
      'Page 1 कार्यकारी सारांश: ग्राहक का नाम, 0–100 स्कोर गेज, शीर्ष 3 मुख्य निष्कर्ष, ट्रैफिक-लाइट रूम स्टेटस (उत्तम / सामान्य / ध्यान योग्य) और मुख्य द्वार परिणाम एक साथ दिखता है।',
      '3 शुद्ध-SVG दृश्य चार्ट: 16-ज़ोन बार चार्ट, पंचतत्व 5-तत्व रिंग चार्ट और मुख्य द्वार 32-पद आर्क डायग्राम।',
      '1-टैप ऑडियो (Listen to Report): बिना पढ़े पूरी रिपोर्ट का सारांश हिंदी या अंग्रेज़ी में सीधे सुनें।',
      '15–20 पेज A4 PDF डोजियर: सभी 16 ज़ोन (2 प्रति पेज), कमरे-वार विस्तृत विश्लेषण और पृष्ठ के बीच में बिना किसी कटौती के प्रिंट-रेडी लेआउट।'
    ],
    illustrationSvg: `<svg viewBox="0 0 220 110" width="220" height="110" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="110" rx="12" fill="#FDFBF5" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="14" y="16" width="56" height="78" rx="6" fill="#FFFDF8" stroke="#B88628" stroke-width="1.5"/>
      <rect x="14" y="16" width="56" height="14" rx="4" fill="#4A0E17"/>
      <text x="42" y="25" text-anchor="middle" font-size="7" font-weight="800" fill="#F3E5AB">PAGE 1 DASH</text>
      <circle cx="42" cy="48" r="11" fill="#FAF0D7" stroke="#059669" stroke-width="2.5"/>
      <text x="42" y="51" text-anchor="middle" font-size="8" font-weight="900" fill="#065F46">84</text>
      <rect x="20" y="66" width="44" height="6" rx="2" fill="#D1FAE5"/>
      <rect x="20" y="76" width="44" height="6" rx="2" fill="#FEF3C7"/>
      <rect x="82" y="18" width="124" height="22" rx="6" fill="#D1FAE5" stroke="#10B981"/>
      <text x="144" y="32" text-anchor="middle" font-size="8.5" font-weight="800" fill="#065F46">Green: Uttam • Amber: Samanya • Coral</text>
      <rect x="82" y="46" width="124" height="22" rx="6" fill="#FAF0D7" stroke="#DEC07C"/>
      <text x="144" y="60" text-anchor="middle" font-size="8.5" font-weight="800" fill="#4A2E16">🔊 1-Tap Listen to Report Audio</text>
      <rect x="82" y="74" width="124" height="20" rx="6" fill="#F3E3C3" stroke="#B88628"/>
      <text x="144" y="87" text-anchor="middle" font-size="8" font-weight="800" fill="#4A2E16">Zero Mid-Page Card Cuts (A4 PDF)</text>
    </svg>`,
    tipEn: 'Tap the Pre-Filled WhatsApp button at the bottom of Page 20 inside the PDF anytime to share your report reference directly.',
    tipHi: 'PDF के अंतिम पृष्ठ पर दिए गए WhatsApp बटन पर टैप करके आप सीधे अपना रिपोर्ट संदर्भ साझा कर सकते हैं।'
  },
  {
    id: 'privacy-and-samagri',
    stepNumber: '05',
    icon: ShieldCheck,
    titleEn: 'Zero-Retention Privacy ("Delete All Data") & Energized Samagri',
    titleHi: 'ज़ीरो-रिटेंशन गोपनीयता (डेटा हटाएं) एवं अभिमंत्रित वास्तु सामग्री',
    summaryEn:
      'Erase every record in one click whenever you wish, and source verified Abhimantrit Vastu Samagri strictly from Vedic Wisdom.',
    summaryHi:
      'जब चाहें एक क्लिक में अपना सारा डेटा स्थायी रूप से मिटाएं और प्रमाणित अभिमंत्रित सामग्री सीधे वैदिक विज़डम से प्राप्त करें।',
    stepsEn: [
      'Auto-Save Drafts: Audit inputs are temporarily saved in sessionStorage so mobile screen refreshes or redirects never lose your progress.',
      'One-Click "Delete All My Data": Available in your Dashboard, live Report Page, and Footer to permanently erase Firestore cloud reports, clear localStorage & sessionStorage, and sign out.',
      'Energized (Abhimantrit) Samagri Advisory: Free DIY remedies are intentionally omitted to prevent improper placement.',
      'Direct Specialist Desk: Contact Vedic Wisdom on WhatsApp (+91 9039757766) for authentic, direction-specific Abhimantrit Vastu Samagri.'
    ],
    stepsHi: [
      'स्वचालित ड्राफ्ट सुरक्षा: आपके इनपुट अस्थायी रूप से sessionStorage में सुरक्षित रहते हैं ताकि पेज रीलोड होने पर डेटा न खोए।',
      '1-क्लिक "मेरा सारा डेटा हटाएं": डैशबोर्ड, रिपोर्ट पेज और फ़ुटर में उपलब्ध बटन से Firestore क्लाउड रिपोर्ट्स, localStorage और sessionStorage स्थायी रूप से मिटाया जा सकता है।',
      'अभिमंत्रित वास्तु सामग्री निर्देश: गलत प्रयोग से बचने हेतु रिपोर्ट में सामान्य DIY उपाय नहीं दिए जाते।',
      'वैदिक विज़डम डेस्क: सटीक एवं शास्त्रोक्त अभिमंत्रित सामग्री के लिए WhatsApp +91 9039757766 पर संपर्क करें।'
    ],
    illustrationSvg: `<svg viewBox="0 0 220 110" width="220" height="110" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="110" rx="12" fill="#FDFBF5" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="14" y="20" width="90" height="70" rx="8" fill="#FFF1F2" stroke="#E11D48" stroke-width="1.5"/>
      <text x="59" y="42" text-anchor="middle" font-size="8.5" font-weight="800" fill="#9F1239">Delete All Data</text>
      <text x="59" y="57" text-anchor="middle" font-size="7.5" fill="#881337">Firestore + Local</text>
      <text x="59" y="70" text-anchor="middle" font-size="7.5" fill="#881337">+ Session + Logout</text>
      <rect x="116" y="20" width="90" height="70" rx="8" fill="#FAF0D7" stroke="#B88628" stroke-width="1.5"/>
      <text x="161" y="42" text-anchor="middle" font-size="8.5" font-weight="800" fill="#4A2E16">Abhimantrit</text>
      <text x="161" y="56" text-anchor="middle" font-size="8" font-weight="700" fill="#8B4513">Vastu Samagri</text>
      <text x="161" y="72" text-anchor="middle" font-size="8" font-weight="800" fill="#065F46">+91 9039757766</text>
    </svg>`,
    tipEn: 'Your privacy is absolute: deleting your data clears all local browser keys and cloud-stored reports immediately.',
    tipHi: 'आपकी गोपनीयता सर्वोपरि है: डेटा हटाने पर ब्राउज़र और क्लाउड दोनों से सभी रिकॉर्ड तुरंत समाप्त हो जाते हैं।'
  }
];

export const UserManualModal: React.FC<UserManualModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  onLanguageChange,
  onOpenDeleteData
}) => {
  const [manualLang, setManualLang] = useState<Language>(currentLang);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChapterId, setActiveChapterId] = useState<string>('all');

  const isHi = manualLang === 'hi';

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CHAPTERS.filter((ch) => {
      if (activeChapterId !== 'all' && ch.id !== activeChapterId) return false;
      if (!q) return true;
      const hay = [
        ch.titleEn,
        ch.titleHi,
        ch.summaryEn,
        ch.summaryHi,
        ...ch.stepsEn,
        ...ch.stepsHi,
        ch.tipEn,
        ch.tipHi
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, activeChapterId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B2410]/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-manual-modal-title"
        className="relative w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-3xl bg-[#FDFBF5] border-2 border-[#C89632] shadow-2xl flex flex-col text-[#3B2410]"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#4A2E16] text-[#F3E5AB] shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 id="user-manual-modal-title" className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]">
                {isHi ? 'उपयोग मार्गदर्शिका (User Manual)' : 'User Manual (उपयोग मार्गदर्शिका)'}
              </h2>
              <p className="text-xs font-semibold text-[#8B4513]">
                VastuVeda AI — Vedic Wisdom • {isHi ? 'स्टेप-बाय-स्टेप सचित्र मार्गदर्शिका' : 'Searchable Illustrated Platform Guide'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Toggle inside Manual */}
            <div className="flex items-center bg-[#FFFDF8] rounded-xl p-0.5 border border-[#DEC07C]">
              <button
                type="button"
                onClick={() => {
                  setManualLang('en');
                  onLanguageChange?.('en');
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                  manualLang === 'en'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#4A2E16] hover:bg-[#FAF0D7]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualLang('hi');
                  onLanguageChange?.('hi');
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                  manualLang === 'hi'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#4A2E16] hover:bg-[#FAF0D7]'
                }`}
              >
                हिंदी
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close User Manual"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search + Chapter Filter Strip */}
        <div className="px-5 py-3 bg-[#FFFDF8] border-b border-[#DEC07C] space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8B6F21] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isHi
                  ? 'खोजें: ट्रू नॉर्थ, प्लॉट आकार, 32-पद, ऑडियो, PDF या डेटा हटाना...'
                  : 'Search guide: True North, Plot Shape, 32-Pada, SVG charts, Audio, PDF, Delete Data...'
              }
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-[#DEC07C] bg-[#FDFBF5] text-xs sm:text-sm font-medium text-[#4A2E16] focus:border-[#B88628] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveChapterId('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-all ${
                activeChapterId === 'all'
                  ? 'bg-[#4A2E16] text-[#FAF0D7] border-[#4A2E16]'
                  : 'bg-[#FAF0D7] text-[#4A2E16] border-[#DEC07C]'
              }`}
            >
              {isHi ? 'सभी 5 अध्याय' : 'All 5 Modules'}
            </button>
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapterId(ch.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer border transition-all ${
                  activeChapterId === ch.id
                    ? 'bg-[#4A2E16] text-[#FAF0D7] border-[#4A2E16]'
                    : 'bg-[#FFFDF8] text-[#4A2E16] border-[#DEC07C] hover:bg-[#FAF0D7]'
                }`}
              >
                {ch.stepNumber}. {isHi ? ch.titleHi.split('(')[0].trim() : ch.titleEn.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Body Chapters */}
        <div className="p-5 overflow-y-auto space-y-4">
          {filteredChapters.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] text-sm font-semibold text-[#4A2E16]">
              {isHi
                ? 'आपकी खोज से मेल खाने वाला कोई विषय नहीं मिला। कृपया दूसरा शब्द लिखें।'
                : 'No manual chapters matched your search. Clear the filter or try another keyword.'}
            </div>
          ) : (
            filteredChapters.map((ch) => {
              const Icon = ch.icon;
              return (
                <div
                  key={ch.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-sm space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#4A2E16] text-[#F3E5AB] text-[11px] font-black">
                          {isHi ? `चरण ${ch.stepNumber}` : `STEP ${ch.stepNumber}`}
                        </span>
                        <Icon className="w-4 h-4 text-[#B88628]" />
                      </div>
                      <h3 className="font-serif text-base sm:text-lg font-extrabold text-[#4A2E16]">
                        {isHi ? ch.titleHi : ch.titleEn}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[#3B2410]">
                        {isHi ? ch.summaryHi : ch.summaryEn}
                      </p>
                    </div>

                    <div
                      className="shrink-0 mx-auto md:mx-0"
                      dangerouslySetInnerHTML={{ __html: ch.illustrationSvg }}
                    />
                  </div>

                  <ul className="space-y-1.5 pt-2 border-t border-[#DEC07C]/60">
                    {(isHi ? ch.stepsHi : ch.stepsEn).map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#3B2410] leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="p-2.5 rounded-xl bg-[#FAF0D7] border border-[#DEC07C] text-xs font-semibold text-[#4A2E16]">
                    {isHi ? ch.tipHi : ch.tipEn}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-[#FAF0D7] border-t border-[#DEC07C] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {onOpenDeleteData && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDeleteData();
                }}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 hover:bg-rose-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isHi ? 'मेरा सारा डेटा हटाएं' : 'Delete All My Data'}</span>
              </button>
            )}
            <a
              href="https://wa.me/919039757766?text=Namaste%20Vedic%20Wisdom%20Specialist%20Desk%2C%20I%20need%20help%20with%20VastuVeda%20AI%20or%20Abhimantrit%20Vastu%20Samagri."
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp +91 9039757766</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-1.5 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-xs font-extrabold cursor-pointer"
          >
            {isHi ? 'समझ गया / बंद करें' : 'Got It / Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
