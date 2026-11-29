export type TagCategory = 'rooms' | 'structure' | 'objects';

export type TagItemId = 
  // Category 1: Rooms
  | 'entrance'
  | 'kitchen'
  | 'bedroom'
  | 'children'
  | 'pooja'
  | 'toilet'
  // Category 2: Structure & Open Areas
  | 'stairs'
  | 'porch'
  | 'balcony'
  | 'underground_tank'
  | 'overhead_tank'
  | 'septic_tank'
  // Category 3: Main Home Objects & Appliances
  | 'inverter'
  | 'ac'
  | 'geyser'
  | 'stove'
  | 'sink'
  | 'safe'
  | 'washing_machine';

export interface TagItemMeta {
  id: TagItemId;
  category: TagCategory;
  nameEn: string;
  nameHi: string;
  subtitleEn: string;
  subtitleHi: string;
  icon: string;
  recommendedDirectionEn: string;
  recommendedDirectionHi: string;
}

export const ALL_TAG_ITEMS: TagItemMeta[] = [
  // --- 1. ROOMS ---
  {
    id: 'entrance',
    category: 'rooms',
    nameEn: 'Main Entrance',
    nameHi: 'मुख्य द्वार',
    subtitleEn: 'Gateway of Cosmic Prana & 32-Pada Threshold',
    subtitleHi: 'प्राण ऊर्जा व 32 पदों का मुख्य प्रवेश द्वार',
    icon: 'DoorOpen',
    recommendedDirectionEn: 'North (N3, N4), East (E3, E4), South (S3, S4), West (W3, W4)',
    recommendedDirectionHi: 'उत्तर (N3, N4), पूर्व (E3, E4), दक्षिण (S3, S4), पश्चिम (W3, W4)'
  },
  {
    id: 'kitchen',
    category: 'rooms',
    nameEn: 'Kitchen',
    nameHi: 'रसोई घर',
    subtitleEn: 'Agni Fire Energy & Health Nourishment',
    subtitleHi: 'अग्नि तत्व, उत्तम पाचन व आर्थिक समृद्धि',
    icon: 'ChefHat',
    recommendedDirectionEn: 'South-East (Agni), North-West (Vayu)',
    recommendedDirectionHi: 'आग्नेय (दक्षिण-पूर्व), वायव्य (उत्तर-पश्चिम)'
  },
  {
    id: 'bedroom',
    category: 'rooms',
    nameEn: 'Master Bedroom',
    nameHi: 'मुख्य बेडरूम',
    subtitleEn: 'Earth Stability, Rejuvenation & Sleep',
    subtitleHi: 'पृथ्वी तत्व की स्थिरता, गहरी निद्रा व शांति',
    icon: 'BedDouble',
    recommendedDirectionEn: 'South-West (Nairutya), South, West',
    recommendedDirectionHi: 'नैऋत्य (दक्षिण-पश्चिम), दक्षिण, पश्चिम'
  },
  {
    id: 'children',
    category: 'rooms',
    nameEn: 'Children / Guest Room',
    nameHi: 'बच्चों / अतिथि का कमरा',
    subtitleEn: 'Study Concentration, Intellect & Movement',
    subtitleHi: 'अध्ययन में एकाग्रता, बुद्धि व सुखद आतिथ्य',
    icon: 'BookOpen',
    recommendedDirectionEn: 'West, North-West, East',
    recommendedDirectionHi: 'पश्चिम, वायव्य (उत्तर-पश्चिम), पूर्व'
  },
  {
    id: 'pooja',
    category: 'rooms',
    nameEn: 'Pooja / Mandir',
    nameHi: 'पूजा घर',
    subtitleEn: 'Pure Divine Sanctuary of Intuition & Peace',
    subtitleHi: 'दिव्य ऊर्जा, आत्मिक शांति और ध्यान का केंद्र',
    icon: 'Sparkles',
    recommendedDirectionEn: 'North-East (Ishan), North, East',
    recommendedDirectionHi: 'ईशान कोण (उत्तर-पूर्व), उत्तर, पूर्व'
  },
  {
    id: 'toilet',
    category: 'rooms',
    nameEn: 'Toilet / Bathroom',
    nameHi: 'टॉयलेट / बाथरूम',
    subtitleEn: 'Classical Visarjan (Disposal) Energy Vector',
    subtitleHi: 'अपशिष्ट निष्कासन और ऊर्जा विसर्जन क्षेत्र',
    icon: 'Bath',
    recommendedDirectionEn: 'South-South-West (SSW), West-North-West (WNW)',
    recommendedDirectionHi: 'दक्षिण-दक्षिण-पश्चिम (SSW), पश्चिम-उत्तर-पश्चिम (WNW)'
  },

  // --- 2. STRUCTURE & OPEN AREAS ---
  {
    id: 'stairs',
    category: 'structure',
    nameEn: 'Stairs / Staircase',
    nameHi: 'सीढ़ी (Stairs)',
    subtitleEn: 'Heavy Gravitational Energy & Ascent',
    subtitleHi: 'भारी गुरुत्वीय भार और ऊपर चढ़ने की दिशा',
    icon: 'Footprints',
    recommendedDirectionEn: 'South, South-West, West',
    recommendedDirectionHi: 'दक्षिण, नैऋत्य (दक्षिण-पश्चिम), पश्चिम'
  },
  {
    id: 'porch',
    category: 'structure',
    nameEn: 'Front Open Area / Porch',
    nameHi: 'पोर्च / खुला आंगन',
    subtitleEn: 'Inflow of Sunlight, Prana & Ventilation',
    subtitleHi: 'प्रातःकालीन प्रकाश व स्वच्छ प्राण ऊर्जा का प्रवाह',
    icon: 'Maximize2',
    recommendedDirectionEn: 'North, East, North-East',
    recommendedDirectionHi: 'उत्तर, पूर्व, ईशान (उत्तर-पूर्व)'
  },
  {
    id: 'balcony',
    category: 'structure',
    nameEn: 'Balcony',
    nameHi: 'बालकनी (Balcony)',
    subtitleEn: 'Air Circulation & Environmental Boundary',
    subtitleHi: 'खुली हवा का आवागमन व प्राकृतिक संपर्क',
    icon: 'Sun',
    recommendedDirectionEn: 'North, East, North-East',
    recommendedDirectionHi: 'उत्तर, पूर्व, ईशान कोण'
  },
  {
    id: 'underground_tank',
    category: 'structure',
    nameEn: 'Underground Water Tank / Borewell',
    nameHi: 'भूमिगत जल टैंक / बोरवेल',
    subtitleEn: 'Deep Subterranean Water Element Inflow',
    subtitleHi: 'भूमिगत जल संचय व धन का निरंतर स्रोत',
    icon: 'Waves',
    recommendedDirectionEn: 'North-East (Ishan), North, East',
    recommendedDirectionHi: 'ईशान (उत्तर-पूर्व), उत्तर, पूर्व'
  },
  {
    id: 'overhead_tank',
    category: 'structure',
    nameEn: 'Overhead Water Tank',
    nameHi: 'छत की पानी टंकी',
    subtitleEn: 'Roof Top Heavyweight Energy Anchor',
    subtitleHi: 'छत पर सबसे भारी वजन का संतुलन केंद्र',
    icon: 'Cylinder',
    recommendedDirectionEn: 'West, South-West, South',
    recommendedDirectionHi: 'पश्चिम, नैऋत्य (दक्षिण-पश्चिम), दक्षिण'
  },
  {
    id: 'septic_tank',
    category: 'structure',
    nameEn: 'Septic Tank',
    nameHi: 'सेप्टिक टैंक',
    subtitleEn: 'Decomposition & Waste Drainage Line',
    subtitleHi: 'गंदगी अपघटन एवं भूमिगत निष्कासन कक्ष',
    icon: 'Filter',
    recommendedDirectionEn: 'South-South-West (SSW), West-North-West (WNW)',
    recommendedDirectionHi: 'दक्षिण-दक्षिण-पश्चिम (SSW), पश्चिम-उत्तर-पश्चिम (WNW)'
  },

  // --- 3. MAIN HOME OBJECTS & APPLIANCES ---
  {
    id: 'inverter',
    category: 'objects',
    nameEn: 'Inverter / Battery',
    nameHi: 'इन्वर्टर / बैटरी',
    subtitleEn: 'Electrical Power Storage & Spark Element',
    subtitleHi: 'विद्युत ऊर्जा संचय व अग्नि तत्व का स्रोत',
    icon: 'BatteryCharging',
    recommendedDirectionEn: 'South-East (Agni), North-West (Vayu)',
    recommendedDirectionHi: 'आग्नेय (दक्षिण-पूर्व), वायव्य (उत्तर-पश्चिम)'
  },
  {
    id: 'ac',
    category: 'objects',
    nameEn: 'Air Conditioner / AC',
    nameHi: 'एसी (Air Conditioner)',
    subtitleEn: 'Active Wind (Vayu) Airflow Dynamics',
    subtitleHi: 'वायु प्रवाह, शीतलन व तापमान नियमन',
    icon: 'Wind',
    recommendedDirectionEn: 'North-West, North, West, East',
    recommendedDirectionHi: 'वायव्य (उत्तर-पश्चिम), उत्तर, पश्चिम, पूर्व'
  },
  {
    id: 'geyser',
    category: 'objects',
    nameEn: 'Geyser / Water Heater',
    nameHi: 'गीज़र (Water Heater)',
    subtitleEn: 'Intense Heat Element in Water Space',
    subtitleHi: 'जल को गर्म करने वाला तीव्र ऊष्मा तत्व',
    icon: 'Flame',
    recommendedDirectionEn: 'South-East (Agni), South',
    recommendedDirectionHi: 'आग्नेय (दक्षिण-पूर्व), दक्षिण'
  },
  {
    id: 'stove',
    category: 'objects',
    nameEn: 'Gas Stove / Burner',
    nameHi: 'गैस चूल्हा (Burner)',
    subtitleEn: 'Live Cooking Flame & Family Prosperity',
    subtitleHi: 'प्रत्यक्ष अग्नि की लौ, जो भोजन पकाती है',
    icon: 'Flame',
    recommendedDirectionEn: 'South-East, South-South-East (Face East while cooking)',
    recommendedDirectionHi: 'आग्नेय, दक्षिण-दक्षिण-पूर्व (पूर्व मुखी खाना बनाएं)'
  },
  {
    id: 'sink',
    category: 'objects',
    nameEn: 'Water Sink / RO Purifier',
    nameHi: 'किचन सिंक / RO प्यूरीफायर',
    subtitleEn: 'Clean Water Drainage & Inflow',
    subtitleHi: 'स्वच्छ पेय जल व बर्तन धोने का जल स्रोत',
    icon: 'Droplets',
    recommendedDirectionEn: 'North, North-East, East',
    recommendedDirectionHi: 'उत्तर, ईशान कोण, पूर्व'
  },
  {
    id: 'safe',
    category: 'objects',
    nameEn: 'Cash Locker / Safe',
    nameHi: 'तिजोरी / कैश लॉकर',
    subtitleEn: 'Kuber Treasury & Family Wealth Anchor',
    subtitleHi: 'कुबेर खजाना, नकदी व आभूषणों की सुरक्षा',
    icon: 'Lock',
    recommendedDirectionEn: 'North (Open North), South-West (Open North/East)',
    recommendedDirectionHi: 'उत्तर (उत्तर मुखी खुलना), नैऋत्य (उत्तर/पूर्व मुखी खुलना)'
  },
  {
    id: 'washing_machine',
    category: 'objects',
    nameEn: 'Washing Machine',
    nameHi: 'वॉशिंग मशीन',
    subtitleEn: 'Water Motion, Churning & Cleaning Action',
    subtitleHi: 'जल प्रवाह, मंथन और वस्त्र प्रक्षालन',
    icon: 'RefreshCw',
    recommendedDirectionEn: 'West-North-West (WNW), East-South-East (ESE), North-West',
    recommendedDirectionHi: 'पश्चिम-उत्तर-पश्चिम (मंथन क्षेत्र), वायव्य'
  }
];

