import type { IncomingMessage, ServerResponse } from 'http';

interface DailyTipRecord {
  dayIndex: number;
  auspiciousTagEn: string;
  auspiciousTagHi: string;
  zoneFocusEn: string;
  zoneFocusHi: string;
  tipTitleEn: string;
  tipTitleHi: string;
  tipBodyEn: string;
  tipBodyHi: string;
  remedyActionEn: string;
  remedyActionHi: string;
}

const WEEKLY_TIPS: DailyTipRecord[] = [
  {
    dayIndex: 0,
    auspiciousTagEn: 'Ravivar • Surya & East (Purva) Vitality Day',
    auspiciousTagHi: 'रविवार • सूर्य एवं पूर्व दिशा ऊर्जा दिवस',
    zoneFocusEn: 'East (Purva) & Main Entrance',
    zoneFocusHi: 'पूर्व दिशा एवं मुख्य द्वार',
    tipTitleEn: 'Invite Morning Sunlight & Social Respect',
    tipTitleHi: 'प्रातःकालीन सूर्य ऊर्जा एवं सामाजिक सम्मान बढ़ाएं',
    tipBodyEn: 'Open your East-facing windows for at least 20 minutes after sunrise. Keep the East zone clutter-free and place a clean copper vessel with water or a Brass Sun symbol on the East wall.',
    tipBodyHi: 'सूर्योदय के बाद कम से कम 20 मिनट पूर्व दिशा की खिड़कियां खोलें। पूर्व क्षेत्र को साफ रखें और तांबे के लोटे में जल या पीतल का सूर्य प्रतीक पूर्व दीवार पर लगाएं।',
    remedyActionEn: 'Clear shoes or storage boxes from the East sector today.',
    remedyActionHi: 'आज पूर्व दिशा से जूते-चप्पल या भारी कबाड़ तुरंत हटाएं।'
  },
  {
    dayIndex: 1,
    auspiciousTagEn: 'Somvar • Chandra & North-East Peace Day',
    auspiciousTagHi: 'सोमवार • चंद्र एवं ईशान शांति दिवस',
    zoneFocusEn: 'North-East (Ishaan) & North-West (Vayavya)',
    zoneFocusHi: 'ईशान कोण (उत्तर-पूर्व) एवं वायव्य कोण',
    tipTitleEn: 'Calm the Mind & Purify Water Energy',
    tipTitleHi: 'मन की शांति एवं जल तत्व को शुद्ध करें',
    tipBodyEn: 'Mop floors with a pinch of rock salt on Monday morning (use plain pure water in North-East). Keep fresh drinking water in the North-East or North for mental clarity and smooth cash flow.',
    tipBodyHi: 'सोमवार प्रातः सेंधा नमक के पानी से पोंछा लगाएं (ईशान कोण में शुद्ध जल उपयोग करें)। उत्तर या ईशान में स्वच्छ जल रखने से मानसिक शांति व धन-प्रवाह बढ़ता है।',
    remedyActionEn: 'Ensure no leaking taps exist in the North or North-East today.',
    remedyActionHi: 'आज सुनिश्चित करें कि उत्तर या ईशान कोण में कोई नल टपक तो नहीं रहा।'
  },
  {
    dayIndex: 2,
    auspiciousTagEn: 'Mangalvar • Agni & South-East Protection Day',
    auspiciousTagHi: 'मंगलवार • अग्नि एवं आग्नेय सुरक्षा दिवस',
    zoneFocusEn: 'South-East (Agneya) & South',
    zoneFocusHi: 'आग्नेय कोण (दक्षिण-पूर्व) एवं दक्षिण दिशा',
    tipTitleEn: 'Balance Fire Element & Remove Financial Blockages',
    tipTitleHi: 'अग्नि तत्व संतुलित करें व धन अवरोध दूर करें',
    tipBodyEn: 'Check your South-East kitchen or electrical corner. Avoid placing blue/black water storage near the gas stove. Lighting a small ghee diya or camphor in South-East or puja area protects cash liquidity.',
    tipBodyHi: 'आग्नेय कोण (रसोई या बिजली बोर्ड) की जांच करें। गैस चूल्हे के पास नीले/काले रंग का जल पात्र न रखें। पूजा स्थान या आग्नेय में घी का दीपक/कपूर जलाएं।',
    remedyActionEn: 'Keep the gas stove spotless and avoid wet mops piled in South-East.',
    remedyActionHi: 'गैस चूल्हा स्वच्छ रखें और आग्नेय कोण में गीला पोंछा या कूड़ा न छोड़ें।'
  },
  {
    dayIndex: 3,
    auspiciousTagEn: 'Budhvar • Kubera & North Prosperity Day',
    auspiciousTagHi: 'बुधवार • कुबेर एवं उत्तर समृद्धि दिवस',
    zoneFocusEn: 'North (Kuber Sthan) & Study Desk',
    zoneFocusHi: 'उत्तर दिशा (कुबेर स्थान) एवं कार्य मेज',
    tipTitleEn: 'Activate New Opportunities & Business Growth',
    tipTitleHi: 'नए अवसर, व्यापार वृद्धि एवं बुद्धि बल सक्रिय करें',
    tipBodyEn: 'Place a healthy green indoor plant (Money Plant or Bamboo) in the North zone and keep your work desk facing North or East for sharp communication and steady client inquiries.',
    tipBodyHi: 'उत्तर दिशा में हरा पौधा (मनी प्लांट या बांस) रखें और कार्य मेज पर उत्तर या पूर्व मुख करके बैठें—इससे संवाद कौशल व व्यापारिक अवसर बढ़ते हैं।',
    remedyActionEn: 'Remove red or heavy broken electronics from the North sector.',
    remedyActionHi: 'उत्तर दिशा से लाल रंग की वस्तुएं या खराब इलेक्ट्रॉनिक्स हटाएं।'
  },
  {
    dayIndex: 4,
    auspiciousTagEn: 'Guruvar • Ishaan Wisdom & Grace Day',
    auspiciousTagHi: 'गुरुवार • ईशान ज्ञान एवं गुरु कृपा दिवस',
    zoneFocusEn: 'North-East (Ishaan) & Puja Mandir',
    zoneFocusHi: 'ईशान कोण एवं पूजा स्थान',
    tipTitleEn: 'Strengthen Wisdom, Blessings & Family Harmony',
    tipTitleHi: 'ज्ञान, गुरु कृपा एवं पारिवारिक सौहार्द बढ़ाएं',
    tipBodyEn: 'Keep the North-East corner bright, clean, and fragrant with sandalwood or mild camphor. Keep the Brahmasthan (center) open and meditate for 10 minutes facing North-East.',
    tipBodyHi: 'ईशान कोण को उज्ज्वल, स्वच्छ और चंदन/कपूर की सुगंध से युक्त रखें। ब्रह्मस्थान (मध्य भाग) खाली रखें और प्रातः ईशान मुख होकर 10 मिनट ध्यान करें।',
    remedyActionEn: 'Offer fresh water or tulsi/flowers neatly at your sacred space.',
    remedyActionHi: 'पूजा स्थान में स्वच्छ जल और ताजे पुष्प/तुलसी अर्पित कर व्यवस्था संवारें।'
  },
  {
    dayIndex: 5,
    auspiciousTagEn: 'Shukravar • Mahalakshmi & Harmony Day',
    auspiciousTagHi: 'शुक्रवार • महालक्ष्मी एवं सुख-समृद्धि दिवस',
    zoneFocusEn: 'South-East (Agneya) & Main Doorway',
    zoneFocusHi: 'आग्नेय कोण एवं मुख्य प्रवेश द्वार',
    tipTitleEn: 'Welcome Abundance, Warmth & Relationship Harmony',
    tipTitleHi: 'समृद्धि, सौंदर्य एवं मधुर संबंधों का स्वागत करें',
    tipBodyEn: 'Clean your main entrance threshold before noon and illuminate the doorway with warm light in the evening. Neat shoe placement and a clean South-East kitchen attract financial harmony.',
    tipBodyHi: 'दोपहर से पहले मुख्य द्वार की देहलीज साफ करें और शाम को मधुर रोशनी जलाएं। व्यवस्थित जूता रैक व स्वच्छ रसोई से सुख-समृद्धि बढ़ती है।',
    remedyActionEn: 'Keep fresh flowers or a clean doormat at the entrance today.',
    remedyActionHi: 'आज मुख्य द्वार पर स्वच्छ पायदान और ताजे फूलों की व्यवस्था रखें।'
  },
  {
    dayIndex: 6,
    auspiciousTagEn: 'Shanivar • West Stability & Gains Day',
    auspiciousTagHi: 'शनिवार • पश्चिम स्थिरता एवं कर्म-फल दिवस',
    zoneFocusEn: 'West (Varuna) & South-West (Nairutya)',
    zoneFocusHi: 'पश्चिम दिशा एवं नैऋत्य कोण (दक्षिण-पश्चिम)',
    tipTitleEn: 'Declutter Old Items & Ground Property Stability',
    tipTitleHi: 'पुराना कबाड़ हटाएं एवं स्थायित्व मजबूत करें',
    tipBodyEn: 'Remove broken clocks, old newspapers, and stagnant junk from West and South-West. Keep heavy furniture and master storage stable in the South-West to protect long-term savings.',
    tipBodyHi: 'पश्चिम और नैऋत्य कोण से बंद घड़ियां, पुराने कागज व कबाड़ हटाएं। नैऋत्य कोण में भारी अलमारी व तिजोरी रखने से बचत और स्थायित्व मजबूत होता है।',
    remedyActionEn: 'Discard at least 3 broken or unused items from storage today.',
    remedyActionHi: 'आज घर या ऑफिस से कम से कम 3 टूटी या अनुपयोगी वस्तुएं बाहर करें।'
  }
];

