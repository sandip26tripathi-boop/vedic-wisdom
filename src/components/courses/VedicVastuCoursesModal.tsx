import React from 'react';
import { X, GraduationCap, Compass, Layers, ShieldCheck, MessageCircle, CheckCircle2 } from 'lucide-react';
import { Language } from '../../types/index.ts';

interface VedicVastuCoursesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
}

const VASTU_CURRICULUM = [
  {
    levelEn: 'Module 1 • Foundation',
    levelHi: 'मॉड्यूल 1 • आधारभूत पाठ्यक्रम',
    titleEn: 'Panchtatva & 16-Zone Vedic Vastu Architecture',
    titleHi: 'पंचतत्व एवं 16-ज़ोन वैदिक वास्तु शास्त्र',
    durationEn: '6 Weeks • Live + Self-Paced Diagrams',
    durationHi: '6 सप्ताह • लाइव + सचित्र अध्ययन',
    pointsEn: [
      'True North calibration, magnetic declination & Brahmasthan geometry',
      '5-Element cycle (Water, Air, Fire, Earth, Space) across 16 zones',
      'Color, metal strip & element balancing without structural demolition'
    ],
    pointsHi: [
      'सटीक उत्तर दिशा मापन, केंद्रक (ब्रह्मस्थान) और प्लॉट ज्यामिति',
      '16 ज़ोन में जल, वायु, अग्नि, पृथ्वी व आकाश तत्वों का संतुलन',
      'बिना तोड़-फोड़ रंग, धातु एवं तत्व संतुलन की शास्त्रीय विधियां'
    ]
  },
  {
    levelEn: 'Module 2 • Advanced Precision',
    levelHi: 'मॉड्यूल 2 • उन्नत द्वार एवं पद विज्ञान',
    titleEn: '32-Pada Vastu Purusha Mandala Mastery',
    titleHi: '32-पद वास्तु पुरुष मंडल एवं मुख्य द्वार विश्लेषण',
    durationEn: '4 Weeks • Trigonometric & CAD Lab',
    durationHi: '4 सप्ताह • कोणीय गणना अभ्यास',
    pointsEn: [
      'N1–N8, E1–E8, S1–S8, W1–W8 Vedic deity attributes & benefits/losses',
      'Calculating door angular spread across 1, 2, or 3 touched Padas',
      'Remedial harmonization via verified Abhimantrit Vastu Samagri'
    ],
    pointsHi: [
      '32 वैदिक देवताओं के गुणधर्म एवं लाभदायक बनाम हानिकारक पदों की पहचान',
      'द्वार की चौड़ाई के आधार पर 1, 2 या 3 पदों पर प्रतिशत प्रभाव गणना',
      'शास्त्रोक्त अभिमंत्रित वास्तु सामग्री द्वारा दिशात्मक सामंजस्य'
    ]
  },
  {
    levelEn: 'Module 3 • Applied Residential & Commercial',
    levelHi: 'मॉड्यूल 3 • आवासीय व व्यावसायिक प्रयोगात्मक अध्ययन',
    titleEn: 'Home, Office, Factory & Plot Spatial Diagnostics',
    titleHi: 'मकान, ऑफिस, फैक्ट्री और प्लॉट वास्तु मूल्यांकन',
    durationEn: '6 Weeks • 25 Real Floor Plan Case Studies',
    durationHi: '6 सप्ताह • 25 वास्तविक फ्लोर प्लान केस स्टडी',
    pointsEn: [
      'Gridding Irregular, L-Shape, Triangular & Circular floor plans',
      'Kitchen, Master Bedroom, Sanctuary, Locker, Water Sump & Entrance placement',
      'Preparing international-grade bilingual Vastu assessment dossiers'
    ],
    pointsHi: [
      'आयात, L-आकार, त्रिकोणीय व गोलाकार नक्शों पर 16-ज़ोन ग्रिड मैपिंग',
      'रसोई, शयनकक्ष, पूजा स्थल, तिजोरी, जल टैंक एवं द्वार विन्यास',
      'अंतर्राष्ट्रीय स्तर की द्विभाषी वास्तु मूल्यांकन रिपोर्ट तैयार करना'
    ]
  }
];

export const VedicVastuCoursesModal: React.FC<VedicVastuCoursesModalProps> = ({
  isOpen,
  onClose,
  currentLang
}) => {
  const isHi = currentLang === 'hi';
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#3B2410]/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="vastu-courses-modal-title"
        className="w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-3xl bg-[#FDFBF5] border-2 border-[#C89632] shadow-2xl flex flex-col text-[#3B2410]"
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#4A2E16] text-[#F3E5AB]">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 id="vastu-courses-modal-title" className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]">
                {isHi ? 'वैदिक वास्तु शास्त्र पाठ्यक्रम (Educational Curriculum)' : 'Vedic Vastu Shastra Courses (Curriculum)'}
              </h2>
              <p className="text-xs font-semibold text-[#8B4513]">
                VastuVeda AI — Vedic Wisdom • {isHi ? '100% शुद्ध वैदिक वास्तु शिक्षा' : 'Pure Classical Spatial Architecture Curriculum'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Courses Modal"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="p-4 rounded-2xl bg-[#FAF0D7] border border-[#DEC07C] flex items-start gap-3 text-xs sm:text-sm">
            <Compass className="w-5 h-5 text-[#B88628] shrink-0 mt-0.5" />
            <p className="font-medium text-[#4A2E16]">
              {isHi
                ? 'यह शैक्षणिक पाठ्यक्रम पूर्णतः शुद्ध वैदिक वास्तु शास्त्र (16-ज़ोन पंचतत्व, 32-पद वास्तु पुरुष मंडल एवं बिना तोड़-फोड़ संतुलन) पर केंद्रित है।'
                : 'Our educational curriculum focuses exclusively on Pure Vedic Vastu Shastra—16-Zone Panchtatva geometry, 32-Pada Vastu Purusha Mandala mathematics, and zero-demolition harmony.'}
            </p>
          </div>

          {VASTU_CURRICULUM.map((mod, idx) => (
            <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF8] border-2 border-[#DEC07C] space-y-2.5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#4A2E16] text-[#F3E5AB] text-[11px] font-bold">
                  {isHi ? mod.levelHi : mod.levelEn}
                </span>
                <span className="text-xs font-bold text-[#8B4513] flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{isHi ? mod.durationHi : mod.durationEn}</span>
                </span>
              </div>

              <h3 className="font-serif text-base sm:text-lg font-extrabold text-[#4A2E16]">
                {isHi ? mod.titleHi : mod.titleEn}
              </h3>

              <ul className="space-y-1.5 pt-1">
                {(isHi ? mod.pointsHi : mod.pointsEn).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#3B2410]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="px-5 py-3.5 bg-[#FAF0D7] border-t border-[#DEC07C] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A2E16]">
            <ShieldCheck className="w-4 h-4 text-[#B88628]" />
            <span>{isHi ? 'प्रवेश व पाठ्यक्रम जानकारी हेतु संपर्क करें:' : 'Curriculum Inquiry Desk:'}</span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="https://wa.me/919039757766?text=Namaste%20Vedic%20Wisdom%2C%20I%20would%20like%20details%20about%20the%20Vedic%20Vastu%20Shastra%20Courses%20curriculum."
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp +91 9039757766</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] text-xs font-bold cursor-pointer"
            >
              {isHi ? 'बंद करें' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
