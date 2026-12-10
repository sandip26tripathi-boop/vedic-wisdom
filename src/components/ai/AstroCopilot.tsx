import React, { useState, useRef, useEffect } from 'react';
import { SriYantraMotif } from '../SriYantraMotif.tsx';
import { Language } from '../../types/index.ts';
import {
  Bot,
  X,
  Send,
  Sparkles,
  MessageCircle,
  RefreshCw,
  PhoneCall,
  User,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-react';

interface AstroCopilotProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'copilot';
  text: string;
  timestamp: string;
}

const PRESET_QUERIES = [
  {
    labelEn: '🏭 Factory machine breakdown & SW zone balance',
    labelHi: '🏭 फैक्ट्री मशीन रुकावट एवं नैऋत्य (SW) संतुलन',
    queryEn:
      'Our heavy machinery in the South-West zone keeps breaking down. What 0% non-demolition Vastu remedies can stabilize them?',
    queryHi:
      'हमारी फैक्ट्री के दक्षिण-पश्चिम (SW) ज़ोन की भारी मशीनें बार-बार खराब हो रही हैं। बिना तोड़-फोड़ के कौन से वास्तु उपाय इन्हें स्थिर करेंगे?'
  },
  {
    labelEn: '💰 Payment recovery & North zone alignment',
    labelHi: '💰 भुगतान सुधार एवं उत्तर दिशा संतुलन',
    queryEn:
      'We have delayed accounts receivable. How do we unblock the North zone and align KP 2nd & 11th cusps?',
    queryHi:
      'हमारा भुगतान अटका हुआ है। उत्तर दिशा को कैसे सक्रिय करें और केपी 2 व 11 भावों का संतुलन कैसे बनाएं?'
  },
  {
    labelEn: '🌟 KP Sub-Sub Lord for business expansion',
    labelHi: '🌟 व्यवसाय विस्तार हेतु केपी सब-सब लॉर्ड',
    queryEn:
      'How do the 10th and 11th Cusp Sub-Sub Lords guide timing for high-growth business expansion?',
    queryHi:
      'व्यवसाय विस्तार और बड़े निवेश के शुभ समय के लिए 10वें और 11वें कस्पल सब-सब लॉर्ड की जांच कैसे की जाती है?'
  },
  {
    labelEn: '⚡ SE transformer & fire-water conflict remedies',
    labelHi: '⚡ आग्नेय (SE) में जल-अग्नि टकराव निवारण',
    queryEn:
      'Our main power transformer and water conduits are adjacent in the South-East. How do we resolve this fire-water conflict without demolition?',
    queryHi:
      'आग्नेय (SE) दिशा में विद्युत ट्रांसफार्मर और जल पाइप पास-पास हैं। बिना तोड़-फोड़ इस अग्नि-जल टकराव को कैसे शांत करें?'
  },
  {
    labelEn: '🏢 Executive seating for leadership stability',
    labelHi: '🏢 नेतृत्व स्थिरता हेतु मुख्य कार्य कक्ष दिशा',
    queryEn:
      'Where should the primary leader sit in an office according to Energy Vastu to maximize stability and decision clarity?',
    queryHi:
      'कार्यालय में मुख्य अधिकारी या संचालक को स्थिरता और स्पष्ट निर्णय के लिए किस दिशा में बैठना चाहिए?'
  }
];

function getWelcomeMessage(lang: Language): ChatMessage {
  return {
    id: 'welcome_1',
    sender: 'copilot',
    text:
      lang === 'hi'
        ? 'नमस्ते! मैं **वास्तुवेद एआई — वैदिक विज़डम एस्ट्रो-कोपायलट** हूँ, जो **16-ज़ोन पंचतत्व ऊर्जा वास्तु**, **32-पद मुख्य द्वार विश्लेषण** और **केपी कस्पल ज्योतिष** पर आधारित है।\n\nआपके घर, कार्यालय, फैक्ट्री या जन्म विवरण से जुड़े प्रश्न के लिए मैं आपकी क्या सहायता कर सकता हूँ?'
        : 'Hello! I am the **VastuVeda AI — Vedic Wisdom AstroCopilot**, grounded in **16-Zone Panchtatva Energy Vastu**, **32-Pada Main Entrance Precision**, and **KP Cuspal Interlink Astrology**.\n\nHow can I assist with your home, office, industrial layout, or astrological timing today? Select a quick prompt below or type your question directly.',
    timestamp: lang === 'hi' ? 'अभी' : 'Just now'
  };
}

