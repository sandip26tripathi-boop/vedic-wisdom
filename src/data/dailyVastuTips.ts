/**
 * Daily Morning Vastu Tip & Auspicious Day (Vara / Festival) Engine
 * Bilingual (English & Hindi) — Vedic Wisdom – AI Vastu Pro
 */

export interface DailyVastuTip {
  dayIndex: number; // 0 = Sun .. 6 = Sat
  dayNameEn: string;
  dayNameHi: string;
  planetEn: string;
  planetHi: string;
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
  festivalNoticeEn?: string;
  festivalNoticeHi?: string;
}

const WEEKLY_VASTU_TIPS: DailyVastuTip[] = [
  {
    dayIndex: 0,
    dayNameEn: 'Sunday (Ravivar)',
    dayNameHi: 'रविवार',
    planetEn: 'Surya (Sun)',
    planetHi: 'सूर्य देव',
    auspiciousTagEn: 'Ravivar • Surya & East (Purva) Vitality Day',
    auspiciousTagHi: 'रविवार • सूर्य एवं पूर्व दिशा ऊर्जा दिवस',
    zoneFocusEn: 'East (Purva) & Main Entrance',
    zoneFocusHi: 'पूर्व दिशा एवं मुख्य द्वार',
    tipTitleEn: 'Invite Morning Sunlight & Social Respect',
    tipTitleHi: 'प्रातःकालीन सूर्य ऊर्जा एवं सामाजिक सम्मान बढ़ाएं',
    tipBodyEn:
      'Open your East-facing windows for at least 20 minutes after sunrise. Keep the East zone clutter-free and place a clean copper vessel with water or a Brass Sun symbol on the East wall to strengthen leadership, health, and social connections.',
    tipBodyHi:
      'सूर्योदय के बाद कम से कम 20 मिनट पूर्व दिशा की खिड़कियां खोलें। पूर्व क्षेत्र को साफ व अव्यवस्था-मुक्त रखें तथा तांबे के लोटे में जल या पीतल का सूर्य प्रतीक पूर्व दीवार पर लगाकर स्वास्थ्य, नेतृत्व और सामाजिक प्रतिष्ठा को सशक्त करें।',
    remedyActionEn: 'Clear shoes or storage boxes from the East sector today.',
    remedyActionHi: 'आज पूर्व दिशा से जूते-चप्पल या भारी कबाड़ तुरंत हटाएं।'
  },
  {
    dayIndex: 1,
    dayNameEn: 'Monday (Somvar)',
    dayNameHi: 'सोमवार',
    planetEn: 'Chandra (Moon)',
    planetHi: 'चंद्र देव',
    auspiciousTagEn: 'Somvar • Chandra & North-East Peace Day',
    auspiciousTagHi: 'सोमवार • चंद्र एवं ईशान शांति दिवस',
    zoneFocusEn: 'North-East (Ishaan) & North-West (Vayavya)',
    zoneFocusHi: 'ईशान कोण (उत्तर-पूर्व) एवं वायव्य कोण',
    tipTitleEn: 'Calm the Mind & Purify Water Energy',
    tipTitleHi: 'मन की शांति एवं जल तत्व को शुद्ध करें',
    tipBodyEn:
      'Mop your floors with a pinch of rock salt (Sendha Namak) on Monday morning (except North-East marble if sensitive, use plain pure water there). Keep fresh drinking water in the North-East or North to attract mental clarity, emotional peace, and smooth cash flow.',
    tipBodyHi:
      'सोमवार प्रातः घर में हल्के सेंधा नमक के पानी से पोंछा लगाएं (ईशान कोण में शुद्ध जल का उपयोग करें)। उत्तर या ईशान कोण में स्वच्छ पीने का जल रखने से मानसिक शांति, स्पष्ट निर्णय और सहज धन-प्रवाह बढ़ता है।',
    remedyActionEn: 'Ensure no leaking taps exist in the North or North-East today.',
    remedyActionHi: 'आज सुनिश्चित करें कि उत्तर या ईशान कोण में कोई नल टपक तो नहीं रहा।'
  },
  {
    dayIndex: 2,
    dayNameEn: 'Tuesday (Mangalvar)',
    dayNameHi: 'मंगलवार',
    planetEn: 'Mangal (Mars)',
    planetHi: 'मंगल देव',
    auspiciousTagEn: 'Mangalvar • Agni & South-East Protection Day',
    auspiciousTagHi: 'मंगलवार • अग्नि एवं आग्नेय सुरक्षा दिवस',
    zoneFocusEn: 'South-East (Agneya) & South',
    zoneFocusHi: 'आग्नेय कोण (दक्षिण-पूर्व) एवं दक्षिण दिशा',
    tipTitleEn: 'Balance Fire Element & Remove Financial Blockages',
    tipTitleHi: 'अग्नि तत्व संतुलित करें व धन अवरोध दूर करें',
    tipBodyEn:
      'Check your South-East kitchen or electrical corner. Avoid placing blue/black water storage or clutter near the gas stove. Lighting a small ghee diya or camphor in the South-East or temple area removes lethargy and protects cash liquidity.',
    tipBodyHi:
      'अपने आग्नेय कोण (रसोई या बिजली के मुख्य बोर्ड) की जांच करें। गैस चूल्हे के पास नीले/काले रंग का जल पात्र या कबाड़ न रखें। पूजा स्थान या आग्नेय दिशा में शुद्ध घी का दीपक/कपूर जलाने से आलस्य दूर होता है और नकदी प्रवाह सुधरता है।',
    remedyActionEn: 'Keep the gas stove spotless and avoid wet mops piled in South-East.',
    remedyActionHi: 'गैस चूल्हा स्वच्छ रखें और आग्नेय कोण में गीला पोंछा या कूड़ा न छोड़ें।'
  },
  {
    dayIndex: 3,
    dayNameEn: 'Wednesday (Budhvar)',
    dayNameHi: 'बुधवार',
    planetEn: 'Budh (Mercury)',
    planetHi: 'बुध देव',
    auspiciousTagEn: 'Budhvar • Kubera & North Prosperity Day',
    auspiciousTagHi: 'बुधवार • कुबेर एवं उत्तर समृद्धि दिवस',
    zoneFocusEn: 'North (Kuber Sthan) & Study Desk',
    zoneFocusHi: 'उत्तर दिशा (कुबेर स्थान) एवं अध्ययन/कार्य मेज',
    tipTitleEn: 'Activate New Opportunities & Business Growth',
    tipTitleHi: 'नए अवसर, व्यापार वृद्धि एवं बुद्धि बल सक्रिय करें',
    tipBodyEn:
      'North is governed by Lord Kubera and Mercury. Place a healthy green indoor plant (like Money Plant or Bamboo in water/green pot) in the North zone and keep your work desk facing North or East for sharp communication and steady client inquiries.',
    tipBodyHi:
      'उत्तर दिशा कुबेर और बुध से जुड़ी है। उत्तर दिशा में हरा पौधा (मनी प्लांट या बांस का पौधा) रखें और अपनी कार्य मेज पर उत्तर या पूर्व मुख करके बैठें—इससे संवाद कौशल, नए ग्राहक और व्यापारिक अवसर बढ़ते हैं।',
    remedyActionEn: 'Remove red or heavy broken electronics from the North sector.',
    remedyActionHi: 'उत्तर दिशा से लाल रंग की वस्तुएं या खराब इलेक्ट्रॉनिक्स हटाएं।'
  },
  {
    dayIndex: 4,
    dayNameEn: 'Thursday (Guruvar)',
    dayNameHi: 'गुरुवार',
    planetEn: 'Brihaspati (Jupiter)',
    planetHi: 'बृहस्पति देव',
    auspiciousTagEn: 'Guruvar • Ishaan Wisdom & Grace Day',
    auspiciousTagHi: 'गुरुवार • ईशान ज्ञान एवं गुरु कृपा दिवस',
    zoneFocusEn: 'North-East (Ishaan) & Puja Mandir',
    zoneFocusHi: 'ईशान कोण एवं पूजा स्थान',
    tipTitleEn: 'Strengthen Wisdom, Blessings & Family Harmony',
    tipTitleHi: 'ज्ञान, गुरु कृपा एवं पारिवारिक सौहार्द बढ़ाएं',
    tipBodyEn:
      'Keep the North-East corner bright, clean, and fragrant with sandalwood or mild camphor. Avoid heavy storage or yellow/red clutter in the Brahmasthan (center). Reading or meditating for 10 minutes facing North-East aligns Jupiter energy.',
    tipBodyHi:
      'ईशान कोण (उत्तर-पूर्व) को उज्ज्वल, स्वच्छ और चंदन/कपूर की सौम्य सुगंध से युक्त रखें। घर के मध्य भाग (ब्रह्मस्थान) को खाली रखें। प्रातः ईशान मुख होकर 10 मिनट ध्यान या स्वाध्याय करने से ज्ञान और सौभाग्य बढ़ता है।',
    remedyActionEn: 'Offer fresh water or tulsi/flowers neatly at your sacred space.',
    remedyActionHi: 'पूजा स्थान में स्वच्छ जल और ताजे पुष्प/तुलसी अर्पित कर व्यवस्था संवारें।'
  },
  {
    dayIndex: 5,
    dayNameEn: 'Friday (Shukravar)',
    dayNameHi: 'शुक्रवार',
    planetEn: 'Shukra (Venus)',
    planetHi: 'शुक्र देव',
    auspiciousTagEn: 'Shukravar • Mahalakshmi & Harmony Day',
    auspiciousTagHi: 'शुक्रवार • महालक्ष्मी एवं सुख-समृद्धि दिवस',
    zoneFocusEn: 'South-East (Agneya) & Main Doorway',
    zoneFocusHi: 'आग्नेय कोण एवं मुख्य प्रवेश द्वार',
    tipTitleEn: 'Welcome Abundance, Warmth & Relationship Harmony',
    tipTitleHi: 'समृद्धि, सौंदर्य एवं मधुर संबंधों का स्वागत करें',
    tipBodyEn:
      'Clean your main entrance threshold before noon and ensure warm lighting illuminates the doorway in the evening. Pleasant fragrance, neat shoe placement, and a clean South-East kitchen attract Venusian comfort and financial harmony.',
    tipBodyHi:
      'दोपहर से पहले मुख्य द्वार की देहलीज साफ करें और सायंकाल प्रवेश द्वार पर मधुर गर्म रोशनी जलाएं। सुगंधित वातावरण, व्यवस्थित जूता रैक और स्वच्छ रसोई से शुक्र ग्रह की सुख-समृद्धि व पारिवारिक मधुरता बढ़ती है।',
    remedyActionEn: 'Keep fresh flowers or a clean doormat at the entrance today.',
    remedyActionHi: 'आज मुख्य द्वार पर स्वच्छ पायदान और ताजे फूलों की व्यवस्था रखें।'
  },
  {
    dayIndex: 6,
    dayNameEn: 'Saturday (Shanivar)',
    dayNameHi: 'शनिवार',
    planetEn: 'Shani (Saturn)',
    planetHi: 'शनि देव',
    auspiciousTagEn: 'Shanivar • West Stability & Gains Day',
    auspiciousTagHi: 'शनिवार • पश्चिम स्थिरता एवं कर्म-फल दिवस',
    zoneFocusEn: 'West (Varuna) & South-West (Nairutya)',
    zoneFocusHi: 'पश्चिम दिशा एवं नैऋत्य कोण (दक्षिण-पश्चिम)',
    tipTitleEn: 'Declutter Old Items & Ground Property Stability',
    tipTitleHi: 'पुराना कबाड़ हटाएं एवं स्थायित्व मजबूत करें',
    tipBodyEn:
      'Saturday is ideal for removing broken clocks, unused newspapers, and stagnant junk from the West and South-West. Keep heavy furniture and master storage stable in the South-West to protect long-term savings and career stability.',
    tipBodyHi:
      'शनिवार को पश्चिम और नैऋत्य कोण से बंद घड़ियां, पुराने रद्दी कागज और अनुपयोगी सामान हटाएं। नैऋत्य कोण (दक्षिण-पश्चिम) में भारी अलमारी व मुख्य तिजोरी को व्यवस्थित रखने से बचत, पद और स्थायित्व मजबूत होता है।',
    remedyActionEn: 'Discard at least 3 broken or unused items from storage today.',
    remedyActionHi: 'आज घर या ऑफिस से कम से कम 3 टूटी या अनुपयोगी वस्तुएं बाहर करें।'
  }
];

