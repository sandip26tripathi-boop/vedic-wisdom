import React, { useState, useMemo } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase.ts';
import { getTodayVastuTip } from '../../data/dailyVastuTips.ts';
import { Language } from '../../types/index.ts';
import {
  Sun,
  Compass,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  BellRing,
  Share2,
  AlertCircle
} from 'lucide-react';

interface DailyVastuTipCardProps {
  currentLang: Language;
}

export const DailyVastuTipCard: React.FC<DailyVastuTipCardProps> = ({ currentLang }) => {
  const isHi = currentLang === 'hi';
  const todayTip = useMemo(() => getTodayVastuTip(new Date()), []);

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [consentChecked, setConsentChecked] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribeStatus, setSubscribeStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const greetingText = isHi ? todayTip.morningGreetingHi : todayTip.morningGreetingEn;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(greetingText)}`;

  const normalizePhone = (raw: string): string => {
    const cleaned = raw.replace(/[^\d+]/g, '');
    if (cleaned.startsWith('+')) return cleaned;
    const digitsOnly = cleaned.replace(/\D/g, '');
    if (digitsOnly.length === 10) return `+91${digitsOnly}`;
    return `+${digitsOnly}`;
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribeStatus('idle');
    setStatusMessage('');

    const normalized = normalizePhone(whatsappNumber.trim());
    const digitsCount = normalized.replace(/\D/g, '').length;

    if (digitsCount < 10 || digitsCount > 15) {
      setSubscribeStatus('error');
      setStatusMessage(
        isHi
          ? 'कृपया 10 अंकों का सही व्हाट्सएप मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit WhatsApp mobile number.'
      );
      return;
    }

    if (!consentChecked) {
      setSubscribeStatus('error');
      setStatusMessage(
        isHi
          ? 'कृपया दैनिक प्रातःकालीन वास्तु टिप प्राप्त करने की सहमति चुनें।'
          : 'Please tick the opt-in consent box to receive daily morning tips.'
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const docId = normalized.replace(/\+/g, '');
      const nowIso = new Date().toISOString();

      await setDoc(doc(db, 'daily_vastu_subscribers', docId), {
        phone: normalized,
        language: currentLang,
        consent: true,
        source: 'web_daily_tip',
        subscribedAt: nowIso,
        updatedAt: nowIso
      });

      setSubscribeStatus('success');
      setStatusMessage(
        isHi
          ? `बधाई हो! ${normalized} को दैनिक प्रातःकालीन वास्तु टिप एवं शुभ दिन संदेश के लिए जोड़ दिया गया है।`
          : `Subscribed! ${normalized} is now registered for Daily Morning Vastu Tips & Auspicious Greetings.`
      );
      setWhatsappNumber('');
    } catch (err: any) {
      console.error('Daily Vastu subscription error:', err);
      setSubscribeStatus('error');
      setStatusMessage(
        isHi
          ? 'सदस्यता सहेजने में अस्थायी समस्या आई। कृपया नीचे दिए गए बटन से आज का टिप सीधे व्हाट्सएप पर प्राप्त करें।'
          : 'Temporary connection issue saving subscription. You can still tap below to receive today’s tip directly on WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-label={isHi ? 'दैनिक प्रातःकालीन वास्तु सूत्र' : 'Daily Morning Vastu Wisdom'}
      className="max-w-4xl mx-auto mt-8 text-left"
    >
      <div className="rounded-3xl bg-[#FFFDF8] dark:bg-[#1E2E26] border border-[#C9A654] shadow-lg overflow-hidden">
        {/* Top Auspicious Banner */}
        <div className="bg-[#EEF4EB] dark:bg-[#25382E] px-5 py-4 sm:px-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A654]/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#E4EFE2] dark:bg-[#16221C] border border-[#7FA37C] dark:border-[#C9A654] text-[#1B4332] dark:text-[#D4AF5A]">
              <Sun className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#1B4332] dark:text-[#B7D7B4]">
                {isHi ? todayTip.auspiciousTagHi : todayTip.auspiciousTagEn}
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1B2B22] dark:text-[#FBF8F1]">
                {isHi ? 'दैनिक प्रातःकालीन वास्तु सूत्र व शुभ दिन' : 'Daily Vastu Wisdom & Auspicious Morning Tip'}
              </h3>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F1DC] dark:bg-[#16221C] border border-[#C9A654] text-xs sm:text-sm font-bold text-[#1B2B22] dark:text-[#FBF8F1]">
            <Sparkles className="w-4 h-4 text-[#8C6A28] dark:text-[#D4AF5A]" />
            <span>{isHi ? todayTip.formattedDateHi : todayTip.formattedDateEn}</span>
          </span>
        </div>

        {/* Main Tip Content */}
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E4EFE2] dark:bg-[#16221C] border border-[#7FA37C] dark:border-[#C9A654]/70 text-sm font-bold text-[#1B4332] dark:text-[#B7D7B4]">
              <Compass className="w-4 h-4 text-[#1B4332] dark:text-[#D4AF5A]" />
              <span>
                {isHi ? 'मुख्य दिशा: ' : 'Focus Zone: '}
                {isHi ? todayTip.zoneFocusHi : todayTip.zoneFocusEn}
              </span>
            </span>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-serif text-xl sm:text-2xl font-semibold text-[#1B2B22] dark:text-[#FBF8F1] leading-snug">
              {isHi ? todayTip.tipTitleHi : todayTip.tipTitleEn}
            </h4>
            <p className="text-[17px] leading-[1.65] text-[#36423A] dark:text-[#FBF8F1]/90">
              {isHi ? todayTip.tipBodyHi : todayTip.tipBodyEn}
            </p>
            <div className="p-4 rounded-2xl bg-[#F8F1DC] dark:bg-[#16221C] border border-[#C9A654]/70 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#1B4332] dark:text-[#B7D7B4] shrink-0 mt-1" />
              <p className="text-[16px] sm:text-[17px] font-semibold text-[#1B2B22] dark:text-[#FBF8F1] leading-[1.55]">
                <span className="text-[#1E4D3B] dark:text-[#D4AF5A] font-bold">
                  {isHi ? 'आज का सरल उपाय: ' : "Today's Quick Action: "}
                </span>
                {isHi ? todayTip.remedyActionHi : todayTip.remedyActionEn}
              </p>
            </div>
          </div>

          {/* 1-Tap WhatsApp Greeting & Share */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[50px] px-5 py-3 rounded-2xl bg-[#1E4D3B] hover:bg-[#163A2C] dark:bg-[#D4AF5A] dark:hover:bg-[#DFBE6F] border-[1.5px] border-[#C9A654] text-[#FFFDF8] dark:text-[#16221C] font-semibold dark:font-bold text-[16px] sm:text-[17px] flex items-center justify-center gap-2.5 shadow-md transition-all active:scale-[0.99]"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>
                {isHi
                  ? 'आज का टिप व्हाट्सएप पर पाएं / शेयर करें'
                  : "Receive / Share Today's Tip on WhatsApp"}
              </span>
              <Share2 className="w-4 h-4 shrink-0 opacity-90" />
            </a>
          </div>

          {/* Daily Morning WhatsApp Opt-In Subscription */}
          <form
            onSubmit={handleSubscribe}
            className="pt-4 border-t border-[#C9A654]/40 space-y-3"
          >
            <div className="flex items-center gap-2 text-[17px] font-semibold text-[#1B2B22] dark:text-[#FBF8F1]">
              <BellRing className="w-5 h-5 text-[#8C6A28] dark:text-[#D4AF5A] shrink-0" />
              <span>
                {isHi
                  ? 'रोज़ सुबह 7 बजे व्हाट्सएप पर निःशुल्क वास्तु टिप व शुभ दिन संदेश पाएं:'
                  : 'Subscribe for Free Daily 7 AM Morning Vastu Tip & Auspicious Greeting:'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="tel"
                inputMode="tel"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder={isHi ? '+91 98XXXXXXXX (व्हाट्सएप नंबर)' : '+91 98XXXXXXXX (WhatsApp Number)'}
                aria-label={isHi ? 'व्हाट्सएप मोबाइल नंबर' : 'WhatsApp mobile number'}
                className="flex-1 min-h-[50px] px-4 py-3 rounded-2xl border-[1.5px] border-[#C9A654] bg-[#FBF8F1] dark:bg-[#16221C] text-[17px] text-[#1B2B22] dark:text-[#FBF8F1] placeholder:text-[#556359] dark:placeholder:text-[#B7D7B4]/60 focus:outline-none focus:border-[#1E4D3B] dark:focus:border-[#D4AF5A]"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[50px] px-6 py-3 rounded-2xl bg-[#FAF3DF] hover:bg-[#EEF4EB] dark:bg-[#25382E] dark:hover:bg-[#1E2E26] border-[1.5px] border-[#6E8B6B] dark:border-[#C9A654] text-[#1F2D24] dark:text-[#FBF8F1] font-semibold text-[17px] shadow-sm transition-all cursor-pointer disabled:opacity-60 shrink-0"
              >
                {isSubmitting
                  ? isHi
                    ? 'सहेजा जा रहा है...'
                    : 'Subscribing...'
                  : isHi
                  ? 'दैनिक टिप सब्सक्राइब करें'
                  : 'Subscribe Daily Tip'}
              </button>
            </div>

            <label className="flex items-start gap-3 cursor-pointer min-h-[44px] py-1">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 w-5 h-5 accent-[#4A0E17] rounded cursor-pointer shrink-0"
              />
              <span className="text-[15px] leading-[1.5] text-stone-700 dark:text-stone-300">
                {isHi
                  ? 'मैं वैदिक विज़डम (Sandeep K. Tripathi) से प्रतिदिन प्रातः व्हाट्सएप पर वास्तु टिप एवं शुभ दिन शुभकामनाएं प्राप्त करने की सहमति देता/देती हूं।'
                  : 'I agree to receive daily morning Vastu tips & auspicious greetings on WhatsApp from Vedic Wisdom (Sandeep K. Tripathi).'}
              </span>
            </label>

            {subscribeStatus !== 'idle' && (
              <div
                role="status"
                className={`p-3.5 rounded-2xl text-[15px] font-semibold flex items-start gap-2.5 ${
                  subscribeStatus === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                    : 'bg-[#F7F1E3] dark:bg-[#131E3A] text-[#14213D] dark:text-[#F3E5AB] border border-[#DFC48C] dark:border-[#D4AF37]/40'
                }`}
              >
                {subscribeStatus === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                )}
                <span>{statusMessage}</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};