export const AstroCopilot: React.FC<AstroCopilotProps> = ({ isOpen, onClose, currentLang }) => {
  const isHi = currentLang === 'hi';
  const [messages, setMessages] = useState<ChatMessage[]>(() => [getWelcomeMessage(currentLang)]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Keep welcome message synchronized when global language toggles
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome_1') {
        return [getWelcomeMessage(currentLang)];
      }
      return prev;
    });
  }, [currentLang]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  if (!isOpen) return null;

  const executeGenerateAIAnswer = async (query: string) => {
    const userMessage: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString(isHi ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);
    setStreamingText('');

    try {
      const response = await fetch('/api/copilot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages.slice(-4),
          language: currentLang
        })
      });

      const data = await response.json();
      const reply =
        data.reply ||
        (isHi
          ? 'आपके प्रश्न हेतु धन्यवाद। हमारी शून्य तोड़-फोड़ ऊर्जा वास्तु पद्धति में हम दिशात्मक संतुलन को केपी कुंडली के साथ जोड़कर देखते हैं। विस्तृत मार्गदर्शन हेतु वैदिक विज़डम विशेषज्ञ डेस्क (+91 9039757766) पर संपर्क करें।'
          : 'Thank you for your inquiry. In our Non-Demolition Energy Vastu methodology, we evaluate physical orientation alongside your KP Cuspal Interlink timeline. Connect with the Vedic Wisdom Specialist Desk (+91 9039757766) for a personalized layout audit.');

      let currentIdx = 0;
      const streamInterval = setInterval(() => {
        if (currentIdx < reply.length) {
          const chunk = reply.slice(0, currentIdx + 4);
          setStreamingText(chunk);
          currentIdx += 4;
        } else {
          clearInterval(streamInterval);
          setStreamingText('');
          setMessages((prev) => [
            ...prev,
            {
              id: `copilot_${Date.now()}`,
              sender: 'copilot',
              text: reply,
              timestamp: new Date().toLocaleTimeString(isHi ? 'hi-IN' : 'en-IN', {
                hour: '2-digit',
                minute: '2-digit'
              })
            }
          ]);
          setIsLoading(false);
        }
      }, 15);
    } catch (error) {
      console.error('Copilot request failed:', error);
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `copilot_err_${Date.now()}`,
          sender: 'copilot',
          text: isHi
            ? 'सर्वर पर अधिक लोड है। तत्काल सहायता हेतु कृपया वैदिक विज़डम विशेषज्ञ डेस्क (व्हाट्सएप: +91 9039757766) पर संपर्क करें।'
            : 'We are experiencing high server traffic. For immediate assistance, please connect directly with the Vedic Wisdom Specialist Desk on WhatsApp (+91 9039757766).',
          timestamp: isHi ? 'अभी' : 'Just now'
        }
      ]);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isLoading) return;
    executeGenerateAIAnswer(query);
  };

  const generateWhatsAppUrl = () => {
    const lastUserQuery =
      messages.filter((m) => m.sender === 'user').slice(-1)[0]?.text ||
      (isHi ? 'वास्तु एवं ज्योतिष मार्गदर्शन' : 'Astro-Vastu inquiry');
    const text = isHi
      ? `नमस्ते वैदिक विज़डम विशेषज्ञ डेस्क,\n\nमैं वास्तुवेद एआई एस्ट्रो-कोपायलट पर इस विषय में जानकारी ले रहा/रही हूँ:\n"${lastUserQuery}"\n\nकृपया विस्तृत समीक्षा हेतु मार्गदर्शन करें।`
      : `Hello Vedic Wisdom Specialist Desk,\n\nI was using the VastuVeda AI AstroCopilot regarding:\n"${lastUserQuery}"\n\nKindly advise on scheduling a detailed layout review.`;
    return `https://wa.me/919039757766?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl h-[92vh] sm:h-[85vh] max-h-[720px] rounded-2xl bg-[#FAF9F6] border border-[#D4AF37]/40 shadow-2xl flex flex-col overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B45309]" />

        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-white/80 backdrop-blur-sm flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-1 rounded-xl bg-gradient-to-br from-[#D4AF37]/30 to-transparent border border-[#D4AF37]/40">
              <SriYantraMotif className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-cinzel text-lg font-bold text-slate-900 flex items-center gap-1.5">
                  {isHi ? (
                    <>
                      एस्ट्रो <span className="gold-gradient-text">कोपायलट</span>
                    </>
                  ) : (
                    <>
                      ASTRO <span className="gold-gradient-text">COPILOT</span>
                    </>
                  )}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37]/20 text-[#B45309] border border-[#D4AF37]/30">
                  {isHi ? 'एआई वैदिक सहायक' : 'AI Research Agent'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {isHi
                  ? 'केपी कस्पल इंटरलिंक एवं 0% बिना तोड़-फोड़ ऊर्जा वास्तु पर आधारित'
                  : 'Grounded in KP Cuspal Interlinks & 0% Non-Demolition Energy Vastu'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <a
              href={generateWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 text-xs font-semibold hover:bg-emerald-500/25 transition-all"
              title={isHi ? 'व्हाट्सएप विशेषज्ञ डेस्क पर भेजें' : 'Transfer conversation to WhatsApp Specialist Desk'}
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isHi ? 'व्हाट्सएप सहायता' : 'WhatsApp Transfer'}</span>
            </a>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={isHi ? 'कोपायलट बंद करें' : 'Close copilot'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat History Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 sm:gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-br from-[#D4AF37] to-[#B45309] text-white'
                    : 'bg-slate-800 text-[#F3E5AB] border border-[#D4AF37]/40'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-[#D4AF37]" />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#B45309] text-slate-950 font-semibold'
                    : 'bg-white border border-slate-200/80 text-slate-800'
                }`}
              >
                <div className="whitespace-pre-wrap space-y-1.5">
                  {msg.text.split('\n').map((line, idx) => {
                    if (line.startsWith('- ') || line.startsWith('* ')) {
                      return (
                        <div key={idx} className="flex items-start gap-1.5 pl-1">
                          <span className="text-[#D4AF37]">•</span>
                          <span>{line.replace(/^[-*]\s*/, '')}</span>
                        </div>
                      );
                    }
                    if (line.match(/^\d+\.\s/)) {
                      return (
                        <div key={idx} className="font-semibold text-slate-900 pt-1">
                          {line}
                        </div>
                      );
                    }
                    return <p key={idx}>{line}</p>;
                  })}
                </div>

                <div
                  className={`text-[10px] mt-2 pt-1 border-t ${
                    msg.sender === 'user' ? 'border-black/10 text-slate-800/80' : 'border-slate-100 text-slate-400'
                  } flex items-center justify-between`}
                >
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'copilot' && (
                    <span className="flex items-center gap-1 text-[#B45309]">
                      <ShieldCheck className="w-3 h-3 text-[#D4AF37]" />
                      {isHi ? 'वैदिक विज़डम सत्यापित' : 'Vedic Wisdom Verified'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && streamingText && (
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-[#F3E5AB] border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <div className="max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm bg-white border border-[#D4AF37]/40 shadow-sm text-slate-800">
                <div className="whitespace-pre-wrap">
                  {streamingText}
                  <span className="inline-block w-2 h-4 bg-[#D4AF37] ml-1 animate-pulse" />
                </div>
              </div>
            </div>
          )}

          {isLoading && !streamingText && (
            <div className="flex items-center gap-2 p-3 text-xs text-slate-500">
              <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
              <span>
                {isHi
                  ? '16 वास्तु ज़ोन एवं केपी कस्पल इंटरलिंक का विश्लेषण हो रहा है...'
                  : 'Analyzing 16 Vastu Zones & KP Cuspal Interlinks...'}
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Preset Contextual Query Pills */}
        <div className="p-3 bg-slate-100/90 border-t border-slate-200 overflow-x-auto no-scrollbar flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-500 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
            {isHi ? 'त्वरित:' : 'Quick:'}
          </span>
          {PRESET_QUERIES.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(isHi ? preset.queryHi : preset.queryEn)}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white hover:bg-amber-500/10 border border-slate-200 hover:border-[#D4AF37] text-slate-700 hover:text-slate-900 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
            >
              {isHi ? preset.labelHi : preset.labelEn}
            </button>
          ))}
        </div>

        {/* Input Bar & Actions */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200 flex flex-col gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={
                isHi
                  ? 'फैक्ट्री दोष, घर के वास्तु या केपी ज्योतिष से जुड़ा प्रश्न पूछें...'
                  : 'Ask about residential Vastu, commercial layouts, or KP astrology...'
              }
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            />

            <button
              type="submit"
              disabled={isLoading || !inputQuery.trim()}
              className="p-2.5 rounded-xl bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B45309] text-slate-950 font-bold hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer shadow-sm"
              aria-label={isHi ? 'संदेश भेजें' : 'Send message'}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <PhoneCall className="w-3 h-3 text-emerald-500" />
              {isHi ? 'विशेषज्ञ डेस्क: +91 9039757766' : 'Specialist Desk: +91 9039757766'}
            </span>

            <a
              href={generateWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-600 hover:underline flex items-center gap-1"
            >
              <span>{isHi ? 'व्हाट्सएप पर आगे बढ़ें' : 'Transfer to WhatsApp'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