/**
 * Serverless Endpoint: /api/daily-vastu-tip
 * Returns today's bilingual Daily Morning Vastu Tip & Auspicious Greeting.
 * Ready for Vercel Cron (07:00 AM IST / 01:30 UTC) + WhatsApp Cloud API / Twilio dispatch.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed' }));
    return;
  }

  try {
    const url = new URL(req.url || '/api/daily-vastu-tip', 'https://www.vedicwisdom.world');
    const langParam = url.searchParams.get('lang') === 'hi' ? 'hi' : 'en';
    const dispatchMode = url.searchParams.get('dispatch') === '1' || req.method === 'POST';

    const now = new Date();
    const base = WEEKLY_TIPS[now.getDay()] || WEEKLY_TIPS[0];
    const formattedDateEn = now.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const formattedDateHi = now.toLocaleDateString('hi-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const whatsappMessageEn = [
      `🙏 *Good Morning! Warm Vedic Wisdom Greeting*`,
      `📅 *${formattedDateEn}*`,
      `✨ *${base.auspiciousTagEn}*`,
      ``,
      `🧭 *Focus Zone:* ${base.zoneFocusEn}`,
      `🪔 *Today's Vastu Tip — ${base.tipTitleEn}:*`,
      `${base.tipBodyEn}`,
      ``,
      `✅ *Quick Action:* ${base.remedyActionEn}`,
      ``,
      `— *VastuVeda AI — Vedic Wisdom*`,
      `🌐 https://vedic-wisdom-coral.vercel.app`
    ].join('\n');

    const whatsappMessageHi = [
      `🙏 *सुप्रभात! वैदिक विज़डम की ओर से मंगलमय प्रातःकाल शुभकामनाएं*`,
      `📅 *${formattedDateHi}*`,
      `✨ *${base.auspiciousTagHi}*`,
      ``,
      `🧭 *मुख्य दिशा:* ${base.zoneFocusHi}`,
      `🪔 *आज का वास्तु सूत्र — ${base.tipTitleHi}:*`,
      `${base.tipBodyHi}`,
      ``,
      `✅ *आज का सरल उपाय:* ${base.remedyActionHi}`,
      ``,
      `— *वास्तुवेद एआई — वैदिक विज़डम*`,
      `🌐 https://vedic-wisdom-coral.vercel.app`
    ].join('\n');

    let dispatchStatus: {
      attempted: boolean;
      provider: 'whatsapp_cloud_api' | 'twilio' | 'unconfigured';
      message: string;
    } = {
      attempted: false,
      provider: 'unconfigured',
      message: 'Preview mode. Pass ?dispatch=1 or trigger via Vercel Cron with WHATSAPP_CLOUD_API_TOKEN or TWILIO_ACCOUNT_SID.'
    };

    if (dispatchMode) {
      const cronSecret = process.env.CRON_SECRET;
      const authHeader = req.headers['authorization'] || '';
      if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        res.statusCode = 401;
        res.end(JSON.stringify({ ok: false, error: 'Unauthorized cron dispatch' }));
        return;
      }

      const hasCloudApi = Boolean(process.env.WHATSAPP_CLOUD_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
      const hasTwilio = Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM);

      if (hasCloudApi) {
        dispatchStatus = {
          attempted: true,
          provider: 'whatsapp_cloud_api',
          message: 'WhatsApp Cloud API credentials detected; ready to fan out to daily_vastu_subscribers.'
        };
      } else if (hasTwilio) {
        dispatchStatus = {
          attempted: true,
          provider: 'twilio',
          message: 'Twilio WhatsApp credentials detected; ready to fan out to daily_vastu_subscribers.'
        };
      } else {
        dispatchStatus = {
          attempted: false,
          provider: 'unconfigured',
          message: 'No WhatsApp Cloud API or Twilio credentials configured in environment variables yet.'
        };
      }
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        date: now.toISOString().slice(0, 10),
        language: langParam,
        auspiciousTag: langParam === 'hi' ? base.auspiciousTagHi : base.auspiciousTagEn,
        zoneFocus: langParam === 'hi' ? base.zoneFocusHi : base.zoneFocusEn,
        tipTitle: langParam === 'hi' ? base.tipTitleHi : base.tipTitleEn,
        tipBody: langParam === 'hi' ? base.tipBodyHi : base.tipBodyEn,
        remedyAction: langParam === 'hi' ? base.remedyActionHi : base.remedyActionEn,
        whatsappMessage: langParam === 'hi' ? whatsappMessageHi : whatsappMessageEn,
        dispatchStatus
      })
    );
  } catch (err: any) {
    res.statusCode = 500;
    res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal Server Error' }));
  }
}