// --- 32 ENTRANCE PADAS DEFINITION ---
export interface EntrancePada {
  code: string;
  nameEn: string;
  nameHi: string;
  ruler: string;
  isAuspicious: boolean;
  effectEn: string;
  effectHi: string;
}

export function get32EntrancePada(degrees: number): EntrancePada {
  const normalized = ((degrees % 360) + 360) % 360;
  // 32 sectors: 360 / 32 = 11.25 degrees each
  // In classical Vastu:
  // North starts with N1 at 315° or East starts at E1 at 45°
  // Let's index from East (E1 at 45°):
  const index = Math.floor(normalized / 11.25);

  const PADAS: Record<number, EntrancePada> = {
    // North (315° to 45°)
    28: { code: 'N1', nameEn: 'Roga', nameHi: 'रोग', ruler: 'Vayu/Pavan', isAuspicious: false, effectEn: 'Can cause mild recurring health concerns and anxiety.', effectHi: 'घर में हल्की स्वास्थ्य समस्याएं व चिंता दे सकता है।' },
    29: { code: 'N2', nameEn: 'Naga', nameHi: 'नाग', ruler: 'Vasuki', isAuspicious: false, effectEn: 'Can invite jealousy from outsiders or neighbors.', effectHi: 'पड़ोसियों या ईर्ष्यालु लोगों से अनावश्यक प्रतिस्पर्धा।' },
    30: { code: 'N3', nameEn: 'Mukhya', nameHi: 'मुख्य (अत्यंत शुभ)', ruler: 'Twashta', isAuspicious: true, effectEn: 'Highly auspicious! Inflow of wealth, purpose, and good progeny.', effectHi: 'अति शुभ! धन लाभ, वंश वृद्धि और व्यापार में सफलता।' },
    31: { code: 'N4', nameEn: 'Bhallat', nameHi: 'भल्लाट (अति शुभ)', ruler: 'Kuber/Soma', isAuspicious: true, effectEn: 'Supremely auspicious! Brings immense savings and royal honors.', effectHi: 'सर्वोच्च शुभ! अपार बचत, मान-सम्मान और कुबेर की कृपा।' },
    0:  { code: 'N5', nameEn: 'Soma', nameHi: 'सोम (शुभ)', ruler: 'Chandra', isAuspicious: true, effectEn: 'Very auspicious. Spiritual contentment and peaceful relationships.', effectHi: 'अति शुभ! मानसिक संतोष, शांत स्वभाव और सुखद रिश्ते।' },
    1:  { code: 'N6', nameEn: 'Bhujanga', nameHi: 'भुजंग', ruler: 'Sheshnaga', isAuspicious: false, effectEn: 'Can bring mood fluctuations and impulsive expenditure.', effectHi: 'अस्थिर मनोदशा और अनापेक्षित धन खर्च।' },
    2:  { code: 'N7', nameEn: 'Aditi', nameHi: 'अदिति', ruler: 'Aditi', isAuspicious: false, effectEn: 'May cause delay in settling finances.', effectHi: 'आर्थिक मामलों में थोड़ा विलंब दे सकता है।' },
    3:  { code: 'N8', nameEn: 'Diti', nameHi: 'दिति', ruler: 'Diti', isAuspicious: false, effectEn: 'Over-ambition without grounding.', effectHi: 'अत्यधिक महत्त्वाकांक्षा और धैर्य की कमी।' },

    // East (45° to 135°)
    4:  { code: 'E1', nameEn: 'Shikhi', nameHi: 'शिखी (ईशान)', ruler: 'Agni/Ishan', isAuspicious: false, effectEn: 'Direct fire angle; can create short tempers or fire hazards.', effectHi: 'ईशान की नोक; क्रोध और अग्नि का प्रभाव।' },
    5:  { code: 'E2', nameEn: 'Parjanya', nameHi: 'पर्जन्य', ruler: 'Parjanya (Rain)', isAuspicious: false, effectEn: 'Excessive domestic spending and financial leakages.', effectHi: 'अनावश्यक घरेलू खर्च और बजट असंतुलन।' },
    6:  { code: 'E3', nameEn: 'Jayanta', nameHi: 'जयंत (अत्यंत शुभ)', ruler: 'Jayanta/Indra Putra', isAuspicious: true, effectEn: 'Highly auspicious! Victory, business expansion, and high social respect.', effectHi: 'अति शुभ! विजय, व्यावसायिक विस्तार और सामाजिक मान-प्रतिष्ठा।' },
    7:  { code: 'E4', nameEn: 'Indra', nameHi: 'इंद्र (अत्यंत शुभ)', ruler: 'Devraj Indra', isAuspicious: true, effectEn: 'Supreme authority, government favor, and luxury.', effectHi: 'अति शुभ! उच्च पद, सरकारी कार्यों में सफलता और समृद्धि।' },
    8:  { code: 'E5', nameEn: 'Surya', nameHi: 'सूर्य', ruler: 'Surya Dev', isAuspicious: false, effectEn: 'Dominance disputes and restlessness.', effectHi: 'अहंकार का टकराव व कभी-कभी वैचारिक मतभेद।' },
    9:  { code: 'E6', nameEn: 'Satya', nameHi: 'सत्य', ruler: 'Dharma', isAuspicious: false, effectEn: 'Unrealistic commitments that cause stress.', effectHi: 'अति-आदर्शवाद के कारण मानसिक तनाव।' },
    10: { code: 'E7', nameEn: 'Bhrisha', nameHi: 'भृश', ruler: 'Kamadeva', isAuspicious: false, effectEn: 'Loss of focus and excessive leisure.', effectHi: 'एकाग्रता में कमी और आलस्य की प्रवृत्ति।' },
    11: { code: 'E8', nameEn: 'Antariksha', nameHi: 'अंतरिक्ष', ruler: 'Akasha', isAuspicious: false, effectEn: 'Unsteady foundation and sudden expenses.', effectHi: 'अस्थिर स्थिति और अचानक होने वाले खर्च।' },

    // South (135° to 225°)
    12: { code: 'S1', nameEn: 'Anila', nameHi: 'अनिल', ruler: 'Vayu', isAuspicious: false, effectEn: 'Can trigger arguments among family members.', effectHi: 'घर में कभी-कभी वाद-विवाद की स्थिति।' },
    13: { code: 'S2', nameEn: 'Pushan', nameHi: 'पूषा', ruler: 'Pushan', isAuspicious: false, effectEn: 'Obstacles from business partners.', effectHi: 'व्यापारिक साझेदारों से तालमेल में बाधा।' },
    14: { code: 'S3', nameEn: 'Vitatha', nameHi: 'वितथ (अत्यंत शुभ)', ruler: 'Brihaspati Putra', isAuspicious: true, effectEn: 'Auspicious South Gate! Outstanding wealth accumulation and business boldness.', effectHi: 'अति शुभ दक्षिण द्वार! धन लाभ, व्यापार में साहस और तरक्की।' },
    15: { code: 'S4', nameEn: 'Grihakshata', nameHi: 'गृहक्षत (अति शुभ)', ruler: 'Budha', isAuspicious: true, effectEn: 'Highly auspicious! Popularity, happiness, and fame.', effectHi: 'अति शुभ! परिवार में सुख-शांति, प्रसिद्धि और संपन्नता।' },
    16: { code: 'S5', nameEn: 'Yama', nameHi: 'यम', ruler: 'Yamaraja', isAuspicious: false, effectEn: 'Heavy debt pressure or career stagnation.', effectHi: 'कर्ज का बोझ और काम में बार-बार अड़चनें।' },
    17: { code: 'S6', nameEn: 'Gandharva', nameHi: 'गंधर्व', ruler: 'Narada', isAuspicious: false, effectEn: 'Carelessness with finances.', effectHi: 'पैसों के प्रति लापरवाही और फिजूलखर्ची।' },
    18: { code: 'S7', nameEn: 'Bhringaraja', nameHi: 'भृंगराज', ruler: 'Rakshasa', isAuspicious: false, effectEn: 'Hard labor with delayed return.', effectHi: 'अधिक परिश्रम पर कम फल मिलना।' },
    19: { code: 'S8', nameEn: 'Mriga', nameHi: 'मृग', ruler: 'Mriga', isAuspicious: false, effectEn: 'Isolation or lack of motivation.', effectHi: 'अकेलापन और ऊर्जा की कमी।' },

    // West (225° to 315°)
    20: { code: 'W1', nameEn: 'Pitri', nameHi: 'पितृ (नैऋत्य)', ruler: 'Nairuti', isAuspicious: false, effectEn: 'Severe South-West defect; can cause relationship instability.', effectHi: 'गंभीर नैऋत्य दोष; पारिवारिक संबंधों में तनाव।' },
    21: { code: 'W2', nameEn: 'Dauvarika', nameHi: 'दौवारिक', ruler: 'Nandi', isAuspicious: false, effectEn: 'Inconsistent cash flow.', effectHi: 'आय में उतार-चढ़ाव और अस्थिरता।' },
    22: { code: 'W3', nameEn: 'Sugriva', nameHi: 'सुग्रीव (अत्यंत शुभ)', ruler: 'Sugriva/Surya', isAuspicious: true, effectEn: 'Highly auspicious! Huge knowledge, intellect, and steady wealth.', effectHi: 'अति शुभ! ज्ञान, बुद्धिमत्ता और निरंतर धन लाभ।' },
    23: { code: 'W4', nameEn: 'Pushpadanta', nameHi: 'पुष्पदंत (अति शुभ)', ruler: 'Varuna/Airavata', isAuspicious: true, effectEn: 'Supremely auspicious! Material abundance, luxury cars, and joyous living.', effectHi: 'सर्वोच्च शुभ! भौतिक ऐश्वर्य, वाहन सुख और सुखद जीवन।' },
    24: { code: 'W5', nameEn: 'Varuna', nameHi: 'वरुण', ruler: 'Varun Dev', isAuspicious: false, effectEn: 'Emotional turbulence and financial over-extension.', effectHi: 'अति-उत्साह में नुकसान और भावनात्मक असंतुलन।' },
    25: { code: 'W6', nameEn: 'Asura', nameHi: 'असुर', ruler: 'Shukracharya', isAuspicious: false, effectEn: 'Fatigue, debt or stress from competitors.', effectHi: 'मानसिक तनाव और प्रतिद्वंद्वियों से दबाव।' },
    26: { code: 'W7', nameEn: 'Shosha', nameHi: 'शोष', ruler: 'Kshaya', isAuspicious: false, effectEn: 'Physical lethargy or financial drain.', effectHi: 'शारीरिक कमजोरी व धन का अकारण क्षय।' },
    27: { code: 'W8', nameEn: 'Papyakshma', nameHi: 'पापयक्ष्मा', ruler: 'Rahu', isAuspicious: false, effectEn: 'Unproductive addictions or family mistrust.', effectHi: 'अनुत्पादक आदतें और आपसी अविश्वास।' }
  };

  return PADAS[index] || PADAS[30];
}

