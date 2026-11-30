import {
  VastuPropertyMode,
  PanchtatvaElement,
  PROPERTY_CATEGORIES,
  SPECIALIZED_ITEMS
} from './vastuCatalog12';

export type { VastuPropertyMode, PanchtatvaElement };
export { PROPERTY_CATEGORIES };

export type TagItemId = string;

export const HOME_PART2_IDS = new Set<string>([
  'inverter',
  'ac',
  'heater',
  'gas_stove',
  'safe',
  'mirror',
  'computer',
  'television',
  'wall_watch',
  'dustbin',
  'medicine_box',
  'washing_machine',
  'electric_meter',
  'pets'
]);

export const OFFICE_PART2_IDS = new Set<string>([
  'office_computer',
  'office_inverter',
  'office_ac',
  'office_meter',
  'office_water',
  'office_dustbin',
  'office_watch',
  'office_weight'
]);

export interface TagItemMeta {
  id: TagItemId;
  mode: VastuPropertyMode;
  nameEn: string;
  nameHi: string;
  subtitleEn: string;
  subtitleHi: string;
  icon: string;
  element: PanchtatvaElement;
  idealZones: string[];
  neutralZones: string[];
  recommendedDirectionEn: string;
  recommendedDirectionHi: string;
  auspiciousNoteEn: string;
  auspiciousNoteHi: string;
  neutralNoteEn: string;
  neutralNoteHi: string;
  defectNoteEn: string;
  defectNoteHi: string;
  idealTipsEn: string[];
  idealTipsHi: string[];
  remedyBaseEn: string[];
  remedyBaseHi: string[];
}

export interface DirectionInfo {
  code: string;
  nameEn: string;
  nameHi: string;
  element: PanchtatvaElement;
  elementEn: string;
  elementHi: string;
  colorEn: string;
  colorHi: string;
  metalEn: string;
  metalHi: string;
}

const ZONE_ELEMENT_MAP: Record<
  PanchtatvaElement,
  { elementEn: string; elementHi: string; colorEn: string; colorHi: string; metalEn: string; metalHi: string }
> = {
  Water: {
    elementEn: 'Water (Jal)',
    elementHi: 'जल तत्व',
    colorEn: 'Ice Blue, Off-White, or Light Silver',
    colorHi: 'हल्का नीला, ऑफ-व्हाइट या सिल्वर रंग',
    metalEn: 'Aluminum Strip (एल्युमिनियम पट्टी)',
    metalHi: 'एल्युमिनियम की पट्टी (Aluminum Strip)'
  },
  Air: {
    elementEn: 'Air / Wood (Vayu)',
    elementHi: 'वायु / काष्ठ तत्व',
    colorEn: 'Pastel Green, Mint, or Natural Wood',
    colorHi: 'हल्का हरा, मिंट या प्राकृतिक लकड़ी का रंग',
    metalEn: 'Stainless Steel Strip (स्टेनलेस स्टील पट्टी)',
    metalHi: 'स्टेनलेस स्टील की पट्टी (Stainless Steel Strip)'
  },
  Fire: {
    elementEn: 'Fire (Agni)',
    elementHi: 'अग्नि तत्व',
    colorEn: 'Coral Red, Warm Orange, or Soft Pink',
    colorHi: 'मूंगा लाल, नारंगी या हल्का गुलाबी रंग',
    metalEn: 'Copper Strip (तांबे की पट्टी)',
    metalHi: 'तांबे की पट्टी (Copper Strip)'
  },
  Earth: {
    elementEn: 'Earth (Prithvi)',
    elementHi: 'पृथ्वी तत्व',
    colorEn: 'Warm Yellow, Cream, Sand, or Beige',
    colorHi: 'हल्का पीला, क्रीम, सैंड या बेज रंग',
    metalEn: 'Brass Strip (पीतल की पट्टी)',
    metalHi: 'पीतल की पट्टी (Brass Strip)'
  },
  Space: {
    elementEn: 'Space (Akash)',
    elementHi: 'आकाश तत्व',
    colorEn: 'Pure White, Pearl Grey, or Champagne Gold',
    colorHi: 'सफेद, पर्ल ग्रे या हल्का सुनहरा रंग',
    metalEn: 'Iron / Stainless Steel Strip (स्टील पट्टी)',
    metalHi: 'स्टेनलेस स्टील / लोहे की पट्टी'
  }
};

export function get16Direction(deg: number): DirectionInfo {
  const norm = ((deg % 360) + 360) % 360;
  const zones: { code: string; nameEn: string; nameHi: string; element: PanchtatvaElement }[] = [
    { code: 'N', nameEn: 'North', nameHi: 'उत्तर (N)', element: 'Water' },
    { code: 'NNE', nameEn: 'North-North-East', nameHi: 'उत्तर-उत्तर-पूर्व (NNE)', element: 'Water' },
    { code: 'NE', nameEn: 'North-East (Ishan)', nameHi: 'ईशान कोण (NE)', element: 'Water' },
    { code: 'ENE', nameEn: 'East-North-East', nameHi: 'पूर्व-उत्तर-पूर्व (ENE)', element: 'Air' },
    { code: 'E', nameEn: 'East', nameHi: 'पूर्व (E)', element: 'Air' },
    { code: 'ESE', nameEn: 'East-South-East', nameHi: 'पूर्व-दक्षिण-पूर्व (ESE)', element: 'Air' },
    { code: 'SE', nameEn: 'South-East (Agni)', nameHi: 'आग्नेय कोण (SE)', element: 'Fire' },
    { code: 'SSE', nameEn: 'South-South-East', nameHi: 'दक्षिण-दक्षिण-पूर्व (SSE)', element: 'Fire' },
    { code: 'S', nameEn: 'South', nameHi: 'दक्षिण (S)', element: 'Fire' },
    { code: 'SSW', nameEn: 'South-South-West', nameHi: 'दक्षिण-दक्षिण-पश्चिम (SSW)', element: 'Earth' },
    { code: 'SW', nameEn: 'South-West (Nairutya)', nameHi: 'नैऋत्य कोण (SW)', element: 'Earth' },
    { code: 'WSW', nameEn: 'West-South-West', nameHi: 'पश्चिम-दक्षिण-पश्चिम (WSW)', element: 'Space' },
    { code: 'W', nameEn: 'West', nameHi: 'पश्चिम (W)', element: 'Space' },
    { code: 'WNW', nameEn: 'West-North-West', nameHi: 'पश्चिम-उत्तर-पश्चिम (WNW)', element: 'Space' },
    { code: 'NW', nameEn: 'North-West (Vayu)', nameHi: 'वायव्य कोण (NW)', element: 'Space' },
    { code: 'NNW', nameEn: 'North-North-West', nameHi: 'उत्तर-उत्तर-पश्चिम (NNW)', element: 'Water' }
  ];

  const index = Math.floor(((norm + 11.25) % 360) / 22.5);
  const z = zones[index] || zones[0];
  const elMeta = ZONE_ELEMENT_MAP[z.element];

  return {
    ...z,
    ...elMeta
  };
}

export interface PadaInfo {
  code: string;
  devtaName: string;
  status: 'balanced' | 'needs_attention' | 'defect';
  effectEn: string;
  effectHi: string;
}

export function get32EntrancePada(deg: number): PadaInfo {
  const norm = ((deg % 360) + 360) % 360;
  const padas: { code: string; devta: string; status: 'balanced' | 'needs_attention' | 'defect'; en: string; hi: string }[] = [
    { code: 'N5', devta: 'Mukhya', status: 'balanced', en: 'Excellent for wealth, career growth, and smooth opportunities.', hi: 'धन, करियर और नए अवसरों के लिए अत्यंत शुभ पद।' },
    { code: 'N6', devta: 'Bhallat', status: 'balanced', en: 'Brings prosperity, abundance, and financial stability.', hi: 'समृद्धि, प्रचुरता और आर्थिक स्थिरता प्रदान करता है।' },
    { code: 'N7', devta: 'Soma', status: 'needs_attention', en: 'Brings spiritual inclination; needs slight grounding for business.', hi: 'आध्यात्मिक झुकाव देता है; व्यापार हेतु हल्का संतुलन उपयोगी।' },
    { code: 'N8', devta: 'Bhujag', status: 'defect', en: 'Can cause hesitation or trust issues; easily balanced with Aluminum strip.', hi: 'निर्णय में झिझक दे सकता है; एल्युमिनियम पट्टी से सरल समाधान।' },
    { code: 'E1', devta: 'Shikhi', status: 'defect', en: 'High energy; may trigger sudden expenses if unbalanced.', hi: 'अचानक खर्च बढ़ा सकता है; तांबे/स्टील पट्टी से संतुलित होता है।' },
    { code: 'E2', devta: 'Parjanya', status: 'needs_attention', en: 'Moderate gateway; best for creative pursuits.', hi: 'मध्यम द्वार; रचनात्मक कार्यों के लिए अनुकूल।' },
    { code: 'E3', devta: 'Jayant', status: 'balanced', en: 'Auspicious! Attracts success, recognition, and social support.', hi: 'अत्यंत शुभ! सफलता, सम्मान और सामाजिक सहयोग दिलाता है।' },
    { code: 'E4', devta: 'Mahendra', status: 'balanced', en: 'Golden Entrance! Brings authority, leadership, and government favor.', hi: 'सर्वश्रेष्ठ मुख्य द्वार! नेतृत्व, पद-प्रतिष्ठा और लाभ देता है।' },
    { code: 'E5', devta: 'Surya', status: 'needs_attention', en: 'Generates strong willpower; keep threshold calm and clutter-free.', hi: 'प्रबल इच्छाशक्ति देता है; द्वार को शांत और स्वच्छ रखें।' },
    { code: 'E6', devta: 'Satya', status: 'needs_attention', en: 'Truthful nature; may occasionally feel unappreciated.', hi: 'सत्यनिष्ठ स्वभाव; कभी-कभी प्रयासों का श्रेय कम मिलता है।' },
    { code: 'E7', devta: 'Bhrisha', status: 'defect', en: 'Can create restlessness or friction; balance with Green/Steel strip.', hi: 'बेचैनी या तनाव दे सकता है; हरी टेप या स्टील पट्टी से ठीक करें।' },
    { code: 'E8', devta: 'Antariksha', status: 'defect', en: 'Risk of financial leakage; install Copper/Brass strip at threshold.', hi: 'अनावश्यक खर्च रोकें; दहलीज पर धातु पट्टी लगाएं।' },
    { code: 'S1', devta: 'Anil', status: 'needs_attention', en: 'Moderate South-East gate; keep fire elements balanced.', hi: 'मध्यम आग्नेय द्वार; अग्नि तत्व को संतुलित रखें।' },
    { code: 'S2', devta: 'Pusha', status: 'needs_attention', en: 'Supports steady service work; avoid clutter.', hi: 'नौकरी व सेवा कार्यों के लिए ठीक; सफाई बनाए रखें।' },
    { code: 'S3', devta: 'Vitatha', status: 'balanced', en: 'Very good South gate! Generates steady cashflow and growth.', hi: 'दक्षिण का शुभ द्वार! निरंतर आय और प्रगति देता है।' },
    { code: 'S4', devta: 'Grihakshat', status: 'balanced', en: 'Most auspicious South entrance! Brings prosperity and strength.', hi: 'दक्षिण का सर्वश्रेष्ठ द्वार! समृद्धि और मजबूती प्रदान करता है।' },
    { code: 'S5', devta: 'Yama', status: 'defect', en: 'Can cause delays or legal friction; balance with Copper strip.', hi: 'कार्यों में देरी दे सकता है; तांबे की पट्टी से तुरंत संतुलित करें।' },
    { code: 'S6', devta: 'Gandharva', status: 'defect', en: 'May lead to overspending; apply Copper/Red balance strip.', hi: 'अधिक खर्च करा सकता है; तांबे की पट्टी लगाएं।' },
    { code: 'S7', devta: 'Bhringraj', status: 'defect', en: 'Drains energy and motivation; seal threshold with Brass strip.', hi: 'ऊर्जा में कमी लाता है; पीतल की पट्टी से सील करें।' },
    { code: 'S8', devta: 'Mriga', status: 'defect', en: 'Saps strength; apply Brass threshold strip and bright lighting.', hi: 'पीतल की पट्टी और तेज़ रोशनी से तुरंत संतुलित करें।' },
    { code: 'W1', devta: 'Pitri', status: 'defect', en: 'Heavy SW corner gate; balance with Yellow/Brass strip.', hi: 'भारी नैऋत्य द्वार; पीले रंग व पीतल की पट्टी से संतुलित करें।' },
    { code: 'W2', devta: 'Dauwarik', status: 'needs_attention', en: 'Needs careful financial planning; keep entrance brightly lit.', hi: 'आर्थिक अनुशासन आवश्यक; द्वार पर अच्छी रोशनी रखें।' },
    { code: 'W3', devta: 'Sugriva', status: 'balanced', en: 'Auspicious West gate! Multiplies savings and business gains.', hi: 'शुभ पश्चिम द्वार! बचत और व्यापारिक लाभ बढ़ाता है।' },
    { code: 'W4', devta: 'Pushpadanta', status: 'balanced', en: 'Golden West Entrance! Brings fulfilment of desires and wealth.', hi: 'पश्चिम का सर्वश्रेष्ठ द्वार! मनोकामनाएं और धन लाभ देता है।' },
    { code: 'W5', devta: 'Varuna', status: 'balanced', en: 'Good for steady intellect, clarity, and global connections.', hi: 'बौद्धिक स्पष्टता और दूरस्थ संपर्क के लिए उत्तम।' },
    { code: 'W6', devta: 'Asura', status: 'defect', en: 'May trigger anxiety or delays; balance with White/Steel strip.', hi: 'चिंता या विलंब दे सकता है; सफेद टेप/स्टील पट्टी से संतुलित करें।' },
    { code: 'W7', devta: 'Shosha', status: 'defect', en: 'Drains enthusiasm; apply Steel/White threshold remedy.', hi: 'उत्साह में कमी; स्टील पट्टी और सफेद प्रकाश से संतुलित करें।' },
    { code: 'W8', devta: 'Papayakshma', status: 'defect', en: 'Health/financial stress risk; neutralize with Steel/Alum strip.', hi: 'तनाव से बचने हेतु स्टील/एल्युमिनियम पट्टी लगाएं।' },
    { code: 'N1', devta: 'Roga', status: 'defect', en: 'NW-North gate can drain immunity; apply Aluminum strip.', hi: 'स्वास्थ्य व ऊर्जा में कमी; एल्युमिनियम पट्टी से संतुलित करें।' },
    { code: 'N2', devta: 'Naga', status: 'needs_attention', en: 'May cause minor misunderstandings; keep doorway bright.', hi: 'हल्की गलतफहमी दे सकता है; द्वार को उज्ज्वल रखें।' },
    { code: 'N3', devta: 'Mukhya', status: 'balanced', en: 'Auspicious North entrance! Attracts wealth and career momentum.', hi: 'शुभ उत्तर द्वार! धन आगमन और करियर में तेज़ी लाता है।' },
    { code: 'N4', devta: 'Bhallat', status: 'balanced', en: 'Most auspicious North gate! Brings abundant prosperity.', hi: 'उत्तर का सर्वश्रेष्ठ द्वार! अपार सुख-समृद्धि प्रदान करता है।' }
  ];

  const idx = Math.floor(norm / 11.25) % 32;
  const p = padas[idx];
  return {
    code: p.code,
    devtaName: p.devta,
    status: p.status,
    effectEn: p.en,
    effectHi: p.hi
  };
}

