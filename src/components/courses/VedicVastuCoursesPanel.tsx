import React, { useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Award,
  Sparkles,
  CheckCircle2,
  MessageCircle,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { Language } from '../../types/index.ts';

export interface VastuCourseTier {
  id: string;
  tierNumber: number;
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  highlightsEn: string[];
  highlightsHi: string[];
}

export const VEDIC_VASTU_COURSES: VastuCourseTier[] = [
  {
    id: 'basic-vastu',
    tierNumber: 1,
    badgeEn: 'Level 1 • Foundation',
    badgeHi: 'स्तर 1 • आधारभूत',
    titleEn: 'Basic Vastu Course',
    titleHi: 'बेसिक वास्तु पाठ्यक्रम',
    descEn:
      'Learn the timeless fundamentals of Vedic Vastu Shastra, 8 & 16 directional energy zones, Panchtatva (Five Elements), and practical home balance.',
    descHi:
      'वैदिक वास्तु शास्त्र के मूलभूत सिद्धांत, 8 और 16 दिशाओं की ऊर्जा, पंचतत्व संतुलन और घर के लिए व्यावहारिक वास्तु नियम सीखें।',
    highlightsEn: [
      'Panchtatva (Water, Air, Fire, Earth, Space) fundamentals',
      'Accurate True North compass reading & Brahmasthan marking',
      'Room-by-room residential harmony checklist'
    ],
    highlightsHi: [
      'पंचतत्व (जल, वायु, अग्नि, पृथ्वी, आकाश) के मूल सिद्धांत',
      'सटीक उत्तर दिशा कंपास मापन व ब्रह्मस्थान निर्धारण',
      'कमरे-दर-कमरे आवासीय वास्तु संतुलन विधि'
    ]
  },
  {
    id: 'intermediate-vastu',
    tierNumber: 2,
    badgeEn: 'Level 2 • Practitioner',
    badgeHi: 'स्तर 2 • अभ्यास स्तर',
    titleEn: 'Intermediate Vastu Course',
    titleHi: 'मध्यम वास्तु पाठ्यक्रम',
    descEn:
      'Master 32-Pada Vastu Purusha Mandala entrances, plot shape geometry, corner cuts/extensions, and zero-demolition color & elemental balancing.',
    descHi:
      '32-पद वास्तु पुरुष मंडल मुख्य द्वार विश्लेषण, भूखंड ज्यामिति, कटे/बढ़े कोनों का प्रभाव और बिना तोड़फोड़ रंग व तत्व संतुलन में दक्षता पाएं।',
    highlightsEn: [
      'Complete 32-Pada Main Entrance diagnostics (N1–W8)',
      'Plot shapes, L-shape/T-shape centroid & Brahmasthan analysis',
      'Non-demolition color, lighting & directional remedies'
    ],
    highlightsHi: [
      'संपूर्ण 32-पद मुख्य द्वार विश्लेषण (N1–W8)',
      'भूखंड आकृति, कटे/बढ़े कोने एवं ब्रह्मस्थान ज्यामिति गणना',
      'बिना तोड़फोड़ रंग, प्रकाश एवं दिशात्मक संतुलन तकनीक'
    ]
  },
  {
    id: 'advance-vastu',
    tierNumber: 3,
    badgeEn: 'Level 3 • Advanced',
    badgeHi: 'स्तर 3 • उन्नत स्तर',
    titleEn: 'Advance Vastu Course',
    titleHi: 'उन्नत वास्तु पाठ्यक्रम',
    descEn:
      'Dive deep into 16-Zone energy profiling, Devta fields, commercial/industrial space diagnostics, and structured floor plan zoning.',
    descHi:
      '16-ज़ोन ऊर्जा विश्लेषण, देवता क्षेत्र, व्यावसायिक व औद्योगिक वास्तु जांच तथा फ्लोर प्लान ग्रिड मैपिंग का गहन अध्ययन करें।',
    highlightsEn: [
      '16-Zone attributes & 45 Devta energy field fundamentals',
      'Office, shop, clinic & industrial Vastu balancing frameworks',
      'Scaled floor plan gridding & centroid alignment'
    ],
    highlightsHi: [
      '16-ज़ोन गुणधर्म एवं 45 देवता ऊर्जा क्षेत्र का गहरा ज्ञान',
      'ऑफिस, दुकान, क्लिनिक व फैक्ट्री वास्तु संतुलन प्रणाली',
      'फ्लोर प्लान ग्रिडिंग व ब्रह्मस्थान संरेखण तकनीक'
    ]
  },
  {
    id: 'professional-vastu',
    tierNumber: 4,
    badgeEn: 'Level 4 • Mastery',
    badgeHi: 'स्तर 4 • विशेषज्ञ स्तर',
    titleEn: 'Professional Vastu Course',
    titleHi: 'व्यावसायिक वास्तु पाठ्यक्रम',
    descEn:
      'Comprehensive training for independent Vastu practitioners covering complete site audits, multi-page report preparation, and ethical zero-demolition case studies.',
    descHi:
      'स्वतंत्र वास्तु विशेषज्ञ बनने हेतु संपूर्ण प्रशिक्षण — साइट ऑडिट, विस्तृत रिपोर्ट निर्माण और बिना तोड़फोड़ वास्तविक केस स्टडी विश्लेषण।',
    highlightsEn: [
      'End-to-end residential, commercial & factory audit workflow',
      'Preparing authoritative 16-Zone & 32-Pada client dossiers',
      'Real-world case studies with non-structural remedies'
    ],
    highlightsHi: [
      'आवासीय, व्यावसायिक व औद्योगिक साइट ऑडिट की संपूर्ण प्रक्रिया',
      'प्रभावी 16-ज़ोन व 32-पद वास्तु रिपोर्ट तैयार करना',
      'वास्तविक केस स्टडी और बिना तोड़फोड़ समाधान पद्धति'
    ]
  },
  {
    id: 'astro-vastu',
    tierNumber: 5,
    badgeEn: 'Level 5 • Specialized',
    badgeHi: 'स्तर 5 • विशिष्ट संकाय',
    titleEn: 'Astro Vastu Course',
    titleHi: 'एस्ट्रो वास्तु पाठ्यक्रम',
    descEn:
      'Unite planetary directions and natal house significators with 16-Zone Vastu Shastra to align spaces harmoniously with individual energy cycles.',
    descHi:
      'जन्म कुंडली के ग्रहों व भावों को 16-ज़ोन वास्तु शास्त्र के साथ जोड़कर व्यक्ति-विशेष के अनुकूल स्थानिक ऊर्जा संतुलन करना सीखें।',
    highlightsEn: [
      'Mapping 12 astrological houses & planets onto 16 Vastu zones',
      'Personalized direction remedies aligned with planetary periods',
      'Integrated Vedic Astrology & Zero-Demolition Vastu synthesis'
    ],
    highlightsHi: [
      '12 भावों व नवग्रहों का 16 वास्तु ज़ोन से सटीक समन्वय',
      'दशा और ग्रह स्थिति के अनुसार व्यक्तिगत दिशात्मक उपाय',
      'वैदिक ज्योतिष और बिना तोड़फोड़ वास्तु का समग्र अनुप्रयोग'
    ]
  }
];

interface VedicVastuCoursesPanelProps {
  currentLang: Language;
  compact?: boolean;
}

export const VedicVastuCoursesPanel: React.FC<VedicVastuCoursesPanelProps> = ({
  currentLang,
  compact = false
}) => {
  const isHi = currentLang === 'hi';
  const [expandedId, setExpandedId] = useState<string | null>(VEDIC_VASTU_COURSES[0].id);

  const buildWhatsAppUrl = (course: VastuCourseTier) => {
    const msg = isHi
      ? `नमस्ते वैदिक विज़डम विशेषज्ञ डेस्क, मैं "${course.titleHi}" (स्तर ${course.tierNumber}) के पाठ्यक्रम, बैच समय और प्रवेश प्रक्रिया की जानकारी प्राप्त करना चाहता/चाहती हूँ।`
      : `Namaste Vedic Wisdom Specialist Desk, I am interested in enrolling in "${course.titleEn}" (Level ${course.tierNumber}). Please share the syllabus, batch schedule, and admission details.`;
    return `https://wa.me/919039757766?text=${encodeURIComponent(msg)}`;
  };

  return (
    <section
      id="vastu-courses"
      aria-label={isHi ? 'वैदिक वास्तु शास्त्र पाठ्यक्रम' : 'Vedic Vastu Shastra Courses'}
      className={compact ? 'space-y-4' : 'space-y-6'}
    >
      {/* Header Banner */}
      <div className="p-5 sm:p-7 rounded-3xl bg-gradient-to-br from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-2 border-[#DEC07C] shadow-[0_8px_24px_rgba(198,139,44,0.14)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFDF8] border border-[#DEC07C] text-xs font-bold text-[#4A2E16]">
              <GraduationCap className="w-4 h-4 text-[#B88628]" />
              <span>
                {isHi
                  ? 'वास्तुवेद एआई — वैदिक विज़डम • वैदिक वास्तु शास्त्र शिक्षण एवं शोध'
                  : 'VastuVeda AI — Vedic Wisdom • Vedic Vastu Shastra Education & Research'}
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#4A2E16]">
              {isHi
                ? 'वैदिक वास्तु शास्त्र प्रशिक्षण पाठ्यक्रम'
                : 'Authentic Vedic Vastu Shastra Courses'}
            </h2>

            <p className="text-sm sm:text-base text-[#3B2410] max-w-2xl leading-relaxed">
              {isHi
                ? 'आधारभूत स्तर से व्यावसायिक और एस्ट्रो वास्तु तक 5-स्तरीय व्यवस्थित पाठ्यक्रम — 100% बिना तोड़फोड़, तार्किक एवं प्रामाणिक वैदिक पद्धति पर आधारित।'
                : 'Structured 5-tier Vedic Vastu curriculum from Foundation to Professional and Astro Vastu — grounded in 100% zero-demolition, logical classical principles.'}
            </p>
          </div>
        </div>
      </div>

      {/* 5-Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {VEDIC_VASTU_COURSES.map((course) => {
          const isExpanded = expandedId === course.id;
          return (
            <article
              key={course.id}
              className="flex flex-col justify-between p-5 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] hover:border-[#B88628] shadow-[0_6px_20px_rgba(198,139,44,0.10)] transition-all space-y-4"
            >
              <div className="space-y-3">
                {/* Tier Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0D7] border border-[#DEC07C] text-[11px] font-extrabold text-[#4A2E16]">
                    <Award className="w-3.5 h-3.5 text-[#B88628]" />
                    <span>{isHi ? course.badgeHi : course.badgeEn}</span>
                  </span>
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#E5B95C] to-[#D4A23E] text-[#38210D] font-black text-sm flex items-center justify-center shadow-xs">
                    0{course.tierNumber}
                  </span>
                </div>

                {/* Course Title */}
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16] leading-snug">
                    {isHi ? course.titleHi : course.titleEn}
                  </h3>
                </div>

                {/* Course Description */}
                <p className="text-xs sm:text-sm text-[#3B2410] leading-relaxed">
                  {isHi ? course.descHi : course.descEn}
                </p>

                {/* Curriculum Highlights Toggle */}
                <div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : course.id)}
                    className="text-xs font-extrabold text-[#B88628] hover:text-[#4A2E16] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {isExpanded
                        ? isHi
                          ? 'मुख्य विषय छिपाएं ▲'
                          : 'Hide Key Syllabus ▲'
                        : isHi
                        ? 'मुख्य विषय देखें ▼'
                        : 'View Key Syllabus ▼'}
                    </span>
                  </button>

                  {isExpanded && (
                    <ul className="mt-2.5 space-y-1.5 p-3 rounded-2xl bg-[#FAF0D7]/70 border border-[#DEC07C]/70 text-xs text-[#3B2410]">
                      {(isHi ? course.highlightsHi : course.highlightsEn).map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1B6B50] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Enroll / Inquiry CTA */}
              <div className="pt-2 border-t border-[#DEC07C]/60">
                <a
                  href={buildWhatsAppUrl(course)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] hover:opacity-95 border border-[#B88628] text-[#38210D] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-[#38210D]" />
                  <span>
                    {isHi ? 'प्रवेश एवं पाठ्यक्रम जानकारी पाएं' : 'Inquire / Enroll via WhatsApp'}
                  </span>
                </a>
              </div>
            </article>
          );
        })}

        {/* Guarantee / Certification Highlight Card */}
        <div className="flex flex-col justify-between p-5 rounded-3xl bg-gradient-to-br from-[#FAF0D7] to-[#EFE0C2] border-2 border-[#B88628] shadow-md space-y-4">
          <div className="space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-[#B88628]" />
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]">
              {isHi
                ? '100% बिना तोड़फोड़ वैदिक दृष्टिकोण'
                : '100% Zero-Demolition Vedic Approach'}
            </h3>
            <p className="text-xs sm:text-sm text-[#3B2410] leading-relaxed">
              {isHi
                ? 'सभी पाठ्यक्रमों में व्यावहारिक केस स्टडी, 32-पद प्रवेश मूल्यांकन, 16-ज़ोन पंचतत्व संतुलन और वैदिक विज़डम विशेषज्ञ डेस्क द्वारा सीधा मार्गदर्शन सम्मिलित है।'
                : 'Every level includes practical floor plan case studies, 32-Pada threshold precision, 16-Zone Panchtatva mastery, and direct guidance from the Vedic Wisdom Specialist Desk.'}
            </p>
          </div>
          <div className="space-y-2 text-xs font-bold text-[#4A2E16]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1B6B50]" />
              <span>{isHi ? 'वैदिक विज़डम पाठ्यक्रम प्रमाण-पत्र' : 'Vedic Wisdom Course Certificate'}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#B88628]" />
              <span>
                {isHi ? 'हिन्दी एवं अंग्रेज़ी अध्ययन सामग्री उपलब्ध' : 'English & Hindi Study Material Included'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
