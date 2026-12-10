import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { Language } from '../../types/index.ts';
import { SriYantraMotif } from '../SriYantraMotif.tsx';
import {
  Sparkles,
  Send,
  Bot,
  Copy,
  Check,
  ShieldCheck,
  MessageCircle,
  Zap,
  RefreshCw,
  ChevronRight
} from 'lucide-react';

interface GeminiPromptSectionProps {
  currentLang: Language;
  onOpenBooking: (service?: string) => void;
  onOpenCopilot: () => void;
}

const PRESET_PROMPTS = [
  {
    icon: '🏭',
    tagEn: 'Industrial Vastu',
    tagHi: 'औद्योगिक वास्तु',
    labelEn: 'Factory Machinery Breakdown in SW',
    labelHi: 'दक्षिण-पश्चिम में फैक्ट्री मशीनरी रुकावट',
    promptEn:
      'Our heavy machinery in the South-West zone keeps breaking down. What 0% non-demolition metallic remedies can stabilize the energy grid?',
    promptHi:
      'हमारी फैक्ट्री के दक्षिण-पश्चिम (SW) ज़ोन में स्थापित भारी मशीनें बार-बार खराब हो रही हैं। बिना किसी तोड़-फोड़ के कौन से धातु संतुलन उपाय से ऊर्जा स्थिर होगी?'
  },
  {
    icon: '💰',
    tagEn: 'Cash Flow',
    tagHi: 'आर्थिक प्रवाह',
    labelEn: 'Delayed Receivables & North Zone',
    labelHi: 'अटका हुआ भुगतान एवं उत्तर दिशा',
    promptEn:
      'We have delayed commercial receivables. How should we inspect and unblock the North zone according to Energy Vastu and KP 2nd & 11th cusps?',
    promptHi:
      'हमारा व्यावसायिक भुगतान अटका हुआ है। उत्तर दिशा के ऊर्जा दोष और केपी ज्योतिष के द्वितीय व एकादश भाव के अनुसार क्या उपाय करें?'
  },
  {
    icon: '🚪',
    tagEn: 'Entrance Alignment',
    tagHi: 'मुख्य द्वार',
    labelEn: 'South-West Main Entrance Remedy',
    labelHi: 'नैऋत्य (SW) मुख्य द्वार संतुलन',
    promptEn:
      'Our commercial office main entrance falls in the South-West. How can we balance this without structural demolition using elemental metal strips?',
    promptHi:
      'हमारे कार्यालय का मुख्य द्वार नैऋत्य (SW) दिशा में है। बिना दीवार तोड़े पीतल अथवा सीसे की ऊर्जा पट्टी से इसे कैसे संतुलित करें?'
  },
  {
    icon: '🌟',
    tagEn: 'KP Astrology',
    tagHi: 'केपी ज्योतिष',
    labelEn: 'Business Expansion & Timing',
    labelHi: 'व्यवसाय विस्तार एवं शुभ समय',
    promptEn:
      'How do the 10th and 11th Cusp Sub-Sub Lords guide timing for capital expansion and strategic investments in KP Astrology?',
    promptHi:
      'केपी ज्योतिष में नए व्यापार विस्तार और बड़े निवेश के सही समय निर्धारण हेतु 10वें और 11वें कस्पल सब-सब लॉर्ड का विश्लेषण कैसे किया जाता है?'
  }
];