export const ALL_TAG_ITEMS: TagItemMeta[] = [
  // =========================================================================
  // SECTION A: HOME VASTU ZONES (33 Items)
  // =========================================================================
  {
    id: 'home_brahmasthan',
    mode: 'home',
    nameEn: 'Home / Brahmasthan',
    nameHi: 'ब्रह्मस्थान (केंद्र)',
    subtitleEn: 'Central Cosmic Core of Home',
    subtitleHi: 'घर का केंद्रीय ऊर्जा बिंदु',
    icon: 'Compass',
    element: 'Space',
    idealZones: ['N', 'NE', 'E', 'NNE', 'ENE'],
    neutralZones: ['NW', 'W', 'SE', 'NNW'],
    recommendedDirectionEn: 'Open, Clutter-Free Center Facing North/East',
    recommendedDirectionHi: 'खुला, स्वच्छ केंद्र (उत्तर/पूर्व मुख)',
    auspiciousNoteEn: 'Central Brahmasthan is open and harmoniously oriented, allowing Prana energy to circulate freely across all rooms.',
    auspiciousNoteHi: 'घर का केंद्र (ब्रह्मस्थान) संतुलित और खुला है, जिससे पूरे घर में सकारात्मक प्राण ऊर्जा का संचार होता है।',
    neutralNoteEn: 'Center orientation is moderate; ensure zero heavy furniture or pillars sit at the exact geometric center.',
    neutralNoteHi: 'केंद्र की स्थिति सामान्य है; ध्यान रखें कि बीच में कोई भारी सामान या खंभा न हो।',
    defectNoteEn: 'Center energy feels blocked or misaligned; heavy load at center restricts overall harmony.',
    defectNoteHi: 'ब्रह्मस्थान में भार या अवरोध ऊर्जा के प्रवाह को बाधित कर सकता है।',
    idealTipsEn: ['Keep the exact center open, bright, and free of heavy furniture.', 'Use light cream or white flooring tones.'],
    idealTipsHi: ['घर के मध्य भाग को हमेशा खाली और प्रकाशमय रखें।', 'केंद्र में हल्के क्रीम या सफेद रंग का प्रयोग करें।'],
    remedyBaseEn: ['Remove heavy tables, pillars, or clutter from the geometric center.', 'Place a small crystal lotus or camphor diffuser near the center wall.'],
    remedyBaseHi: ['केंद्र से भारी सामान हटाएं और स्थान को खुला रखें।', 'केंद्र के पास क्रिस्टल या कपूर डिफ्यूज़र रखें।']
  },
  {
    id: 'entrance',
    mode: 'home',
    nameEn: 'Home Entrance',
    nameHi: 'मुख्य प्रवेश द्वार',
    subtitleEn: '32-Pada Threshold Gateway',
    subtitleHi: '32-पद ऊर्जा प्रवेश द्वार',
    icon: 'DoorOpen',
    element: 'Space',
    idealZones: ['N', 'NE', 'E', 'W'],
    neutralZones: ['NNE', 'ENE', 'S', 'NW'],
    recommendedDirectionEn: 'N3, N4, E3, E4, S3, S4, W3, W4',
    recommendedDirectionHi: 'उत्तर (N3, N4), पूर्व (E3, E4), दक्षिण (S3, S4), पश्चिम (W3, W4)',
    auspiciousNoteEn: 'Main entrance opens in an auspicious Pada, welcoming prosperity and good health.',
    auspiciousNoteHi: 'मुख्य द्वार शुभ पद में है, जो घर में सुख, समृद्धि और शुभ अवसर लाता है।',
    neutralNoteEn: 'Main entrance is in a neutral zone; minor threshold grounding keeps energy positive.',
    neutralNoteHi: 'मुख्य द्वार सामान्य पद में है; दहलीज पर हल्के उपाय से शुभता बढ़ेगी।',
    defectNoteEn: 'Entrance falls in a draining Pada; easily neutralized with a concealed metal strip.',
    defectNoteHi: 'मुख्य द्वार कमज़ोर पद में है; दहलीज पर धातु की पट्टी से तुरंत संतुलित करें।',
    idealTipsEn: ['Keep threshold clean, well-lit, and place a brass/marigold toran.', 'Avoid shoe racks directly blocking the main door.'],
    idealTipsHi: ['मुख्य द्वार साफ और रोशन रखें, जूते-चप्पल द्वार के ठीक सामने न रखें।', 'द्वार पर शुभ स्वस्तिक या तोरण लगाएं।'],
    remedyBaseEn: ['Install a concealed metal strip across the door threshold matching the zone element.', 'Keep a bright warm LED light above the entrance nameplate.'],
    remedyBaseHi: ['दहलीज के नीचे या किनारे पर संबंधित तत्व की धातु पट्टी लगाएं।', 'नेमप्लेट के ऊपर उज्ज्वल और गर्म रोशनी रखें।']
  },
  {
    id: 'ac',
    mode: 'home',
    nameEn: 'AC',
    nameHi: 'एसी (AC)',
    subtitleEn: 'Cooling & Air Circulation',
    subtitleHi: 'शीतलता व वायु प्रवाह',
    icon: 'Wind',
    element: 'Air',
    idealZones: ['NW', 'WNW', 'N', 'E', 'ENE'],
    neutralZones: ['NE', 'NNE', 'W', 'NNW'],
    recommendedDirectionEn: 'North-West, West-North-West, North, East',
    recommendedDirectionHi: 'वायव्य (NW), पश्चिम-उत्तर-पश्चिम (WNW), उत्तर, पूर्व',
    auspiciousNoteEn: 'AC placement aligns with Air/Water cooling zones, promoting calm thoughts and sound sleep.',
    auspiciousNoteHi: 'एसी की स्थिति वायु/जल क्षेत्र में अत्यंत शुभ है, जो मानसिक शांति और गहरी नींद देती है।',
    neutralNoteEn: 'AC placement is acceptable; keep drain pipe clean and avoid dripping.',
    neutralNoteHi: 'एसी की स्थिति सामान्य है; पानी का निकास सुचारु रखें।',
    defectNoteEn: 'AC in a Fire/Earth zone can dampen motivation or create thermal element friction.',
    defectNoteHi: 'अग्नि या पृथ्वी क्षेत्र में एसी होने से ऊर्जा में ठंडापन या आलस्य आ सकता है।',
    idealTipsEn: ['Ensure AC condensate pipe drains smoothly without stagnation.', 'Keep airflow directed away from direct head-on bed blasts.'],
    idealTipsHi: ['एसी के पानी का पाइप साफ रखें और पानी टपकने न दें।', 'हवा का सीधा झोंका सिर की ओर न रखें।'],
    remedyBaseEn: ['Apply a small cream/yellow or copper-accent border near the unit if in Fire/Earth zones.', 'Keep a warm table lamp nearby to balance coolness.'],
    remedyBaseHi: ['अग्नि/पृथ्वी दिशा में एसी होने पर पास में गर्म रोशनी वाला लैंप या क्रीम बॉर्डर लगाएं।']
  },
  {
    id: 'bar',
    mode: 'home',
    nameEn: 'Bar',
    nameHi: 'बार (Bar)',
    subtitleEn: 'Social & Beverage Lounge',
    subtitleHi: 'पेय व मनोरंजन क्षेत्र',
    icon: 'Wine',
    element: 'Water',
    idealZones: ['WNW', 'NW', 'W', 'ESE'],
    neutralZones: ['N', 'NNW', 'SW'],
    recommendedDirectionEn: 'West-North-West, North-West, West',
    recommendedDirectionHi: 'पश्चिम-उत्तर-पश्चिम (WNW), वायव्य (NW), पश्चिम',
    auspiciousNoteEn: 'Bar lounge in West/NW supports social relaxation without disturbing sacred zones.',
    auspiciousNoteHi: 'बार क्षेत्र पश्चिम/वायव्य में संतुलित है, जो सामाजिक मिलनसारिता के लिए अनुकूल है।',
    neutralNoteEn: 'Bar placement is neutral; keep bottles neatly enclosed inside a cabinet.',
    neutralNoteHi: 'बार की स्थिति सामान्य है; बोतलों को बंद कैबिनेट में व्यवस्थित रखें।',
    defectNoteEn: 'Bar in North-East (Ishan) or South-East disturbs clarity and domestic peace.',
    defectNoteHi: 'ईशान (NE) या आग्नेय (SE) में बार होने से मानसिक स्पष्टता और शांति प्रभावित होती है।',
    idealTipsEn: ['Store beverages inside closed wooden cabinets.', 'Avoid placing near Pooja or Temple space.'],
    idealTipsHi: ['पेय पदार्थों को हमेशा बंद लकड़ी के कैबिनेट में रखें।', 'पूजा स्थान से पर्याप्त दूरी बनाए रखें।'],
    remedyBaseEn: ['Keep the bar strictly inside an opaque closed cabinet when not in use.', 'Place a bowl of sea salt inside the cabinet and refresh monthly.'],
    remedyBaseHi: ['इस्तेमाल न होने पर बार को पूरी तरह बंद कैबिनेट में रखें।', 'कैबिनेट के अंदर एक कटोरी में समुद्री नमक रखें।']
  },
  {
    id: 'bedroom',
    mode: 'home',
    nameEn: 'Bed Room',
    nameHi: 'बेडरूम (शयनकक्ष)',
    subtitleEn: 'Rest, Stability & Bonding',
    subtitleHi: 'विश्राम, स्थिरता व संबंध',
    icon: 'BedDouble',
    element: 'Earth',
    idealZones: ['SW', 'S', 'W'],
    neutralZones: ['WSW', 'NW', 'SSE'],
    recommendedDirectionEn: 'South-West (Nairutya), South, West',
    recommendedDirectionHi: 'नैऋत्य (SW), दक्षिण, पश्चिम',
    auspiciousNoteEn: 'Bedroom in Earth/Stability sector gives deep sleep, strong decision-making, and family harmony.',
    auspiciousNoteHi: 'बेडरूम स्थिरता के क्षेत्र में है, जो गहरी नींद, मजबूत निर्णय क्षमता और मधुर संबंध देता है।',
    neutralNoteEn: 'Bedroom placement is moderate; orient headboard toward South or East for restful sleep.',
    neutralNoteHi: 'बेडरूम की स्थिति सामान्य है; सोते समय सिर दक्षिण या पूर्व दिशा में रखें।',
    defectNoteEn: 'Bedroom in NE or Fire/Disposal zones can cause restless sleep or irritability.',
    defectNoteHi: 'ईशान या विसर्जन क्षेत्र में बेडरूम होने से नींद में खलल या चिड़चिड़ापन हो सकता है।',
    idealTipsEn: ['Sleep with head pointing South or East.', 'Avoid mirrors directly reflecting the bed.'],
    idealTipsHi: ['सोते समय सिर दक्षिण या पूर्व की ओर रखें।', 'बिस्तर के ठीक सामने शीशा न लगाएं।'],
    remedyBaseEn: ['Use soothing earthy bedsheets (cream, beige, or pastel pink).', 'Avoid clutter or electronics stored underneath the bed frame.'],
    remedyBaseHi: ['क्रीम, बेज या हल्के गुलाबी रंग की बेडशीट का प्रयोग करें।', 'पलंग के नीचे कबाड़ या इलेक्ट्रॉनिक्स न रखें।']
  },
  {
    id: 'underground_tank',
    mode: 'home',
    nameEn: 'Bore Well',
    nameHi: 'बोरवेल / भूमिगत टैंक',
    subtitleEn: 'Sub-Surface Water Source',
    subtitleHi: 'भूमिगत जल स्रोत',
    icon: 'Waves',
    element: 'Water',
    idealZones: ['NE', 'NNE', 'N', 'E'],
    neutralZones: ['ENE', 'NNW'],
    recommendedDirectionEn: 'North-East (Ishan), NNE, North, East',
    recommendedDirectionHi: 'ईशान कोण (NE), NNE, उत्तर, पूर्व',
    auspiciousNoteEn: 'Bore well / underground water in North-East/North attracts continuous abundance and vitality.',
    auspiciousNoteHi: 'उत्तर या ईशान में बोरवेल/भूमिगत जल अत्यंत शुभ है; यह निरंतर धन और स्वास्थ्य देता है।',
    neutralNoteEn: 'Water source placement is tolerable; keep tank cover clean and sealed.',
    neutralNoteHi: 'जल स्रोत की दिशा सामान्य है; टैंक का ढक्कन स्वच्छ और बंद रखें।',
    defectNoteEn: 'Underground water in South, South-West, or South-East creates serious Fire-Water clash.',
    defectNoteHi: 'दक्षिण या नैऋत्य में बोरवेल होने से जल-अग्नि/पृथ्वी टकराव होता है।',
    idealTipsEn: ['Keep surrounding ground clean and free from algae.', 'Paint exterior cap light blue or white.'],
    idealTipsHi: ['आस-पास का स्थान साफ रखें।', 'ढक्कन को हल्के नीले या सफेद रंग से पेंट करें।'],
    remedyBaseEn: ['Surround the bore well/tank perimeter with a Brass or Copper strip depending on zone.', 'Paint the tank lid in Earth-yellow (if SW) or Red/Copper (if SE).'],
    remedyBaseHi: ['टैंक के चारों ओर पीतल या तांबे की पट्टी लगाकर तत्वीय ऊर्जा को संतुलित करें।']
  },
  {
    id: 'basement',
    mode: 'home',
    nameEn: 'Basement',
    nameHi: 'बेसमेंट / तहखाना',
    subtitleEn: 'Sub-Level Space & Weight',
    subtitleHi: 'भूमिगत तल व भार',
    icon: 'Layers',
    element: 'Earth',
    idealZones: ['N', 'NE', 'E', 'NNE', 'ENE'],
    neutralZones: ['NW', 'W', 'NNW'],
    recommendedDirectionEn: 'North, North-East, East',
    recommendedDirectionHi: 'उत्तर, ईशान (NE), पूर्व',
    auspiciousNoteEn: 'Sub-level space in North/East slopes naturally toward prosperity and openness.',
    auspiciousNoteHi: 'उत्तर या पूर्व में बेसमेंट प्राकृतिक ढलान के अनुकूल है और समृद्धि में सहायक है।',
    neutralNoteEn: 'Basement placement is moderate; ensure bright lighting and proper ventilation.',
    neutralNoteHi: 'बेसमेंट सामान्य स्थिति में है; पर्याप्त रोशनी और वेंटिलेशन बनाए रखें।',
    defectNoteEn: 'Basement in South or South-West weakens foundational Earth stability.',
    defectNoteHi: 'दक्षिण या नैऋत्य में बेसमेंट होने से पृथ्वी तत्व कमज़ोर पड़ता है।',
    idealTipsEn: ['Keep basement brightly lit with warm-white LEDs.', 'Prevent dampness and stagnant air.'],
    idealTipsHi: ['बेसमेंट में तेज़ रोशनी और हवा की अच्छी व्यवस्था रखें।', 'नमी और सीलन न होने दें।'],
    remedyBaseEn: ['Paint basement walls in bright off-white or cream to lift heavy energy.', 'Keep a bowl of rock salt in corners to absorb stagnant moisture.'],
    remedyBaseHi: ['दीवारों पर चमकीला सफेद या क्रीम रंग करवाएं।', 'कोनों में सेंधा नमक का कटोरा रखें।']
  },
  {
    id: 'balcony',
    mode: 'home',
    nameEn: 'Balcony',
    nameHi: 'बालकनी',
    subtitleEn: 'Sunlight & Fresh Air Intake',
    subtitleHi: 'धूप व ताजी हवा का प्रवेश',
    icon: 'Sun',
    element: 'Air',
    idealZones: ['N', 'NE', 'E', 'NNE', 'ENE'],
    neutralZones: ['NW', 'W', 'SE'],
    recommendedDirectionEn: 'North, North-East, East',
    recommendedDirectionHi: 'उत्तर, ईशान (NE), पूर्व',
    auspiciousNoteEn: 'Balcony brings uplifting morning sun and fresh Prana energy into the home.',
    auspiciousNoteHi: 'बालकनी घर में प्रातःकालीन सूर्य प्रकाश और ताजी सकारात्मक ऊर्जा लाती है।',
    neutralNoteEn: 'Balcony placement is fine; grow light indoor plants and keep railing uncluttered.',
    neutralNoteHi: 'बालकनी की दिशा ठीक है; छोटे पौधे लगाएं और साफ रखें।',
    defectNoteEn: 'Open cut/balcony in South-West can leak stability; balance with heavy pots.',
    defectNoteHi: 'नैऋत्य में खुली बालकनी स्थिरता कम कर सकती है; भारी गमलों से संतुलित करें।',
    idealTipsEn: ['Keep lightweight flowering plants like Tulsi or Jade.', 'Maintain clear drainage.'],
    idealTipsHi: ['तुलसी या हल्के फूलों के पौधे लगाएं।', 'पानी निकासी साफ रखें।'],
    remedyBaseEn: ['Place heavy terracotta pots or earthen planters along the South/SW balcony edge.', 'Use warm bamboo blinds if harsh afternoon sun enters from SW.'],
    remedyBaseHi: ['दक्षिण/नैऋत्य बालकनी में भारी मिट्टी के गमले रखें और बांस की चिक लगाएं।']
  },
  {
    id: 'computer',
    mode: 'home',
    nameEn: 'Computer',
    nameHi: 'कंप्यूटर',
    subtitleEn: 'Workstation & Digital Focus',
    subtitleHi: 'कार्य व एकाग्रता केंद्र',
    icon: 'Monitor',
    element: 'Fire',
    idealZones: ['N', 'E', 'W', 'SE', 'NE'],
    neutralZones: ['NW', 'WSW', 'ENE'],
    recommendedDirectionEn: 'North, East, West, South-East',
    recommendedDirectionHi: 'उत्तर, पूर्व, पश्चिम, आग्नेय (SE)',
    auspiciousNoteEn: 'Computer workstation sits in an intellectually sharp zone supporting productivity and income.',
    auspiciousNoteHi: 'कंप्यूटर की स्थिति कार्यक्षमता, एकाग्रता और आय वृद्धि के लिए अत्यंत शुभ है।',
    neutralNoteEn: 'Workstation is balanced; face North or East while sitting at the computer.',
    neutralNoteHi: 'कंप्यूटर का स्थान सामान्य है; काम करते समय मुख उत्तर या पूर्व की ओर रखें।',
    defectNoteEn: 'Workstation in SSW or WNW may trigger mental fatigue or procrastination.',
    defectNoteHi: 'विसर्जन या अवसाद क्षेत्र में कंप्यूटर होने से आलस्य या थकान महसूस हो सकती है।',
    idealTipsEn: ['Face North or East while working.', 'Keep desk wires neatly organized.'],
    idealTipsHi: ['काम करते समय मुख उत्तर या पूर्व दिशा में रखें।', 'केबल और तार व्यवस्थित रखें।'],
    remedyBaseEn: ['Place a small Green Jade plant or brass pyramid on the desk.', 'Use a clean wooden or cream desk mat.'],
    remedyBaseHi: ['टेबल पर छोटा जेड प्लांट या पीतल का पिरामिड रखें।', 'मेज को कबाड़-मुक्त रखें।']
  },
  {
    id: 'dustbin',
    mode: 'home',
    nameEn: 'Dustbin',
    nameHi: 'डस्टबिन (कूड़ेदान)',
    subtitleEn: 'Waste & Clutter Disposal',
    subtitleHi: 'अपशिष्ट व कचरा निस्तारण',
    icon: 'Trash2',
    element: 'Earth',
    idealZones: ['SSW', 'WNW', 'ESE'],
    neutralZones: ['NW', 'SW'],
    recommendedDirectionEn: 'South-South-West (SSW), WNW, ESE',
    recommendedDirectionHi: 'SSW (विसर्जन), WNW, ESE',
    auspiciousNoteEn: 'Dustbin placed in natural disposal zone keeps rest of home pure and energized.',
    auspiciousNoteHi: 'डस्टबिन विसर्जन क्षेत्र में है, जिससे घर की सकारात्मक ऊर्जा सुरक्षित रहती है।',
    neutralNoteEn: 'Dustbin placement is moderate; always use a covered lid.',
    neutralNoteHi: 'डस्टबिन सामान्य स्थान पर है; हमेशा ढक्कन वाला डस्टबिन प्रयोग करें।',
    defectNoteEn: 'Dustbin in North-East, North, or East blocks wealth opportunities and mental clarity.',
    defectNoteHi: 'ईशान, उत्तर या पूर्व में डस्टबिन होने से धन आगमन और मानसिक स्पष्टता में बाधा आती है।',
    idealTipsEn: ['Always keep the dustbin covered and empty it daily.', 'Avoid red dustbins in North/NE.'],
    idealTipsHi: ['डस्टबिन हमेशा ढका हुआ रखें और प्रतिदिन खाली करें।'],
    remedyBaseEn: ['Shift dustbin to a covered corner in SSW or WNW immediately.', 'Never keep waste bins near entrance or Pooja room.'],
    remedyBaseHi: ['डस्टबिन को तुरंत SSW या WNW के कोने में शिफ्ट करें।', 'मुख्य द्वार या मंदिर के पास कूड़ेदान न रखें।']
  },
  {
    id: 'dining',
    mode: 'home',
    nameEn: 'Dining Place',
    nameHi: 'भोजन कक्ष (डाइनिंग)',
    subtitleEn: 'Nourishment & Family Bonding',
    subtitleHi: 'पोषण व पारिवारिक एकता',
    icon: 'Utensils',
    element: 'Space',
    idealZones: ['W', 'E', 'NW', 'N'],
    neutralZones: ['WSW', 'ENE', 'SE'],
    recommendedDirectionEn: 'West (Best), East, North-West',
    recommendedDirectionHi: 'पश्चिम (सर्वश्रेष्ठ), पूर्व, वायव्य (NW)',
    auspiciousNoteEn: 'Dining area in West/East nourishes family health and brings joy during meals.',
    auspiciousNoteHi: 'भोजन कक्ष पश्चिम/पूर्व में अत्यंत शुभ है, जो स्वास्थ्य और पारिवारिक प्रेम बढ़ाता है।',
    neutralNoteEn: 'Dining area is moderate; face East or North while eating.',
    neutralNoteHi: 'भोजन स्थान सामान्य है; भोजन करते समय मुख पूर्व या उत्तर की ओर रखें।',
    defectNoteEn: 'Dining in SSW or directly under toilet beams can impact digestion and mood.',
    defectNoteHi: 'SSW या भारी बीम के नीचे भोजन करने से पाचन और मन प्रभावित हो सकता है।',
    idealTipsEn: ['Keep a bowl of fresh fruit or a pleasant nature painting on the dining wall.', 'Use square or rectangular wooden dining tables.'],
    idealTipsHi: ['डाइनिंग टेबल पर ताजे फल रखें।', 'चौकोर या आयताकार लकड़ी की मेज का उपयोग करें।'],
    remedyBaseEn: ['Place a pleasant mirror reflecting the dining table to symbolically double abundance.', 'Ensure bright warm lighting over the dining table.'],
    remedyBaseHi: ['डाइनिंग क्षेत्र में गर्म और उज्ज्वल रोशनी रखें।', 'भोजन करते समय मुख पूर्व या उत्तर की ओर रखें।']
  },
  {
    id: 'drawing_room',
    mode: 'home',
    nameEn: 'Drawing Room',
    nameHi: 'ड्राइंग रूम (बैठक)',
    subtitleEn: 'Social Hospitality & Harmony',
    subtitleHi: 'आतिथ्य व सामाजिक संबंध',
    icon: 'Sofa',
    element: 'Air',
    idealZones: ['N', 'NE', 'E', 'NW', 'W'],
    neutralZones: ['NNE', 'ENE', 'NNW'],
    recommendedDirectionEn: 'North, North-East, East, North-West',
    recommendedDirectionHi: 'उत्तर, ईशान, पूर्व, वायव्य',
    auspiciousNoteEn: 'Drawing room fosters warm hospitality, positive social reputation, and cheerful conversations.',
    auspiciousNoteHi: 'ड्राइंग रूम अतिथियों के स्वागत, सामाजिक प्रतिष्ठा और सुखद संवाद के लिए अत्यंत शुभ है।',
    neutralNoteEn: 'Living room is balanced; place heavier sofas along South or West walls.',
    neutralNoteHi: 'बैठक सामान्य है; भारी सोफा दक्षिण या पश्चिम की दीवार से सटाकर रखें।',
    defectNoteEn: 'Heavy living room clutter in NE blocks clear thinking.',
    defectNoteHi: 'ईशान में भारी सामान या अव्यवस्था विचारों में भारीपन ला सकती है।',
    idealTipsEn: ['Host should sit facing North or East.', 'Keep center coffee table low and light.'],
    idealTipsHi: ['मेजबान उत्तर या पूर्व की ओर मुख करके बैठें।', 'मध्य की मेज हल्की रखें।'],
    remedyBaseEn: ['Shift heavy sofa set toward the South or West wall of the living room.', 'Use fresh pastel cushions (cream, light green, or blue).'],
    remedyBaseHi: ['भारी सोफे को कमरे की दक्षिण या पश्चिम दीवार की ओर रखें।', 'हल्के रंग के कुशन प्रयोग करें।']
  },
  {
    id: 'electric_meter',
    mode: 'home',
    nameEn: 'Electric Meter',
    nameHi: 'बिजली का मीटर',
    subtitleEn: 'Main Power & Circuit Load',
    subtitleHi: 'मुख्य विद्युत आपूर्ति',
    icon: 'Zap',
    element: 'Fire',
    idealZones: ['SE', 'SSE', 'S'],
    neutralZones: ['ESE', 'NW'],
    recommendedDirectionEn: 'South-East (Agni), South-South-East',
    recommendedDirectionHi: 'आग्नेय कोण (SE), SSE',
    auspiciousNoteEn: 'Electric meter in Fire sector (SE) guarantees steady power, safety, and zero short-circuits.',
    auspiciousNoteHi: 'आग्नेय कोण में बिजली मीटर अत्यंत शुभ है, जो सुरक्षित विद्युत प्रवाह देता है।',
    neutralNoteEn: 'Meter placement is moderate; keep panel enclosed and neat.',
    neutralNoteHi: 'मीटर की स्थिति सामान्य है; बॉक्स को ढका और साफ रखें।',
    defectNoteEn: 'Electric meter in North-East (Water) creates Fire-Water spark and mental restlessness.',
    defectNoteHi: 'ईशान या जल क्षेत्र में बिजली मीटर होने से अग्नि-जल संघर्ष और मानसिक तनाव हो सकता है।',
    idealTipsEn: ['Keep distribution box dry and dust-free.', 'Avoid water pipes running directly over the meter.'],
    idealTipsHi: ['मीटर बॉक्स को सूखा और साफ रखें।', 'इसके ऊपर से पानी का पाइप न ले जाएं।'],
    remedyBaseEn: ['Enclose the meter inside a neat wooden or cream-colored cabinet.', 'Apply a thin Copper or Yellow tape border depending on the zone.'],
    remedyBaseHi: ['मीटर को लकड़ी या क्रीम रंग के बॉक्स से ढक दें।', 'किनारों पर तांबे या पीली टेप से तत्व संतुलित करें।']
  },
  {
    id: 'guest_room',
    mode: 'home',
    nameEn: 'Guest Room',
    nameHi: 'अतिथि कक्ष (गेस्ट रूम)',
    subtitleEn: 'Hospitality & Smooth Visits',
    subtitleHi: 'अतिथि सत्कार व गतिशीलता',
    icon: 'Users',
    element: 'Air',
    idealZones: ['NW', 'N', 'E', 'W'],
    neutralZones: ['NNW', 'WNW', 'ENE'],
    recommendedDirectionEn: 'North-West (Vayu - Best), North, East',
    recommendedDirectionHi: 'वायव्य कोण (NW - सर्वश्रेष्ठ), उत्तर, पूर्व',
    auspiciousNoteEn: 'Guest room in North-West (Vayu) ensures pleasant stays and harmonious departures.',
    auspiciousNoteHi: 'वायव्य कोण में अतिथि कक्ष होने से मेहमान प्रसन्न रहते हैं और समय पर प्रस्थान करते हैं।',
    neutralNoteEn: 'Guest room placement is moderate; maintain fresh air and light decor.',
    neutralNoteHi: 'अतिथि कक्ष सामान्य स्थिति में है; हल्का और हवादार वातावरण रखें।',
    defectNoteEn: 'Guest room in South-West may make guests overly attached or create authority clash.',
    defectNoteHi: 'नैऋत्य में अतिथि कक्ष होने से घर के मुखिया के अधिकार क्षेत्र में टकराव हो सकता है।',
    idealTipsEn: ['Use light white or sky-blue linen.', 'Place bed with head toward South or West.'],
    idealTipsHi: ['हल्के सफेद या आसमानी रंग की चादर प्रयोग करें।'],
    remedyBaseEn: ['Keep room airy with light curtains and minimal heavy storage.', 'Do not use SW corner for temporary guests long-term.'],
    remedyBaseHi: ['कमरे में हल्के पर्दे रखें और भारी सामान कम रखें।']
  },
  {
    id: 'garage',
    mode: 'home',
    nameEn: 'Garage',
    nameHi: 'गैराज / पार्किंग',
    subtitleEn: 'Vehicle Safety & Mobility',
    subtitleHi: 'वाहन सुरक्षा व गति',
    icon: 'Car',
    element: 'Air',
    idealZones: ['NW', 'SE', 'N', 'E'],
    neutralZones: ['WNW', 'SSE', 'W'],
    recommendedDirectionEn: 'North-West (Best), South-East, North',
    recommendedDirectionHi: 'वायव्य कोण (NW - सर्वश्रेष्ठ), आग्नेय (SE), उत्तर',
    auspiciousNoteEn: 'Garage in NW/SE ensures vehicle longevity, low maintenance, and smooth travel.',
    auspiciousNoteHi: 'वायव्य या आग्नेय में गैराज वाहनों की सुरक्षा और सुखद यात्रा के लिए श्रेष्ठ है।',
    neutralNoteEn: 'Parking placement is fine; park facing North or East whenever possible.',
    neutralNoteHi: 'पार्किंग की स्थिति ठीक है; वाहन का मुख उत्तर या पूर्व में रखने का प्रयास करें।',
    defectNoteEn: 'Garage in North-East blocks sacred light and causes vehicle repair frequency.',
    defectNoteHi: 'ईशान में गैराज होने से वाहन मरम्मत में खर्च बढ़ सकता है।',
    idealTipsEn: ['Park vehicle facing North or East.', 'Keep garage free of junk tires or broken parts.'],
    idealTipsHi: ['वाहन का मुख उत्तर या पूर्व में रखें।', 'गैराज में पुराने टायर या कबाड़ जमा न करें।'],
    remedyBaseEn: ['Keep parking area brightly lit and spotless.', 'Use light cream or white paint on garage walls.'],
    remedyBaseHi: ['पार्किंग क्षेत्र में अच्छी रोशनी और सफाई रखें।', 'दीवारों पर हल्का सफेद या क्रीम रंग रखें।']
  },
  {
    id: 'garden',
    mode: 'home',
    nameEn: 'Garden',
    nameHi: 'बगीचा (गार्डन)',
    subtitleEn: 'Nature, Growth & Vitality',
    subtitleHi: 'प्रकृति, विकास व प्राणवायु',
    icon: 'Trees',
    element: 'Air',
    idealZones: ['N', 'NE', 'E', 'ENE', 'NNE'],
    neutralZones: ['NW', 'W', 'SE'],
    recommendedDirectionEn: 'North, North-East, East',
    recommendedDirectionHi: 'उत्तर, ईशान (NE), पूर्व',
    auspiciousNoteEn: 'Garden in North/East brings fresh greenery, growth, and uplifting vitality.',
    auspiciousNoteHi: 'उत्तर या पूर्व में बगीचा घर में विकास, स्वास्थ्य और ताज़गी लाता है।',
    neutralNoteEn: 'Garden placement is moderate; plant tall trees only in South or West.',
    neutralNoteHi: 'बगीचा सामान्य है; बड़े व भारी पेड़ केवल दक्षिण या पश्चिम में ही लगाएं।',
    defectNoteEn: 'Tall thorny plants or heavy trees in NE block beneficial morning rays.',
    defectNoteHi: 'ईशान में बड़े पेड़ या कांटेदार पौधे सुबह की सकारात्मक ऊर्जा को रोकते हैं।',
    idealTipsEn: ['Grow Tulsi, Jasmine, and low green grass in North/East.', 'Keep heavy trees in South/SW.'],
    idealTipsHi: ['उत्तर/पूर्व में तुलसी व छोटे पौधे लगाएं।', 'बड़े पेड़ दक्षिण/पश्चिम में रखें।'],
    remedyBaseEn: ['Prune tall trees in North/East below compound wall height.', 'Remove thorny cacti from the garden area.'],
    remedyBaseHi: ['उत्तर/पूर्व के पेड़ों की छंटाई करें ताकि धूप न रुके।', 'कांटेदार पौधे हटा दें।']
  },
  {
    id: 'heater',
    mode: 'home',
    nameEn: 'Heater / Geyser',
    nameHi: 'हीटर / गीज़र',
    subtitleEn: 'Thermal & Heating Equipment',
    subtitleHi: 'ताप व ऊष्मा उपकरण',
    icon: 'Flame',
    element: 'Fire',
    idealZones: ['SE', 'SSE', 'S', 'NW'],
    neutralZones: ['ESE', 'W'],
    recommendedDirectionEn: 'South-East (Agni - Best), South, North-West',
    recommendedDirectionHi: 'आग्नेय कोण (SE - सर्वश्रेष्ठ), दक्षिण, वायव्य',
    auspiciousNoteEn: 'Heater/Geyser in South-East resonates with Fire energy, ensuring trouble-free operation.',
    auspiciousNoteHi: 'आग्नेय कोण में हीटर/गीज़र अग्नि तत्व के अनुकूल है और उत्तम कार्यक्षमता देता है।',
    neutralNoteEn: 'Heater placement is tolerable; check electrical earthing regularly.',
    neutralNoteHi: 'हीटर का स्थान सामान्य है; अर्थिंग और सुरक्षा की जांच करते रहें।',
    defectNoteEn: 'Heating appliance in North-East (Water) creates thermal clash.',
    defectNoteHi: 'ईशान में हीटर/गीज़र होने से जल और अग्नि का टकराव होता है।',
    idealTipsEn: ['Mount in SE corner of bathroom or room.', 'Switch off when not in use.'],
    idealTipsHi: ['बाथरूम या कमरे के आग्नेय (SE) कोने में लगाएं।'],
    remedyBaseEn: ['Apply a small Copper or Aluminum balancing strip near the unit if in NE.', 'Keep area dry and well-ventilated.'],
    remedyBaseHi: ['ईशान दिशा में होने पर पास में एल्युमिनियम या तांबे की पट्टी से संतुलन करें।']
  },
  {
    id: 'inverter',
    mode: 'home',
    nameEn: 'Inverter',
    nameHi: 'इन्वर्टर (Inverter)',
    subtitleEn: 'Stored Electrical Fire Backup',
    subtitleHi: 'विद्युत ऊर्जा बैकअप',
    icon: 'BatteryCharging',
    element: 'Fire',
    idealZones: ['SE', 'SSE', 'NW', 'S'],
    neutralZones: ['ESE', 'W'],
    recommendedDirectionEn: 'South-East (Agni), South-South-East, North-West',
    recommendedDirectionHi: 'आग्नेय कोण (SE), SSE, वायव्य (NW)',
    auspiciousNoteEn: 'Inverter in SE/NW acts as steady Agni backup without sparking stress.',
    auspiciousNoteHi: 'आग्नेय/वायव्य में इन्वर्टर ऊर्जा का सही संतुलन बनाए रखता है।',
    neutralNoteEn: 'Inverter placement is moderate; elevate on a dry wooden trolley.',
    neutralNoteHi: 'इन्वर्टर सामान्य है; इसे सूखी लकड़ी की ट्रॉली पर रखें।',
    defectNoteEn: 'Inverter in North-East or Bedroom head causes nervous fatigue and financial drain.',
    defectNoteHi: 'ईशान में इन्वर्टर होने से मानसिक अशांति और अनावश्यक खर्च बढ़ सकते हैं।',
    idealTipsEn: ['Keep battery on an insulated wooden or plastic stand.', 'Ensure proper ventilation around battery.'],
    idealTipsHi: ['इन्वर्टर को लकड़ी या प्लास्टिक के स्टैंड पर रखें।'],
    remedyBaseEn: ['Place a thin Copper/Yellow mat under the inverter trolley.', 'Shift out of North-East if possible, or enclose in a wooden cabinet.'],
    remedyBaseHi: ['इन्वर्टर के नीचे तांबे या पीले रंग का मैट रखें।', 'संभव हो तो लकड़ी के कैबिनेट में बंद रखें।']
  },
  {
    id: 'kitchen',
    mode: 'home',
    nameEn: 'Kitchen',
    nameHi: 'रसोई घर',
    subtitleEn: 'Agni Fire, Health & Prosperity',
    subtitleHi: 'अग्नि तत्व, स्वास्थ्य व समृद्धि',
    icon: 'ChefHat',
    element: 'Fire',
    idealZones: ['SE', 'SSE', 'NW'],
    neutralZones: ['S', 'ESE', 'E'],
    recommendedDirectionEn: 'South-East (Agni - Best), South-South-East, NW',
    recommendedDirectionHi: 'आग्नेय कोण (SE - सर्वश्रेष्ठ), SSE, वायव्य',
    auspiciousNoteEn: 'Kitchen in Agni (SE) gives superb digestion, strong finances, and family vitality.',
    auspiciousNoteHi: 'आग्नेय कोण में रसोई घर स्वास्थ्य, पाचन और आर्थिक समृद्धि के लिए सर्वोत्तम है।',
    neutralNoteEn: 'Kitchen is in a workable zone; cook while facing East for optimal balance.',
    neutralNoteHi: 'रसोई की स्थिति सामान्य है; खाना बनाते समय मुख पूर्व दिशा की ओर रखें।',
    defectNoteEn: 'Kitchen in North-East or North creates Water-Fire conflict affecting finances & health.',
    defectNoteHi: 'ईशान या उत्तर में रसोई होने से जल-अग्नि संघर्ष होता है।',
    idealTipsEn: ['Cook facing East.', 'Keep gas stove and water sink at least 2 feet apart.'],
    idealTipsHi: ['खाना बनाते समय मुख पूर्व की ओर रखें।', 'चूल्हे और सिंक के बीच दूरी रखें।'],
    remedyBaseEn: ['Place a Green Baroda Marble / Granite slab directly under the gas stove.', 'Separate stove and sink with a small wooden divider or green plant.'],
    remedyBaseHi: ['गैस चूल्हे के नीचे हरे रंग का पत्थर (बड़ौदा ग्रीन मार्बल) रखें।', 'चूल्हे व सिंक के बीच छोटा लकड़ी का पार्टीशन रखें।']
  },
  {
    id: 'gas_stove',
    mode: 'home',
    nameEn: 'Gas Stove',
    nameHi: 'गैस चूल्हा (Stove)',
    subtitleEn: 'Primary Agni Burner Point',
    subtitleHi: 'मुख्य अग्नि ऊर्जा केंद्र',
    icon: 'Flame',
    element: 'Fire',
    idealZones: ['SE', 'SSE'],
    neutralZones: ['S', 'ESE', 'NW'],
    recommendedDirectionEn: 'South-East (Agni - Best), South-South-East',
    recommendedDirectionHi: 'आग्नेय कोण (SE - सर्वश्रेष्ठ), SSE',
    auspiciousNoteEn: 'Gas stove in SE (Agni) generates strong financial growth, health, and warm family harmony.',
    auspiciousNoteHi: 'आग्नेय कोण में गैस चूल्हा उत्तम स्वास्थ्य, समृद्धि और सकारात्मक ऊर्जा देता है।',
    neutralNoteEn: 'Stove is in a neutral zone; always cook facing East and keep burners clean.',
    neutralNoteHi: 'गैस चूल्हा सामान्य स्थान पर है; पूर्व की ओर मुख करके पकाएं।',
    defectNoteEn: 'Gas stove in North-East or North creates Water-Fire conflict affecting peace and wealth.',
    defectNoteHi: 'ईशान या उत्तर में गैस चूल्हा होने से जल-अग्नि टकराव होता है।',
    idealTipsEn: ['Keep burners clean and never place directly opposite the kitchen sink.'],
    idealTipsHi: ['बर्नर साफ रखें और सिंक के ठीक सामने न रखें।'],
    remedyBaseEn: ['Place a Green Baroda Marble slab directly under the gas stove.', 'Keep a small wooden divider between stove and sink.'],
    remedyBaseHi: ['चूल्हे के नीचे हरा बड़ौदा मार्बल पत्थर रखें।', 'चूल्हे व सिंक के बीच लकड़ी की पट्टी रखें।']
  },
  {
    id: 'safe',
    mode: 'home',
    nameEn: 'Locker / Safe',
    nameHi: 'तिजोरी / लॉकर',
    subtitleEn: 'Kuber Treasury & Wealth',
    subtitleHi: 'धन संचय व कुबेर स्थान',
    icon: 'Lock',
    element: 'Earth',
    idealZones: ['SW', 'N', 'W'],
    neutralZones: ['S', 'WSW', 'NNW'],
    recommendedDirectionEn: 'South-West (Opening North), North, West',
    recommendedDirectionHi: 'नैऋत्य (उत्तर की ओर खुले), उत्तर, पश्चिम',
    auspiciousNoteEn: 'Safe placed in SW/North multiplies savings and stabilizes family wealth.',
    auspiciousNoteHi: 'तिजोरी नैऋत्य या उत्तर में है; यह धन संचय और निरंतर बचत में वृद्धि करती है।',
    neutralNoteEn: 'Safe placement is moderate; ensure the door swings open toward North or East.',
    neutralNoteHi: 'तिजोरी सामान्य है; ध्यान रखें कि दरवाजा उत्तर या पूर्व की ओर खुले।',
    defectNoteEn: 'Safe in SSW or SE can cause unexpected cash outflow.',
    defectNoteHi: 'दक्षिण-दक्षिण-पश्चिम (SSW) में तिजोरी रखने से धन का ठहराव कम होता है।',
    idealTipsEn: ['Safe door should always open toward North or East.', 'Line inside with red or yellow velvet cloth.'],
    idealTipsHi: ['तिजोरी का दरवाजा उत्तर या पूर्व की ओर खुलना चाहिए।', 'अंदर लाल या सुनहरा कपड़ा बिछाएं।'],
    remedyBaseEn: ['Place a Silver coin or Brass Kuber Yantra inside the safe.', 'Paste a small golden Swastik on the outer locker door.'],
    remedyBaseHi: ['तिजोरी में चांदी का सिक्का या पीतल का कुबेर यंत्र रखें।', 'बाहर सुनहरा स्वस्तिक लगाएं।']
  },
  {
    id: 'mirror',
    mode: 'home',
    nameEn: 'Mirror',
    nameHi: 'दर्पण (शीशा)',
    subtitleEn: 'Space Expansion & Reflection',
    subtitleHi: 'ऊर्जा परावर्तन व विस्तार',
    icon: 'Sparkles',
    element: 'Water',
    idealZones: ['N', 'E', 'NE', 'NNE'],
    neutralZones: ['ENE', 'W', 'NW'],
    recommendedDirectionEn: 'North Wall, East Wall, North-East',
    recommendedDirectionHi: 'उत्तर की दीवार, पूर्व की दीवार, ईशान',
    auspiciousNoteEn: 'Mirror on North/East wall expands Water/Air space and attracts prosperity.',
    auspiciousNoteHi: 'उत्तर या पूर्व की दीवार पर दर्पण सकारात्मक ऊर्जा और धन के अवसरों को दोगुना करता है।',
    neutralNoteEn: 'Mirror is fine; ensure it does not reflect the bed or main entrance directly.',
    neutralNoteHi: 'दर्पण ठीक है; ध्यान रखें कि उसमें बिस्तर या मुख्य द्वार की परछाई न दिखे।',
    defectNoteEn: 'Mirror on South or South-West wall reflects Fire/Earth instability.',
    defectNoteHi: 'दक्षिण या नैऋत्य की दीवार पर शीशा होने से अस्थिरता और तनाव बढ़ सकता है।',
    idealTipsEn: ['Keep mirrors spotless and crack-free.', 'Avoid round mirrors on South walls.'],
    idealTipsHi: ['शीशे को हमेशा साफ रखें, टूटा हुआ शीशा तुरंत हटाएं।'],
    remedyBaseEn: ['Cover bedroom mirror at night with a soft curtain if facing the bed.', 'Shift mirror from South/SW wall to North or East wall.'],
    remedyBaseHi: ['यदि शीशे में बिस्तर दिखता हो तो रात को पर्दे से ढक दें।', 'दक्षिण/नैऋत्य से हटाकर उत्तर या पूर्व दीवार पर लगाएं।']
  },
  {
    id: 'medicine_box',
    mode: 'home',
    nameEn: 'Medicine Box',
    nameHi: 'दवाइयों का बॉक्स',
    subtitleEn: 'Healing & Quick Recovery',
    subtitleHi: 'स्वास्थ्य व शीघ्र लाभ',
    icon: 'Pill',
    element: 'Water',
    idealZones: ['NNE', 'NE', 'N'],
    neutralZones: ['E', 'ENE'],
    recommendedDirectionEn: 'North-North-East (NNE - Dhanvantari Health Zone)',
    recommendedDirectionHi: 'उत्तर-उत्तर-पूर्व (NNE - धन्वंतरि स्वास्थ्य क्षेत्र)',
    auspiciousNoteEn: 'Medicine box in NNE (Health Zone) supports fast healing and reduces dependency on pills.',
    auspiciousNoteHi: 'NNE (स्वास्थ्य क्षेत्र) में दवाइयां रखने से शरीर पर असर जल्दी होता है और रोग शीघ्र ठीक होते हैं।',
    neutralNoteEn: 'Medicine placement is moderate; remove expired medicines regularly.',
    neutralNoteHi: 'दवाइयों का स्थान सामान्य है; पुरानी/एक्सपायर्ड दवाइयां नियमित हटाएं।',
    defectNoteEn: 'Medicines in South-West or Kitchen can prolong health recovery cycles.',
    defectNoteHi: 'रसोई या नैऋत्य में दवाइयां रखने से बीमारी लंबे समय तक खिंच सकती है।',
    idealTipsEn: ['Store in a clean white box in NNE.', 'Discard expired syrups/tablets monthly.'],
    idealTipsHi: ['NNE दिशा में साफ सफेद डिब्बे में रखें।', 'एक्सपायर्ड दवाइयां तुरंत बाहर फेंकें।'],
    remedyBaseEn: ['Relocate daily first-aid box to North-North-East (NNE) shelf.', 'Avoid keeping medicines on bedside tables permanently.'],
    remedyBaseHi: ['दवाइयों के डिब्बे को NNE दिशा की अलमारी में रखें।', 'पलंग के पास हमेशा दवाइयां न रखें।']
  },
  {
    id: 'pets',
    mode: 'home',
    nameEn: 'Pets',
    nameHi: 'पालतू पशु (Pets)',
    subtitleEn: 'Companionship & Living Energy',
    subtitleHi: 'जीवंत ऊर्जा व सद्भाव',
    icon: 'Dog',
    element: 'Air',
    idealZones: ['NW', 'N', 'E', 'WNW'],
    neutralZones: ['W', 'ENE', 'SE'],
    recommendedDirectionEn: 'North-West (Vayu), North, East',
    recommendedDirectionHi: 'वायव्य कोण (NW), उत्तर, पूर्व',
    auspiciousNoteEn: 'Pet zone in North-West keeps pets healthy, playful, and harmonious with the home.',
    auspiciousNoteHi: 'वायव्य कोण में पालतू पशुओं का स्थान उन्हें स्वस्थ और खुशहाल रखता है।',
    neutralNoteEn: 'Pet area is moderate; maintain strict hygiene and fresh water.',
    neutralNoteHi: 'स्थान सामान्य है; स्वच्छता और ताजे पानी की व्यवस्था रखें।',
    defectNoteEn: 'Pet kennel in North-East Pooja zone or South-West disturbs sacred stillness.',
    defectNoteHi: 'ईशान (मंदिर) क्षेत्र में पालतू पशुओं का स्थान पवित्रता को प्रभावित कर सकता है।',
    idealTipsEn: ['Keep pet food bowls clean in NW or North.', 'Provide a cozy washable mat.'],
    idealTipsHi: ['भोजन और पानी के कटोरे वायव्य या उत्तर में साफ रखें।'],
    remedyBaseEn: ['Shift pet sleeping mat to North-West or West corridor.', 'Clean pet area daily with mild rock-salt water.'],
    remedyBaseHi: ['पालतू पशु के सोने की जगह वायव्य (NW) में रखें।', 'सफाई के पानी में चुटकी भर नमक डालें।']
  },
  {
    id: 'servant_room',
    mode: 'home',
    nameEn: 'Servant Room',
    nameHi: 'सर्वेंट रूम (सहायक कक्ष)',
    subtitleEn: 'Staff Loyalty & Support',
    subtitleHi: 'सहयोगी निष्ठा व कार्यकुशलता',
    icon: 'UserCheck',
    element: 'Air',
    idealZones: ['NW', 'SE', 'NNW'],
    neutralZones: ['WNW', 'E', 'S'],
    recommendedDirectionEn: 'North-West (Best), South-East',
    recommendedDirectionHi: 'वायव्य कोण (NW - सर्वश्रेष्ठ), आग्नेय (SE)',
    auspiciousNoteEn: 'Servant quarter in NW/SE ensures loyal, diligent, and respectful staff.',
    auspiciousNoteHi: 'वायव्य या आग्नेय में सहायक कक्ष होने से सहयोगी ईमानदार और मेहनती रहते हैं।',
    neutralNoteEn: 'Staff room placement is moderate; ensure clean ventilation.',
    neutralNoteHi: 'कक्ष की स्थिति सामान्य है; हवा और रोशनी की अच्छी व्यवस्था रखें।',
    defectNoteEn: 'Servant room in South-West or North-East can disturb family hierarchy and peace.',
    defectNoteHi: 'नैऋत्य या ईशान में सहायक कक्ष होने से घर के मुख्य नियंत्रण में असंतुलन आ सकता है।',
    idealTipsEn: ['Use light cream or green walls.', 'Keep entrance separate or neat.'],
    idealTipsHi: ['कमरे में हल्का क्रीम या हरा रंग रखें।'],
    remedyBaseEn: ['Never assign the South-West master corner to staff quarters.', 'Ensure balanced lighting and simple tidy storage.'],
    remedyBaseHi: ['नैऋत्य का मुख्य कमरा सहायकों को न दें; वायव्य दिशा ही श्रेष्ठ है।']
  },
  {
    id: 'stairs',
    mode: 'home',
    nameEn: 'Staircase',
    nameHi: 'सीढ़ी (Staircase)',
    subtitleEn: 'Structural Weight & Ascent',
    subtitleHi: 'भारी निर्माण व ऊर्ध्व गति',
    icon: 'Footprints',
    element: 'Earth',
    idealZones: ['S', 'SW', 'W'],
    neutralZones: ['WSW', 'SSW', 'SSE', 'NW'],
    recommendedDirectionEn: 'South, South-West, West (Clockwise Ascent)',
    recommendedDirectionHi: 'दक्षिण, नैऋत्य (SW), पश्चिम (दाहिना घुमाव)',
    auspiciousNoteEn: 'Staircase in South/SW anchors the home with strong Earth stability.',
    auspiciousNoteHi: 'दक्षिण या नैऋत्य में सीढ़ी घर को मजबूत आधार और आर्थिक स्थिरता देती है।',
    neutralNoteEn: 'Staircase placement is workable; keep steps well-lit and avoid clutter underneath.',
    neutralNoteHi: 'सीढ़ी सामान्य स्थान पर है; सीढ़ियों के नीचे कबाड़ या टॉयलेट न बनाएं।',
    defectNoteEn: 'Staircase in North-East (Ishan) or Center puts heavy pressure on prosperity.',
    defectNoteHi: 'ईशान (NE) या ब्रह्मस्थान में सीढ़ी होने से मानसिक दबाव और प्रगति में रुकावट आती है।',
    idealTipsEn: ['Stairs should turn clockwise while climbing up.', 'Keep steps odd-numbered (e.g., 15, 17, 19).'],
    idealTipsHi: ['चढ़ते समय सीढ़ियां घड़ी की सुई की दिशा (Clockwise) में घूमें।'],
    remedyBaseEn: ['Apply a Brass or Aluminum strip on the first and last step depending on zone.', 'Never keep dustbins, toilets, or pooja under the stairs.'],
    remedyBaseHi: ['पहली व आखिरी सीढ़ी पर उपयुक्त धातु की पट्टी लगाएं।', 'सीढ़ी के नीचे मंदिर या शौचालय बिल्कुल न बनाएं।']
  },
  {
    id: 'store_room',
    mode: 'home',
    nameEn: 'Store Room',
    nameHi: 'स्टोर रूम (भंडार)',
    subtitleEn: 'Storage & Reserves',
    subtitleHi: 'अन्न व सामग्री भंडारण',
    icon: 'Archive',
    element: 'Earth',
    idealZones: ['SW', 'W', 'WSW', 'NW'],
    neutralZones: ['S', 'SSW', 'WNW'],
    recommendedDirectionEn: 'South-West, West, North-West',
    recommendedDirectionHi: 'नैऋत्य (SW), पश्चिम, वायव्य (NW)',
    auspiciousNoteEn: 'Store room in SW/West keeps reserves abundant and protects structural weight balance.',
    auspiciousNoteHi: 'पश्चिम या नैऋत्य में स्टोर रूम होने से घर में अन्न-धन का भंडार भरा रहता है।',
    neutralNoteEn: 'Store room is fine; clear unused broken items regularly.',
    neutralNoteHi: 'स्टोर रूम सामान्य है; टूटे-फूटे और अनुपयोगी सामान को समय-समय पर बाहर निकालें।',
    defectNoteEn: 'Heavy store room in North-East or East blocks light and fresh opportunities.',
    defectNoteHi: 'ईशान या पूर्व में भारी स्टोर रूम होने से नए अवसर और सकारात्मकता अवरुद्ध होती है।',
    idealTipsEn: ['Keep heavy grains and trunks in South/West shelves.', 'Keep light and clean.'],
    idealTipsHi: ['भारी सामान दक्षिण/पश्चिम की रैक में रखें।'],
    remedyBaseEn: ['Declutter broken electronics and unused items immediately.', 'Paint store walls light yellow or off-white.'],
    remedyBaseHi: ['बंद घड़ियां, टूटे बर्तन और बेकार कबाड़ तुरंत बाहर करें।', 'दीवारों पर हल्का पीला या सफेद रंग रखें।']
  },
  {
    id: 'study_table',
    mode: 'home',
    nameEn: 'Study Table / Library',
    nameHi: 'स्टडी टेबल / लाइब्रेरी',
    subtitleEn: 'Knowledge, Focus & Wisdom',
    subtitleHi: 'शिक्षा, एकाग्रता व ज्ञान',
    icon: 'BookOpen',
    element: 'Space',
    idealZones: ['WSW', 'NE', 'E', 'N'],
    neutralZones: ['W', 'ENE', 'NW'],
    recommendedDirectionEn: 'West-South-West (WSW - Education), NE, East, North',
    recommendedDirectionHi: 'पश्चिम-दक्षिण-पश्चिम (WSW), ईशान, पूर्व, उत्तर',
    auspiciousNoteEn: 'Study table in WSW/NE sharpens memory, focus, and academic excellence.',
    auspiciousNoteHi: 'WSW या ईशान में स्टडी टेबल स्मरण शक्ति, एकाग्रता और परीक्षा में सफलता बढ़ाती है।',
    neutralNoteEn: 'Study area is balanced; always face North or East while studying.',
    neutralNoteHi: 'अध्ययन स्थान सामान्य है; पढ़ते समय मुख उत्तर या पूर्व की ओर रखें।',
    defectNoteEn: 'Studying in SSW or under a heavy overhead beam reduces concentration.',
    defectNoteHi: 'SSW या भारी बीम के नीचे पढ़ने से एकाग्रता भंग होती है।',
    idealTipsEn: ['Face North or East while seated.', 'Keep bookshelves neat and dust-free.'],
    idealTipsHi: ['पढ़ते समय मुख उत्तर या पूर्व दिशा में रखें।', 'किताबें व्यवस्थित रखें।'],
    remedyBaseEn: ['Place a small Brass Saraswati idol or Crystal Globe on the desk.', 'Keep a bright study lamp on the South-East corner of the table.'],
    remedyBaseHi: ['टेबल पर क्रिस्टल ग्लोब या पीतल की सरस्वती प्रतिमा रखें।', 'टेबल लैंप दाहिनी ओर रखें।']
  },
  {
    id: 'pooja',
    mode: 'home',
    nameEn: 'Temple / Pooja',
    nameHi: 'पूजा घर / मंदिर',
    subtitleEn: 'Sacred Sanctuary & Intuition',
    subtitleHi: 'दिव्य ऊर्जा व आत्मिक शांति',
    icon: 'Landmark',
    element: 'Water',
    idealZones: ['NE', 'NNE', 'N', 'E'],
    neutralZones: ['ENE', 'W'],
    recommendedDirectionEn: 'North-East (Ishan - Best), North, East',
    recommendedDirectionHi: 'ईशान कोण (NE - सर्वश्रेष्ठ), उत्तर, पूर्व',
    auspiciousNoteEn: 'Temple in North-East (Ishan) fills the entire home with serene, divine intuition and peace.',
    auspiciousNoteHi: 'ईशान कोण में पूजा घर पूरे परिवार को दिव्य शांति, सद्बुद्धि और सकारात्मक ऊर्जा देता है।',
    neutralNoteEn: 'Temple is in a peaceful sector; face East or North while praying.',
    neutralNoteHi: 'पूजा स्थान सामान्य है; पूजा करते समय मुख पूर्व या उत्तर की ओर रखें।',
    defectNoteEn: 'Temple inside Bedroom, near Toilet, or in South/SSW creates spiritual friction.',
    defectNoteHi: 'दक्षिण, शौचालय के पास या बेडरूम में मंदिर होने से मानसिक शांति प्रभावित होती है।',
    idealTipsEn: ['Face East or North during prayer.', 'Keep idols below 9 inches in residential temples.'],
    idealTipsHi: ['प्रार्थना के समय मुख पूर्व या उत्तर की ओर रखें।', 'प्रतिमाएं 9 इंच से बड़ी न रखें।'],
    remedyBaseEn: ['Use a wooden Mandir elevated off the floor with soft cream/yellow backdrop.', 'Light a pure ghee diya or camphor daily in the morning/evening.'],
    remedyBaseHi: ['लकड़ी के मंदिर को ज़मीन से थोड़ा ऊपर रखें।', 'सुबह-शाम शुद्ध घी का दीपक या कपूर जलाएं।']
  },
  {
    id: 'television',
    mode: 'home',
    nameEn: 'Television',
    nameHi: 'टेलीविज़न (TV)',
    subtitleEn: 'Media & Audio-Visual Focus',
    subtitleHi: 'मनोरंजन व दृश्य संचार',
    icon: 'Tv',
    element: 'Fire',
    idealZones: ['SE', 'NW', 'E', 'N'],
    neutralZones: ['W', 'ENE', 'SSE'],
    recommendedDirectionEn: 'South-East, North-West, East',
    recommendedDirectionHi: 'आग्नेय (SE), वायव्य (NW), पूर्व',
    auspiciousNoteEn: 'TV placement promotes pleasant entertainment without disrupting family rest.',
    auspiciousNoteHi: 'टीवी की दिशा मनोरंजन और पारिवारिक संवाद के लिए अनुकूल है।',
    neutralNoteEn: 'TV placement is acceptable; avoid mounting directly opposite the master bed.',
    neutralNoteHi: 'टीवी सामान्य स्थिति में है; सोने वाले बिस्तर के ठीक सामने स्क्रीन न रखें।',
    defectNoteEn: 'TV in North-East (Pooja) or SSW can cause mental distraction.',
    defectNoteHi: 'ईशान कोण में टीवी होने से एकाग्रता और ध्यान में विघ्न पड़ सकता है।',
    idealTipsEn: ['Switch off from main plug at night.', 'Keep screen clean and dust-free.'],
    idealTipsHi: ['रात को सोते समय मुख्य स्विच बंद कर दें।'],
    remedyBaseEn: ['Cover bedroom TV with a light decorative drape when sleeping.', 'Shift TV away from Temple walls.'],
    remedyBaseHi: ['यदि बेडरूम में टीवी है तो रात को हल्के कपड़े से ढक दें।']
  },
  {
    id: 'toilet',
    mode: 'home',
    nameEn: 'Toilet / Septic Tank',
    nameHi: 'टॉयलेट / सेप्टिक टैंक',
    subtitleEn: 'Waste & Visarjan Vector',
    subtitleHi: 'अपशिष्ट विसर्जन क्षेत्र',
    icon: 'Bath',
    element: 'Earth',
    idealZones: ['SSW', 'WNW', 'ESE'],
    neutralZones: ['NW', 'S', 'W'],
    recommendedDirectionEn: 'South-South-West (SSW), West-North-West (WNW)',
    recommendedDirectionHi: 'दक्षिण-दक्षिण-पश्चिम (SSW), पश्चिम-उत्तर-पश्चिम (WNW)',
    auspiciousNoteEn: 'Toilet in SSW/WNW/ESE sits in natural disposal zones, protecting home vitality.',
    auspiciousNoteHi: 'SSW या WNW में शौचालय विसर्जन के प्राकृतिक क्षेत्र में है, जिससे घर की ऊर्जा सुरक्षित रहती है।',
    neutralNoteEn: 'Toilet is in a moderate sector; keep seat lid down and door closed.',
    neutralNoteHi: 'टॉयलेट सामान्य स्थिति में है; दरवाजा हमेशा बंद और सीट ढकी रखें।',
    defectNoteEn: 'Toilet in North-East (Ishan), North, or South-West severely drains wealth and health.',
    defectNoteHi: 'ईशान (NE), उत्तर या नैऋत्य (SW) में टॉयलेट होने से धन व स्वास्थ्य पर नकारात्मक असर पड़ता है।',
    idealTipsEn: ['Always close toilet seat lid and keep door shut.', 'Keep exhaust fan working.'],
    idealTipsHi: ['शौचालय की सीट और दरवाजा हमेशा बंद रखें।', 'एग्जॉस्ट फैन चालू रखें।'],
    remedyBaseEn: ['Install a 1-inch concealed metal strip (Aluminum in N/NE, Copper in SE, Brass in SW) around the toilet seat perimeter.', 'Keep an open glass bowl of unrefined Sea Salt inside and replace weekly.'],
    remedyBaseHi: ['टॉयलेट सीट के चारों ओर फर्श पर संबंधित धातु की पट्टी लगाएं (NE में एल्युमिनियम, SW में पीतल, SE में तांबा)।', 'बाथरूम में कांच की कटोरी में समुद्री नमक रखें।']
  },
  {
    id: 'wall_watch',
    mode: 'home',
    nameEn: 'Wall Watch',
    nameHi: 'दीवार घड़ी',
    subtitleEn: 'Momentum & Time Flow',
    subtitleHi: 'समय प्रवाह व गति',
    icon: 'Clock',
    element: 'Air',
    idealZones: ['N', 'E', 'NE', 'W'],
    neutralZones: ['NNE', 'ENE', 'NW'],
    recommendedDirectionEn: 'North Wall, East Wall, North-East',
    recommendedDirectionHi: 'उत्तर की दीवार, पूर्व की दीवार',
    auspiciousNoteEn: 'Wall clock on North/East wall symbolizes smooth forward momentum and punctual success.',
    auspiciousNoteHi: 'उत्तर या पूर्व की दीवार पर घड़ी निरंतर प्रगति और शुभ समय का प्रतीक है।',
    neutralNoteEn: 'Clock placement is fine; ensure it always ticks accurately.',
    neutralNoteHi: 'घड़ी सामान्य स्थान पर है; सुनिश्चित करें कि घड़ी हमेशा चलती रहे।',
    defectNoteEn: 'Clock on South wall or stopped clocks symbolize stalled growth.',
    defectNoteHi: 'दक्षिण की दीवार पर घड़ी या बंद घड़ी कार्यों में देरी लाती है।',
    idealTipsEn: ['Replace weak batteries immediately; never keep a stopped clock.', 'Use round or rectangular metallic/wood frames.'],
    idealTipsHi: ['बंद घड़ी कभी न रखें; सेल तुरंत बदलें।'],
    remedyBaseEn: ['Move wall clock from South wall to North or East wall immediately.', 'Keep time slightly 1–2 minutes ahead, never behind.'],
    remedyBaseHi: ['दक्षिण दीवार से हटाकर उत्तर या पूर्व की दीवार पर लगाएं।']
  },
  {
    id: 'overhead_tank',
    mode: 'home',
    nameEn: 'Water Tank (Overhead)',
    nameHi: 'छत की पानी की टंकी',
    subtitleEn: 'Elevated Water & Weight',
    subtitleHi: 'ऊपरी जल भार',
    icon: 'Cylinder',
    element: 'Earth',
    idealZones: ['SW', 'W', 'WSW', 'S'],
    neutralZones: ['NW', 'SSW'],
    recommendedDirectionEn: 'South-West (Best), West, South',
    recommendedDirectionHi: 'नैऋत्य (SW - सर्वश्रेष्ठ), पश्चिम, दक्षिण',
    auspiciousNoteEn: 'Overhead tank in SW/West provides strong gravitational Earth-Water balance.',
    auspiciousNoteHi: 'नैऋत्य या पश्चिम में छत की टंकी घर को स्थिरता और समृद्धि प्रदान करती है।',
    neutralNoteEn: 'Tank placement is moderate; prevent leaks and overflow.',
    neutralNoteHi: 'टंकी सामान्य स्थान पर है; पानी का रिसाव न होने दें।',
    defectNoteEn: 'Heavy overhead tank in North-East (Ishan) presses down on clarity and finances.',
    defectNoteHi: 'ईशान कोण में भारी टंकी होने से सिर दर्द और आर्थिक दबाव बन सकता है।',
    idealTipsEn: ['Raise tank slightly on a clean brick/concrete platform.', 'Keep tank clean and covered.'],
    idealTipsHi: ['टंकी को छत से थोड़ा ऊंचे प्लेटफॉर्म पर रखें और ढक कर रखें।'],
    remedyBaseEn: ['Paint outer tank walls White/Cream in SW or Blue in West/NW.', 'Fix any overflow valve drips immediately.'],
    remedyBaseHi: ['टंकी के बाहर हल्का क्रीम या सफेद रंग करें।', 'पानी टपकना तुरंत बंद करवाएं।']
  },
  {
    id: 'washing_machine',
    mode: 'home',
    nameEn: 'Washing Machine',
    nameHi: 'वॉशिंग मशीन',
    subtitleEn: 'Churning & Detoxification',
    subtitleHi: 'मंथन व सफाई क्षेत्र',
    icon: 'RefreshCw',
    element: 'Water',
    idealZones: ['WNW', 'ESE', 'NW'],
    neutralZones: ['W', 'N', 'NNW'],
    recommendedDirectionEn: 'West-North-West (WNW), East-South-East (ESE)',
    recommendedDirectionHi: 'WNW (पश्चिम-उत्तर-पश्चिम), ESE (पूर्व-दक्षिण-पूर्व)',
    auspiciousNoteEn: 'Washing machine in WNW/ESE matches the churning zone, cleansing domestic stress.',
    auspiciousNoteHi: 'WNW या ESE में वॉशिंग मशीन तनाव और नकारात्मकता को धोकर बाहर करती है।',
    neutralNoteEn: 'Machine placement is fine; use a rubber anti-vibration pad underneath.',
    neutralNoteHi: 'मशीन सामान्य स्थान पर है; नीचे रबर का एंटी-वाइब्रेशन मैट रखें।',
    defectNoteEn: 'Washing machine in North-East or South-West can churn up unnecessary anxiety.',
    defectNoteHi: 'ईशान या नैऋत्य में वॉशिंग मशीन होने से मन में अनावश्यक चिंता या घर्षण रह सकता है।',
    idealTipsEn: ['Empty and dry drum after wash cycles.', 'Use rubber vibration pads.'],
    idealTipsHi: ['मशीन के नीचे रबर पैड रखें और उपयोग के बाद सुखाएं।'],
    remedyBaseEn: ['Place a thick rubber mat under the machine to stop floor vibration.', 'Apply off-white or brass tape around the floor border.'],
    remedyBaseHi: ['मशीन के नीचे मोटा रबर मैट रखें और फर्श पर ऑफ-व्हाइट या पीतल की टेप लगाएं।']
  },

  // =========================================================================
  // SECTION B: OFFICE VASTU ZONES (Exact 19 Items from Reference Design)
  // =========================================================================
  {
    id: 'office_accounts',
    mode: 'office',
    nameEn: 'Account Department',
    nameHi: 'लेखा विभाग (Accounts)',
    subtitleEn: 'Finance, Billing & Cashflow',
    subtitleHi: 'वित्त, हिसाब-किताब व कैशफ्लो',
    icon: 'Calculator',
    element: 'Water',
    idealZones: ['N', 'SE', 'NNE', 'W'],
    neutralZones: ['NNW', 'SW', 'ENE'],
    recommendedDirectionEn: 'North (Kuber - Best), South-East (Cashflow), West',
    recommendedDirectionHi: 'उत्तर (कुबेर - सर्वश्रेष्ठ), आग्नेय (SE), पश्चिम',
    auspiciousNoteEn: 'Accounts in North/SE ensures accurate ledger balance, timely client payments, and strong cashflow.',
    auspiciousNoteHi: 'उत्तर या आग्नेय में लेखा विभाग होने से समय पर भुगतान प्राप्त होता है और आर्थिक लाभ बढ़ता है।',
    neutralNoteEn: 'Accounts zone is moderate; accountants should face North or East while working.',
    neutralNoteHi: 'लेखा विभाग सामान्य है; काम करते समय कर्मचारियों का मुख उत्तर या पूर्व में रखें।',
    defectNoteEn: 'Accounts in SSW or WNW can cause delayed receivables, bad debts, or accounting errors.',
    defectNoteHi: 'SSW या WNW में लेखा विभाग होने से पेमेंट अटकने या हिसाब में गड़बड़ी की संभावना रहती है।',
    idealTipsEn: ['Accountants should sit facing North or East.', 'Keep financial files in locked drawers in South/West walls.'],
    idealTipsHi: ['लेखाकर्मियों का मुख उत्तर या पूर्व की ओर रखें।', 'फाइलें दक्षिण/पश्चिम की अलमारी में रखें।'],
    remedyBaseEn: ['Place a small Brass Kuber Yantra or Green Jade plant on the accounts desk.', 'Install a Blue or Aluminum energy strip if located in North/NE clutter zones.'],
    remedyBaseHi: ['डेस्क पर पीतल का कुबेर यंत्र या हरा जेड प्लांट रखें।', 'पेमेंट रिकवरी हेतु उत्तर की दीवार पर हल्का नीला रंग प्रयोग करें।']
  },
  {
    id: 'office_basement',
    mode: 'office',
    nameEn: 'Basement Office',
    nameHi: 'बेसमेंट ऑफिस',
    subtitleEn: 'Sub-Level Commercial Space',
    subtitleHi: 'भूमिगत व्यावसायिक कक्ष',
    icon: 'Layers',
    element: 'Earth',
    idealZones: ['N', 'NE', 'E', 'NNE'],
    neutralZones: ['NW', 'W', 'ENE'],
    recommendedDirectionEn: 'North, North-East, East',
    recommendedDirectionHi: 'उत्तर, ईशान (NE), पूर्व',
    auspiciousNoteEn: 'Basement office in North/East naturally pulls in client footfall and steady growth.',
    auspiciousNoteHi: 'उत्तर या पूर्व में बेसमेंट ऑफिस ग्राहकों के आगमन और व्यवसाय वृद्धि के लिए अत्यंत शुभ है।',
    neutralNoteEn: 'Basement office is workable; boost brightness with high-lumen warm LED lights.',
    neutralNoteHi: 'बेसमेंट ऑफिस सामान्य है; तेज़ प्रकाश और स्वच्छ वायु की व्यवस्था रखें।',
    defectNoteEn: 'Basement in South or South-West drains business stamina and leadership authority.',
    defectNoteHi: 'दक्षिण या नैऋत्य में बेसमेंट ऑफिस होने से व्यावसायिक ऊर्जा और स्थिरता कम होती है।',
    idealTipsEn: ['Keep ceiling painted bright white.', 'Ensure fresh air exhaust and zero dampness.'],
    idealTipsHi: ['छत पर चमकदार सफेद रंग और हवा के लिए एग्जॉस्ट फैन रखें।'],
    remedyBaseEn: ['Paint walls bright cream/off-white and install full-spectrum daylight LEDs.', 'Keep a small indoor water fountain in North-East if space permits.'],
    remedyBaseHi: ['दीवारों पर क्रीम/ऑफ-व्हाइट रंग और तेज़ डेलाइट LED लगवाएं।']
  },
  {
    id: 'office_computer',
    mode: 'office',
    nameEn: 'Computer Table',
    nameHi: 'कंप्यूटर टेबल',
    subtitleEn: 'Staff Workstations & Systems',
    subtitleHi: 'कार्य डेस्क व सिस्टम',
    icon: 'Monitor',
    element: 'Fire',
    idealZones: ['N', 'E', 'SE', 'W'],
    neutralZones: ['NW', 'ENE', 'WSW'],
    recommendedDirectionEn: 'North, East, South-East, West',
    recommendedDirectionHi: 'उत्तर, पूर्व, आग्नेय (SE), पश्चिम',
    auspiciousNoteEn: 'Computer workstations in N/E/SE boost focus, coding/design output, and client conversions.',
    auspiciousNoteHi: 'उत्तर/पूर्व/आग्नेय में कंप्यूटर टेबल कर्मचारियों की एकाग्रता और कार्यक्षमता बढ़ाती है।',
    neutralNoteEn: 'Desk zone is moderate; keep monitors angled so staff face North or East.',
    neutralNoteHi: 'टेबल सामान्य स्थान पर है; बैठते समय मुख उत्तर या पूर्व की ओर रखें।',
    defectNoteEn: 'Workstations in SSW or WNW may increase staff turnover or low productivity.',
    defectNoteHi: 'SSW या WNW में कंप्यूटर टेबल होने से काम में मन कम लगता है और थकान बढ़ती है।',
    idealTipsEn: ['Staff should face North or East.', 'Avoid sitting with back directly toward the main door.'],
    idealTipsHi: ['मुख्य दरवाजे की ओर पीठ करके न बैठें।', 'मुख उत्तर या पूर्व में रखें।'],
    remedyBaseEn: ['Keep desk cables concealed and place a small bamboo/jade plant on desk corners.', 'Use warm cream or pastel green desk mats.'],
    remedyBaseHi: ['तारों को व्यवस्थित रखें और डेस्क पर छोटा बैंबू या जेड प्लांट रखें।']
  },
  {
    id: 'office_ceo',
    mode: 'office',
    nameEn: 'CEO Room',
    nameHi: 'सीईओ / मालिक का कक्ष',
    subtitleEn: 'Leadership, Control & Vision',
    subtitleHi: 'नेतृत्व, निर्णय व नियंत्रण',
    icon: 'Crown',
    element: 'Earth',
    idealZones: ['SW', 'S', 'W'],
    neutralZones: ['WSW', 'NW', 'SSE'],
    recommendedDirectionEn: 'South-West (Nairutya - Best), South, West',
    recommendedDirectionHi: 'नैऋत्य कोण (SW - सर्वश्रेष्ठ), दक्षिण, पश्चिम',
    auspiciousNoteEn: 'CEO cabin in South-West gives commanding authority, strategic stability, and team respect.',
    auspiciousNoteHi: 'नैऋत्य कोण में सीईओ/मालिक का कक्ष होने से मजबूत नेतृत्व, सही निर्णय और व्यापार पर पूर्ण नियंत्रण रहता है।',
    neutralNoteEn: 'CEO cabin is moderate; position boss chair facing North or East with a solid wall behind.',
    neutralNoteHi: 'कक्ष सामान्य है; मालिक की कुर्सी के पीछे ठोस दीवार हो और मुख उत्तर या पूर्व की ओर रहे।',
    defectNoteEn: 'CEO sitting in North-East or SSW can lose command over staff or face decision stress.',
    defectNoteHi: 'ईशान या SSW में मालिक के बैठने से निर्णय क्षमता प्रभावित होती है और स्टाफ पर पकड़ कमज़ोर पड़ती है।',
    idealTipsEn: ['Have a solid high-back chair and solid wall behind the CEO.', 'Face North or East while sitting.'],
    idealTipsHi: ['पीछे मजबूत दीवार हो और ऊंची पीठ वाली कुर्सी प्रयोग करें।'],
    remedyBaseEn: ['Place a Mountain painting (without water) on the South/SW wall behind the CEO chair.', 'Use rich earthy/gold accents and a Brass Pyramid on the desk.'],
    remedyBaseHi: ['कुर्सी के पीछे वाली दीवार पर पहाड़ (बिना पानी वाला) का चित्र लगाएं।', 'डेस्क पर पीतल का पिरामिड रखें।']
  },
  {
    id: 'office_dustbin',
    mode: 'office',
    nameEn: 'Dustbin Office',
    nameHi: 'ऑफिस डस्टबिन',
    subtitleEn: 'Commercial Waste Disposal',
    subtitleHi: 'कार्यालय कचरा निस्तारण',
    icon: 'Trash2',
    element: 'Earth',
    idealZones: ['SSW', 'WNW', 'ESE'],
    neutralZones: ['NW', 'SW'],
    recommendedDirectionEn: 'SSW (Disposal), WNW, ESE',
    recommendedDirectionHi: 'SSW (विसर्जन), WNW, ESE',
    auspiciousNoteEn: 'Office dustbin in SSW/WNW prevents waste energy from draining business opportunities.',
    auspiciousNoteHi: 'SSW या WNW में डस्टबिन रखने से ऑफिस की सकारात्मक व्यावसायिक ऊर्जा बनी रहती है।',
    neutralNoteEn: 'Dustbin zone is moderate; keep bins lidded and emptied at closing time.',
    neutralNoteHi: 'डस्टबिन सामान्य है; हमेशा ढक्कन वाला बिन प्रयोग करें और रोज खाली करें।',
    defectNoteEn: 'Dustbin in North (Opportunities), NE, or Reception drives away clients and cashflow.',
    defectNoteHi: 'उत्तर, ईशान या रिसेप्शन के पास डस्टबिन होने से ग्राहकों और नए ऑर्डर में कमी आती है।',
    idealTipsEn: ['Use covered pedal bins only.', 'Empty shredder & paper bins daily.'],
    idealTipsHi: ['ढक्कन वाले डस्टबिन रखें और प्रतिदिन शाम को खाली करें।'],
    remedyBaseEn: ['Move dustbins away from North, NE, and Main Entrance immediately.', 'Place bins in SSW or WNW corners.'],
    remedyBaseHi: ['उत्तर, ईशान और मुख्य द्वार से डस्टबिन तुरंत हटाकर SSW या WNW में रखें।']
  },
  {
    id: 'office_water',
    mode: 'office',
    nameEn: 'Drinking Water',
    nameHi: 'पीने का पानी (RO / Dispenser)',
    subtitleEn: 'Hydration & Vital Flow',
    subtitleHi: 'पेयजल व प्राण प्रवाह',
    icon: 'Droplets',
    element: 'Water',
    idealZones: ['NE', 'N', 'NNE', 'E'],
    neutralZones: ['ENE', 'NNW'],
    recommendedDirectionEn: 'North-East, North, North-North-East, East',
    recommendedDirectionHi: 'ईशान (NE), उत्तर, NNE, पूर्व',
    auspiciousNoteEn: 'Drinking water in NE/North keeps staff energized, clear-minded, and harmonious.',
    auspiciousNoteHi: 'ईशान या उत्तर में पीने का पानी कर्मचारियों को स्वस्थ, ऊर्जावान और तनावमुक्त रखता है।',
    neutralNoteEn: 'Water dispenser placement is fine; prevent water spills on the floor.',
    neutralNoteHi: 'पानी का स्थान सामान्य है; फर्श पर पानी न फैलने दें।',
    defectNoteEn: 'Water dispenser in South-East (Fire) or South-West creates team friction and cash leaks.',
    defectNoteHi: 'आग्नेय (SE) या नैऋत्य (SW) में पानी होने से जल-अग्नि संघर्ष व मनमुटाव होता है।',
    idealTipsEn: ['Keep dispenser spotless with a drip tray.', 'Use blue/white water coolers in North/NE.'],
    idealTipsHi: ['डिस्पेंसर साफ रखें और नीचे ड्रिप ट्रे लगाएं।'],
    remedyBaseEn: ['Place a Stainless Steel or Copper tray under the dispenser if placed in SE/South.', 'Shift dispenser toward North or NE pantry corner if feasible.'],
    remedyBaseHi: ['आग्नेय दिशा में होने पर डिस्पेंसर के नीचे स्टील या तांबे की ट्रे रखें।']
  },
  {
    id: 'office_entrance',
    mode: 'office',
    nameEn: 'Entrance / Main Door',
    nameHi: 'मुख्य प्रवेश द्वार (ऑफिस)',
    subtitleEn: '32-Pada Commercial Gateway',
    subtitleHi: '32-पद व्यावसायिक प्रवेश द्वार',
    icon: 'DoorOpen',
    element: 'Space',
    idealZones: ['N', 'NE', 'E', 'W'],
    neutralZones: ['NNE', 'ENE', 'S', 'NW'],
    recommendedDirectionEn: 'N3, N4, E3, E4, S3, S4, W3, W4',
    recommendedDirectionHi: 'उत्तर (N3, N4), पूर्व (E3, E4), दक्षिण (S3, S4), पश्चिम (W3, W4)',
    auspiciousNoteEn: 'Office entrance opens in a prosperous Pada, welcoming high-value clients and smooth deals.',
    auspiciousNoteHi: 'ऑफिस का मुख्य द्वार शुभ पद में है, जो बड़े क्लाइंट्स और लगातार नए ऑर्डर आकर्षित करता है।',
    neutralNoteEn: 'Office entrance is neutral; enhance lighting and crisp company branding at the door.',
    neutralNoteHi: 'मुख्य द्वार सामान्य है; द्वार पर कंपनी का नाम और रोशनी आकर्षक रखें।',
    defectNoteEn: 'Office door in a draining Pada can slow down conversions; seal threshold with a metal strip.',
    defectNoteHi: 'मुख्य द्वार कमज़ोर पद में है; दहलीज पर धातु पट्टी लगाकर ऊर्जा को तुरंत संतुलित करें।',
    idealTipsEn: ['Keep glass doors sparkling clean and well-oiled (no creaking).', 'Display crisp illuminated company logo.'],
    idealTipsHi: ['मुख्य दरवाजा साफ रखें और खुलते समय आवाज़ न हो।'],
    remedyBaseEn: ['Install a concealed metal strip across the commercial entrance threshold.', 'Ensure bright welcoming light over the reception/doorway.'],
    remedyBaseHi: ['प्रवेश द्वार की दहलीज पर संबंधित तत्व की धातु पट्टी लगवाएं।', 'द्वार पर उज्ज्वल रोशनी रखें।']
  },
  {
    id: 'office_marketing',
    mode: 'office',
    nameEn: 'Marketing Department',
    nameHi: 'मार्केटिंग विभाग',
    subtitleEn: 'Sales, Outreach & Networking',
    subtitleHi: 'बिक्री, प्रचार व ग्राहक संपर्क',
    icon: 'Megaphone',
    element: 'Air',
    idealZones: ['NW', 'E', 'ENE', 'N'],
    neutralZones: ['WNW', 'SE', 'NNE'],
    recommendedDirectionEn: 'North-West (Vayu - Best for Sales & Support), East, North',
    recommendedDirectionHi: 'वायव्य कोण (NW - बिक्री व सपोर्ट हेतु श्रेष्ठ), पूर्व, उत्तर',
    auspiciousNoteEn: 'Marketing team in North-West (Vayu) gains rapid networking, persuasive power, and fast sales closures.',
    auspiciousNoteHi: 'वायव्य कोण में मार्केटिंग टीम होने से तेज़ नेटवर्किंग, बेहतर संवाद और बिक्री में ज़बरदस्त उछाल आता है।',
    neutralNoteEn: 'Marketing zone is moderate; sales staff should face North or East during calls.',
    neutralNoteHi: 'मार्केटिंग विभाग सामान्य है; कॉल करते समय मुख उत्तर या पूर्व की ओर रखें।',
    defectNoteEn: 'Marketing in South-West (heavy Earth) can slow down outreach and lead generation.',
    defectNoteHi: 'नैऋत्य में मार्केटिंग विभाग होने से काम की गति धीमी और लीड्स कम हो सकती हैं।',
    idealTipsEn: ['Face North or East while calling clients.', 'Display sales targets on East/North notice boards.'],
    idealTipsHi: ['क्लाइंट्स से बात करते समय मुख उत्तर या पूर्व में रखें।'],
    remedyBaseEn: ['Use vibrant pastel green or blue accents in the marketing bay.', 'Place a fast-moving Horse picture or Brass Wind Chime in NW.'],
    remedyBaseHi: ['मार्केटिंग केबिन में हल्का हरा या नीला रंग प्रयोग करें।', 'वायव्य में दौड़ते घोड़ों का चित्र लगाएं।']
  },
  {
    id: 'office_reception',
    mode: 'office',
    nameEn: 'Office Reception',
    nameHi: 'ऑफिस रिसेप्शन',
    subtitleEn: 'First Impression & Client Welcome',
    subtitleHi: 'स्वागत कक्ष व प्रथम प्रभाव',
    icon: 'Sparkles',
    element: 'Water',
    idealZones: ['NE', 'N', 'E', 'NNE'],
    neutralZones: ['ENE', 'NW', 'W'],
    recommendedDirectionEn: 'North-East (Ishan - Best), North, East',
    recommendedDirectionHi: 'ईशान कोण (NE - सर्वश्रेष्ठ), उत्तर, पूर्व',
    auspiciousNoteEn: 'Reception in NE/North creates instant trust, positive vibes, and high client conversion.',
    auspiciousNoteHi: 'ईशान या उत्तर में रिसेप्शन ग्राहकों के मन में तुरंत विश्वास और सकारात्मक छवि बनाता है।',
    neutralNoteEn: 'Reception is balanced; receptionist should face North or East.',
    neutralNoteHi: 'रिसेप्शन सामान्य है; रिसेप्शनिस्ट का मुख उत्तर या पूर्व की ओर रखें।',
    defectNoteEn: 'Reception in SSW or dark corners dampens first impressions.',
    defectNoteHi: 'SSW या अंधेरे कोने में रिसेप्शन होने से ग्राहकों पर अच्छा प्रभाव नहीं पड़ता।',
    idealTipsEn: ['Keep fresh flowers or a clean indoor Bamboo plant at the desk.', 'Receptionist faces North or East.'],
    idealTipsHi: ['डेस्क पर ताजे फूल या बैंबू प्लांट रखें।', 'रिसेप्शन की रोशनी उज्ज्वल रखें।'],
    remedyBaseEn: ['Add bright warm-white lighting and a clean glass/crystal bowl with water & petals.', 'Keep reception desk completely clutter-free.'],
    remedyBaseHi: ['रिसेप्शन पर उज्ज्वल रोशनी और साफ कांच के कटोरे में पानी व फूल की पंखुड़ियां रखें।']
  },
  {
    id: 'office_inverter',
    mode: 'office',
    nameEn: 'Office Inverter',
    nameHi: 'ऑफिस इन्वर्टर',
    subtitleEn: 'Commercial Power Backup',
    subtitleHi: 'कार्यालय विद्युत बैकअप',
    icon: 'BatteryCharging',
    element: 'Fire',
    idealZones: ['SE', 'SSE', 'NW'],
    neutralZones: ['S', 'ESE', 'W'],
    recommendedDirectionEn: 'South-East (Agni - Best), South-South-East, NW',
    recommendedDirectionHi: 'आग्नेय कोण (SE - सर्वश्रेष्ठ), SSE, वायव्य',
    auspiciousNoteEn: 'Office inverter/UPS in SE aligns with Fire energy, keeping systems uninterrupted.',
    auspiciousNoteHi: 'आग्नेय कोण में ऑफिस इन्वर्टर/UPS विद्युत सुरक्षा और निरंतर कार्य के लिए श्रेष्ठ है।',
    neutralNoteEn: 'UPS placement is moderate; mount on insulated racks with clear airflow.',
    neutralNoteHi: 'इन्वर्टर सामान्य है; हवादार और सूखे रैक पर रखें।',
    defectNoteEn: 'Inverter/UPS in North-East creates nervous tension and frequent hardware glitches.',
    defectNoteHi: 'ईशान में इन्वर्टर होने से तकनीकी खराबियां और तनाव बढ़ सकता है।',
    idealTipsEn: ['Keep on dry insulated base.', 'Ensure zero dust buildup on cooling vents.'],
    idealTipsHi: ['सूखे स्टैंड पर रखें और धूल न जमने दें।'],
    remedyBaseEn: ['Enclose UPS rack in a neat ventilated wooden/cream cabinet.', 'Place a Copper or Aluminum balancing strip depending on the zone.'],
    remedyBaseHi: ['UPS को हवादार लकड़ी के कैबिनेट में रखें और नीचे तांबे/पीले रंग का मैट लगाएं।']
  },
  {
    id: 'office_ac',
    mode: 'office',
    nameEn: 'Office AC',
    nameHi: 'ऑफिस एसी (Office AC)',
    subtitleEn: 'Climate & Calm Environment',
    subtitleHi: 'शीतल व शांत कार्य वातावरण',
    icon: 'Wind',
    element: 'Air',
    idealZones: ['NW', 'WNW', 'N', 'E'],
    neutralZones: ['NE', 'W', 'ENE'],
    recommendedDirectionEn: 'North-West, WNW, North, East',
    recommendedDirectionHi: 'वायव्य (NW), WNW, उत्तर, पूर्व',
    auspiciousNoteEn: 'Office AC in Air/Cooling sector keeps workspace calm, focused, and argument-free.',
    auspiciousNoteHi: 'वायव्य या उत्तर में ऑफिस एसी शांत और तनावमुक्त कार्य वातावरण बनाए रखता है।',
    neutralNoteEn: 'AC zone is moderate; keep filters clean for fresh Prana circulation.',
    neutralNoteHi: 'एसी सामान्य है; शुद्ध हवा के लिए फिल्टर नियमित साफ रखें।',
    defectNoteEn: 'AC in South-East Fire zone can dampen business drive.',
    defectNoteHi: 'आग्नेय में एसी होने से कार्य में सुस्ती आ सकती है।',
    idealTipsEn: ['Maintain comfortable 23–25°C.', 'Ensure zero condensate leakage.'],
    idealTipsHi: ['तापमान 24°C के आस-पास रखें और पानी टपकने न दें।'],
    remedyBaseEn: ['Keep a small warm desk lamp nearby if AC sits in Fire/Earth corners.', 'Maintain regular servicing.'],
    remedyBaseHi: ['अग्नि/पृथ्वी दिशा में एसी होने पर पास में गर्म रोशनी वाला लैंप रखें।']
  },
  {
    id: 'office_meter',
    mode: 'office',
    nameEn: 'Office Electric Meter',
    nameHi: 'ऑफिस बिजली मीटर',
    subtitleEn: 'Commercial Main Load Panel',
    subtitleHi: 'मुख्य विद्युत पैनल',
    icon: 'Zap',
    element: 'Fire',
    idealZones: ['SE', 'SSE', 'S'],
    neutralZones: ['ESE', 'NW'],
    recommendedDirectionEn: 'South-East (Agni - Best), SSE, South',
    recommendedDirectionHi: 'आग्नेय कोण (SE - सर्वश्रेष्ठ), SSE, दक्षिण',
    auspiciousNoteEn: 'Main meter panel in SE guarantees smooth commercial power and safety.',
    auspiciousNoteHi: 'आग्नेय कोण में मुख्य बिजली पैनल निर्बाध ऊर्जा और सुरक्षा सुनिश्चित करता है।',
    neutralNoteEn: 'Meter panel is workable; keep enclosed in a clean fire-safe box.',
    neutralNoteHi: 'पैनल सामान्य है; इसे सुरक्षित और बंद बॉक्स में रखें।',
    defectNoteEn: 'Meter panel in North-East causes Fire-Water friction and mental stress.',
    defectNoteHi: 'ईशान कोण में बिजली पैनल होने से अनावश्यक विवाद और तनाव पैदा हो सकता है।',
    idealTipsEn: ['Keep panel box clearly labeled and dry.', 'Avoid storing paper cartons beneath the panel.'],
    idealTipsHi: ['पैनल के नीचे कागज या कबाड़ न रखें।'],
    remedyBaseEn: ['Cover the electric panel with a neat cream/wood-finish shutter.', 'Apply a thin Copper or Yellow tape border around the panel frame.'],
    remedyBaseHi: ['पैनल को क्रीम/वुड फिनिश शटर से ढकें और किनारे पर तांबे या पीली टेप लगाएं।']
  },
  {
    id: 'office_watch',
    mode: 'office',
    nameEn: 'Office Watch',
    nameHi: 'ऑफिस दीवार घड़ी',
    subtitleEn: 'Deadlines & Business Momentum',
    subtitleHi: 'समयबद्धता व व्यावसायिक गति',
    icon: 'Clock',
    element: 'Air',
    idealZones: ['N', 'E', 'NE', 'W'],
    neutralZones: ['NNE', 'ENE', 'NW'],
    recommendedDirectionEn: 'North Wall, East Wall, North-East',
    recommendedDirectionHi: 'उत्तर की दीवार, पूर्व की दीवार',
    auspiciousNoteEn: 'Office clock on North/East wall drives timely project delivery and steady growth.',
    auspiciousNoteHi: 'उत्तर या पूर्व दीवार पर घड़ी समय पर प्रोजेक्ट पूरा होने और व्यावसायिक प्रगति का संकेत है।',
    neutralNoteEn: 'Clock placement is fine; keep batteries fresh.',
    neutralNoteHi: 'घड़ी सामान्य स्थान पर है; इसे हमेशा चालू रखें।',
    defectNoteEn: 'Clock on South wall or stopped clocks delay payments and milestones.',
    defectNoteHi: 'दक्षिण दीवार पर घड़ी या बंद घड़ी कार्यों व पेमेंट में विलंब करती है।',
    idealTipsEn: ['Never leave a non-working clock on office walls.', 'Prefer clean metallic or wooden round clocks.'],
    idealTipsHi: ['ऑफिस में बंद घड़ी कभी न टंगने दें।'],
    remedyBaseEn: ['Shift wall clock from South wall to North or East wall.', 'Keep time accurate or 1 minute fast.'],
    remedyBaseHi: ['दक्षिण दीवार से हटाकर उत्तर या पूर्व की दीवार पर लगाएं।']
  },
  {
    id: 'office_stairs',
    mode: 'office',
    nameEn: 'Office Staircase',
    nameHi: 'ऑफिस सीढ़ी',
    subtitleEn: 'Structural Ascent & Weight',
    subtitleHi: 'व्यावसायिक भार व चढ़ाव',
    icon: 'Footprints',
    element: 'Earth',
    idealZones: ['S', 'SW', 'W'],
    neutralZones: ['WSW', 'SSW', 'NW'],
    recommendedDirectionEn: 'South, South-West, West',
    recommendedDirectionHi: 'दक्षिण, नैऋत्य (SW), पश्चिम',
    auspiciousNoteEn: 'Staircase in South/SW strengthens business stability and hierarchy.',
    auspiciousNoteHi: 'दक्षिण या नैऋत्य में ऑफिस सीढ़ी व्यावसायिक मजबूती और स्थिरता देती है।',
    neutralNoteEn: 'Staircase is moderate; keep steps clean, bright, and free of stored boxes.',
    neutralNoteHi: 'सीढ़ी सामान्य है; सीढ़ियों के नीचे फाइलें या कबाड़ न रखें।',
    defectNoteEn: 'Staircase in North-East or center weighs down business growth.',
    defectNoteHi: 'ईशान या मध्य में सीढ़ी होने से व्यापारिक विस्तार में भारीपन आता है।',
    idealTipsEn: ['Use clockwise turning stairs.', 'Keep handrails sturdy and bright lighting on landings.'],
    idealTipsHi: ['सीढ़ियों पर अच्छी रोशनी रखें और नीचे खाली रखें।'],
    remedyBaseEn: ['Install an Aluminum or Brass strip at the bottom/top step depending on zone.', 'Never place CEO desk or server rack directly under stairs.'],
    remedyBaseHi: ['सीढ़ी के नीचे सर्वर या मुख्य डेस्क न लगाएं; पहली व आखिरी सीढ़ी पर धातु पट्टी लगाएं।']
  },
  {
    id: 'office_purchase',
    mode: 'office',
    nameEn: 'Purchase Department',
    nameHi: 'क्रय / परचेज विभाग',
    subtitleEn: 'Procurement & Vendor Deals',
    subtitleHi: 'खरीदारी व वेंडर प्रबंधन',
    icon: 'ShoppingCart',
    element: 'Space',
    idealZones: ['W', 'NW', 'WSW', 'N'],
    neutralZones: ['WNW', 'E', 'SW'],
    recommendedDirectionEn: 'West (Gains - Best), North-West (Vendor Flow), North',
    recommendedDirectionHi: 'पश्चिम (लाभ - सर्वश्रेष्ठ), वायव्य (NW), उत्तर',
    auspiciousNoteEn: 'Purchase team in West/NW negotiates favorable vendor rates and timely material supply.',
    auspiciousNoteHi: 'पश्चिम या वायव्य में परचेज विभाग होने से कम दरों पर श्रेष्ठ माल और अच्छे वेंडर मिलते हैं।',
    neutralNoteEn: 'Purchase zone is moderate; staff should face North or East during vendor negotiations.',
    neutralNoteHi: 'परचेज विभाग सामान्य है; बातचीत के समय मुख उत्तर या पूर्व की ओर रखें।',
    defectNoteEn: 'Purchase in SSW or SE can lead to overpriced procurement or defective stock.',
    defectNoteHi: 'SSW या आग्नेय में परचेज विभाग होने से महंगी खरीदारी या खराब स्टॉक की समस्या हो सकती है।',
    idealTipsEn: ['Face North or East while finalizing vendor POs.', 'Keep sample catalogs organized on West shelves.'],
    idealTipsHi: ['ऑर्डर फाइनल करते समय मुख उत्तर या पूर्व में रखें।'],
    remedyBaseEn: ['Place a Brass Pyramid or White/Gold organizer on the purchase lead desk.', 'Keep vendor files on South/West racks.'],
    remedyBaseHi: ['डेस्क पर पीतल का पिरामिड रखें और वेंडर फाइलें पश्चिम रैक में रखें।']
  },
  {
    id: 'office_rnd',
    mode: 'office',
    nameEn: 'RND Department',
    nameHi: 'रिसर्च एवं डेवलपमेंट (R&D)',
    subtitleEn: 'Innovation, Strategy & Analysis',
    subtitleHi: 'अनुसंधान, नवाचार व विश्लेषण',
    icon: 'FlaskConical',
    element: 'Space',
    idealZones: ['W', 'WSW', 'NE', 'E'],
    neutralZones: ['N', 'ENE', 'SW'],
    recommendedDirectionEn: 'West, West-South-West (Deep Knowledge), North-East (Clarity)',
    recommendedDirectionHi: 'पश्चिम, WSW (गहन ज्ञान), ईशान (स्पष्टता)',
    auspiciousNoteEn: 'R&D in WSW/West/NE sparks breakthrough innovations, deep analysis, and patented ideas.',
    auspiciousNoteHi: 'पश्चिम, WSW या ईशान में R&D विभाग होने से नए आविष्कार, गहन शोध और रचनात्मक विचार आते हैं।',
    neutralNoteEn: 'R&D zone is balanced; provide quiet clutter-free desks facing North/East.',
    neutralNoteHi: 'R&D क्षेत्र सामान्य है; शांत वातावरण और उत्तर/पूर्व की ओर मुख रखें।',
    defectNoteEn: 'R&D in WNW or SSW can cause mental fatigue and stalled prototypes.',
    defectNoteHi: 'WNW या SSW में शोध विभाग होने से विचारों में रुकावट और थकान आ सकती है।',
    idealTipsEn: ['Keep whiteboards on North or East walls.', 'Use calm cream, white, or light blue lighting.'],
    idealTipsHi: ['व्हाइटबोर्ड उत्तर या पूर्व की दीवार पर लगाएं।'],
    remedyBaseEn: ['Place a Crystal Globe or Brass Owl/Book motif on the R&D lead table.', 'Keep testing prototypes neatly organized.'],
    remedyBaseHi: ['मेज पर क्रिस्टल ग्लोब रखें और सैंपल व्यवस्थित रखें।']
  },
  {
    id: 'office_waiting',
    mode: 'office',
    nameEn: 'Waiting Room',
    nameHi: 'प्रतीक्षा कक्ष (Waiting Room)',
    subtitleEn: 'Visitor Comfort & Patience',
    subtitleHi: 'आगंतुक विश्राम व धैर्य',
    icon: 'Armchair',
    element: 'Air',
    idealZones: ['NW', 'N', 'NE', 'E'],
    neutralZones: ['WNW', 'ENE', 'W'],
    recommendedDirectionEn: 'North-West (Best for Visitor Turnover), North, East',
    recommendedDirectionHi: 'वायव्य कोण (NW - सर्वश्रेष्ठ), उत्तर, पूर्व',
    auspiciousNoteEn: 'Waiting area in NW/North keeps visitors comfortable, patient, and receptive to proposals.',
    auspiciousNoteHi: 'वायव्य या उत्तर में प्रतीक्षा कक्ष होने से आगंतुक शांत और सकारात्मक बने रहते हैं।',
    neutralNoteEn: 'Waiting lounge is moderate; provide comfortable seating and pleasant magazines.',
    neutralNoteHi: 'प्रतीक्षा कक्ष सामान्य है; आरामदायक बैठक और शांत संगीत/पत्रिकाएं रखें।',
    defectNoteEn: 'Waiting area in South-West may make visitors rigid or difficult to close.',
    defectNoteHi: 'नैऋत्य में प्रतीक्षा कक्ष होने से क्लाइंट्स के साथ डील फाइनल करने में अड़चन आ सकती है।',
    idealTipsEn: ['Position visitor chairs facing North or East.', 'Keep water dispenser accessible nearby.'],
    idealTipsHi: ['आगंतुकों के बैठने की दिशा उत्तर या पूर्व की ओर रखें।'],
    remedyBaseEn: ['Use soothing pastel green or light blue upholstery.', 'Display company awards/achievements on the South or West wall.'],
    remedyBaseHi: ['हल्के हरे या आसमानी रंग के सोफे/कुर्सी प्रयोग करें।']
  },
  {
    id: 'office_washroom',
    mode: 'office',
    nameEn: 'Washroom Office',
    nameHi: 'ऑफिस वॉशरूम / टॉयलेट',
    subtitleEn: 'Commercial Disposal Sector',
    subtitleHi: 'कार्यालय अपशिष्ट विसर्जन',
    icon: 'Bath',
    element: 'Earth',
    idealZones: ['SSW', 'WNW', 'ESE'],
    neutralZones: ['NW', 'S', 'W'],
    recommendedDirectionEn: 'South-South-West (SSW), West-North-West (WNW)',
    recommendedDirectionHi: 'SSW, WNW (विसर्जन क्षेत्र)',
    auspiciousNoteEn: 'Office washroom in SSW/WNW safely disposes negative energy without harming cashflow.',
    auspiciousNoteHi: 'SSW या WNW में ऑफिस वॉशरूम नकारात्मक ऊर्जा को बाहर करता है और धन प्रवाह को सुरक्षित रखता है।',
    neutralNoteEn: 'Washroom zone is moderate; keep doors auto-closing and spotless.',
    neutralNoteHi: 'वॉशरूम सामान्य है; ऑटो-क्लोजिंग दरवाजा और उच्च स्वच्छता रखें।',
    defectNoteEn: 'Washroom in North-East, North, or South-East drains company profits and client trust.',
    defectNoteHi: 'ईशान (NE), उत्तर या आग्नेय (SE) में वॉशरूम होने से कंपनी के मुनाफे और प्रतिष्ठा में कमी आती है।',
    idealTipsEn: ['Install automatic door closers.', 'Keep exhaust fans running during office hours.'],
    idealTipsHi: ['दरवाजे पर ऑटो-क्लोजर और एग्जॉस्ट फैन लगवाएं।'],
    remedyBaseEn: ['Install a 1-inch concealed metal strip (Aluminum in N/NE, Copper in SE, Brass in SW) around the toilet zone.', 'Keep an open bowl of unrefined Sea Salt inside and refresh every Monday.'],
    remedyBaseHi: ['वॉशरूम के बाहर/चारों ओर फर्श पर संबंधित धातु की पट्टी लगाएं (NE में एल्युमिनियम, SE में तांबा, SW में पीतल)।', 'अंदर कांच के कटोरे में समुद्री नमक रखें।']
  },
  {
    id: 'office_weight',
    mode: 'office',
    nameEn: 'Weight Machine',
    nameHi: 'वेट मशीन / डिस्पैच तौल',
    subtitleEn: 'Dispatch, Goods & Accuracy',
    subtitleHi: 'माल तौल व डिस्पैच सटीकता',
    icon: 'Scale',
    element: 'Earth',
    idealZones: ['SW', 'W', 'S', 'NW'],
    neutralZones: ['WSW', 'SSW', 'WNW'],
    recommendedDirectionEn: 'South-West, West, South, North-West (Dispatch)',
    recommendedDirectionHi: 'नैऋत्य (SW), पश्चिम, दक्षिण, वायव्य (डिस्पैच)',
    auspiciousNoteEn: 'Weight machine in SW/West/NW ensures accurate stock measurements and zero dispatch losses.',
    auspiciousNoteHi: 'नैऋत्य, पश्चिम या वायव्य में वेट मशीन सही तौल और सुरक्षित माल डिस्पैच सुनिश्चित करती है।',
    neutralNoteEn: 'Weight machine zone is moderate; calibrate regularly and keep platform clean.',
    neutralNoteHi: 'वेट मशीन सामान्य स्थान पर है; नियमित कैलिब्रेशन और सफाई रखें।',
    defectNoteEn: 'Heavy weighing machine in North-East (Ishan) burdens clarity and cash liquidity.',
    defectNoteHi: 'ईशान कोण में भारी तौल मशीन रखने से मानसिक दबाव और नकदी प्रवाह में रुकावट आती है।',
    idealTipsEn: ['Keep platform level and clear of dust.', 'Face North or East while reading weights.'],
    idealTipsHi: ['मशीन का प्लेटफॉर्म समतल और साफ रखें।'],
    remedyBaseEn: ['Place a Brass or Yellow tape border under the weighing platform if in NE/North.', 'Shift heavy scale toward West or South-West dispatch bay.'],
    remedyBaseHi: ['ईशान/उत्तर में होने पर मशीन के नीचे पीली या पीतल की टेप लगाएं।', 'संभव हो तो पश्चिम या नैऋत्य दिशा में शिफ्ट करें।']
  },
  ...SPECIALIZED_ITEMS.map((item) => ({
    ...item,
    subtitleEn: item.auspiciousNoteEn,
    subtitleHi: item.auspiciousNoteHi,
    recommendedDirectionEn: item.idealZones.join(', '),
    recommendedDirectionHi: item.idealZones.join(', ')
  }))
];

