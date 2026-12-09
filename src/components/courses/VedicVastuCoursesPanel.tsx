import React, { useState } from 'react';
import {
  GraduationCap,
  Compass,
  Layers,
  DoorOpen,
  Building2,
  Factory,
  CheckCircle2,
  MessageCircle,
  BookOpen,
  Clock
} from 'lucide-react';
import { Language } from '../../types/index.ts';

export interface VedicCourseTier {
  level: number;
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  durationEn: string;
  durationHi: string;
  highlightsEn: string[];
  highlightsHi: string[];
  icon: React.FC<{ className?: string }>;
}

export const VEDIC_VASTU_COURSES: VedicCourseTier[] = [
  {
    level: 1,
    badgeEn: 'Level 1 • Foundation',
    badgeHi: 'स्तर 1 • आधारभूत पाठ्यक्रम',
    titleEn: 'Level 1: Basic Vastu Course',
    titleHi: 'स्तर 1: बेसिक वास्तु पाठ्यक्रम (Basic Vastu Course)',
    descEn:
      'Ideal for beginners and homeowners. Covers fundamental principles of Vedic Vastu Shastra, cardinal & ordinal directions, Panchtatva (5 Elements) balance, and basic residential space alignment without structural demolition.',
    descHi:
      'शुरुआती विद्यार्थियों और गृहस्वामियों के लिए उपयुक्त। इसमें वैदिक वास्तु शास्त्र के मूल सिद्धांत, मुख्य एवं उप-दिशाएँ, पंचतत्व संतुलन और बिना तोड़-फोड़ घरेलू स्थान सामंजस्य सिखाया जाता है।',
    durationEn: '4 Weeks • Structured Diagram Study',
    durationHi: '4 सप्ताह • सचित्र अध्ययन',
    highlightsEn: [
      'Fundamental Vedic Vastu Shastra philosophy & True North basics',
      '4 Cardinal & 4 Ordinal directional properties',
      'Panchtatva (Water, Air, Fire, Earth, Space) elemental cycle',
      'Zero-demolition color & arrangement alignment for homes'
    ],
    highlightsHi: [
      'वैदिक वास्तु शास्त्र के मूल सिद्धांत एवं सटीक उत्तर दिशा ज्ञान',
      '4 मुख्य एवं 4 उप-दिशाओं के प्राकृतिक गुणधर्म',
      'पंचतत्व (जल, वायु, अग्नि, पृथ्वी, आकाश) ऊर्जा चक्र',
      'बिना तोड़-फोड़ घरेलू स्थान व रंग सामंजस्य विधियां'
    ],
    icon: Compass
  },
  {
    level: 2,
    badgeEn: 'Level 2 • Applied Foundation',
    badgeHi: 'स्तर 2 • व्यावहारिक फाउंडेशन',
    titleEn: 'Level 2: Applied Vastu Foundation Course',
    titleHi: 'स्तर 2: व्यावहारिक वास्तु फाउंडेशन पाठ्यक्रम',
    descEn:
      'Builds deeper analytical clarity on the 16 Vedic Vastu Zones, directional attributes, room placement harmony (kitchen, bedroom, pooja, study, water bodies), and plot shape assessment.',
    descHi:
      'इसमें 16 वैदिक वास्तु दिशाओं के गुणधर्म, विभिन्न कक्षों (रसोई, शयनकक्ष, पूजा घर, अध्ययन कक्ष, जल स्रोत) के उचित स्थान और भूखंड के आकार के मूल्यांकन की गहन समझ दी जाती है।',
    durationEn: '6 Weeks • Case Examples & Drills',
    durationHi: '6 सप्ताह • केस उदाहरण एवं अभ्यास',
    highlightsEn: [
      'Complete 16 Vedic Vastu Zones (22.5° sectors) & attributes',
      'Kitchen, Master Bedroom, Pooja Sanctuary & Study alignment',
      'Underground sump, overhead water tank & sanitation zoning',
      'Regular, Irregular, Triangular & Circular plot shape analysis'
    ],
    highlightsHi: [
      'सभी 16 वैदिक वास्तु ज़ोन (प्रत्येक 22.5°) का गहन अध्ययन',
      'रसोईघर, मुख्य शयनकक्ष, पूजा कक्ष व अध्ययन कक्ष का सही विन्यास',
      'भूमिगत जल टैंक, ओवरहेड टैंक एवं स्वच्छता कक्षों का दिशा निर्धारण',
      'आयताकार, अनियमित, त्रिकोणीय एवं गोलाकार भूखंड मूल्यांकन'
    ],
    icon: Layers
  },
  {
    level: 3,
    badgeEn: 'Level 3 • Advanced Science',
    badgeHi: 'स्तर 3 • उन्नत शास्त्र',
    titleEn: 'Level 3: Advance Vastu Course',
    titleHi: 'स्तर 3: एडवांस वास्तु पाठ्यक्रम (Advance Vastu Course)',
    descEn:
      'In-depth study of the 32-Pada Vastu Purusha Mandala, degree-based main entrance analysis (11.25° per Pada), Brahmasthan centroid geometry, and subtle elemental balancing techniques.',
    descHi:
      '32-पद वास्तु पुरुष मंडल, डिग्री-आधारित मुख्य द्वार विश्लेषण (11.25° प्रति पद), ब्रह्मस्थान ज्यामिति और सूक्ष्म पंचतत्व संतुलन तकनीकों का गहन शास्त्रीय अध्ययन।',
    durationEn: '6 Weeks • Trigonometric Precision Lab',
    durationHi: '6 सप्ताह • डिग्री-आधारित अभ्यास',
    highlightsEn: [
      'All 32 Vastu Purusha Mandala Padas (N1–N8, E1–E8, S1–S8, W1–W8)',
      'Door width arc calculation (11.25° per Pada) & overlap percentages',
      'Geometric Brahmasthan centroid & extended/cut corner balancing',
      'Subtle elemental metals, lights & energized Samagri placement principles'
    ],
    highlightsHi: [
      '32-पद वास्तु पुरुष मंडल एवं सभी वैदिक देवताओं के गुणधर्म',
      'द्वार की चौड़ाई से 11.25° प्रति पद का सटीक प्रतिशत विश्लेषण',
      'ब्रह्मस्थान केंद्रक ज्यामिति व कटे/बढ़े कोनों का गणितीय संतुलन',
      'सूक्ष्म पंचतत्व धातु पट्टी व अभिमंत्रित सामग्री उपयोग के सिद्धांत'
    ],
    icon: DoorOpen
  },
  {
    level: 4,
    badgeEn: 'Level 4 • Professional Mastery',
    badgeHi: 'स्तर 4 • प्रोफेशनल प्रशिक्षण',
    titleEn: 'Level 4: Professional Vastu Course',
    titleHi: 'स्तर 4: प्रोफेशनल वास्तु पाठ्यक्रम (Professional Vastu Course)',
    descEn:
      'Comprehensive practitioner-level training covering complete floor-plan grid mapping, complex irregular plot diagnostics, multi-floor residential/commercial audits, and structured spatial reporting.',
    descHi:
      'संपूर्ण नक्शा ग्रिड मैपिंग, जटिल एवं अनियमित भूखंडों का विश्लेषण, बहु-मंज़िला आवासीय व व्यावसायिक भवनों के मूल्यांकन और व्यवस्थित वास्तु रिपोर्ट तैयार करने का पूर्ण प्रशिक्षण।',
    durationEn: '8 Weeks • 25 Real Blueprint Case Studies',
    durationHi: '8 सप्ताह • 25 वास्तविक नक्शा केस स्टडी',
    highlightsEn: [
      'True North scaled 16-zone floor plan & CAD gridding workflow',
      'Complex L-shape, cut-corner & multi-floor residential/office audits',
      'Commercial cabins, reception, cash locker & client-flow layout',
      'Authoring structured bilingual 15–20 page spatial audit dossiers'
    ],
    highlightsHi: [
      'स्केल्ड फ्लोर प्लान पर 16-ज़ोन ग्रिड मैपिंग व ट्रू नॉर्थ संरेखण',
      'जटिल L-आकार व बहु-मंज़िला मकान/ऑफिस का विस्तृत विश्लेषण',
      'कमर्शियल केबिन, रिसेप्शन, तिजोरी एवं कार्य-प्रवाह का वास्तु विन्यास',
      'व्यवस्थित द्विभाषी 15–20 पेज वास्तु मूल्यांकन रिपोर्ट लेखन'
    ],
    icon: Building2
  },
  {
    level: 5,
    badgeEn: 'Level 5 • Industrial Specialization',
    badgeHi: 'स्तर 5 • औद्योगिक विशेषज्ञता',
    titleEn: 'Level 5: Factory & Industrial Vastu Course',
    titleHi: 'स्तर 5: फ़ैक्टरी एवं इंडस्ट्रियल वास्तु पाठ्यक्रम',
    descEn:
      'Specialized industrial spatial planning covering factory layouts, heavy machinery zones, raw material & finished goods storage, boilers/transformers (Agni zone), administrative blocks, and workflow harmony.',
    descHi:
      'औद्योगिक इकाइयों व फ़ैक्टरी लेआउट, भारी मशीनरी क्षेत्र, कच्चे व तैयार माल के भंडारण, बॉयलर/ट्रांसफ़ॉर्मर (अग्नि क्षेत्र), प्रशासनिक भवन और सुचारू कार्यप्रवाह संतुलन का विशेष प्रशिक्षण।',
    durationEn: '8 Weeks • Industrial Plant Case Studies',
    durationHi: '8 सप्ताह • इंडस्ट्रियल प्लांट केस स्टडी',
    highlightsEn: [
      'Large-scale factory plot slopes, main cargo gates & security axis',
      'Heavy machinery load zoning (South / South-West / West)',
      'Boilers, furnaces, DG sets & electrical transformers (Agni SE zone)',
      'Raw material vs. dispatch inventory flow & admin office placement'
    ],
    highlightsHi: [
      'औद्योगिक भूखंड ढलान, मुख्य मालवाहक गेट व सुरक्षा कक्ष विन्यास',
      'भारी मशीनरी व उत्पादन लाइन का भार-संतुलन (दक्षिण / नैऋत्य / पश्चिम)',
      'बॉयलर, भट्टी, जनरेटर व ट्रांसफ़ॉर्मर (आग्नेय अग्नि क्षेत्र) संरेखण',
      'कच्चे व तैयार माल के गोदाम व प्रशासनिक ब्लॉक का सुचारू समन्वय'
    ],
    icon: Factory
  }
];

