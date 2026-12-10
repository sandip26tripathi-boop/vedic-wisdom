import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    })
  : null;

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, history, language = 'en' } = req.body || {};
    const sanitizedMessage = typeof message === 'string' ? message.trim().slice(0, 1000) : '';
    const isHi = language === 'hi';

    if (!sanitizedMessage) {
      return res.status(400).json({
        error: isHi ? 'कृपया अपना प्रश्न लिखें।' : 'Message content is required.'
      });
    }

    let historyContext = '';
    if (Array.isArray(history) && history.length > 0) {
      const recentHistory = history
        .filter((h: any) => h && typeof h.text === 'string')
        .slice(-6)
        .map(
          (h: any) =>
            `${h.sender === 'user' ? 'Client' : 'Vedic Advisor'}: ${h.text
              .replace(/[\r\n]+/g, ' ')
              .trim()
              .slice(0, 400)}`
        )
        .join('\n');
      if (recentHistory) {
        historyContext = `\n\nRecent Conversation History:\n${recentHistory}`;
      }
    }

    let reply = '';

    if (ai) {
      try {
        const languageDirective = isHi
          ? 'STRICT OUTPUT LANGUAGE: Respond 100% in pure, natural Devanagari Hindi. Do NOT include English paragraphs, mixed Hinglish, or English parenthetical translations (only standard symbols like °, N/E/S/W, GPS, PDF are allowed).'
          : 'STRICT OUTPUT LANGUAGE: Respond 100% in clean, fluent English. Do NOT include any Hindi or Devanagari words or mixed Hindi phrases anywhere in the response.';

        const systemInstruction = `
You are the dedicated Senior AI Astro-Vastu Specialist for "VastuVeda AI — Vedic Wisdom".
Headquarters: 178 Maple High Street, Bhopal, MP, India. WhatsApp Specialist Desk: +91 9039757766.

${languageDirective}

Your core mission:
- Provide rigorous, traditional, scriptural, and practical insights on residential, commercial, and industrial Vastu defects, 16-zone Panchtatva balancing, 32-Pada main entrance analysis, and KP astrological timing.
- Always recommend 0% Non-Demolition balancing methods (such as directional metal strips, color frequency alignment, lighting optimization, and verified energized Vastu articles).
- Keep answers crisp, structured (use bullet points and bold headings), authoritative, yet humble and ethical.
- Never mention personal individual names or competing brands; always refer users to the Vedic Wisdom Specialist Desk (+91 9039757766) for detailed layout reviews.
`;
        const chatPrompt = `${systemInstruction}${historyContext}\n\nCurrent Client Question: ${sanitizedMessage}`;
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: chatPrompt
        });

        reply = response.text || '';
      } catch (err) {
        console.warn('Gemini copilot fallback triggered:', err);
      }
    }

    if (!reply) {
      const lower = sanitizedMessage.toLowerCase();
      if (
        lower.includes('factory') ||
        lower.includes('machine') ||
        lower.includes('south-west') ||
        lower.includes('breakdown') ||
        lower.includes('फैक्ट्री') ||
        lower.includes('मशीन')
      ) {
        reply = isHi
          ? `**औद्योगिक निदान एवं 0% बिना तोड़-फोड़ संतुलन:**\n\n1. **मूल स्थानिक कारण:** मशीनरी में बार-बार तकनीकी रुकावट सामान्यतः **नैऋत्य (SW — पृथ्वी तत्व)** या **आग्नेय (SE — अग्नि तत्व)** क्षेत्र में तत्वीय असंतुलन से जुड़ी होती है।\n2. **ऊर्जा वास्तु संतुलन विधि:**\n   - भारी मशीनों को स्थिर ऊर्जा आधार देने के लिए नैऋत्य दिशा की सीमा पर प्रमाणित धातु संतुलन पट्टी और पिरामिड स्टेबलाइज़र का प्रयोग करें।\n   - जल शीतलन पाइप और भारी विद्युत उपकरणों के बीच 99.9% शुद्ध तांबे की पट्टी लगाकर ऊर्जा रिसाव को बिना दीवार तोड़े रोकें।\n3. **केपी ज्योतिष संदर्भ:** कार्यस्थल स्थिरता के लिए छठे भाव और औद्योगिक उत्पादन के लिए दशम भाव के सब-लॉर्ड की जांच करें।\n\n*विस्तृत लेआउट समीक्षा के लिए नीचे दिए गए व्हाट्सएप बटन से वैदिक विज़डम विशेषज्ञ डेस्क (+91 9039757766) से संपर्क करें।*`
          : `**Industrial Diagnosis & 0% Non-Demolition Correction:**\n\n1. **Root Spatial Cause:** Frequent machinery downtime typically stems from an elemental conflict in the **South-West (Earth)** or **South-East (Fire)** zones.\n2. **Energy Vastu Rectification:**\n   - Place **Lead Helix Stabilizers** along the South-West floor perimeter to anchor high-vibration equipment.\n   - Embed a **99.9% pure Copper Energy Bar** between wet chiller conduits and heavy machinery to neutralize energetic friction without structural tear-down.\n3. **KP Astrology Factor:** Verify the 6th Cusp (workplace stability) and 10th Cusp (industrial output) Sub-Lords.\n\n*For a personalized layout review, tap the WhatsApp button below to connect directly with the Vedic Wisdom Specialist Desk (+91 9039757766).*`;
      } else if (
        lower.includes('money') ||
        lower.includes('payment') ||
        lower.includes('cash') ||
        lower.includes('north') ||
        lower.includes('receivable') ||
        lower.includes('धन') ||
        lower.includes('भुगतान') ||
        lower.includes('उत्तर')
      ) {
        reply = isHi
          ? `**नकदी प्रवाह एवं आर्थिक संतुलन रणनीति (उत्तर — कुबेर क्षेत्र):**\n\n1. **निदान जांच:** भुगतान में देरी या बिक्री में ठहराव अक्सर **उत्तर (0° — जल तत्व)** दिशा में लाल/नारंगी रंग, भारी लोहा या अव्यवस्था के कारण होता है।\n2. **बिना तोड़-फोड़ समाधान:**\n   - उत्तर क्षेत्र से सभी लाल व मैरून वस्तुएं हटाएं और हल्का नीला या क्रीम रंग अपनाएं।\n   - उत्तर दिशा में प्रमाणित अभिमंत्रित वास्तु सामग्री एवं हरा इनडोर पौधा रखकर नए व्यावसायिक अवसरों को सक्रिय करें।\n3. **केपी समय विश्लेषण:** केपी ज्योतिष में धन आगमन मुख्यतः द्वितीय (संचित धन) और एकादश (लाभ प्राप्ति) भावों से संचालित होता है।\n\n*विस्तृत मार्गदर्शन के लिए वैदिक विज़डम विशेषज्ञ डेस्क (+91 9039757766) पर व्हाट्सएप द्वारा संपर्क करें।*`
          : `**Cash Flow & Liquidity Spatial Strategy (North Zone):**\n\n1. **Diagnostic Check:** Delayed receivables or sluggish sales often signify clutter, heavy iron scrap, or red/orange colors in the **North (000° — Water)** sector.\n2. **Non-Demolition Protocol:**\n   - Clear all red and maroon files or decor from the North zone; introduce soft blue or off-white tones.\n   - Place verified energized Vastu articles or a healthy green indoor plant in the North to encourage steady client inflows.\n3. **KP Timing:** In KP Astrology, financial inflow is governed primarily by Houses **2 (Liquid Wealth)** and **11 (Fulfillment of Gains)**.\n\n*Tap below to share your property details with the Vedic Wisdom Specialist Desk on WhatsApp (+91 9039757766).*`;
      } else {
        reply = isHi
          ? `**वास्तुवेद एआई — वैदिक विज़डम मार्गदर्शन:**\n\nआपके प्रश्न के लिए धन्यवाद। हमारी प्रामाणिक वैदिक पद्धति **16-ज़ोन पंचतत्व ऊर्जा वास्तु**, **32-पद मुख्य द्वार विश्लेषण** और **केपी कस्पल इंटरलिंक ज्योतिष** के समन्वय पर आधारित है।\n\n- **दिशात्मक संतुलन:** संतुलित 16 दिशाएं सकारात्मक ऊर्जा प्रवाह और सुचारु कार्यक्षमता सुनिश्चित करती हैं।\n- **ग्रहीय समय चक्र:** वर्तमान महादशा व अंतर्दशा विस्तार या स्थिरता के उपयुक्त समय का संकेत देती है।\n- **शून्य तोड़-फोड़ सिद्धांत:** हम कभी भी दीवार तोड़ने की सलाह नहीं देते; रंग संतुलन, प्रकाश संयोजन और प्रमाणित धातु पट्टियों से शास्त्रोक्त सुधार किया जाता है।\n\n*अधिक सटीक उत्तर के लिए कृपया अपनी प्रॉपर्टी का प्रकार (घर, ऑफिस, फैक्ट्री) या मुख्य दिशा साझा करें।*`
          : `**VastuVeda AI — Vedic Wisdom Guidance:**\n\nThank you for reaching out. Our methodology evaluates every property at the intersection of **16-Zone Panchtatva Energy Vastu**, **32-Pada Main Entrance Precision**, and **KP Cuspal Interlink Astrology**.\n\n- **Spatial Alignment:** Balanced directional zones support steady vitality and smooth daily operations.\n- **Planetary Timing:** Your active Dasha cycle highlights favorable windows for expansion versus consolidation.\n- **Zero-Demolition Approach:** We never recommend breaking walls; directional metal strips, color harmonization, and verified energized Vastu articles provide traditional correction.\n\n*Please specify your property type (Home, Office, Factory) or directional question for more tailored insights.*`;
      }
    }

    return res.status(200).json({ reply });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Internal server error in copilot.' });
  }
}