export interface ZoneEnergyReading {
  degrees: number;
  energyPercent: number;
  energyState: 'low' | 'balanced' | 'over_active';
  stressLevel: 'low' | 'moderate' | 'high';
  luminancePercent: number;
  dominantColorEn: string;
  dominantColorHi: string;
  detectedElement: PanchtatvaElement;
  auraConflictEn?: string;
  auraConflictHi?: string;
  auraRemedyEn?: string;
  auraRemedyHi?: string;
}

export interface EvaluatedItem {
  id: TagItemId;
  mode: VastuPropertyMode;
  nameEn: string;
  nameHi: string;
  degrees: number;
  directionCode: string;
  directionNameEn: string;
  directionNameHi: string;
  status: 'balanced' | 'needs_attention' | 'defect';
  scoreContribution: number;
  padaInfo?: PadaInfo;
  panchtatvaConflictEn: string;
  panchtatvaConflictHi: string;
  colorBalancingEn: string;
  colorBalancingHi: string;
  metalStripEn: string;
  metalStripHi: string;
  diagnosticEn: string;
  diagnosticHi: string;
  remediesEn: string[];
  remediesHi: string[];
  curatedArticleNameEn?: string;
  curatedArticleNameHi?: string;
  curatedArticleTipEn?: string;
  curatedArticleTipHi?: string;
  energyReading?: ZoneEnergyReading;
}