type CourseViewMode = 'bilingual' | 'en' | 'hi';

interface VedicVastuCoursesPanelProps {
  currentLang: Language;
  compact?: boolean;
}

export const VedicVastuCoursesPanel: React.FC<VedicVastuCoursesPanelProps> = ({
  currentLang,
  compact = false
}) => {
  const [viewMode, setViewMode] = useState<CourseViewMode>('bilingual');
  const isHi = viewMode === 'hi' || (viewMode === 'bilingual' && currentLang === 'hi');
  const showEn = viewMode === 'bilingual' || viewMode === 'en';
  const showHi = viewMode === 'bilingual' || viewMode === 'hi';

  const buildCourseWhatsAppUrl = (course: VedicCourseTier) => {
    const text = `Namaste Vedic Vastu Shastra Educator Desk at VastuVeda AI — Vedic Wisdom, I would like the detailed syllabus, batch schedule, and enrollment details for "${course.titleEn}" (${course.badgeEn}).`;
    return `https://wa.me/919039757766?text=${encodeURIComponent(text)}`;
  };

  return (
    <div id="vastu-courses" className={`space-y-5 text-left ${compact ? '' : 'scroll-mt-24'}`}>
      {/* Intro & Bilingual Toggle Strip */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-2 border-[#DEC07C] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-[#4A2E16] text-[#F3E5AB] shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8B4513]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>VastuVeda AI — Vedic Wisdom • Vedic Vastu Shastra Educator &amp; Researcher</span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-black text-[#4A2E16]">
              {isHi
                ? '5-स्तरीय वैदिक वास्तु शास्त्र शैक्षणिक पाठ्यक्रम'
                : '5-Tier Vedic Vastu Shastra Educational Curriculum'}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#3B2410]">
              {isHi
                ? 'बुनियादी गृह-संतुलन से लेकर 32-पद व इंडस्ट्रियल फ़ैक्टरी वास्तु तक संरचित प्रशिक्षण।'
                : 'Progressive learning from foundational spatial harmony to 32-Pada Mandala & Industrial Factory planning.'}
            </p>
          </div>
        </div>

        {/* Clean Toggle: Both / English / हिंदी */}
        <div
          role="group"
          aria-label="Course Language View"
          className="inline-flex items-center bg-[#FFFDF8] p-1 rounded-2xl border border-[#DEC07C] shadow-xs shrink-0 self-start md:self-center"
        >
          {(
            [
              { id: 'bilingual', label: 'EN + हिंदी' },
              { id: 'en', label: 'English' },
              { id: 'hi', label: 'हिंदी' }
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setViewMode(opt.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                viewMode === opt.id
                  ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] border border-[#B88628] shadow-xs'
                  : 'text-[#4A2E16] hover:bg-[#FAF0D7]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Course Cards Grid */}
      <div className="grid grid-cols-1 gap-4">
        {VEDIC_VASTU_COURSES.map((course) => {
          const Icon = course.icon;
          const highlightsList = viewMode === 'hi' ? course.highlightsHi : course.highlightsEn;

          return (
            <article
              key={course.level}
              className="p-4 sm:p-6 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] hover:border-[#B88628] shadow-sm hover:shadow-md transition-all space-y-4"
            >
              {/* Card Top Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DEC07C]/60">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-[#FAF0D7] border border-[#DEC07C] text-[#4A2E16]">
                    <Icon className="w-5 h-5 text-[#B88628]" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#4A2E16] text-[#F3E5AB] text-[11px] font-extrabold tracking-wide">
                    {showHi && !showEn
                      ? course.badgeHi
                      : showEn && !showHi
                      ? course.badgeEn
                      : `${course.badgeEn} • ${course.badgeHi}`}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0D7] border border-[#DEC07C] text-xs font-bold text-[#8B4513]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{viewMode === 'hi' ? course.durationHi : course.durationEn}</span>
                </span>
              </div>

              {/* Bilingual Course Title */}
              <div className="space-y-1">
                {showEn && (
                  <h3 className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]">
                    {course.titleEn}
                  </h3>
                )}
                {showHi && (
                  <h4
                    className={`font-serif font-extrabold ${
                      showEn ? 'text-sm sm:text-base text-[#8B4513]' : 'text-lg sm:text-xl text-[#4A2E16]'
                    }`}
                  >
                    {course.titleHi}
                  </h4>
                )}
              </div>

              {/* Bilingual Descriptions */}
              <div className="space-y-2.5">
                {showEn && (
                  <p className="text-xs sm:text-sm text-[#3B2410] leading-relaxed font-medium">
                    {course.descEn}
                  </p>
                )}
                {showHi && (
                  <p className="text-xs sm:text-sm text-[#4A2E16] leading-relaxed font-medium p-3 rounded-2xl bg-[#FAF0D7]/55 border border-[#DEC07C]/70">
                    {course.descHi}
                  </p>
                )}
              </div>

              {/* Key Syllabus Highlights */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8B4513]">
                  {viewMode === 'hi' ? 'प्रमुख पाठ्यक्रम बिंदु (Key Syllabus):' : 'Key Syllabus Highlights:'}
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {highlightsList.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-[#3B2410] bg-[#FDFBF5] p-2.5 rounded-xl border border-[#DEC07C]/60"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>
                        {point}
                        {viewMode === 'bilingual' && (
                          <span className="block text-[11px] text-[#8B4513] mt-0.5">
                            {course.highlightsHi[idx]}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Direct WhatsApp Syllabus & Enrollment Button */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-bold text-[#8B4513]">
                  {viewMode === 'hi'
                    ? 'वैदिक विज़डम — शुद्ध वैदिक वास्तु शोध व शिक्षण डेस्क'
                    : 'VastuVeda AI — Vedic Wisdom • Vedic Vastu Shastra Educator'}
                </span>

                <a
                  href={buildCourseWhatsAppUrl(course)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {viewMode === 'hi'
                      ? 'पाठ्यक्रम विवरण व प्रवेश हेतु पूछें (WhatsApp)'
                      : 'Request Syllabus & Details (WhatsApp)'}
                  </span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