export const GeminiPromptSection: React.FC<GeminiPromptSectionProps> = ({
  currentLang,
  onOpenCopilot
}) => {
  const isHi = currentLang === 'hi';
  const { user, isAuthenticated } = useAuth();

  const [promptText, setPromptText] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState('');
  const [completedAnswer, setCompletedAnswer] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const answerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const executeGeminiCall = async (queryToRun: string) => {
    setIsLoading(true);
    setStreamingResponse('');
    setCompletedAnswer(null);
    setActiveQuery(queryToRun);

    try {
      const response = await fetch('/api/copilot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: queryToRun,
          history: [],
          language: currentLang
        })
      });

      const data = await response.json();
      const reply =
        data.reply ||
        (isHi
          ? 'आपके प्रश्न हेतु धन्यवाद। हमारी शून्य तोड़-फोड़ ऊर्जा वास्तु पद्धति में हम दिशात्मक संतुलन को आपकी केपी कुंडली से जोड़कर देखते हैं। विस्तृत मार्गदर्शन हेतु कृपया व्हाट्सएप (+91 9039757766) पर संपर्क करें।'
          : 'Thank you for your inquiry. In our Non-Demolition Energy Vastu methodology, we evaluate physical orientation alongside your KP Cuspal Interlink timeline. Connect directly on WhatsApp (+91 9039757766) for detailed layout guidance.');

      let currentIdx = 0;
      const streamInterval = setInterval(() => {
        if (currentIdx < reply.length) {
          const chunk = reply.slice(0, currentIdx + 6);
          setStreamingResponse(chunk);
          currentIdx += 6;
        } else {
          clearInterval(streamInterval);
          setStreamingResponse('');
          setCompletedAnswer(reply);
          setIsLoading(false);

          setTimeout(() => {
            answerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 100);
        }
      }, 15);
    } catch (err: any) {
      console.warn('[Gemini Prompt Fallback]:', err);
      setIsLoading(false);
      const fallbackText = isHi
        ? `**वास्तुवेद एआई — वैदिक विज़डम विश्लेषण:**\n\n1. **स्थानिक निदान:** आपके प्रश्न ("${queryToRun}") के आधार पर, यह ऊर्जा असंतुलन मुख्य रूप से संबंधित दिशा के तात्विक टकराव के कारण उत्पन्न होता है।\n2. **शून्य तोड़-फोड़ उपाय:** बिना किसी दीवार तोड़े 99.9% शुद्ध तांबा, पीतल अथवा सीसा ऊर्जा पट्टियों तथा रंग संतुलन द्वारा इस दोष को संतुलित किया जा सकता है।\n3. **केपी ज्योतिष सत्यापन:** संबंधित कस्पल सब-सब लॉर्ड का सूक्ष्म परीक्षण अनुशंसित है।\n\n*तत्काल समीक्षा हेतु नीचे दिए गए व्हाट्सएप बटन द्वारा सीधे वैदिक विज़डम विशेषज्ञ डेस्क (+91 9039757766) से संपर्क करें।*`
        : `**VastuVeda AI — Vedic Wisdom Analysis:**\n\n1. **Spatial Energy Assessment:** Regarding your inquiry ("${queryToRun}"), energetic friction is typically driven by an elemental clash within the corresponding directional axis.\n2. **0% Non-Demolition Rectification:** In our traditional protocol, directional copper/brass balancing strips and verified energized Vastu articles harmonize the space without breaking walls.\n3. **KP Astrology Verification:** Checking the 6th, 10th, and 11th Cusp Sub-Sub Lords confirms exact planetary timing.\n\n*For a personalized layout review, tap the WhatsApp button below to speak directly with the Vedic Wisdom Specialist Desk (+91 9039757766).*`;
      setCompletedAnswer(fallbackText);
    }
  };

  const handleSubmit = (overrideText?: string) => {
    const query = (overrideText || promptText).trim();
    if (!query || isLoading) return;
    executeGeminiCall(query);
  };

  const handleCopyAnswer = () => {
    if (!completedAnswer) return;
    navigator.clipboard.writeText(completedAnswer);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const generateWhatsAppShare = () => {
    const q = activeQuery || promptText || (isHi ? 'वास्तु एवं ज्योतिष प्रश्न' : 'Astro-Vastu Query');
    const text = isHi
      ? `नमस्ते वैदिक विज़डम विशेषज्ञ डेस्क,\n\nमैं वास्तुवेद एआई विश्लेषक पर यह प्रश्न जांच रहा/रही हूँ:\n"${q}"\n\nकृपया बिना तोड़-फोड़ वास्तु मार्गदर्शन हेतु सहायता करें।`
      : `Hello Vedic Wisdom Specialist Desk,\n\nI was analyzing our layout on VastuVeda AI:\nQuestion: "${q}"\n\nKindly advise on a Non-Demolition layout review.`;
    return `https://wa.me/919039757766?text=${encodeURIComponent(text)}`;
  };

  return (
    <section
      id="gemini-ai-prompt"
      className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      aria-label={isHi ? 'वास्तुवेद एआई विश्लेषण प्रश्न' : 'VastuVeda AI Analytics Prompt'}
    >
      <div className="relative rounded-3xl bg-gradient-to-b from-white via-[#FAF9F6] to-white border-2 border-[#D4AF37]/50 shadow-2xl overflow-hidden p-6 sm:p-8 lg:p-10 transition-all duration-300">
        <div className="absolute -right-20 -bottom-20 w-80 h-80 pointer-events-none opacity-5">
          <SriYantraMotif className="w-full h-full text-[#D4AF37]" />
        </div>

        {/* Section Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D4AF37]/20">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#D4AF37]/20 to-[#B45309]/20 border border-[#D4AF37]/40 text-xs font-bold text-[#B45309]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] animate-pulse" />
              <span>{isHi ? 'वास्तुवेद एआई वैदिक विश्लेषण' : 'VastuVeda AI Vedic Analytics'}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>

            <h2 className="font-cinzel text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              {isHi ? (
                <>
                  स्थानिक वास्तु एवं केपी ज्योतिष <span className="gold-gradient-text">एआई विश्लेषक</span>
                </>
              ) : (
                <>
                  Ask VastuVeda <span className="gold-gradient-text">Vedic AI</span>
                </>
              )}
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              {isHi
                ? 'अपनी फैक्ट्री, घर, कार्यालय या जन्म विवरण का प्रश्न यहाँ लिखें। 0% तोड़-फोड़ एवं कस्पल इंटरलिंक सिद्धांतों पर आधारित त्वरित उत्तर प्राप्त करें।'
                : 'Type your query regarding residential layouts, commercial defects, or KP planetary timing. Receive instant non-demolition balancing insights.'}
            </p>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-auto shrink-0">
            {isAuthenticated ? (
              <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-xs font-bold flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{isHi ? `सत्यापित: ${user?.name?.split(' ')[0]}` : `Active: ${user?.name?.split(' ')[0]}`}</span>
              </div>
            ) : (
              <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 text-xs font-semibold flex items-center space-x-1.5">
                <Bot className="w-4 h-4 text-[#D4AF37]" />
                <span>{isHi ? 'त्वरित वैदिक विश्लेषण' : 'Instant Vedic Analysis'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Preset Prompt Pills */}
        <div className="relative z-10 pt-5 pb-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{isHi ? 'त्वरित विषय चुनें या नीचे अपना प्रश्न लिखें:' : 'Select a common query or write your own:'}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PRESET_PROMPTS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const targetText = isHi ? item.promptHi : item.promptEn;
                  setPromptText(targetText);
                  handleSubmit(targetText);
                }}
                className="p-3 text-left rounded-2xl bg-white hover:bg-[#FAF9F6] border border-slate-200 hover:border-[#D4AF37] shadow-xs hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-base">{item.icon}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#B45309]">
                    {isHi ? item.tagHi : item.tagEn}
                  </span>
                </div>
                <div className="font-bold text-xs text-slate-800 group-hover:text-[#B45309] transition-colors leading-tight line-clamp-2">
                  {isHi ? item.labelHi : item.labelEn}
                </div>
                <div className="pt-2 text-[10px] text-slate-500 flex items-center justify-between">
                  <span>{isHi ? 'क्लिक करके पूछें' : 'Click to ask'}</span>
                  <ChevronRight className="w-3 h-3 text-[#D4AF37] group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Prompt Input Box */}
        <div className="relative z-10 pt-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="space-y-3"
          >
            <div className="relative rounded-2xl border-2 border-slate-300 focus-within:border-[#D4AF37] bg-white shadow-inner transition-colors">
              <textarea
                ref={textareaRef}
                rows={3}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder={
                  isHi
                    ? 'अपने घर, फैक्ट्री, मुख्य द्वार, नैऋत्य/ईशान कोण, या केपी ज्योतिष कुंडली से जुड़ा सवाल यहाँ लिखें...'
                    : 'Ask about your property layout, machinery orientation, North/South-West balance, or KP planetary timing...'
                }
                className="w-full p-4 pr-12 text-sm sm:text-base text-slate-900 placeholder-slate-400 bg-transparent resize-none focus:outline-hidden"
              />

              <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-200 rounded-b-2xl flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{isHi ? '0% तोड़-फोड़ एवं वैदिक शोध आधारित' : '0% Non-Demolition & Vedic Grounded'}</span>
                </div>

                <div className="flex items-center space-x-2">
                  {promptText && (
                    <button
                      type="button"
                      onClick={() => setPromptText('')}
                      className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 cursor-pointer"
                    >
                      {isHi ? 'साफ़ करें' : 'Clear'}
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={!promptText.trim() || isLoading}
                    className="min-h-[42px] px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B45309] hover:brightness-105 shadow-md shadow-[#D4AF37]/25 flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>{isHi ? 'विश्लेषण हो रहा है...' : 'Analyzing...'}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-slate-950" />
                        <span>{isHi ? 'एआई से उत्तर पाएं' : 'Analyze Now'}</span>
                        <Send className="w-3.5 h-3.5 text-slate-950 group-hover:translate-x-0.5 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Live Response Dossier Display Card */}
        {(isLoading || streamingResponse || completedAnswer) && (
          <div
            ref={answerRef}
            className="relative z-10 mt-6 p-5 sm:p-7 rounded-2xl bg-white border-2 border-[#D4AF37] shadow-2xl space-y-4 animate-in fade-in slide-in-from-top-4 duration-300"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B45309] flex items-center justify-center text-slate-950 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <span>{isHi ? 'वास्तुवेद एआई वैदिक निदान' : 'VastuVeda AI Vedic Assessment'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 font-semibold border border-emerald-500/30">
                      {isHi ? 'सत्यापित' : 'Grounded'}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate max-w-xs sm:max-w-md">
                    {isHi ? `प्रश्न: "${activeQuery}"` : `Query: "${activeQuery}"`}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5">
                {completedAnswer && (
                  <button
                    onClick={handleCopyAnswer}
                    className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 text-xs flex items-center gap-1 cursor-pointer transition-colors"
                    title={isHi ? 'कॉपी करें' : 'Copy to Clipboard'}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-[11px] font-bold text-emerald-600">{isHi ? 'कॉपी हुआ' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline text-[11px]">{isHi ? 'कॉपी' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="prose max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2 whitespace-pre-wrap">
              {streamingResponse || completedAnswer}
              {isLoading && <span className="inline-block w-2 h-4 ml-1 bg-[#D4AF37] animate-pulse" />}
            </div>

            {completedAnswer && (
              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2 text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {isHi
                      ? 'वैदिक विज़डम विशेषज्ञ डेस्क से विस्तृत समीक्षा हेतु:'
                      : 'For a detailed layout review by the Vedic Wisdom Specialist Desk:'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={generateWhatsAppShare()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{isHi ? 'व्हाट्सएप समीक्षा' : 'WhatsApp Review'}</span>
                  </a>

                  <button
                    onClick={onOpenCopilot}
                    className="px-3.5 py-2 rounded-xl font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{isHi ? 'कोपायलट में पूछें' : 'Open in Copilot'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