function getCuratedVastuArticle(
  code: string,
  isEntrance: boolean,
  status: 'balanced' | 'needs_attention' | 'defect'
): {
  nameEn?: string;
  nameHi?: string;
  tipEn?: string;
  tipHi?: string;
} {
  if (status === 'balanced') return {};

  if (isEntrance && status === 'defect') {
    return {
      nameEn: 'Shri Kamakhya Tri-Shakti Vastu Kavach (Brass/Copper Framed Yantra)',
      nameHi: 'श्री कामाख्या त्रि-शक्ति वास्तु कवच (पीतल/तांबा फ्रेम यंत्र)',
      tipEn: 'Install Shri Kamakhya Tri-Shakti Vastu Kavach near the main entrance along with the threshold metal strip to neutralize Pada & planetary defects.',
      tipHi: 'मुख्य द्वार के पास श्री कामाख्या त्रि-शक्ति वास्तु कवच और दहलीज पर धातु पट्टी लगाएं।'
    };
  }

  if (['SW', 'SSW', 'WSW'].includes(code)) {
    return {
      nameEn: 'Brass Nandi Bull + Mountain Painting (without water) / Love Birds Pair',
      nameHi: 'पीतल का नंदी बैल + बिना पानी वाला ऊँचे पहाड़ का चित्र / लव बर्ड्स',
      tipEn: 'Place an energized Brass Nandi Bull for stability & trust, or hang a Mountain Painting (no water) / Love Birds Pair in South-West.',
      tipHi: 'स्थिरता व विश्वास हेतु नैऋत्य (SW) में पीतल का नंदी बैल या बिना पानी वाला ऊँचे पहाड़ का चित्र लगाएं।'
    };
  }

  if (['NW', 'WNW', 'NNW'].includes(code)) {
    return {
      nameEn: '7 Running White Horses Painting / Brass Pair of Horses',
      nameHi: '7 दौड़ते सफेद घोड़ों की पेंटिंग / पीतल के घोड़ों का जोड़ा',
      tipEn: 'Hang a 7 Running White Horses Painting or place a Brass Pair of Horses / Camel in North-West to activate support & momentum.',
      tipHi: 'सहायता व गतिशीलता हेतु वायव्य (NW) में 7 दौड़ते सफेद घोड़ों की पेंटिंग या पीतल के घोड़े रखें।'
    };
  }

  if (['N', 'NNE', 'NE'].includes(code)) {
    return {
      nameEn: 'Brass Tortoise in Water Bowl / Kamdhenu Cow with Calf / Waterfall Painting',
      nameHi: 'पीतल का कछुआ (जल पात्र) / कामधेनु गाय / बहते झरने की पेंटिंग',
      tipEn: 'Place a Brass Tortoise in a water bowl, Kamdhenu Cow with Calf, Clear Quartz Crystal, or Flowing Waterfall & Greenery Painting in North/NE.',
      tipHi: 'धन व स्पष्टता हेतु उत्तर/ईशान में पीतल का कछुआ, कामधेनु गाय, क्रिस्टल या बहते झरने व हरियाली की पेंटिंग लगाएं।'
    };
  }

  if (['E', 'ENE', 'ESE'].includes(code)) {
    return {
      nameEn: 'Copper Sun Symbol (Surya Dev) / 7-Horse Sunrise Painting',
      nameHi: 'तांबे के सूर्य देव / उगते सूर्य व 7 घोड़ों की पेंटिंग',
      tipEn: 'Mount an energized Copper Sun Symbol or 7-Horse Sunrise Painting on the East wall to boost social connections & growth.',
      tipHi: 'सामाजिक संपर्क व उन्नति हेतु पूर्व दीवार पर तांबे के सूर्य देव या 7 घोड़ों वाली सूर्योदय पेंटिंग लगाएं।'
    };
  }

  return {
    nameEn: 'Copper Swastik & Pyramid / Red-Orange Sunrise Art / Red Jasper',
    nameHi: 'तांबे का स्वस्तिक व पिरामिड / लाल-नारंगी सूर्योदय पेंटिंग / रेड जैस्पर',
    tipEn: 'Place an energized Copper Swastik / Pyramid, Red-Orange Sunrise Artwork, or Red Jasper / Citrine in South-East / South to stabilize cash flow.',
    tipHi: 'कैश-फ्लो संतुलन हेतु आग्नेय/दक्षिण में तांबे का स्वस्तिक/पिरामिड या सूर्योदय की पेंटिंग लगाएं।'
  };
}

