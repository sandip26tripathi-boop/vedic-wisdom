import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Compass,
  Layers,
  DoorOpen,
  FileText,
  Trash2,
  Printer,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck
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
  num: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  icon: React.ReactNode;
  stepsEn: string[];
  stepsHi: string[];
  proTipEn: string;
  proTipHi: string;
  illustrationSvgEn: string;
  illustrationSvgHi: string;
}

const CHAPTERS: ManualChapter[] = [
  {
    id: 'compass',
    num: '01',
    titleEn: 'Accurate Compass & True North Calibration',
    titleHi: 'सटीक कंपास एवं वास्तविक उत्तर कैलिब्रेशन',
    subtitleEn: 'Stand at the geometric center (Brahmasthan) for exact 360° alignment',
    subtitleHi: 'सटीक 360° माप के लिए घर या प्लॉट के मध्य (ब्रह्मस्थान) में खड़े हों',
    icon: <Compass className="w-4 h-4" />,
    stepsEn: [
      'Hold your phone flat and parallel to the floor at chest height, away from heavy iron almirahs, magnets, speakers, or electrical panels.',
      'Stand at the approximate center (Brahmasthan) of your home, office, or plot and face your Main Entrance or target room.',
      'Tap "Enable / Calibrate Compass" and move your phone gently in a Figure-8 motion twice so the 500ms oil-damped needle settles steadily.',
      'If your device lacks a magnetic sensor (or on desktop), use Satellite Rooftop Map, Walk-the-Perimeter GPS Trace, or Manual Quick-Select Directions.',
      'Once aligned, tap "Lock Direction" so the True North orientation stays frozen before tagging rooms.'
    ],
    stepsHi: [
      'अपने फोन को लोहे की अलमारी, चुंबक, स्पीकर या बिजली के पैनल से दूर रखकर फर्श के समानांतर सीधा पकड़ें।',
      'घर, ऑफिस या भूखंड के मध्य भाग (ब्रह्मस्थान) में खड़े हों और मुख्य द्वार या संबंधित कमरे की ओर मुख करें।',
      '"कंपास चालू / कैलिब्रेट करें" पर टैप करें और फोन को हवा में दो बार आठ के आकार में घुमाएं ताकि 500ms स्थिर सुई सटीक उत्तर दिशा दिखाए।',
      'यदि आपके फोन में चुंबकीय सेंसर नहीं है या आप डेस्कटॉप पर हैं, तो सैटेलाइट छत नक्शा, बाउंड्री वॉक GPS ट्रेस या मैन्युअल दिशा चुनें विकल्प उपयोग करें।',
      'सही दिशा मिल जाने पर "दिशा लॉक करें" दबाएं ताकि सभी कमरों के टैगिंग के दौरान वास्तविक उत्तर स्थिर रहे।'
    ],
    proTipEn:
      'Use the -1° / +1° fine-tune buttons or Satellite Rooftop True North Sync if indoor steel beams slightly deflect your mobile magnetometer.',
    proTipHi:
      'यदि घर के अंदर लोहे के सरिये से मोबाइल कंपास हल्का प्रभावित हो, तो -1° / +1° सूक्ष्म समायोजन या सैटेलाइट वास्तविक उत्तर सिंक का उपयोग करें।',
    illustrationSvgEn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <circle cx="88" cy="70" r="46" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="88" cy="70" r="36" fill="none" stroke="#DEC07C" stroke-dasharray="3 2"/>
      <text x="88" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#B91C1C">N 0°</text>
      <text x="126" y="74" text-anchor="middle" font-size="10" font-weight="800" fill="#4A2E16">E</text>
      <text x="88" y="112" text-anchor="middle" font-size="10" font-weight="800" fill="#4A2E16">S</text>
      <text x="50" y="74" text-anchor="middle" font-size="10" font-weight="800" fill="#4A2E16">W</text>
      <polygon points="88,40 83,70 93,70" fill="#DC2626"/>
      <polygon points="88,100 83,70 93,70" fill="#4A2E16"/>
      <circle cx="88" cy="70" r="4.5" fill="#E5B95C" stroke="#4A2E16"/>
      <rect x="160" y="24" width="178" height="38" rx="9" fill="#FAF0D7" stroke="#DEC07C"/>
      <text x="172" y="40" font-size="10" font-weight="800" fill="#4A2E16">500ms Oil-Damped Needle</text>
      <text x="172" y="54" font-size="9" fill="#3B2410">Zero jitter across 0°/360° North</text>
      <rect x="160" y="74" width="178" height="42" rx="9" fill="#ECFDF5" stroke="#10B981"/>
      <text x="172" y="91" font-size="10" font-weight="800" fill="#065F46">Keep Away from Metal</text>
      <text x="172" y="106" font-size="9" fill="#064E3B">Hold flat at Brahmasthan center</text>
    </svg>`,
    illustrationSvgHi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <circle cx="88" cy="70" r="46" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="88" cy="70" r="36" fill="none" stroke="#DEC07C" stroke-dasharray="3 2"/>
      <text x="88" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#B91C1C">उत्तर 0°</text>
      <text x="124" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">पू</text>
      <text x="88" y="112" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">द</text>
      <text x="52" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">प</text>
      <polygon points="88,40 83,70 93,70" fill="#DC2626"/>
      <polygon points="88,100 83,70 93,70" fill="#4A2E16"/>
      <circle cx="88" cy="70" r="4.5" fill="#E5B95C" stroke="#4A2E16"/>
      <rect x="158" y="24" width="182" height="38" rx="9" fill="#FAF0D7" stroke="#DEC07C"/>
      <text x="170" y="40" font-size="10" font-weight="800" fill="#4A2E16">500ms स्थिर कंपास सुई</text>
      <text x="170" y="54" font-size="9" fill="#3B2410">बिना कंपन सटीक वास्तविक उत्तर</text>
      <rect x="158" y="74" width="182" height="42" rx="9" fill="#ECFDF5" stroke="#10B981"/>
      <text x="170" y="91" font-size="10" font-weight="800" fill="#065F46">धातु और चुंबक से दूर रखें</text>
      <text x="170" y="106" font-size="9" fill="#064E3B">ब्रह्मस्थान पर फोन समतल पकड़ें</text>
    </svg>`
  },
  {
    id: 'plot',
    num: '02',
    titleEn: 'Plot Shape, Dimensions & Cut/Extension Analysis',
    titleHi: 'भूखंड आकृति, लंबाई-चौड़ाई एवं कटे/बढ़े कोने',
    subtitleEn: 'Configure Regular, L-Shape, T-Shape, Triangular, or Irregular geometries',
    subtitleHi: 'नियमित, एल-आकार, टी-आकार, त्रिकोणीय या अनियमित भूखंड की ज्यामिति गणना',
    icon: <Layers className="w-4 h-4" />,
    stepsEn: [
      'Choose your Property Category (Home, Office, Shop, Factory, Hospital, Plot, etc.) from the 12 Vedic Vastu categories.',
      'Select your Plot Shape: Regular (Rectangle/Square), L-Shape, T-Shape, Triangular, or Irregular.',
      'Enter Length × Width in feet so the engine computes exact square footage, aspect ratio, and effective radial distance.',
      'For L-Shape, T-Shape, or Irregular plots, select the primary Corner (NE, SE, SW, NW) and toggle whether it is Cut (Deficient) or Extended (Projected).',
      'The Vastu Math Engine automatically shifts the geometric Centroid (Brahmasthan) and scores every deficient or extended zone among the 16 zones.'
    ],
    stepsHi: [
      '12 वैदिक वास्तु श्रेणियों में से अपनी संपत्ति का प्रकार चुनें (घर, ऑफिस, दुकान, फैक्ट्री, अस्पताल, भूखंड आदि)।',
      'अपने भूखंड की आकृति चुनें: नियमित (आयताकार/वर्गाकार), एल-आकार, टी-आकार, त्रिकोणीय या अनियमित।',
      'फीट में लंबाई × चौड़ाई दर्ज करें ताकि सिस्टम कुल वर्ग फीट क्षेत्रफल, अनुपात और प्रभावी त्रिज्या की गणना करे।',
      'एल-आकार, टी-आकार या अनियमित भूखंड के लिए प्रभावित कोना (NE, SE, SW, NW) चुनें और बताएं कि वह कटा हुआ है या बढ़ा हुआ है।',
      'वास्तु गणित इंजन स्वतः वास्तविक ज्यामितीय केंद्र (ब्रह्मस्थान) की गणना कर सभी 16 ज़ोन के अनुपात और स्कोर तैयार करता है।'
    ],
    proTipEn:
      'On the Satellite Rooftop Map, you can also tap your building roof corners or use Walk-the-Perimeter GPS Trace to compute the exact centroid automatically.',
    proTipHi:
      'सैटेलाइट छत नक्शे पर आप सीधे अपनी इमारत के कोने चिह्नित कर या बाउंड्री वॉक GPS ट्रेस से स्वतः सटीक ब्रह्मस्थान केंद्र निकाल सकते हैं।',
    illustrationSvgEn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="24" y="26" width="84" height="84" rx="4" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="66" cy="68" r="5" fill="#4A0E17"/>
      <text x="66" y="126" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">Regular</text>
      <polygon points="140,26 196,26 196,68 224,68 224,110 140,110" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="174" cy="76" r="5" fill="#DC2626"/>
      <text x="182" y="126" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">L-Shape</text>
      <polygon points="295,26 336,110 254,110" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="295" cy="82" r="5" fill="#B88628"/>
      <text x="295" y="126" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">Triangular</text>
    </svg>`,
    illustrationSvgHi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="24" y="26" width="84" height="84" rx="4" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="66" cy="68" r="5" fill="#4A0E17"/>
      <text x="66" y="126" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">नियमित</text>
      <polygon points="140,26 196,26 196,68 224,68 224,110 140,110" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="174" cy="76" r="5" fill="#DC2626"/>
      <text x="182" y="126" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">एल-आकार</text>
      <polygon points="295,26 336,110 254,110" fill="#FAF0D7" stroke="#B88628" stroke-width="2"/>
      <circle cx="295" cy="82" r="5" fill="#B88628"/>
      <text x="295" y="126" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">त्रिकोणीय</text>
    </svg>`
  },
  {
    id: 'pada32',
    num: '03',
    titleEn: '32-Pada Main Entrance & Door Width Precision',
    titleHi: '32-पद मुख्य द्वार एवं चौड़ाई सटीक गणना',
    subtitleEn: 'Calculate exact Pada overlap percentages using doorway width & 11.25° sectors',
    subtitleHi: 'द्वार की चौड़ाई व 11.25° खंडों के आधार पर सटीक पद प्रतिशत की गणना',
    icon: <DoorOpen className="w-4 h-4" />,
    stepsEn: [
      'Select your Main Door Width (3 ft, 3.5 ft Standard, 4 ft Wide, or 8 ft Main Gate) in Step 1.',
      'Stand at the center of your home and point your locked compass toward the center of your Main Entrance, then tap the "Main Entrance" card in Step 2.',
      'The engine computes the exact angular span of your door width relative to your plot radius and identifies every Pada touched (up to 3 Padas).',
      'Only 8 classical Padas — N3, N4, E3, E4, S3, S4, W3, and W4 — are Auspicious thresholds; the remaining 24 Padas require zero-demolition Vedic balancing.',
      'View exact overlap percentages (for example: 65% N3 Mukhya + 35% N4 Bhallata) inside both your screen dashboard and the downloadable PDF.'
    ],
    stepsHi: [
      'चरण 1 में अपने मुख्य द्वार की चौड़ाई चुनें (3 फीट, 3.5 फीट मानक, 4 फीट चौड़ा या 8 फीट मुख्य गेट)।',
      'घर के केंद्र में खड़े होकर लॉक्ड कंपास को मुख्य द्वार के मध्य की ओर इंगित करें और चरण 2 में "मुख्य द्वार" कार्ड पर टैप करें।',
      'इंजन आपके भूखंड की त्रिज्या के अनुसार दरवाज़े के कोणीय विस्तार की गणना करता है और स्पर्श किए गए प्रत्येक पद (अधिकतम 3 पद) को चिह्नित करता है।',
      'वैदिक वास्तु के अनुसार केवल 8 पद — N3, N4, E3, E4, S3, S4, W3 व W4 — पूर्णतः शुभ माने जाते हैं; शेष 24 पदों हेतु बिना तोड़फोड़ संतुलन अनुशंसित है।',
      'स्क्रीन डैशबोर्ड और PDF रिपोर्ट दोनों में प्रत्येक पद का सटीक प्रतिशत देखें।'
    ],
    proTipEn:
      'A wider main gate (8 ft) often spans two or three adjacent Padas simultaneously. Checking the exact overlap prevents partial entry into an imbalanced Pada.',
    proTipHi:
      'चौड़ा मुख्य गेट (8 फीट) अक्सर एक साथ दो या तीन पदों को स्पर्श करता है। सटीक प्रतिशत देखने से अशुभ पद के आंशिक प्रभाव का सही आकलन होता है।',
    illustrationSvgEn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="18" y="22" width="44" height="58" rx="8" fill="#FEE2E2" stroke="#DC2626"/>
      <text x="40" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="#991B1B">N1</text>
      <rect x="68" y="22" width="44" height="58" rx="8" fill="#FEE2E2" stroke="#DC2626"/>
      <text x="90" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="#991B1B">N2</text>
      <rect x="118" y="22" width="52" height="58" rx="8" fill="#D1FAE5" stroke="#059669" stroke-width="2"/>
      <text x="144" y="49" text-anchor="middle" font-size="12" font-weight="900" fill="#065F46">N3</text>
      <text x="144" y="65" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">65%</text>
      <rect x="176" y="22" width="52" height="58" rx="8" fill="#D1FAE5" stroke="#059669" stroke-width="2"/>
      <text x="202" y="49" text-anchor="middle" font-size="12" font-weight="900" fill="#065F46">N4</text>
      <text x="202" y="65" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">35%</text>
      <rect x="234" y="22" width="44" height="58" rx="8" fill="#FEE2E2" stroke="#DC2626"/>
      <text x="256" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="#991B1B">N5</text>
      <rect x="284" y="22" width="58" height="58" rx="8" fill="#FAF0D7" stroke="#B88628"/>
      <text x="313" y="48" text-anchor="middle" font-size="9" font-weight="800" fill="#4A2E16">11.25°</text>
      <text x="313" y="63" text-anchor="middle" font-size="8" fill="#3B2410">Per Pada</text>
      <line x1="132" y1="95" x2="214" y2="95" stroke="#B88628" stroke-width="5" stroke-linecap="round"/>
      <text x="173" y="118" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">Door Span Overlap • Auspicious N3 + N4</text>
    </svg>`,
    illustrationSvgHi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="18" y="22" width="44" height="58" rx="8" fill="#FEE2E2" stroke="#DC2626"/>
      <text x="40" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="#991B1B">N1</text>
      <rect x="68" y="22" width="44" height="58" rx="8" fill="#FEE2E2" stroke="#DC2626"/>
      <text x="90" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="#991B1B">N2</text>
      <rect x="118" y="22" width="52" height="58" rx="8" fill="#D1FAE5" stroke="#059669" stroke-width="2"/>
      <text x="144" y="49" text-anchor="middle" font-size="12" font-weight="900" fill="#065F46">N3</text>
      <text x="144" y="65" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">65%</text>
      <rect x="176" y="22" width="52" height="58" rx="8" fill="#D1FAE5" stroke="#059669" stroke-width="2"/>
      <text x="202" y="49" text-anchor="middle" font-size="12" font-weight="900" fill="#065F46">N4</text>
      <text x="202" y="65" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">35%</text>
      <rect x="234" y="22" width="44" height="58" rx="8" fill="#FEE2E2" stroke="#DC2626"/>
      <text x="256" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="#991B1B">N5</text>
      <rect x="284" y="22" width="58" height="58" rx="8" fill="#FAF0D7" stroke="#B88628"/>
      <text x="313" y="48" text-anchor="middle" font-size="9" font-weight="800" fill="#4A2E16">11.25°</text>
      <text x="313" y="63" text-anchor="middle" font-size="8" fill="#3B2410">प्रति पद</text>
      <line x1="132" y1="95" x2="214" y2="95" stroke="#B88628" stroke-width="5" stroke-linecap="round"/>
      <text x="173" y="118" text-anchor="middle" font-size="9.5" font-weight="800" fill="#4A2E16">द्वार विस्तार • शुभ पद N3 + N4</text>
    </svg>`
  },
  {
    id: 'report',
    num: '04',
    titleEn: 'Reading Your 15–20 Page PDF & Visual Charts',
    titleHi: '15–20 पेज की PDF रिपोर्ट एवं दृश्य चार्ट समझना',
    subtitleEn: 'Executive Summary, 16-Zone Bar Chart, Panchtatva Ring & Audio Read-Aloud',
    subtitleHi: 'कार्यकारी सारांश, 16-ज़ोन बार चार्ट, पंचतत्व चक्र एवं ऑडियो सुनना',
    icon: <FileText className="w-4 h-4" />,
    stepsEn: [
      'After tagging your rooms/objects in Step 2, enter your Name & WhatsApp number once to unlock your personalized report ("Prepared For: [Your Name]").',
      'Page 1 shows your Executive Summary: Overall Harmony Score Gauge (0–100), Top 3 Key Takeaways, Traffic-Light Room Status (Balanced / Neutral / Priority), and 32-Pada Verdict.',
      'Page 2 presents pure-SVG Analytical Charts: 16-Zone Bar Chart with Ideal Balance Band (70–100), Panchtatva Five-Element Balance Ring, and 32-Pada Entrance Arc.',
      'Pages 3–14 detail your 32-Pada Entrance evaluation, Plot Geometry & Brahmasthan diagram, complete 16-Zone breakdown (2 clean zones per page), and Room-by-Room findings.',
      'Tap "Listen to Report" on screen to hear the executive summary spoken aloud in English or Hindi, and tap "Download 15–20 Page PDF" for offline printing or sharing.'
    ],
    stepsHi: [
      'चरण 2 में कमरे और वस्तुएँ टैग करने के बाद अपनी व्यक्तिगत रिपोर्ट देखने के लिए अपना नाम और व्हाट्सएप नंबर दर्ज करें।',
      'पृष्ठ 1 पर कार्यकारी सारांश दिखाई देता है: संपूर्ण वास्तु स्कोर गेज (0–100), मुख्य 3 निष्कर्ष, रूम स्टेटस (उत्तम / सामान्य / ध्यान योग्य) और 32-पद मुख्य द्वार परिणाम।',
      'पृष्ठ 2 पर विश्लेषणात्मक चार्ट होते हैं: 16-ज़ोन बार चार्ट (आदर्श संतुलन स्तर 70–100), पंचतत्व संतुलन चक्र और 32-पद मुख्य द्वार आर्क।',
      'पृष्ठ 3–14 में 32-पद प्रवेश विश्लेषण, भूखंड ज्यामिति व ब्रह्मस्थान आरेख, सभी 16 ज़ोन का विस्तृत विवरण (प्रति पृष्ठ 2 ज़ोन) और कमरा-वार समीक्षा दी गई है।',
      'स्क्रीन पर "रिपोर्ट सुनें" बटन दबाकर अपनी चुनी हुई भाषा में सारांश सुनें और "15–20 पेज PDF डाउनलोड करें" से ऑफ़लाइन प्रिंट या साझा करें।'
    ],
    proTipEn:
      'For authentic direction-specific corrections and properly energized Vastu Samagri, use the direct WhatsApp Specialist Desk button (+91 9039757766) at the end of your report.',
    proTipHi:
      'सटीक दिशा-विशेष समाधान एवं शास्त्रोक्त अभिमंत्रित वास्तु सामग्री हेतु रिपोर्ट के अंत में दिए गए सीधे व्हाट्सएप विशेषज्ञ डेस्क (+91 9039757766) से संपर्क करें।',
    illustrationSvgEn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="18" y="18" width="94" height="104" rx="8" fill="#FAF0D7" stroke="#B88628" stroke-width="1.5"/>
      <rect x="18" y="18" width="94" height="20" rx="6" fill="#4A0E17"/>
      <text x="65" y="31" text-anchor="middle" font-size="8.5" font-weight="800" fill="#F3E5AB">PAGE 1 SUMMARY</text>
      <circle cx="65" cy="64" r="18" fill="none" stroke="#1B6B50" stroke-width="5"/>
      <text x="65" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#4A2E16">88</text>
      <rect x="30" y="92" width="70" height="6" rx="3" fill="#10B981"/>
      <rect x="30" y="104" width="54" height="6" rx="3" fill="#D4A23E"/>
      <rect x="128" y="18" width="214" height="46" rx="8" fill="#FAF0D7" stroke="#DEC07C"/>
      <text x="140" y="36" font-size="10" font-weight="800" fill="#4A2E16">16-Zone &amp; Panchtatva SVG Charts</text>
      <text x="140" y="52" font-size="8.5" fill="#3B2410">Color-coded Balanced / Neutral / Priority</text>
      <rect x="128" y="74" width="214" height="48" rx="8" fill="#ECFDF5" stroke="#10B981"/>
      <text x="140" y="93" font-size="10" font-weight="800" fill="#065F46">Vastu Purusha Mandala Watermark</text>
      <text x="140" y="109" font-size="8.5" fill="#064E3B">Sandalwood Cream &amp; Gold A4 Print Ready</text>
    </svg>`,
    illustrationSvgHi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="18" y="18" width="94" height="104" rx="8" fill="#FAF0D7" stroke="#B88628" stroke-width="1.5"/>
      <rect x="18" y="18" width="94" height="20" rx="6" fill="#4A0E17"/>
      <text x="65" y="31" text-anchor="middle" font-size="8.5" font-weight="800" fill="#F3E5AB">पृष्ठ 1 सारांश</text>
      <circle cx="65" cy="64" r="18" fill="none" stroke="#1B6B50" stroke-width="5"/>
      <text x="65" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#4A2E16">88</text>
      <rect x="30" y="92" width="70" height="6" rx="3" fill="#10B981"/>
      <rect x="30" y="104" width="54" height="6" rx="3" fill="#D4A23E"/>
      <rect x="128" y="18" width="214" height="46" rx="8" fill="#FAF0D7" stroke="#DEC07C"/>
      <text x="140" y="36" font-size="10" font-weight="800" fill="#4A2E16">16-ज़ोन एवं पंचतत्व चार्ट</text>
      <text x="140" y="52" font-size="8.5" fill="#3B2410">उत्तम / सामान्य / ध्यान योग्य वर्गीकरण</text>
      <rect x="128" y="74" width="214" height="48" rx="8" fill="#ECFDF5" stroke="#10B981"/>
      <text x="140" y="93" font-size="10" font-weight="800" fill="#065F46">वास्तु पुरुष मंडल वॉटरमार्क</text>
      <text x="140" y="109" font-size="8.5" fill="#064E3B">चंदन क्रीम और स्वर्ण A4 प्रिंट गुणवत्ता</text>
    </svg>`
  },
  {
    id: 'privacy',
    num: '05',
    titleEn: 'Privacy, Security & One-Click "Delete All My Data"',
    titleHi: 'गोपनीयता, सुरक्षा एवं एक-क्लिक "मेरा सारा डेटा हटाएं"',
    subtitleEn: 'Full user control under India DPDP Act & global GDPR privacy standards',
    subtitleHi: 'भारत DPDP अधिनियम एवं वैश्विक GDPR गोपनीयता मानकों के अनुरूप पूर्ण नियंत्रण',
    icon: <Trash2 className="w-4 h-4" />,
    stepsEn: [
      'Your uploaded floor plans and camera aura scans are processed 100% locally inside your browser — raw images are never uploaded to external ad servers.',
      'Your session auto-locks safely after 15 minutes of inactivity to protect shared family or office devices.',
      'You can permanently erase everything at any time via the red "Delete All My Data" button in the Header, Footer, or Dashboard.',
      'Confirming deletion immediately removes all saved cloud reports, clears local browser storage and session storage, and signs you out cleanly.'
    ],
    stepsHi: [
      'आपके अपलोड किए गए फ्लोर प्लान और कैमरा आभा स्कैन 100% आपके ब्राउज़र में ही स्थानीय रूप से प्रोसेस होते हैं — छवियाँ किसी विज्ञापन सर्वर पर नहीं भेजी जातीं।',
      'साझा या ऑफिस डिवाइस की सुरक्षा के लिए 15 मिनट की निष्क्रियता के बाद आपका सत्र स्वतः लॉक हो जाता है।',
      'आप किसी भी समय हेडर, फुटर या डैशबोर्ड में दिए लाल "मेरा सारा डेटा हटाएं" बटन से अपनी सारी जानकारी स्थायी रूप से मिटा सकते हैं।',
      'पुष्टि करते ही आपकी सभी क्लाउड रिपोर्ट्स, स्थानीय ब्राउज़र स्टोरेज और लॉगिन सत्र तुरंत स्थायी रूप से हट जाते हैं।'
    ],
    proTipEn:
      'Download your PDF dossier first if you plan to use "Delete All My Data" — once erased, cloud copies cannot be recovered.',
    proTipHi:
      'यदि आप "मेरा सारा डेटा हटाएं" उपयोग करने जा रहे हैं, तो पहले अपनी PDF रिपोर्ट डाउनलोड कर लें — हटने के बाद क्लाउड डेटा पुनः प्राप्त नहीं किया जा सकता।',
    illustrationSvgEn: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="24" y="24" width="144" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
      <text x="96" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#065F46">DPDP / GDPR</text>
      <text x="96" y="74" text-anchor="middle" font-size="9" fill="#064E3B">100% Local Processing</text>
      <text x="96" y="92" text-anchor="middle" font-size="9" fill="#064E3B">Zero Ad Tracking</text>
      <rect x="192" y="24" width="144" height="92" rx="12" fill="#FFF1F2" stroke="#E11D48" stroke-width="1.5"/>
      <text x="264" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#9F1239">Delete All Data</text>
      <text x="264" y="74" text-anchor="middle" font-size="9" fill="#881337">Cloud + Local Storage</text>
      <text x="264" y="92" text-anchor="middle" font-size="9" fill="#881337">Instant Permanent Wipe</text>
    </svg>`,
    illustrationSvgHi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 140" width="360" height="140">
      <rect x="0" y="0" width="360" height="140" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5"/>
      <rect x="24" y="24" width="144" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
      <text x="96" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#065F46">DPDP / GDPR</text>
      <text x="96" y="74" text-anchor="middle" font-size="9" fill="#064E3B">100% स्थानीय प्रोसेसिंग</text>
      <text x="96" y="92" text-anchor="middle" font-size="9" fill="#064E3B">शून्य विज्ञापन ट्रैकिंग</text>
      <rect x="192" y="24" width="144" height="92" rx="12" fill="#FFF1F2" stroke="#E11D48" stroke-width="1.5"/>
      <text x="264" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#9F1239">सारा डेटा हटाएं</text>
      <text x="264" y="74" text-anchor="middle" font-size="9" fill="#881337">क्लाउड + ब्राउज़र स्टोरेज</text>
      <text x="264" y="92" text-anchor="middle" font-size="9" fill="#881337">तत्काल स्थायी निष्कासन</text>
    </svg>`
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
  const [activeChapterId, setActiveChapterId] = useState<string>(CHAPTERS[0].id);

  useEffect(() => {
    setManualLang(currentLang);
  }, [currentLang]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isHi = manualLang === 'hi';
  const activeChapter = CHAPTERS.find((c) => c.id === activeChapterId) || CHAPTERS[0];

  const switchLang = (lang: Language) => {
    setManualLang(lang);
    onLanguageChange?.(lang);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#4A2E16]/55 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-manual-title"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] rounded-3xl bg-[#FDFBF5] border-2 border-[#DEC07C] shadow-2xl overflow-hidden flex flex-col">
        {/* Top Bar */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#B88628]" />
            </div>
            <div>
              <h2 id="user-manual-title" className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]">
                {isHi ? 'उपयोग मार्गदर्शिका' : 'User Manual'}
              </h2>
              <p className="text-xs font-semibold text-[#3B2410]">
                {isHi
                  ? 'वास्तुवेद एआई — वैदिक विज़डम • चरण-दर-चरण उपयोग निर्देशिका'
                  : 'VastuVeda AI — Vedic Wisdom • Step-by-Step Illustrated Guide'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switch */}
            <div className="flex items-center bg-[#FFFDF8] rounded-xl p-0.5 border border-[#DEC07C]">
              <button
                type="button"
                onClick={() => switchLang('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                  manualLang === 'en'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#3B2410]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => switchLang('hi')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                  manualLang === 'hi'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                    : 'text-[#3B2410]'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-xs font-bold text-[#4A2E16] hover:bg-[#FAF0D7] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? 'प्रिंट' : 'Print'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] flex items-center justify-center cursor-pointer"
              aria-label={isHi ? 'उपयोग मार्गदर्शिका बंद करें' : 'Close User Manual'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Layout */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12">
          {/* Chapter Sidebar */}
          <nav
            aria-label={isHi ? 'मार्गदर्शिका अध्याय' : 'User Manual Chapters'}
            className="md:col-span-4 p-4 bg-[#FAF0D7]/60 border-b md:border-b-0 md:border-r border-[#DEC07C] space-y-2"
          >
            {CHAPTERS.map((ch) => {
              const active = ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChapterId(ch.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-[#FFFDF8] border-[#B88628] shadow-sm text-[#4A2E16]'
                      : 'bg-transparent border-transparent hover:bg-[#FFFDF8]/70 text-[#3B2410]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs font-black ${
                        active
                          ? 'bg-gradient-to-br from-[#E5B95C] to-[#D4A23E] text-[#38210D]'
                          : 'bg-[#F3E3C3] text-[#4A2E16]'
                      }`}
                    >
                      {ch.num}
                    </span>
                    <span className="text-xs sm:text-sm font-bold leading-snug line-clamp-2">
                      {isHi ? ch.titleHi : ch.titleEn}
                    </span>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${active ? 'text-[#B88628]' : 'text-[#8B4513]/40'}`} />
                </button>
              );
            })}
          </nav>

          {/* Active Chapter Detail */}
          <div className="md:col-span-8 p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0D7] border border-[#DEC07C] text-[11px] font-extrabold text-[#4A2E16]">
                {activeChapter.icon}
                <span>
                  {isHi ? `अध्याय ${activeChapter.num}` : `Chapter ${activeChapter.num}`}
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-[#4A2E16]">
                {isHi ? activeChapter.titleHi : activeChapter.titleEn}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-[#8B4513]">
                {isHi ? activeChapter.subtitleHi : activeChapter.subtitleEn}
              </p>
            </div>

            {/* Inline SVG Visual Illustration */}
            <div
              className="w-full [&>svg]:w-full [&>svg]:h-auto rounded-2xl overflow-hidden shadow-xs"
              dangerouslySetInnerHTML={{
                __html: isHi ? activeChapter.illustrationSvgHi : activeChapter.illustrationSvgEn
              }}
            />

            {/* Numbered Step-by-Step Instructions */}
            <ol className="space-y-2.5">
              {(isHi ? activeChapter.stepsHi : activeChapter.stepsEn).map((step, i) => (
                <li
                  key={i}
                  className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] flex items-start gap-3 text-xs sm:text-sm text-[#3B2410] leading-relaxed"
                >
                  <span className="w-6 h-6 rounded-full bg-[#FAF0D7] border border-[#B88628] text-[#4A2E16] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {/* Pro Tip Callout */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FAF0D7] to-[#F3E3C3] border border-[#B88628] flex items-start gap-3 text-xs sm:text-sm text-[#4A2E16]">
              <Sparkles className="w-5 h-5 text-[#B88628] shrink-0 mt-0.5" />
              <div>
                <div className="font-extrabold mb-0.5">
                  {isHi ? 'विशेष सुझाव:' : 'Pro Tip:'}
                </div>
                <p className="text-[#3B2410] leading-relaxed">
                  {isHi ? activeChapter.proTipHi : activeChapter.proTipEn}
                </p>
              </div>
            </div>

            {activeChapter.id === 'privacy' && onOpenDeleteData && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDeleteData();
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isHi ? 'मेरा सारा डेटा हटाएं' : 'Open Delete All My Data'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#FAF0D7] border-t border-[#DEC07C] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A2E16]">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <ShieldCheck className="w-4 h-4 text-[#1B6B50]" />
            <span>
              {isHi
                ? '100% बिना तोड़फोड़ वैदिक वास्तु • व्हाट्सएप डेस्क: +91 9039757766'
                : '100% Zero-Demolition Vedic Vastu • WhatsApp Desk: +91 9039757766'}
            </span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isHi ? 'समझ गया, शुरू करें' : 'Got It, Let’s Begin'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