interface SpecialOccasion {
  monthDay: string; // MM-DD
  nameEn: string;
  nameHi: string;
}

const SPECIAL_SOLAR_OCCASIONS: SpecialOccasion[] = [
  { monthDay: '01-14', nameEn: 'Makar Sankranti Auspicious Solar Transit', nameHi: 'मकर संक्रांति पुण्य सूर्य पर्व' },
  { monthDay: '01-26', nameEn: 'Republic Day Harmony Blessing', nameHi: 'गणतंत्र दिवस मंगल कामना' },
  { monthDay: '08-15', nameEn: 'Independence Day Prosperity Blessing', nameHi: 'स्वतंत्रता दिवस शुभ कामना' },
  { monthDay: '11-30', nameEn: 'Margashirsha Shukla Shubh Din', nameHi: 'मार्गशीर्ष शुक्ल शुभ दिन' }
];

export interface ComputedDailyVastuTip extends DailyVastuTip {
  dateIso: string;
  formattedDateEn: string;
  formattedDateHi: string;
  morningGreetingEn: string;
  morningGreetingHi: string;
}

export function getTodayVastuTip(date: Date = new Date()): ComputedDailyVastuTip {
  const dayIndex = date.getDay();
  const base = WEEKLY_VASTU_TIPS[dayIndex] || WEEKLY_VASTU_TIPS[0];

  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const monthDay = `${mm}-${dd}`;
  const occasion = SPECIAL_SOLAR_OCCASIONS.find((o) => o.monthDay === monthDay);

  const formattedDateEn = date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const formattedDateHi = date.toLocaleDateString('hi-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const auspiciousTagEn = occasion ? `${occasion.nameEn} • ${base.auspiciousTagEn}` : base.auspiciousTagEn;
  const auspiciousTagHi = occasion ? `${occasion.nameHi} • ${base.auspiciousTagHi}` : base.auspiciousTagHi;

  const morningGreetingEn = [
    `🙏 *Suprabhat! Warm Vedic Wisdom Morning Greeting*`,
    `📅 *${formattedDateEn}*`,
    `✨ *${auspiciousTagEn}*`,
    ``,
    `🧭 *Focus Zone:* ${base.zoneFocusEn}`,
    `🪔 *Today's Vastu Tip — ${base.tipTitleEn}:*`,
    `${base.tipBodyEn}`,
    ``,
    `✅ *Quick Action:* ${base.remedyActionEn}`,
    ``,
    `— *VastuVeda AI — Vedic Wisdom*`,
    `WhatsApp Specialist Desk: +91 9039757766`,
    `🌐 https://vedic-wisdom-coral.vercel.app`
  ].join('\n');

  const morningGreetingHi = [
    `🙏 *सुप्रभात! वैदिक विज़डम की ओर से मंगलमय प्रातःकाल शुभकामनाएं*`,
    `📅 *${formattedDateHi}*`,
    `✨ *${auspiciousTagHi}*`,
    ``,
    `🧭 *मुख्य दिशा:* ${base.zoneFocusHi}`,
    `🪔 *आज का वास्तु सूत्र — ${base.tipTitleHi}:*`,
    `${base.tipBodyHi}`,
    ``,
    `✅ *आज का सरल उपाय:* ${base.remedyActionHi}`,
    ``,
    `— *VastuVeda AI — वैदिक विज़डम*`,
    `वास्तु विशेषज्ञ डेस्क: +91 9039757766`,
    `🌐 https://vedic-wisdom-coral.vercel.app`
  ].join('\n');

  return {
    ...base,
    auspiciousTagEn,
    auspiciousTagHi,
    dateIso: date.toISOString().slice(0, 10),
    formattedDateEn,
    formattedDateHi,
    morningGreetingEn,
    morningGreetingHi
  };
}
