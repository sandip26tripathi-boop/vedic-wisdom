import React, { useState } from 'react';
import { 
  Sparkles, 
  UploadCloud, 
  Grid, 
  Compass, 
  Calendar, 
  UserCheck, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Lock,
  Layers,
  Send,
  PhoneCall
} from 'lucide-react';
import { Language } from '../../types';

interface ProFeaturesShowcaseProps {
  currentLang: Language;
  onOpenBooking?: (service?: string) => void;
}

export const ProFeaturesShowcase: React.FC<ProFeaturesShowcaseProps> = ({
  currentLang,
  onOpenBooking
}) => {
  const isHi = currentLang === 'hi';

  const [waitlistInput, setWaitlistInput] = useState('');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [waitlistMessage, setWaitlistMessage] = useState('');

  const handleJoinWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistInput.trim()) return;

    setWaitlistStatus('loading');
    setTimeout(() => {
      try {
        const stored = JSON.parse(localStorage.getItem('vw_pro_waitlist') || '[]');
        stored.push({
          contact: waitlistInput.trim(),
          date: new Date().toISOString()
        });
        localStorage.setItem('vw_pro_waitlist', JSON.stringify(stored));
      } catch {
        // ignore
      }

      setWaitlistStatus('success');
      setWaitlistMessage(
        isHi
          ? 'बधाई हो! आप वैदिक विजडम प्रो वीआईपी प्रतीक्षा सूची में शामिल हो चुके हैं। लॉन्च होते ही आपको सबसे पहले सूचित किया जाएगा।'
          : 'Congratulations! You are confirmed on the Vedic Wisdom Pro VIP waitlist. We will notify you first upon early access release.'
      );
      setWaitlistInput('');
    }, 600);
  };

  const proFeatures = [
    {
      id: 'floorplan-scanner',
      titleEn: 'AI Floor Plan Upload & Auto-Scanner',
      titleHi: 'एआई फ्लोर प्लान अपलोड एवं ऑटो-स्कैनर',
      badgeEn: 'PRO MODULE',
      badgeHi: 'प्रो मॉड्यूल',
      icon: UploadCloud,
      statusEn: 'Coming Soon',
      statusHi: 'शीघ्र उपलब्ध',
      descriptionEn: 'Upload CAD, PDF, or smartphone photos of your floor plan. The AI engine automatically detects perimeter walls, calculates the mathematical Brahmasthan centroid, and maps 16 directional zones with energy heatmaps.',
      descriptionHi: 'अपने घर का सीएडी (CAD), पीडीएफ या हाथ से बना नक्शा अपलोड करें। एआई तकनीक दीवारों को पहचानकर ब्रह्मस्थान केंद्र निकालेगी और 16 दिशाओं का ऊर्जा विश्लेषण स्वतः प्रस्तुत करेगी।'
    },
    {
      id: 'devta-mandal',
      titleEn: '45 Devta Mandal & 32 Entrance Deep Grid',
      titleHi: '45 देवता मंडल एवं 32 मुख्य द्वार ग्रिड',
      badgeEn: 'DEEP PRECISION',
      badgeHi: 'गहन शास्त्रीय ग्रिड',
      icon: Grid,
      statusEn: 'Coming Soon',
      statusHi: 'शीघ्र उपलब्ध',
      descriptionEn: 'Explore the classical 81-pada Vastu Purusha Mandala mapping 45 divine energy fields (Aryama, Vivasvan, Mitra, etc.) and 32 exact doorway nakshatra alignments for commercial and high-end residential estates.',
      descriptionHi: 'प्राचीन 81-पद वास्तु पुरुष मंडल के 45 देव ऊर्जा क्षेत्रों (अर्यमा, विवस्वान, मित्र आदि) और 32 प्रवेश द्वार अनुपातों का सटीक गणितीय विश्लेषण, जो बड़े बंगलों व उद्योगों के लिए आदर्श है।'
    },
    {
      id: 'astro-sync',
      titleEn: 'Astro-Vastu Horoscope & Dasha Sync',
      titleHi: 'एस्ट्रो-वास्तु कुंडली एवं दशा सिंक्रनाइज़ेशन',
      badgeEn: 'KP PRECISION',
      badgeHi: 'केपी ज्योतिष मिलान',
      icon: Sparkles,
      statusEn: 'Coming Soon',
      statusHi: 'शीघ्र उपलब्ध',
      descriptionEn: 'Synchronize your individual natal chart (Kundli), KP sub-sub lords, and active planetary Vimshottari Dashas with your property\'s spatial direction vectors for tailored personal wealth and harmony.',
      descriptionHi: 'अपनी जन्मकुंडली, केपी सब-सब लॉर्ड्स एवं चालू विंशोत्तरी दशाओं को घर की दिशाओं के साथ जोड़ें। जानिए किस ग्रह की दिशा आपके लिए सर्वाधिक धन व सफलता उत्पन्न करती है।'
    },
    {
      id: 'consultation',
      titleEn: '1-on-1 Consultation with Sandeep K. Tripathi',
      titleHi: 'संदीप के. त्रिपाठी के साथ 1-on-1 परामर्श',
      badgeEn: 'VIP ADVISORY',
      badgeHi: 'व्यक्तिगत परामर्श',
      icon: UserCheck,
      statusEn: 'Available Now',
      statusHi: 'उपलब्ध है',
      isLive: true,
      descriptionEn: 'Direct personal consultation with Sandeep K. Tripathi (M.Sc. Mathematics, Astro-Vastu Researcher & Business Consultant) for industrial factories, luxury residences, and non-demolition energy rectifications.',
      descriptionHi: 'संदीप के. त्रिपाठी (एम.एससी. गणित, एस्ट्रो-वास्तु शोधकर्ता एवं व्यापार सलाहकार) के साथ व्यक्तिगत सत्र बुक करें। फैक्ट्रियों, फ्लैटों व कोठियों के लिए बिना-तोड़फोड़ संपूर्ण योजना।'
    }
  ];

  return (
    <section id="pro-features" className="py-14 sm:py-24 bg-[#FAF6F0] dark:bg-[#150B0E] border-t border-[#EAE0D2] dark:border-[#38161D] transition-colors duration-300">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#4A0E17]/10 dark:bg-[#D4AF37]/15 border border-[#4A0E17]/20 dark:border-[#D4AF37]/30 text-xs font-bold text-[#4A0E17] dark:text-[#F3E5AB]">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{isHi ? 'वैदिक विजडम प्रो — उन्नत वास्तु तकनीक' : 'Vedic Wisdom Pro — Advanced Architecture'}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl font-extrabold text-[#4A0E17] dark:text-white tracking-tight">
            {isHi ? 'उन्नत शास्त्रीय सूक्ष्मता एवं एआई वास्तु' : 'Deep Mathematical & Astronomical Precision'}
          </h2>

          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
            {isHi
              ? 'आर्किटेक्ट्स, बिल्डर्स और सूक्ष्म विश्लेषण चाहने वाले गृहस्वामियों के लिए। मुख्य ऐप को सहज रखते हुए, हमारी उन्नत प्रणालियाँ शीघ्र प्रो संस्करण में उपलब्ध होंगी।'
              : 'Designed for architects, business owners, and seekers wanting deep dimensional analysis. While everyday homeowners enjoy our 2-minute checker, explore our advanced pro capabilities below.'}
          </p>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {proFeatures.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className={`p-6 sm:p-7 rounded-3xl border-2 transition-all duration-300 flex flex-col justify-between ${
                  feat.isLive
                    ? 'bg-gradient-to-br from-white to-[#FDF8F3] dark:from-[#201015] dark:to-[#180C10] border-[#D4AF37] shadow-xl hover:shadow-2xl'
                    : 'bg-white/80 dark:bg-[#1A0E12]/80 border-[#EAE0D2] dark:border-[#38161D] shadow-sm hover:shadow-md'
                }`}
              >
                <div className="space-y-4">
                  
                  {/* Top Badges */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2.5 rounded-2xl ${
                        feat.isLive 
                          ? 'bg-[#4A0E17] text-[#D4AF37]' 
                          : 'bg-[#4A0E17]/10 dark:bg-[#D4AF37]/15 text-[#4A0E17] dark:text-[#E0A96D]'
                      }`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#FAF6F0] dark:bg-[#251016] text-[#4A0E17] dark:text-[#E0A96D] border border-[#EAE0D2] dark:border-[#4A1821]">
                        {isHi ? feat.badgeHi : feat.badgeEn}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1 text-xs font-semibold">
                      {feat.isLive ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800">
                          {isHi ? feat.statusHi : feat.statusEn}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border border-stone-200 dark:border-stone-700">
                          {isHi ? feat.statusHi : feat.statusEn}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-white">
                      {isHi ? feat.titleHi : feat.titleEn}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                      {isHi ? feat.descriptionHi : feat.descriptionEn}
                    </p>
                  </div>

                </div>

                {/* Bottom Action */}
                <div className="pt-6 mt-6 border-t border-[#EAE0D2]/70 dark:border-[#38161D]">
                  {feat.isLive ? (
                    <button
                      type="button"
                      onClick={() => onOpenBooking ? onOpenBooking('consultation') : window.open('https://wa.me/919039757766', '_blank')}
                      className="w-full py-3 rounded-xl bg-[#4A0E17] hover:bg-[#60131F] text-[#FAF6F0] text-xs sm:text-sm font-bold shadow-md hover:shadow-lg flex items-center justify-center space-x-2 cursor-pointer transition-all border border-[#D4AF37]/50"
                    >
                      <PhoneCall className="w-4 h-4 text-[#D4AF37]" />
                      <span>{isHi ? 'अपॉइंटमेंट बुक करें (+91 9039757766)' : 'Book 1-on-1 Session with Sandeep K. Tripathi'}</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                      <span className="flex items-center space-x-1">
                        <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{isHi ? 'प्रो टियर में अनलॉक होगा' : 'Unlocks in Pro Tier'}</span>
                      </span>
                      <a
                        href="#pro-waitlist"
                        className="text-[#4A0E17] dark:text-[#E0A96D] font-bold hover:underline"
                      >
                        {isHi ? 'प्रतीक्षा सूची जुड़ें →' : 'Join Waitlist →'}
                      </a>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>

        {/* Priority Waitlist Lead Magnet Card */}
        <div id="pro-waitlist" className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#4A0E17] via-[#5A111C] to-[#360910] text-[#FAF6F0] border-2 border-[#D4AF37]/50 shadow-2xl relative overflow-hidden">
          
          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
            
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-bold text-[#F3E5AB]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{isHi ? 'वीआईपी प्राथमिकता प्रतीक्षा सूची' : 'VIP Priority Waitlist'}</span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">
              {isHi
                ? 'वैदिक विजडम प्रो में शीघ्र अर्ली-एक्सेस पाएं'
                : 'Get Early VIP Access to Vedic Wisdom Pro'}
            </h3>

            <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
              {isHi
                ? 'अपना ईमेल अथवा व्हाट्सएप नंबर दर्ज करें। प्रो फीचर्स के सार्वजनिक लॉन्च पर आपको विशेष अर्ली-बर्ड छूट एवं मुफ्त एस्ट्रो-वास्तु चेकलिस्ट प्रदान की जाएगी।'
                : 'Enter your email or WhatsApp number. When our AI Floor Plan Scanner & 45-Devta Grid go live, you will receive exclusive early access and a complimentary spatial blueprint.'}
            </p>

            {waitlistStatus === 'success' ? (
              <div className="p-4 rounded-2xl bg-white/10 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm flex items-center justify-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{waitlistMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleJoinWaitlist} className="flex flex-col sm:flex-row gap-3 pt-2">
                <input
                  type="text"
                  required
                  value={waitlistInput}
                  onChange={(e) => setWaitlistInput(e.target.value)}
                  placeholder={isHi ? 'आपका ईमेल अथवा व्हाट्सएप नंबर (+91...)' : 'Enter your email or WhatsApp number'}
                  className="flex-1 px-4 py-3.5 rounded-xl bg-white/95 text-stone-900 placeholder-stone-500 text-xs sm:text-sm border-2 border-[#D4AF37]/40 focus:outline-hidden focus:ring-2 focus:ring-[#D4AF37]"
                />
                <button
                  type="submit"
                  disabled={waitlistStatus === 'loading'}
                  className="px-6 py-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#B48F28] text-stone-950 font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center space-x-2 cursor-pointer transition-all hover:scale-105 shrink-0"
                >
                  <Send className="w-4 h-4 text-stone-950" />
                  <span>
                    {waitlistStatus === 'loading'
                      ? (isHi ? 'दर्ज हो रहा है...' : 'Joining...')
                      : (isHi ? 'प्रतीक्षा सूची में शामिल हों' : 'Join Priority Waitlist')}
                  </span>
                </button>
              </form>
            )}

            <p className="text-[11px] text-stone-300">
              {isHi
                ? '🔒 शून्य स्पैम। आपका डेटा DPDP अधिनियम के तहत १००% सुरक्षित व गोपनीय है।'
                : '🔒 100% spam-free. Your data is protected under the DPDP Act.'}
            </p>

          </div>

        </div>

      </div>
    </section>
  );
};