export function evaluateTagItem(id: TagItemId, degrees: number): EvaluatedItem {
  const meta = ALL_TAG_ITEMS.find((item) => item.id === id) || ALL_TAG_ITEMS[0];
  const dir = get16Direction(degrees);
  const code = dir.code;

  let status: 'balanced' | 'needs_attention' | 'defect' = 'needs_attention';
  let score = 7;
  let padaInfo: PadaInfo | undefined;
  let diagnosticEn = '';
  let diagnosticHi = '';
  let remediesEn: string[] = [];
  let remediesHi: string[] = [];

  // Special handling for 32-Pada Entrances
  if ((meta as any).isEntrance || id === 'entrance' || id === 'office_entrance') {
    padaInfo = get32EntrancePada(degrees);
    status = padaInfo.status;
    score = status === 'balanced' ? 10 : status === 'needs_attention' ? 7 : 4;
    diagnosticEn = `${meta.nameEn} opens at ${Math.round(degrees)}° (${dir.nameEn} • ${padaInfo.code} - ${padaInfo.devtaName} Pada). ${padaInfo.effectEn}`;
    diagnosticHi = `${meta.nameHi} ${Math.round(degrees)}° (${dir.nameHi} • ${padaInfo.code} - ${padaInfo.devtaName} पद) में है। ${padaInfo.effectHi}`;
    remediesEn = status === 'balanced' ? meta.idealTipsEn : meta.remedyBaseEn;
    remediesHi = status === 'balanced' ? meta.idealTipsHi : meta.remedyBaseHi;
  } else {
    if (meta.idealZones.includes(code)) {
      status = 'balanced';
      score = 10;
      diagnosticEn = `${meta.nameEn} in ${dir.nameEn} (${code}) is Auspicious. ${meta.auspiciousNoteEn}`;
      diagnosticHi = `${meta.nameHi} ${dir.nameHi} (${code}) में अत्यंत शुभ है। ${meta.auspiciousNoteHi}`;
      remediesEn = meta.idealTipsEn;
      remediesHi = meta.idealTipsHi;
    } else if (meta.neutralZones.includes(code)) {
      status = 'needs_attention';
      score = 7;
      diagnosticEn = `${meta.nameEn} in ${dir.nameEn} (${code}) is Neutral. ${meta.neutralNoteEn}`;
      diagnosticHi = `${meta.nameHi} ${dir.nameHi} (${code}) में सामान्य है। ${meta.neutralNoteHi}`;
      remediesEn = meta.remedyBaseEn;
      remediesHi = meta.remedyBaseHi;
    } else {
      status = 'defect';
      score = 4;
      diagnosticEn = `${meta.nameEn} in ${dir.nameEn} (${code}) is Inauspicious. ${meta.defectNoteEn}`;
      diagnosticHi = `${meta.nameHi} ${dir.nameHi} (${code}) में अशुभ/असंतुलित है। ${meta.defectNoteHi}`;
      remediesEn = meta.remedyBaseEn;
      remediesHi = meta.remedyBaseHi;
    }
  }

  // Panchtatva Element Conflict & Balancing
  const zoneEl = dir.element;
  const itemEl = meta.element;

  let panchtatvaConflictEn = `Balanced — ${dir.elementEn} harmonizes with ${itemEl}`;
  let panchtatvaConflictHi = `संतुलित — ${dir.elementHi} के अनुकूल`;

  if (status !== 'balanced') {
    if (zoneEl === itemEl) {
      panchtatvaConflictEn = `Intensity Excess in ${dir.elementEn} zone`;
      panchtatvaConflictHi = `${dir.elementHi} क्षेत्र में ऊर्जा का असंतुलन`;
    } else {
      panchtatvaConflictEn = `${itemEl} Energy clashing with ${dir.elementEn} (${code})`;
      panchtatvaConflictHi = `${dir.elementHi} (${code}) के साथ ${itemEl} तत्व का टकराव`;
    }
  }

  const colorBalancingEn = dir.colorEn;
  const colorBalancingHi = dir.colorHi;
  const metalStripEn = status === 'balanced' ? 'Not required (Already Balanced)' : dir.metalEn;
  const metalStripHi = status === 'balanced' ? 'आवश्यक नहीं (पहले से शुभ)' : dir.metalHi;
  const isEntrance = Boolean((meta as any).isEntrance || id === 'entrance' || id === 'office_entrance');
  const article = getCuratedVastuArticle(code, isEntrance, status);

  return {
    id,
    mode: meta.mode,
    nameEn: meta.nameEn,
    nameHi: meta.nameHi,
    degrees,
    directionCode: code,
    directionNameEn: dir.nameEn,
    directionNameHi: dir.nameHi,
    status,
    scoreContribution: score,
    padaInfo,
    panchtatvaConflictEn,
    panchtatvaConflictHi,
    colorBalancingEn,
    colorBalancingHi,
    metalStripEn,
    metalStripHi,
    diagnosticEn,
    diagnosticHi,
    remediesEn,
    remediesHi,
    curatedArticleNameEn: article.nameEn,
    curatedArticleNameHi: article.nameHi,
    curatedArticleTipEn: article.tipEn,
    curatedArticleTipHi: article.tipHi
  };
}