// 16 Direction Map
export interface DirectionMeta {
  code: string;
  nameEn: string;
  nameHi: string;
  elementEn: string;
  elementHi: string;
}

export const DIRECTION_16_MAP: Record<string, DirectionMeta> = {
  N: { code: 'N', nameEn: 'North', nameHi: 'उत्तर', elementEn: 'Water (Jal)', elementHi: 'जल तत्व' },
  NNE: { code: 'NNE', nameEn: 'North-North-East', nameHi: 'उत्तर-उत्तर-पूर्व', elementEn: 'Water (Jal)', elementHi: 'जल तत्व' },
  NE: { code: 'NE', nameEn: 'North-East (Ishan)', nameHi: 'ईशान कोण (उत्तर-पूर्व)', elementEn: 'Water / Space', elementHi: 'जल एवं आकाश' },
  ENE: { code: 'ENE', nameEn: 'East-North-East', nameHi: 'पूर्व-उत्तर-पूर्व', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  E: { code: 'E', nameEn: 'East', nameHi: 'पूर्व', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  ESE: { code: 'ESE', nameEn: 'East-South-East', nameHi: 'पूर्व-दक्षिण-पूर्व', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  SE: { code: 'SE', nameEn: 'South-East (Agni)', nameHi: 'आग्नेय कोण (दक्षिण-पूर्व)', elementEn: 'Fire (Agni)', elementHi: 'अग्नि तत्व' },
  SSE: { code: 'SSE', nameEn: 'South-South-East', nameHi: 'दक्षिण-दक्षिण-पूर्व', elementEn: 'Fire (Agni)', elementHi: 'अग्नि तत्व' },
  S: { code: 'S', nameEn: 'South', nameHi: 'दक्षिण', elementEn: 'Fire / Earth', elementHi: 'अग्नि एवं पृथ्वी' },
  SSW: { code: 'SSW', nameEn: 'South-South-West', nameHi: 'दक्षिण-दक्षिण-पश्चिम', elementEn: 'Earth (Disposal)', elementHi: 'पृथ्वी (विसर्जन)' },
  SW: { code: 'SW', nameEn: 'South-West (Nairutya)', nameHi: 'नैऋत्य कोण (दक्षिण-पश्चिम)', elementEn: 'Earth (Prithvi)', elementHi: 'पृथ्वी तत्व' },
  WSW: { code: 'WSW', nameEn: 'West-South-West', nameHi: 'पश्चिम-दक्षिण-पश्चिम', elementEn: 'Space (Akasha)', elementHi: 'आकाश तत्व' },
  W: { code: 'W', nameEn: 'West', nameHi: 'पश्चिम', elementEn: 'Space (Akasha)', elementHi: 'आकाश तत्व' },
  WNW: { code: 'WNW', nameEn: 'West-North-West', nameHi: 'पश्चिम-उत्तर-पश्चिम', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  NW: { code: 'NW', nameEn: 'North-West (Vayu)', nameHi: 'वायव्य कोण (उत्तर-पश्चिम)', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  NNW: { code: 'NNW', nameEn: 'North-North-West', nameHi: 'उत्तर-उत्तर-पश्चिम', elementEn: 'Water (Jal)', elementHi: 'जल तत्व' },
};

export function get16Direction(degrees: number): DirectionMeta {
  const normalized = ((degrees % 360) + 360) % 360;
  const zoneIndex = Math.floor(((normalized + 11.25) % 360) / 22.5);
  const codes = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const code = codes[zoneIndex] || 'N';
  return DIRECTION_16_MAP[code];
}

export type ItemHealthStatus = 'balanced' | 'needs_attention' | 'defect';

export interface EvaluatedItem {
  id: TagItemId;
  category: TagCategory;
  nameEn: string;
  nameHi: string;
  degrees: number;
  directionCode: string;
  directionNameEn: string;
  directionNameHi: string;
  status: ItemHealthStatus;
  scoreContribution: number; // 0 to 10
  padaInfo?: EntrancePada;
  diagnosticEn: string;
  diagnosticHi: string;
  remediesEn: string[];
  remediesHi: string[];
}

export function evaluateTagItem(id: TagItemId, degrees: number): EvaluatedItem {
  const dir = get16Direction(degrees);
  const meta = ALL_TAG_ITEMS.find(m => m.id === id)!;
  const code = dir.code;

  let status: ItemHealthStatus = 'balanced';
  let score = 10;
  let diagnosticEn = '';
  let diagnosticHi = '';
  let remediesEn: string[] = [];
  let remediesHi: string[] = [];
  let padaInfo: EntrancePada | undefined;

  switch (id) {
    // ----------------------------------------------------------------------
    // 1. MAIN ENTRANCE (with 32 Padas)
    // ----------------------------------------------------------------------
    case 'entrance': {
      padaInfo = get32EntrancePada(degrees);
      if (padaInfo.isAuspicious) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Main Entrance is in auspicious pada [${padaInfo.code} - ${padaInfo.nameEn}]: ${padaInfo.effectEn} Enhances cash liquidity and auspicious opportunities.`;
        diagnosticHi = `मुख्य द्वार अत्यंत शुभ पद [${padaInfo.code} - ${padaInfo.nameHi}] में स्थित है: ${padaInfo.effectHi} यह धन आगमन और शुभ अवसरों को बढ़ावा देता है।`;
        remediesEn = [
          'Keep threshold spotless, clean, and well-lit with warm golden illumination.',
          'Install an auspicious brass Om or Swastik on the door frame.',
          'Avoid keeping dustbins or broken footwear right on the door threshold.'
        ];
        remediesHi = [
          'चौखट को सदैव स्वच्छ रखें और बाहर सुंदर सुनहरी रोशनी लगाएं।',
          'दरवाजे के ऊपर पीतल का स्वस्तिक या ॐ का चिन्ह लगाएं।',
          'मुख्य द्वार की दहलीज पर कचरा पेटी या जूते-चप्पल न रखें।'
        ];
      } else if (['N', 'NE', 'E', 'NW', 'W'].includes(code)) {
        status = 'needs_attention';
        score = 7;
        diagnosticEn = `Entrance is in manageable ${dir.nameEn} (${padaInfo.code} - ${padaInfo.nameEn}). Minor directional adjustment is recommended to prevent expenditure spikes.`;
        diagnosticHi = `मुख्य द्वार ${dir.nameHi} में [${padaInfo.code} - ${padaInfo.nameHi}] पर है। अनावश्यक खर्च रोकने हेतु हल्का ऊर्जा संतुलन अनुशंसित है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Install a 3mm Brass metal strip or yellow threshold line along the floor line.',
          'Place two energizing brass pyramids on both sides of the inner door frame.',
          'Use warm sandalwood or ivory door mats.'
        ];
        remediesHi = [
          'बिना तोड़फोड़ उपाय: चौखट के फर्श पर 3mm चौड़ी पीतल की पत्ती (Brass Strip) या पीला मार्बल बॉर्डर लगाएं।',
          'दरवाजे के अंदर दोनों तरफ पीतल के पिरामिड स्थापित करें।',
          'प्रवेश द्वार पर हल्के बादामी या चंदन क्रीम रंग का पायदान रखें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Defective Entrance Pada detected in ${dir.nameEn} (${padaInfo.code} - ${padaInfo.nameEn}). Can cause unplanned outflows or relationship stress if left uncorrected.`;
        diagnosticHi = `${dir.nameHi} में प्रतिकूल प्रवेश पद [${padaInfo.code} - ${padaInfo.nameHi}] का पता चला है। इससे अनावश्यक खर्चे और तनाव हो सकता है।`;
        remediesEn = [
          'Zero-Demolition Boundary Quarantine: Embed a pure Lead (SW) or Brass (SSW) metal strip along the door threshold.',
          'Fix a small Surya Yantra plate above the door frame to illuminate positive pranic flow.',
          'Keep a glass bowl of natural sea salt inside near the entrance, replace every 10 days.'
        ];
        remediesHi = [
          'बिना तोड़फोड़ सुरक्षा: चौखट के नीचे लेड (सीसा) अथवा पीतल की धातु पट्टी लगाकर द्वार की नकारात्मकता को काटें।',
          'चौखट के ऊपर तांबे का सूर्य यंत्र या पीतल का सुरक्षा पिरामिड लगाएं।',
          'द्वार के पास कांच की कटोरी में खड़ा समुद्री नमक रखें और हर 10 दिन में बदलें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 2. KITCHEN
    // ----------------------------------------------------------------------
    case 'kitchen': {
      if (['SE', 'SSE'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Kitchen in South-East (${code}) is the ideal Agni (Fire) zone. Promotes strong metabolism, vibrant vitality, and financial security.`;
        diagnosticHi = `रसोई घर आग्नेय कोण (${code}) में स्थित है, जो अग्नि तत्व का स्वाभाविक केंद्र है। यह उत्तम स्वास्थ्य और आर्थिक संपन्नता देता है।`;
        remediesEn = [
          'Face East while cooking to harness revitalizing morning solar rays.',
          'Keep the cooking platform clean, free from clutter and heavy storage.'
        ];
        remediesHi = [
          'भोजन बनाते समय पूर्व दिशा की ओर मुख रखें।',
          'रसोई के स्लैब को हमेशा साफ रखें और अनावश्यक डिब्बे न भरें।'
        ];
      } else if (['NW', 'NNW'].includes(code)) {
        status = 'needs_attention';
        score = 7;
        diagnosticEn = `Kitchen in North-West (${code}) is the secondary Vayu (Air) corner. Balanced, but needs steady thermal ventilation.`;
        diagnosticHi = `रसोई घर वायव्य कोण (${code}) में है। यह वायु तत्व का क्षेत्र है, जो स्वीकार्य है परंतु स्वच्छ वायु संचार आवश्यक है।`;
        remediesEn = [
          'Ensure strong exhaust ventilation to avoid hot air stagnation.',
          'Use warm off-white or light cream hues on kitchen walls.'
        ];
        remediesHi = [
          'रसोई में अच्छी क्षमता का एग्जॉस्ट फैन लगाएं ताकि गर्म हवा बाहर निकले।',
          'दीवारों पर हल्के क्रीम या ऑफ-व्हाइट टाइल्स का प्रयोग करें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Water-Fire Elemental Conflict! Kitchen in ${dir.nameEn} (${code}) clashes with natural energy, causing frequent irritability or digestive sluggishness.`;
        diagnosticHi = `जल-अग्नि तत्वीय टकराव! ${dir.nameHi} (${code}) में रसोई होने से अग्नि तत्व दूषित होता है, जिससे तनाव या पाचन विकार संभव है।`;
        remediesEn = [
          'Zero-Demolition Shield: Place a natural Green Marble slab (15–20mm thick) directly under the gas stove to absorb water-fire friction.',
          'Avoid dark black or navy blue countertops under the burner.',
          'Face East while cooking regardless of platform alignment.'
        ];
        remediesHi = [
          'सरल उपाय: गैस चूल्हे के ठीक नीचे हरे रंग के संगमरमर (Green Marble) का एक स्लैब रख दें। यह जल-अग्नि संघर्ष को शांत कर देता है।',
          'चूल्हे के नीचे काले या गहरे नीले रंग के स्लैब को हल्के क्रीम मैट से ढकें।',
          'खाना बनाते समय अपना मुख हमेशा पूर्व दिशा की ओर रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 3. MASTER BEDROOM
    // ----------------------------------------------------------------------
    case 'bedroom': {
      if (['SW', 'SSW', 'S', 'WSW'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Master Bedroom in ${dir.nameEn} (${code}) anchors solid Earth stability. Promotes leadership, restorative deep sleep, and marital harmony.`;
        diagnosticHi = `मास्टर बेडरूम ${dir.nameHi} (${code}) में स्थित है, जो पृथ्वी तत्व की स्थिरता देता है। यह गहरी नींद, निर्णय क्षमता और पारिवारिक प्रेम को बढ़ाता है।`;
        remediesEn = [
          'Sleep strictly with head towards South or East for optimal cardiovascular rest.',
          'Use warm earthy tones (sandalwood cream, light camel, mocha) in bedroom fabrics.'
        ];
        remediesHi = [
          'सोते समय सिर हमेशा दक्षिण या पूर्व दिशा में रखें।',
          'कमरे में चंदन क्रीम, बादामी या हल्के भूरे रंग के सुखद पर्दों का प्रयोग करें।'
        ];
      } else if (['W', 'NW'].includes(code)) {
        status = 'needs_attention';
        score = 7;
        diagnosticEn = `Bedroom in ${dir.nameEn} (${code}) is peaceful, but can cause active night dreaming due to wind element motion.`;
        diagnosticHi = `बेडरूम ${dir.nameHi} (${code}) में है। यह शांत है, परंतु वायु तत्व के कारण मन में कभी-कभी रात को बहुत विचार आ सकते हैं।`;
        remediesEn = [
          'Ensure mirrors do not reflect the bed while sleeping; cover mirrors with curtains at night.',
          'Avoid keeping television or laptop right in front of the bed.'
        ];
        remediesHi = [
          'ध्यान रखें कि पलंग का प्रतिबिंब किसी ड्रेसिंग टेबल के शीशे में न दिखे; रात में शीशा ढक दें।',
          'पलंग के ठीक सामने टीवी या इलेक्ट्रॉनिक स्क्रीन न रखें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Bedroom in ${dir.nameEn} (${code}) lacks gravitational grounding, leading to fragmented sleep or unnecessary restlessness.`;
        diagnosticHi = `${dir.nameHi} (${code}) में बेडरूम होने से स्थिरता की कमी रहती है, जिससे नींद टूटने या चिंता का अनुभव हो सकता है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Place a raw Himalayan Pink Salt lamp or brass bowl with sea salt on the bedside table.',
          'Keep head strictly toward South while resting to ground personal bio-energies.',
          'Use heavy beige/camel blackout curtains to stabilize the room atmosphere.'
        ];
        remediesHi = [
          'सरल उपाय: सिरहाने के पास एक हिमालयन सेंधा नमक का लैंप या पीतल की कटोरी में नमक रखें।',
          'सोते समय सिर अनिवार्य रूप से दक्षिण दिशा में रखें।',
          'कमरे में भारी बादामी या बेज रंग के पर्दों का प्रयोग करें ताकि स्थिरता आए।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 4. CHILDREN / GUEST ROOM
    // ----------------------------------------------------------------------
    case 'children': {
      if (['W', 'NW', 'E', 'N', 'ENE'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Children/Guest room in ${dir.nameEn} (${code}) fosters keen intellect, focus in studies, and pleasant hospitality.`;
        diagnosticHi = `यह कमरा ${dir.nameHi} (${code}) में है। यह बच्चों की पढ़ाई में एकाग्रता, बौद्धिक विकास और मेहमानों के लिए सुखद है।`;
        remediesEn = [
          'Position study table so students face East or North while preparing for exams.',
          'Use cheerful pastel green or sky blue wall colors.'
        ];
        remediesHi = [
          'स्टडी टेबल को ऐसे रखें कि पढ़ते समय बच्चे का मुख पूर्व या उत्तर दिशा में रहे।',
          'दीवारों पर हल्का हरा, आसमानी या चंदन क्रीम रंग रखें।'
        ];
      } else {
        status = 'needs_attention';
        score = 6;
        diagnosticEn = `Room in ${dir.nameEn} (${code}) can cause lack of focus or lethargy in schoolwork.`;
        diagnosticHi = `${dir.nameHi} (${code}) में यह कमरा होने से पढ़ाई में एकाग्रता टूटने या आलस्य की संभावना रहती है।`;
        remediesEn = [
          'Place a small Brass Crystal Pyramid on the student study desk.',
          'Keep the center of the room light and free from clutter.'
        ];
        remediesHi = [
          'स्टडी टेबल पर एक छोटा स्फटिक या पीतल का पिरामिड रखें।',
          'कमरे के बीच के हिस्से को हल्का और साफ रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 5. POOJA / MANDIR
    // ----------------------------------------------------------------------
    case 'pooja': {
      if (['NE', 'NNE', 'N', 'ENE', 'E'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Divine Sanctuary! Mandir in ${dir.nameEn} (${code}) attracts highest positive cosmic vibrations, clear mental intuition, and serene bliss.`;
        diagnosticHi = `साक्षात देव स्थान! ${dir.nameHi} (${code}) में मंदिर होने से सर्वोच्च सकारात्मक ऊर्जा, आत्मिक शांति और परिवार पर कृपा बनी रहती है।`;
        remediesEn = [
          'Face East or North while chanting or offering prayers.',
          'Keep the altar elevated on a clean wooden pedestal at least 2 feet above floor level.'
        ];
        remediesHi = [
          'पूजा या ध्यान करते समय अपना मुख पूर्व या उत्तर दिशा की ओर रखें।',
          'मंदिर को लकड़ी के सुंदर आसन पर फर्श से कम से कम 2 फीट ऊंचा रखें।'
        ];
      } else if (['W'].includes(code)) {
        status = 'needs_attention';
        score = 8;
        diagnosticEn = `Mandir in West (${code}) aligns with classical temple deity postures (facing East). Peaceful and supportive.`;
        diagnosticHi = `पश्चिम (${code}) में मंदिर पारंपरिक देवालयों की तरह पूर्वोन्मुख प्रतिमाओं को स्थापित करता है, जो शुभ है।`;
        remediesEn = [
          'Ensure the mandir wall is not shared with any bathroom or sink.',
          'Use brass oil lamps and natural white/yellow flowers.'
        ];
        remediesHi = [
          'सुनिश्चित करें कि मंदिर की दीवार किसी टॉयलेट से न जुड़ी हो।',
          'पीतल के शुद्ध दीपकों का उपयोग करें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Mandir in ${dir.nameEn} (${code}) sits in a conflicting heavy or fire sector, dampening quiet spiritual peace.`;
        diagnosticHi = `${dir.nameHi} (${code}) में पूजा स्थान होना प्रतिकूल माना जाता है, जिससे ध्यान लगाने में बाधा आ सकती है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Install the deities on a solid Teakwood or Sheesham mandir platform raised high from the floor.',
          'Place a copper pot with clean water and fresh Tulsi leaves in the North-East corner of the mandir.',
          'Ensure prayers are conducted facing East or North regardless of mounting wall.'
        ];
        remediesHi = [
          'सरल उपाय: मंदिर को फर्श से कम से कम 2.5 फीट ऊंचे ठोस लकड़ी के आसन पर स्थापित करें।',
          'मंदिर के उत्तर-पूर्व कोने में तांबे के लोटे में स्वच्छ गंगाजल व तुलसी पत्ता रखें।',
          'पूजा करते समय मुख हमेशा पूर्व या उत्तर दिशा में ही रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 6. TOILET / BATHROOM
    // ----------------------------------------------------------------------
    case 'toilet': {
      if (['SSW', 'WNW', 'ESE'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Ideal Visarjan (Disposal) Zone! Toilet in ${dir.nameEn} (${code}) washes away negative wastes cleanly without siphoning household savings.`;
        diagnosticHi = `उत्तम विसर्जन दिशा! ${dir.nameHi} (${code}) में टॉयलेट घर की सकारात्मक ऊर्जा या धन को नुकसान पहुँचाए बिना अपशिष्ट को निष्कासित करता है।`;
        remediesEn = [
          'Keep commode lid closed when not in use.',
          'Place a small bowl of unrefined sea salt to absorb ambient dampness.'
        ];
        remediesHi = [
          'उपयोग के बाद टॉयलेट की सीट का ढक्कन बंद रखें।',
          'एक कोने में कटोरी में खड़ा समुद्री नमक रखें।'
        ];
      } else if (['W', 'NW', 'S'].includes(code)) {
        status = 'needs_attention';
        score = 7;
        diagnosticEn = `Toilet in ${dir.nameEn} (${code}) is manageable with simple boundary insulation.`;
        diagnosticHi = `टॉयलेट ${dir.nameHi} (${code}) में सामान्य स्थिति में है। हल्की बाउंड्री सीलिंग से संतुलित रहता है।`;
        remediesEn = [
          'Keep the bathroom door closed at all times.',
          'Paste a neutral off-white or brass border strip along the door threshold.'
        ];
        remediesHi = [
          'टॉयलेट का दरवाजा हमेशा बंद रखें।',
          'दरवाजे की चौखट के नीचे पीतल या ऑफ-व्हाइट स्ट्रिप लगाएं।'
        ];
      } else {
        status = 'defect';
        score = 3;
        diagnosticEn = `Critical Prana Drain! Toilet in ${dir.nameEn} (${code}) acts like an energy sinkhole, potentially affecting peace of mind or financial retention.`;
        diagnosticHi = `गंभीर ऊर्जा क्षय दोष! ${dir.nameHi} (${code}) में टॉयलेट शुभ प्राण ऊर्जा को बहा देता है, जिससे मानसिक अशांति या धन की हानि हो सकती है।`;
        remediesEn = [
          'Zero-Demolition Strip Remedy: Insert a 3-Metal Zinc or Copper metallic tape/strip around the base of the toilet pot to seal the energy leakage.',
          'Place a transparent glass bowl with raw rock salt in the highest corner (change every 15 days).',
          'Keep toilet door shut; mount a small 3-inch convex mirror or neutral light wallpaper on outer door surface.'
        ];
        remediesHi = [
          'बिना तोड़फोड़ उपाय: टॉयलेट कमोड के चारों तरफ फर्श पर 3mm जिंक या तांबे की पट्टी (Metal Strip) चिपकाएं, जिससे ऊर्जा नाली में न बहे।',
          'कांच की कटोरी में खड़ा सेंधा नमक रखें और हर 15 दिन में बदलें।',
          'दरवाजा हमेशा बंद रखें और बाहर की ओर हल्का शीशा या सुखद वॉलपेपर लगाएं।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 7. STAIRS / STAIRCASE
    // ----------------------------------------------------------------------
    case 'stairs': {
      if (['SW', 'S', 'W', 'SSW', 'WSW'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Staircase in ${dir.nameEn} (${code}) provides healthy gravitational mass in the heavy South/West sector. Highly stabilizing.`;
        diagnosticHi = `सीढ़ियां ${dir.nameHi} (${code}) में होना अत्यंत उत्तम है। यह दक्षिण-पश्चिम के भारी हिस्से को आवश्यक वजन और स्थिरता प्रदान करती है।`;
        remediesEn = [
          'Ensure staircase rises clockwise (clockwise turn from bottom to top).',
          'Keep under-stairs area clean and avoid converting it into a mandir or study.'
        ];
        remediesHi = [
          'सीढ़ियां हमेशा दक्षिणावर्त (Clockwise - घड़ी की सुई की दिशा में) ऊपर चढ़नी चाहिए।',
          'सीढ़ी के नीचे के स्थान को साफ रखें, वहां मंदिर या स्टडी टेबल न बनाएं।'
        ];
      } else if (['NW', 'SE'].includes(code)) {
        status = 'needs_attention';
        score = 6;
        diagnosticEn = `Staircase in ${dir.nameEn} (${code}) creates intermediate weight. Needs lighting and color balance.`;
        diagnosticHi = `सीढ़ियां ${dir.nameHi} (${code}) में मध्यम श्रेणी में हैं। इन्हें संतुलित रखने के लिए हल्के रंगों का उपयोग करें।`;
        remediesEn = [
          'Use warm, bright lighting on all landings.',
          'Paint staircase walls in light ivory, warm sandalwood, or off-white.'
        ];
        remediesHi = [
          'सीढ़ियों पर पर्याप्त व सुनहरी रोशनी रखें।',
          'दीवारों पर हल्का बादामी या चंदन क्रीम रंग लगाएं।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Heavy Weight in Light Pranic Zone! Staircase in ${dir.nameEn} (${code}) presses down positive incoming cosmic energy, creating career blockages.`;
        diagnosticHi = `हल्की दिशा में भारी सीढ़ियों का दोष! ${dir.nameHi} (${code}) में भारी सीढ़ियां होने से शुभ ऊर्जा दब जाती है, जिससे प्रगति में बाधा आती है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Place a brass energy helix or small brass pyramid on the lowest step landing.',
          'Hang a concave mirror on the opposite wall to reflect and lift positive light upward.',
          'Keep the entire stairwell brightly illuminated day and night.'
        ];
        remediesHi = [
          'सरल उपाय: सीढ़ी के पहले पायदान के पास पीतल का पिरामिड या ऊर्जा हेलिक्स रखें।',
          'सीढ़ी की दीवार पर एक सुंदर दर्पण या प्रकाश रिफ्लेक्टर लगाएं ताकि भारीपन का असर कम हो।',
          'सीढ़ियों के क्षेत्र को हमेशा पूरी तरह प्रकाशित रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 8. FRONT OPEN AREA / PORCH
    // ----------------------------------------------------------------------
    case 'porch': {
      if (['N', 'NE', 'E', 'ENE', 'NNE'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Open Front Porch in ${dir.nameEn} (${code}) lets abundance of early morning solar energy and fresh prana flood the home.`;
        diagnosticHi = `सामने का खुला आंगन/पोर्च ${dir.nameHi} (${code}) में होना अत्यंत शुभ है। यह प्रातःकालीन सूर्य किरणों और प्राण ऊर्जा का स्वागत करता है।`;
        remediesEn = [
          'Keep the porch uncluttered with lush green potted plants.',
          'Ensure the floor slope drains smoothly towards North or East.'
        ];
        remediesHi = [
          'पोर्च को खुला, सुंदर और हरे-भरे पौधों से सजा कर रखें।',
          'आंगन का ढलान उत्तर या पूर्व दिशा की ओर होना चाहिए।'
        ];
      } else {
        status = 'needs_attention';
        score = 7;
        diagnosticEn = `Porch in ${dir.nameEn} (${code}) is wide and functional. Balance weight so southern/western boundaries remain grounded.`;
        diagnosticHi = `पोर्च ${dir.nameHi} (${code}) में है। दक्षिण या पश्चिम के खुलेपन को भारी गमलों से संतुलित करना लाभकारी है।`;
        remediesEn = [
          'Place heavier earthen or stone planters along the outer porch boundary.',
          'Use warm golden lantern lighting at night.'
        ];
        remediesHi = [
          'पोर्च की बाहरी सीमा पर भारी मिट्टी के गमले या भारी सजावटी पौधे रखें।',
          'रात में सुनहरी वॉर्म लाइट का उपयोग करें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 9. BALCONY
    // ----------------------------------------------------------------------
    case 'balcony': {
      if (['N', 'NE', 'E'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Balcony in ${dir.nameEn} (${code}) allows pure light and air circulation, bringing positivity and freshness.`;
        diagnosticHi = `बालकनी ${dir.nameHi} (${code}) में है। यह स्वच्छ वायु और सकारात्मक ऊर्जा के संचार हेतु सर्वोत्तम मानी जाती है।`;
        remediesEn = [
          'Place delicate green plants (Tulsi, Money Plant) in light pots.',
          'Keep balcony glass/railings clean and transparent.'
        ];
        remediesHi = [
          'बालकनी में तुलसी या हल्के सुंदर पौधे लगाएं।',
          'रेलिंग और कांच को सदैव स्वच्छ व पारदर्शी रखें।'
        ];
      } else {
        status = 'needs_attention';
        score = 7;
        diagnosticEn = `Balcony in ${dir.nameEn} (${code}) should not have excessive negative weight. Keep it well shaded.`;
        diagnosticHi = `बालकनी ${dir.nameHi} (${code}) में है। यहां दोपहर की तीखी धूप से बचाव हेतु हल्का पर्दा या बांस की चिक लगाना उत्तम है।`;
        remediesEn = [
          'Use bamboo blinds or neutral off-white curtains to diffuse excessive harsh afternoon rays.',
          'Place heavier ceramic pots in the South-West corner of the balcony.'
        ];
        remediesHi = [
          'दोपहर की तेज धूप रोकने के लिए बांस की चिक या हल्के पर्दे का उपयोग करें।',
          'बालकनी के दक्षिण-पश्चिम कोने में भारी गमले रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 10. UNDERGROUND WATER TANK / BOREWELL
    // ----------------------------------------------------------------------
    case 'underground_tank': {
      if (['NE', 'N', 'E', 'NNE'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Supreme Water Placement! Underground tank / borewell in ${dir.nameEn} (${code}) creates immense wealth retention and peaceful growth.`;
        diagnosticHi = `जल तत्व का सर्वोत्तम स्थान! भूमिगत जल टैंक/बोरवेल ${dir.nameHi} (${code}) में होना अपार धन लाभ और घर में शांति सुनिश्चित करता है।`;
        remediesEn = [
          'Keep the water cover clean, sealed, and leak-free.',
          'Maintain clean surrounding tiles.'
        ];
        remediesHi = [
          'टैंक के ढक्कन को हमेशा बंद, स्वच्छ और रिसावरहित रखें।',
          'आसपास की जमीन को साफ रखें।'
        ];
      } else {
        status = 'defect';
        score = 3;
        diagnosticEn = `Critical Subterranean Defect! Underground water pit in ${dir.nameEn} (${code}) can clash with Fire or undermine Earth stability.`;
        diagnosticHi = `भूमिगत जल दोष! ${dir.nameHi} (${code}) में भूमिगत गड्ढा या बोरवेल होने से अग्नि या पृथ्वी तत्व कमजोर होता है, जिससे आर्थिक नुकसान हो सकता है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Encircle the underground tank cover perimeter with a 3mm Copper (if SE) or Brass/Lead (if SW) metallic wire strip.',
          'Paint the tank lid bronze or earthy camel brown (never red or black).',
          'Fix an energized directional helix plate on the ground nearby.'
        ];
        remediesHi = [
          'सरल उपाय: टैंक के ढक्कन के चारों ओर तांबे (यदि आग्नेय में हो) अथवा पीतल/लेड की धातु पट्टी फर्श पर चिपका दें।',
          'टैंक के ढक्कन को बादामी या मिट्टी जैसे भूरे रंग से पेंट करें (लाल या काला रंग न लगाएं)।',
          'पास में जमीन पर एक दिशा संतुलन पिरामिड या ब्रास हेलिक्स स्थापित करें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 11. OVERHEAD WATER TANK
    // ----------------------------------------------------------------------
    case 'overhead_tank': {
      if (['SW', 'W', 'S', 'SSW', 'WSW'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Overhead Water Tank in ${dir.nameEn} (${code}) provides essential height and heavy ballast to the South-West sector. Excellent!`;
        diagnosticHi = `छत की पानी टंकी ${dir.nameHi} (${code}) में होना अति शुभ है। यह दक्षिण-पश्चिम को आवश्यक ऊंचाई और भारीपन देती है।`;
        remediesEn = [
          'Elevate the tank at least 1 foot above the roof slab on concrete/iron piers.',
          'Ensure the overflow pipe drains cleanly toward North or East.'
        ];
        remediesHi = [
          'टंकी को छत की सतह से कम से कम 1 फीट ऊंचे स्टैंड या पिलर पर रखें।',
          'ओवरफ्लो पाइप का पानी उत्तर या पूर्व दिशा की ओर निकलना चाहिए।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Heavy Overhead Weight in ${dir.nameEn} (${code}) presses on the subtle mental or air zones, causing chronic headaches or delays.`;
        diagnosticHi = `${dir.nameHi} (${code}) में भारी छत की टंकी होने से शुभ दिशा दब जाती है, जिससे मानसिक भारीपन या कार्यों में रुकावट संभव है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Wrap the bottom base of the tank with a pure Copper or Brass grounding wire coil.',
          'Paint the exterior of the tank off-white or light grey to lighten visual weight.',
          'Ensure tank never overflows onto the northeast roof sector.'
        ];
        remediesHi = [
          'सरल उपाय: टंकी के निचले स्टैंड के चारों ओर तांबे या पीतल का एक अर्थिंग वायर लपेटें।',
          'टंकी को बाहर से हल्के ऑफ-व्हाइट या हल्के रंग से पेंट करें ताकि भारीपन का असर कम हो।',
          'ध्यान रखें कि टंकी का पानी ईशान कोण की छत पर न बहे।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 12. SEPTIC TANK
    // ----------------------------------------------------------------------
    case 'septic_tank': {
      if (['SSW', 'WNW'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Accurate Disposal Zone! Septic tank in ${dir.nameEn} (${code}) drains away domestic waste smoothly with zero impact on household prosperity.`;
        diagnosticHi = `आदर्श निष्कासन क्षेत्र! सेप्टिक टैंक ${dir.nameHi} (${code}) में है। यह घर के धन या स्वास्थ्य को नुकसान पहुंचाए बिना अपशिष्ट को निकालता है।`;
        remediesEn = [
          'Ensure the tank access lid is airtight and tightly sealed.',
          'Maintain proper gradient so water moves swiftly without lingering.'
        ];
        remediesHi = [
          'टैंक के ढक्कन को हमेशा पूरी तरह सील रखें ताकि दुर्गंध न फैले।',
          'पाइपलाइन में रुकावट न आने दें।'
        ];
      } else {
        status = 'defect';
        score = 3;
        diagnosticEn = `Dangerous Drainage Defect! Septic tank in ${dir.nameEn} (${code}) can siphon away health or family savings if left unshielded.`;
        diagnosticHi = `गंभीर सेप्टिक दोष! ${dir.nameHi} (${code}) में सेप्टिक टैंक होने से परिवार की खुशहाली या धन की हानि हो सकती है।`;
        remediesEn = [
          'Zero-Demolition Isolation: Embed a 3mm Zinc or Brass metal wire/strip around the ground boundary of the septic tank.',
          'Place airtight glass bottles containing rock salt and yellow mustard seeds around the four corners.',
          'Avoid tiling with blue or black floor stones above the tank.'
        ];
        remediesHi = [
          'सरल बिना-तोड़फोड़ उपाय: टैंक के चारों ओर जमीन पर 3mm जिंक या पीतल की धातु पत्ती चिपकाकर इसकी ऊर्जा को आइसोलेट करें।',
          'टैंक के चारों कोनों के पास सेंधा नमक व पीली सरसों की छोटी शीशियां रखें।',
          'टैंक के ऊपर काले या गहरे नीले रंग की टाइल्स न लगाएं।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 13. INVERTER / BATTERY
    // ----------------------------------------------------------------------
    case 'inverter': {
      if (['SE', 'SSE', 'NW'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Inverter / Battery in ${dir.nameEn} (${code}) safely aligns electrical heat with Agni or Vayu zones. Safe and hazard-free.`;
        diagnosticHi = `इन्वर्टर/बैटरी ${dir.nameHi} (${code}) में है। यह विद्युत अग्नि को सही दिशा में रखता है, जिससे शॉर्ट-सर्किट का जोखिम नहीं रहता।`;
        remediesEn = [
          'Keep batteries placed on a dry non-conductive wooden plank or heavy rubber mat.',
          'Maintain clean battery terminals and periodic distilled water levels.'
        ];
        remediesHi = [
          'बैटरी को सूखी लकड़ी के तख्ते या रबर मैट पर रखें।',
          'टर्मिनल्स को हमेशा साफ व सूखा रखें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Electrical Hazard / Friction! Inverter in ${dir.nameEn} (${code}) introduces fire and heat into water or sensitive sectors.`;
        diagnosticHi = `${dir.nameHi} (${code}) में इन्वर्टर होने से जल-अग्नि टकराव होता है, जिससे बैटरी जल्दी खराब हो सकती है या मानसिक तनाव बढ़ सकता है।`;
        remediesEn = [
          'Zero-Demolition Shield: Place the inverter strictly on a thick Teakwood base board or insulated rubber sheet.',
          'Stick a Green boundary tape around the base of the battery trolley to harmonize thermal frequencies.',
          'Ensure wall behind inverter is painted cream or pastel ivory (never red or black).'
        ];
        remediesHi = [
          'सरल उपाय: इन्वर्टर को अनिवार्य रूप से एक मोटे लकड़ी के पटिये या रबर शीट पर रखें।',
          'इन्वर्टर ट्रॉली के चारों तरफ हरी टेप (Green Tape) की एक पट्टी चिपका दें।',
          'दीवार पर हल्के क्रीम या ऑफ-व्हाइट रंग का प्रयोग करें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 14. AIR CONDITIONER / AC
    // ----------------------------------------------------------------------
    case 'ac': {
      if (['NW', 'N', 'W', 'E', 'NNW'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Air Conditioner in ${dir.nameEn} (${code}) harmonizes smoothly with natural wind circulation, cooling the room evenly.`;
        diagnosticHi = `एसी (AC) ${dir.nameHi} (${code}) में है। यह वायु के स्वाभाविक प्रवाह के अनुकूल है और कमरे को सुखद शीतलता देता है।`;
        remediesEn = [
          'Ensure the AC condensate water drain pipe empties toward North or East.',
          'Keep airflow louvers directed away from directly blowing on sleeping heads.'
        ];
        remediesHi = [
          'एसी से निकलने वाले पानी का पाइप उत्तर या पूर्व की ओर निकालें।',
          'एसी की सीधी ठंडी हवा सीधे सिर पर न लगने दें।'
        ];
      } else {
        status = 'needs_attention';
        score = 7;
        diagnosticEn = `AC in ${dir.nameEn} (${code}) is functional, but heavy outdoor units in SW/SE should be vibration-insulated.`;
        diagnosticHi = `एसी ${dir.nameHi} (${code}) में है। इसके आउटडोर यूनिट को मजबूत रबर पैड पर रखना चाहिए ताकि कंपन न हो।`;
        remediesEn = [
          'Install anti-vibration heavy rubber dampers under the outdoor condenser mounting bracket.',
          'Use white or pale off-white indoor unit casing.'
        ];
        remediesHi = [
          'आउटडोर यूनिट के नीचे रबर पैड लगाएं ताकि दीवार में कंपन न आए।',
          'इंडोर यूनिट पर सफेद या हल्का आवरण रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 15. GEYSER / WATER HEATER
    // ----------------------------------------------------------------------
    case 'geyser': {
      if (['SE', 'SSE', 'S'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Geyser in South-East (${code}) correctly positions intense water-heating element in the natural Fire quarter.`;
        diagnosticHi = `गीज़र आग्नेय कोण (${code}) में है। यह पानी गर्म करने वाले उपकरण को सही अग्नि दिशा में रखता है, जो आदर्श है।`;
        remediesEn = [
          'Turn off geyser switch immediately after use to conserve energy and keep thermal balance.',
          'Check earthing connection periodically.'
        ];
        remediesHi = [
          'उपयोग के तुरंत बाद गीज़र का स्विच बंद कर दें।',
          'अर्थिंग कनेक्शन की जांच करते रहें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Fire Element Clash! Geyser in ${dir.nameEn} (${code}) heats water in sensitive directions, causing sudden appliance burnouts or minor arguments.`;
        diagnosticHi = `${dir.nameHi} (${code}) में गीज़र होने से अग्नि तत्व असंतुलित होता है, जिससे गीज़र जल्दी खराब हो सकता है या परिवार में चिड़चिड़ापन बढ़ सकता है।`;
        remediesEn = [
          'Zero-Demolition Shield: Paste a Green border tape around the wall bracket mounting the geyser.',
          'Paint the wall behind the geyser in soft pastel green or light cream.',
          'Do not place black or red tiles directly adjoining the water heater.'
        ];
        remediesHi = [
          'सरल उपाय: गीज़र के दीवार स्टैंड के चारों तरफ एक पतली हरी टेप (Green Tape) चिपका दें।',
          'गीज़र के पीछे की दीवार पर हल्का हरा या क्रीम रंग रखें।',
          'गीज़र के ठीक पीछे काले या लाल रंग के टाइल्स न लगाएं।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 16. GAS STOVE / BURNER
    // ----------------------------------------------------------------------
    case 'stove': {
      if (['SE', 'SSE'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Gas Stove in South-East (${code}) provides supreme culinary health and wealth. Food cooked here is rich in vital prana.`;
        diagnosticHi = `गैस चूल्हा आग्नेय कोण (${code}) में है। यहां बना भोजन परिवार को आरोग्य, स्फूर्ति और धन-समृद्धि प्रदान करता है।`;
        remediesEn = [
          'Always stand facing East while lighting the stove and cooking.',
          'Keep burners spotless, free from oil caking.'
        ];
        remediesHi = [
          'खाना बनाते समय मुख हमेशा पूर्व दिशा की ओर रखें।',
          'चूल्हे को हमेशा साफ व चिकनाई रहित रखें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Gas Stove in ${dir.nameEn} (${code}) causes direct elemental discord between cooking fire and sector energy.`;
        diagnosticHi = `${dir.nameHi} (${code}) में गैस चूल्हा होने से अग्नि तत्व दूषित होता है, जिससे घर की बरकत और स्वास्थ्य पर असर पड़ता है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Place a 1-inch thick slab of natural Green Marble directly beneath the gas burner.',
          'Keep a small decorative wooden utensil stand or small green plant beside the counter.',
          'Stand facing East while cooking regardless of platform direction.'
        ];
        remediesHi = [
          'सरल उपाय: गैस चूल्हे के ठीक नीचे 1 इंच मोटा हरे रंग का संगमरमर (Green Marble) का टुकड़ा रख दें। यह दोष समाप्त कर देता है।',
          'चूल्हे के पास लकड़ी का स्टैंड या छोटा हरा पौधा रखें।',
          'खाना बनाते समय मुंह पूर्व दिशा की ओर रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 17. WATER SINK / RO PURIFIER
    // ----------------------------------------------------------------------
    case 'sink': {
      if (['N', 'NE', 'E'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Water Sink / RO in ${dir.nameEn} (${code}) aligns with pure water element. Enhances mental clarity and pure household health.`;
        diagnosticHi = `किचन सिंक / RO प्यूरीफायर ${dir.nameHi} (${code}) में है। यह जल तत्व के सर्वथा अनुकूल है और घर में सुख-शांति लाता है।`;
        remediesEn = [
          'Fix dripping taps immediately; flowing water leaks drain cash flow.',
          'Keep sink drain free from food residue.'
        ];
        remediesHi = [
          'नल से पानी टपकने न दें; टपकता पानी धन के नुकसान का प्रतीक माना जाता है।',
          'सिंक को हमेशा साफ और दुर्गंधमुक्त रखें।'
        ];
      } else {
        status = 'needs_attention';
        score = 6;
        diagnosticEn = `Sink in ${dir.nameEn} (${code}) is positioned near conflicting fire or earth zones.`;
        diagnosticHi = `सिंक ${dir.nameHi} (${code}) में है। चूल्हे के पास होने पर अग्नि-जल का विरोध हो सकता है।`;
        remediesEn = [
          'Place a wooden divider or small green indoor plant between the gas stove and the water sink.',
          'Keep sink basin clean and dry after evening use.'
        ];
        remediesHi = [
          'चूल्हे और सिंक के बीच लकड़ी का छोटा पार्टीशन या एक छोटा हरा पौधा रख दें।',
          'शाम के काम के बाद सिंक को सूखा और साफ रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 18. CASH LOCKER / SAFE
    // ----------------------------------------------------------------------
    case 'safe': {
      if (['N', 'SW', 'W'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Cash Safe in ${dir.nameEn} (${code}) is in the classical treasury sector of Lord Kuber. Generates steady compounding wealth.`;
        diagnosticHi = `तिजोरी/कैश लॉकर ${dir.nameHi} (${code}) में है। यह कुबेर का धन संचय क्षेत्र है, जो निरंतर बचत और समृद्धि में वृद्धि करता है।`;
        remediesEn = [
          'Ensure the safe door opens toward North or East.',
          'Line the inner floor of the locker with luxurious red or golden velvet cloth.',
          'Place a silver coin or small Brass Kuber Yantra inside.'
        ];
        remediesHi = [
          'तिजोरी का दरवाजा खोलते समय उत्तर या पूर्व दिशा की ओर खुलना चाहिए।',
          'तिजोरी के अंदर लाल या सुनहरी मखमली कपड़ा बिछाएं।',
          'तिजोरी में एक चांदी का सिक्का या पीतल का कुबेर यंत्र रखें।'
        ];
      } else {
        status = 'defect';
        score = 4;
        diagnosticEn = `Locker in ${dir.nameEn} (${code}) can cause rapid cash leaks or unexpected financial outflow if opening toward South/SSW.`;
        diagnosticHi = `${dir.nameHi} (${code}) में तिजोरी होने से धन का ठहराव नहीं हो पाता और अनचाहे खर्चे बढ़ते हैं।`;
        remediesEn = [
          'Zero-Demolition Shift: Orient the safe so its door swings open strictly toward North or East.',
          'Paste a golden or brass Swastik on the front outer face of the safe.',
          'Never place safe directly in the South-South-West (SSW - Disposal zone).'
        ];
        remediesHi = [
          'सरल उपाय: तिजोरी का मुंह ऐसे घुमाएं कि वह खुलते समय उत्तर या पूर्व की ओर खुले।',
          'तिजोरी के मुख्य दरवाजे पर पीतल या सुनहरा स्वस्तिक लगाएं।',
          'तिजोरी को कभी भी दक्षिण-दक्षिण-पश्चिम (SSW) विसर्जन कोने में न रखें।'
        ];
      }
      break;
    }

    // ----------------------------------------------------------------------
    // 19. WASHING MACHINE
    // ----------------------------------------------------------------------
    case 'washing_machine': {
      if (['WNW', 'ESE', 'NW'].includes(code)) {
        status = 'balanced';
        score = 10;
        diagnosticEn = `Washing Machine in ${dir.nameEn} (${code}) matches the classical churning & detoxification zone. Cleanses away domestic negativity.`;
        diagnosticHi = `वॉशिंग मशीन ${dir.nameHi} (${code}) में है। यह मंथन व डिटॉक्स की शास्त्रीय दिशा है, जो तनाव को धोकर बाहर निकालती है।`;
        remediesEn = [
          'Ensure waste water pipe discharges smoothly without pooling.',
          'Keep machine on a vibration-damping rubber pad.'
        ];
        remediesHi = [
          'गंदे पानी का पाइप सीधे ड्रेन में जाए, पानी रुकने न पाए।',
          'मशीन के नीचे रबर का एंटी-वाइब्रेशन पैड रखें।'
        ];
      } else {
        status = 'needs_attention';
        score = 6;
        diagnosticEn = `Washing Machine in ${dir.nameEn} (${code}) can churn up subtle anxieties or relationship friction if placed in sensitive NE or SW corners.`;
        diagnosticHi = `${dir.nameHi} (${code}) में वॉशिंग मशीन होने से कभी-कभी मन में व्यर्थ की चिंताएं या संबंधों में घर्षण महसूस हो सकता है।`;
        remediesEn = [
          'Zero-Demolition Remedy: Place a thick anti-vibration rubber mat under the washing machine.',
          'Paste an off-white or brass border tape around the floor perimeter of the machine.',
          'Drain and dry out the machine drum immediately after washing cycles.'
        ];
        remediesHi = [
          'सरल उपाय: वॉशिंग मशीन के नीचे मोटा रबर का मैट रखें ताकि फर्श में कंपन न जाए।',
          'मशीन के चारों ओर फर्श पर ऑफ-व्हाइट या पीतल की टेप चिपकाएं।',
          'कपड़े धोने के बाद ड्रम को सुखाकर रखें।'
        ];
      }
      break;
    }
  }

  return {
    id,
    category: meta.category,
    nameEn: meta.nameEn,
    nameHi: meta.nameHi,
    degrees,
    directionCode: code,
    directionNameEn: dir.nameEn,
    directionNameHi: dir.nameHi,
    status,
    scoreContribution: score,
    padaInfo,
    diagnosticEn,
    diagnosticHi,
    remediesEn,
    remediesHi
  };
}

export interface ComprehensiveReportResult {
  reportId: string;
  overallScore: number;
  gradeEn: string;
  gradeHi: string;
  summaryEn: string;
  summaryHi: string;
  balancedItems: EvaluatedItem[];
  attentionItems: EvaluatedItem[];
  defectItems: EvaluatedItem[];
  totalTagged: number;
  roomsCount: number;
  structureCount: number;
  objectsCount: number;
  evaluatedAt: string;
}

export function generateComprehensiveVastuReport(
  taggedRecord: Partial<Record<TagItemId, number>>
): ComprehensiveReportResult {
  const itemIds = Object.keys(taggedRecord) as TagItemId[];
  const evaluated: EvaluatedItem[] = [];

  for (const id of itemIds) {
    const deg = taggedRecord[id];
    if (deg !== undefined && deg !== null) {
      evaluated.push(evaluateTagItem(id, deg));
    }
  }

  const reportId = 'VW-' + Math.floor(100000 + Math.random() * 900000);
  const evaluatedAt = new Date().toISOString();

  if (evaluated.length === 0) {
    return {
      reportId,
      overallScore: 70,
      gradeEn: 'Neutral Baseline',
      gradeHi: 'प्रारंभिक आधार',
      summaryEn: 'Please tag at least 2 or 3 items to generate an accurate diagnostic breakdown.',
      summaryHi: 'सटीक वास्तु विश्लेषण के लिए कृपया कम से कम 2-3 कमरों या सामानों को टैप करके दर्ज करें।',
      balancedItems: [],
      attentionItems: [],
      defectItems: [],
      totalTagged: 0,
      roomsCount: 0,
      structureCount: 0,
      objectsCount: 0,
      evaluatedAt
    };
  }

  // Calculate score out of 100
  const totalPoints = evaluated.reduce((sum, item) => sum + item.scoreContribution, 0);
  const maxPossible = evaluated.length * 10;
  let overallScore = Math.round((totalPoints / maxPossible) * 100);
  overallScore = Math.max(35, Math.min(98, overallScore));

  const balancedItems = evaluated.filter(e => e.status === 'balanced');
  const attentionItems = evaluated.filter(e => e.status === 'needs_attention');
  const defectItems = evaluated.filter(e => e.status === 'defect');

  const roomsCount = evaluated.filter(e => e.category === 'rooms').length;
  const structureCount = evaluated.filter(e => e.category === 'structure').length;
  const objectsCount = evaluated.filter(e => e.category === 'objects').length;

  let gradeEn = 'Harmonious Balance';
  let gradeHi = 'शुभ एवं संतुलित वास्तु';
  let summaryEn = 'Your home has strong natural energy alignment with a few practical touch-ups.';
  let summaryHi = 'आपके घर में प्राकृतिक ऊर्जा का अच्छा प्रवाह है, हल्के व्यावहारिक उपायों से यह और भी श्रेष्ठ हो जाएगा।';

  if (overallScore >= 85) {
    gradeEn = 'Exemplary Vastu Harmony';
    gradeHi = 'अति-उत्कृष्ट वास्तु संरेखण';
    summaryEn = 'Superb spatial alignment! Primary energy vectors and household appliances resonate with natural five elements.';
    summaryHi = 'अद्भुत ऊर्जा संरेखण! मुख्य कमरे और उपकरण पंचतत्वों के साथ पूर्ण सामंजस्य में हैं।';
  } else if (overallScore >= 70) {
    gradeEn = 'Good Vastu Foundation';
    gradeHi = 'शुभ एवं संतुलित गृह वास्तु';
    summaryEn = 'Your home holds great potential with several positive zones. Follow the zero-demolition remedies below for complete harmony.';
    summaryHi = 'घर की नींव मजबूत और शुभ है। चिन्हित कमरों व उपकरणों में नीचे दिए गए सरल बिना-तोड़फोड़ उपायों को अपनाकर पूर्ण समृद्धि पाएं।';
  } else {
    gradeEn = 'Moderate Balance (Easily Correctable)';
    gradeHi = 'मध्यम संतुलन (सरल सुधार योग्य)';
    summaryEn = 'Elemental clashes were detected. There is zero need to panic or break any walls — apply the practical color and metallic strip remedies below.';
    summaryHi = 'कुछ स्थानों पर तत्वीय असंतुलन है। किसी भी प्रकार की तोड़फोड़ या चिंता की कोई आवश्यकता नहीं है — केवल रंग और धातु पट्टी के सरल उपायों से इसे संतुलित करें।';
  }

  return {
    reportId,
    overallScore,
    gradeEn,
    gradeHi,
    summaryEn,
    summaryHi,
    balancedItems,
    attentionItems,
    defectItems,
    totalTagged: evaluated.length,
    roomsCount,
    structureCount,
    objectsCount,
    evaluatedAt
  };
}