export interface ExpertAdviceSummary {
  wellBalancedEn: string[];
  wellBalancedHi: string[];
  treatmentNeededEn: string[];
  treatmentNeededHi: string[];
  materialsChecklistEn: string[];
  materialsChecklistHi: string[];
}

export interface ComprehensiveReportResult {
  reportId: string;
  mode: VastuPropertyMode;
  overallScore: number;
  gradeEn: string;
  gradeHi: string;
  summaryEn: string;
  summaryHi: string;
  balancedItems: EvaluatedItem[];
  attentionItems: EvaluatedItem[];
  defectItems: EvaluatedItem[];
  expertAdvice: ExpertAdviceSummary;
  floorPlanImageUrl?: string;
  totalTagged: number;
  evaluatedAt: string;
}

export function sanitizeReportText(text: string): string {
  return text.replace(/[\$\*#`]/g, '').replace(/\s{2,}/g, ' ').trim();
}

function buildExpertAdvice(
  balancedItems: EvaluatedItem[],
  attentionItems: EvaluatedItem[],
  defectItems: EvaluatedItem[]
): ExpertAdviceSummary {
  const wellBalancedEn = balancedItems.map(
    (item) => `${item.nameEn} in ${item.directionNameEn} (${item.directionCode}) — Harmonious, no changes needed.`
  );
  const wellBalancedHi = balancedItems.map(
    (item) => `${item.nameHi} — ${item.directionNameHi} (${item.directionCode}) में पूर्णतः संतुलित व शुभ है।`
  );

  const prioritizedIssues = [...defectItems, ...attentionItems];
  const treatmentNeededEn = prioritizedIssues.map(
    (item) =>
      `${item.status === 'defect' ? '[Priority Treatment]' : '[Minor Balancing]'} ${item.nameEn} in ${item.directionNameEn} (${item.directionCode}) — ${item.panchtatvaConflictEn}`
  );
  const treatmentNeededHi = prioritizedIssues.map(
    (item) =>
      `${item.status === 'defect' ? '[मुख्य उपचार आवश्यक]' : '[हल्का संतुलन]'} ${item.nameHi} (${item.directionNameHi} • ${item.directionCode}) — ${item.panchtatvaConflictHi}`
  );

  const materialsSetEn = new Set<string>();
  const materialsSetHi = new Set<string>();

  for (const item of prioritizedIssues) {
    if (item.metalStripEn && !item.metalStripEn.startsWith('Not required')) {
      materialsSetEn.add(`${item.metalStripEn} (for ${item.nameEn} in ${item.directionCode})`);
      materialsSetHi.add(`${item.metalStripHi} (${item.nameHi} - ${item.directionCode} हेतु)`);
    }
    if (item.colorBalancingEn) {
      materialsSetEn.add(`Color Balancing Mat / Tape / Paint: ${item.colorBalancingEn}`);
      materialsSetHi.add(`रंग संतुलन (मैट/टेप/पेंट): ${item.colorBalancingHi}`);
    }
    if (item.id.includes('toilet') || item.id.includes('washroom') || item.id.includes('dustbin') || item.id.includes('basement')) {
      materialsSetEn.add('Unrefined Sea Salt + Glass Bowl (to absorb stagnant energy)');
      materialsSetHi.add('समुद्री नमक व कांच का कटोरा (नकारात्मक ऊर्जा सोखने हेतु)');
    }
    if (item.id.includes('safe') || item.id.includes('cash') || item.id.includes('ceo') || item.id.includes('owner') || item.id.includes('accounts')) {
      materialsSetEn.add('Brass Pyramid / Kuber Yantra (for financial & decision stability)');
      materialsSetHi.add('पीतल का पिरामिड / कुबेर यंत्र (आर्थिक व निर्णय स्थिरता हेतु)');
    }
    if (item.id.includes('kitchen') || item.id.includes('canteen')) {
      materialsSetEn.add('Green Baroda Marble / Granite Slab (to place under gas burners)');
      materialsSetHi.add('हरा बड़ौदा मार्बल पत्थर (गैस चूल्हे के नीचे रखने हेतु)');
    }
    if (item.energyReading?.energyState === 'low') {
      materialsSetEn.add(`Warm Full-Spectrum LED Lighting (to uplift low ${item.energyReading.luminancePercent}% light in ${item.nameEn})`);
      materialsSetHi.add(`वार्म-व्हाइट LED लाइटिंग (${item.nameHi} में कम रोशनी ${item.energyReading.luminancePercent}% को बढ़ाने हेतु)`);
    }
    if (item.curatedArticleNameEn && item.curatedArticleNameHi) {
      materialsSetEn.add(`Energized Vastu Article: ${item.curatedArticleNameEn} (for ${item.nameEn} in ${item.directionCode})`);
      materialsSetHi.add(`सिद्ध वास्तु सामग्री: ${item.curatedArticleNameHi} (${item.nameHi} - ${item.directionCode} हेतु)`);
    }
    if (item.energyReading?.stressLevel === 'high' || item.energyReading?.energyState === 'over_active') {
      materialsSetEn.add(`Grounded Salt/Copper Absorber & Declutter Electronics (${item.nameEn} high EMF/over-active stress)`);
      materialsSetHi.add(`समुद्री नमक / तांबा ऊर्जा अवशोषक (${item.nameHi} में उच्च तनाव/EMF कम करने हेतु)`);
    }
  }

  if (defectItems.length >= 2) {
    materialsSetEn.add('Shri Kamakhya Tri-Shakti Vastu Kavach (for multi-zone & planetary spatial balancing)');
    materialsSetHi.add('श्री कामाख्या त्रि-शक्ति वास्तु कवच (बहु-दिशा एवं ग्रह-वास्तु दोष निवारण हेतु)');
  }

  if (prioritizedIssues.length > 0) {
    materialsSetEn.add('Pure Camphor (Kapoor) Diffuser for daily space purification');
    materialsSetHi.add('शुद्ध कपूर (दैनिक ऊर्जा शुद्धिकरण हेतु)');
  }

  return {
    wellBalancedEn: wellBalancedEn.map(sanitizeReportText),
    wellBalancedHi: wellBalancedHi.map(sanitizeReportText),
    treatmentNeededEn: treatmentNeededEn.map(sanitizeReportText),
    treatmentNeededHi: treatmentNeededHi.map(sanitizeReportText),
    materialsChecklistEn: Array.from(materialsSetEn).map(sanitizeReportText),
    materialsChecklistHi: Array.from(materialsSetHi).map(sanitizeReportText)
  };
}

export function generateComprehensiveVastuReport(
  taggedRecord: Partial<Record<TagItemId, number>>,
  mode: VastuPropertyMode = 'home',
  energyReadings: Partial<Record<TagItemId, ZoneEnergyReading>> = {},
  floorPlanImageUrl?: string
): ComprehensiveReportResult {
  const combinedKeys = Array.from(
    new Set([...Object.keys(taggedRecord), ...Object.keys(energyReadings)])
  ) as TagItemId[];

  const itemIds = combinedKeys.filter((id) => {
    const meta = ALL_TAG_ITEMS.find((m) => m.id === id);
    return meta?.mode === mode;
  });

  const evaluated: EvaluatedItem[] = [];
  for (const id of itemIds) {
    const energy = energyReadings[id];
    const deg = taggedRecord[id] ?? energy?.degrees;
    if (deg !== undefined && deg !== null) {
      const itemEval = evaluateTagItem(id, deg);
      if (energy) {
        itemEval.energyReading = energy;
      }
      evaluated.push(itemEval);
    }
  }

  const reportId = `VW-${mode.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const evaluatedAt = new Date().toISOString();

  if (evaluated.length === 0) {
    return {
      reportId,
      mode,
      overallScore: 70,
      gradeEn: 'Neutral Baseline',
      gradeHi: 'प्रारंभिक आधार',
      summaryEn: 'Please tag at least 2 or 3 zones to generate a complete Panchtatva diagnostic.',
      summaryHi: 'सटीक वास्तु विश्लेषण के लिए कृपया कम से कम 2-3 स्थानों को टैप करके दर्ज करें।',
      balancedItems: [],
      attentionItems: [],
      defectItems: [],
      expertAdvice: {
        wellBalancedEn: [],
        wellBalancedHi: [],
        treatmentNeededEn: [],
        treatmentNeededHi: [],
        materialsChecklistEn: [],
        materialsChecklistHi: []
      },
      totalTagged: 0,
      evaluatedAt
    };
  }

  const totalPoints = evaluated.reduce((sum, item) => sum + item.scoreContribution, 0);
  const maxPossible = evaluated.length * 10;
  let overallScore = Math.round((totalPoints / maxPossible) * 100);
  overallScore = Math.max(35, Math.min(98, overallScore));

  const balancedItems = evaluated.filter((e) => e.status === 'balanced');
  const attentionItems = evaluated.filter((e) => e.status === 'needs_attention');
  const defectItems = evaluated.filter((e) => e.status === 'defect');
  const expertAdvice = buildExpertAdvice(balancedItems, attentionItems, defectItems);

  const catMeta = PROPERTY_CATEGORIES.find((c) => c.id === mode);
  const spaceLabelEn = catMeta ? catMeta.nameEn : 'property';
  const spaceLabelHi = catMeta ? catMeta.nameHi : 'प्रॉपर्टी';

  let gradeEn = 'Harmonious Balance';
  let gradeHi = 'शुभ एवं संतुलित वास्तु';
  let summaryEn = `Your ${spaceLabelEn} has strong natural energy alignment with a few practical touch-ups.`;
  let summaryHi = `आपके ${spaceLabelHi} में प्राकृतिक ऊर्जा का अच्छा प्रवाह है, हल्के उपायों से यह और भी श्रेष्ठ हो जाएगा।`;

  if (overallScore >= 85) {
    gradeEn = 'Exemplary Vastu Harmony';
    gradeHi = 'अति-उत्कृष्ट वास्तु संरेखण';
    summaryEn = `Superb spatial alignment! Key ${spaceLabelEn} zones resonate strongly with natural Panchtatva elements.`;
    summaryHi = `अद्भुत ऊर्जा संरेखण! आपके ${spaceLabelHi} के मुख्य क्षेत्र पंचतत्वों के साथ पूर्ण सामंजस्य में हैं।`;
  } else if (overallScore >= 70) {
    gradeEn = 'Good Vastu Foundation';
    gradeHi = 'शुभ एवं संतुलित वास्तु';
    summaryEn = `Your ${spaceLabelEn} holds strong potential. Apply the zero-demolition color & metal strip remedies below for peak harmony.`;
    summaryHi = `आपके ${spaceLabelHi} की नींव मजबूत है। नीचे दिए गए रंग व धातु पट्टी के सरल उपायों से पूर्ण समृद्धि पाएं।`;
  } else {
    gradeEn = 'Moderate Balance (Easily Correctable)';
    gradeHi = 'मध्यम संतुलन (सरल सुधार योग्य)';
    summaryEn = 'Panchtatva element clashes were detected. Zero demolition is needed — apply the color balancing and metal strip remedies below.';
    summaryHi = 'कुछ स्थानों पर पंचतत्व असंतुलन है। बिना किसी तोड़फोड़ के नीचे दिए गए रंग और धातु पट्टी के उपायों से इसे तुरंत संतुलित करें।';
  }

  return {
    reportId,
    mode,
    overallScore,
    gradeEn,
    gradeHi,
    summaryEn,
    summaryHi,
    balancedItems,
    attentionItems,
    defectItems,
    expertAdvice,
    floorPlanImageUrl,
    totalTagged: evaluated.length,
    evaluatedAt
  };
}
