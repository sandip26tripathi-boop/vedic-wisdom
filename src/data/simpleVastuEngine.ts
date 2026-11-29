export type RoomId = 'entrance' | 'kitchen' | 'bedroom' | 'toilet' | 'pooja' | 'children';

export interface RoomMeta {
  id: RoomId;
  nameEn: string;
  nameHi: string;
  subtitleEn: string;
  subtitleHi: string;
  iconName: string;
  recommendedDirectionEn: string;
  recommendedDirectionHi: string;
}

export const ROOMS_CONFIG: RoomMeta[] = [
  {
    id: 'entrance',
    nameEn: 'Main Entrance',
    nameHi: 'मुख्य द्वार',
    subtitleEn: 'Threshold of Opportunities & Energy Flow',
    subtitleHi: 'अवसरों और प्राण ऊर्जा का मुख्य प्रवेश द्वार',
    iconName: 'DoorOpen',
    recommendedDirectionEn: 'North, North-East, East',
    recommendedDirectionHi: 'उत्तर, ईशान (उत्तर-पूर्व), पूर्व'
  },
  {
    id: 'kitchen',
    nameEn: 'Kitchen / Stove',
    nameHi: 'रसोई घर',
    subtitleEn: 'Agni Tattva (Fire) & Health Generator',
    subtitleHi: 'अग्नि तत्व, पाचन शक्ति एवं समृद्धि का केंद्र',
    iconName: 'Flame',
    recommendedDirectionEn: 'South-East, North-West',
    recommendedDirectionHi: 'आग्नेय (दक्षिण-पूर्व), वायव्य (उत्तर-पश्चिम)'
  },
  {
    id: 'bedroom',
    nameEn: 'Master Bedroom',
    nameHi: 'मुख्य बेडरूम',
    subtitleEn: 'Earth Stability & Restful Rejuvenation',
    subtitleHi: 'स्थिरता, पारिवारिक शांति और गहरी निद्रा',
    iconName: 'Bed',
    recommendedDirectionEn: 'South-West, South, West',
    recommendedDirectionHi: 'नैऋत्य (दक्षिण-पश्चिम), दक्षिण, पश्चिम'
  },
  {
    id: 'toilet',
    nameEn: 'Toilet / Bathroom',
    nameHi: 'टॉयलेट / बाथरूम',
    subtitleEn: 'Disposal & Energy Release Zone',
    subtitleHi: 'अपशिष्ट निष्कासन और ऊर्जा विसर्जन क्षेत्र',
    iconName: 'Bath',
    recommendedDirectionEn: 'South-South-West, West-North-West',
    recommendedDirectionHi: 'दक्षिण-दक्षिण-पश्चिम, पश्चिम-उत्तर-पश्चिम'
  },
  {
    id: 'pooja',
    nameEn: 'Pooja / Mandir',
    nameHi: 'पूजा घर',
    subtitleEn: 'Sacred Sanctuary of Wisdom & Peace',
    subtitleHi: 'दिव्य ऊर्जा, आत्मिक शांति और ध्यान का स्थान',
    iconName: 'Sparkles',
    recommendedDirectionEn: 'North-East, North, East',
    recommendedDirectionHi: 'ईशान कोण (उत्तर-पूर्व), उत्तर, पूर्व'
  },
  {
    id: 'children',
    nameEn: 'Children / Guest Room',
    nameHi: 'अन्य कमरा',
    subtitleEn: 'Study, Intellect & Movement of Guests',
    subtitleHi: 'अध्ययन, एकाग्रता अथवा मेहमानों का कमरा',
    iconName: 'BookOpen',
    recommendedDirectionEn: 'North-West, West, East',
    recommendedDirectionHi: 'वायव्य (उत्तर-पश्चिम), पश्चिम, पूर्व'
  }
];

export interface DirectionInfo {
  code: string;
  nameEn: string;
  nameHi: string;
  elementEn: string;
  elementHi: string;
}

export const DIRECTION_MAP: Record<string, DirectionInfo> = {
  N: { code: 'N', nameEn: 'North', nameHi: 'उत्तर', elementEn: 'Water (Jal)', elementHi: 'जल तत्व' },
  NNE: { code: 'NNE', nameEn: 'North-North-East', nameHi: 'उत्तर-उत्तर-पूर्व', elementEn: 'Water (Jal)', elementHi: 'जल तत्व' },
  NE: { code: 'NE', nameEn: 'North-East', nameHi: 'ईशान कोण (उत्तर-पूर्व)', elementEn: 'Water/Space', elementHi: 'जल एवं आकाश' },
  ENE: { code: 'ENE', nameEn: 'East-North-East', nameHi: 'पूर्व-उत्तर-पूर्व', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  E: { code: 'E', nameEn: 'East', nameHi: 'पूर्व', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  ESE: { code: 'ESE', nameEn: 'East-South-East', nameHi: 'पूर्व-दक्षिण-पूर्व', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  SE: { code: 'SE', nameEn: 'South-East', nameHi: 'आग्नेय कोण (दक्षिण-पूर्व)', elementEn: 'Fire (Agni)', elementHi: 'अग्नि तत्व' },
  SSE: { code: 'SSE', nameEn: 'South-South-East', nameHi: 'दक्षिण-दक्षिण-पूर्व', elementEn: 'Fire (Agni)', elementHi: 'अग्नि तत्व' },
  S: { code: 'S', nameEn: 'South', nameHi: 'दक्षिण', elementEn: 'Fire/Earth', elementHi: 'अग्नि एवं पृथ्वी' },
  SSW: { code: 'SSW', nameEn: 'South-South-West', nameHi: 'दक्षिण-दक्षिण-पश्चिम', elementEn: 'Earth (Prithvi)', elementHi: 'पृथ्वी तत्व' },
  SW: { code: 'SW', nameEn: 'South-West', nameHi: 'नैऋत्य कोण (दक्षिण-पश्चिम)', elementEn: 'Earth (Prithvi)', elementHi: 'पृथ्वी तत्व' },
  WSW: { code: 'WSW', nameEn: 'West-South-West', nameHi: 'पश्चिम-दक्षिण-पश्चिम', elementEn: 'Space (Akasha)', elementHi: 'आकाश तत्व' },
  W: { code: 'W', nameEn: 'West', nameHi: 'पश्चिम', elementEn: 'Space (Akasha)', elementHi: 'आकाश तत्व' },
  WNW: { code: 'WNW', nameEn: 'West-North-West', nameHi: 'पश्चिम-उत्तर-पश्चिम', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  NW: { code: 'NW', nameEn: 'North-West', nameHi: 'वायव्य कोण (उत्तर-पश्चिम)', elementEn: 'Air (Vayu)', elementHi: 'वायु तत्व' },
  NNW: { code: 'NNW', nameEn: 'North-North-West', nameHi: 'उत्तर-उत्तर-पश्चिम', elementEn: 'Water (Jal)', elementHi: 'जल तत्व' },
};

export function getDirectionFromHeading(degrees: number): { code: string; info: DirectionInfo } {
  // Normalize degree to 0 - 359.99
  const deg = ((degrees % 360) + 360) % 360;
  
  // 16 zones, each 22.5 degrees wide, centered on cardinal points
  // North is centered around 0° (-11.25° to +11.25° -> 348.75° to 11.25°)
  const zoneIndex = Math.floor(((deg + 11.25) % 360) / 22.5);
  
  const zoneCodes = [
    'N', 'NNE', 'NE', 'ENE',
    'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW',
    'W', 'WNW', 'NW', 'NNW'
  ];
  
  const code = zoneCodes[zoneIndex] || 'N';
  return {
    code,
    info: DIRECTION_MAP[code] || DIRECTION_MAP['N']
  };
}

export interface RoomEvaluation {
  roomId: RoomId;
  roomNameEn: string;
  roomNameHi: string;
  directionCode: string;
  directionNameEn: string;
  directionNameHi: string;
  degrees: number;
  status: 'good' | 'attention';
  scoreContribution: number; // 0 to 16.6
  titleEn: string;
  titleHi: string;
  explanationEn: string;
  explanationHi: string;
  remediesEn: string[];
  remediesHi: string[];
}

export function evaluateRoom(roomId: RoomId, degrees: number): RoomEvaluation {
  const { code, info } = getDirectionFromHeading(degrees);
  const room = ROOMS_CONFIG.find(r => r.id === roomId)!;

  let status: 'good' | 'attention' = 'good';
  let scoreContribution = 16.6;
  let titleEn = '';
  let titleHi = '';
  let explanationEn = '';
  let explanationHi = '';
  let remediesEn: string[] = [];
  let remediesHi: string[] = [];

  switch (roomId) {
    case 'entrance': {
      if (['N', 'NNE', 'NE', 'ENE', 'E'].includes(code) || ['W', 'WSW'].includes(code)) {
        status = 'good';
        scoreContribution = 16.6;
        titleEn = 'Highly Auspicious Entrance';
        titleHi = 'अत्यंत शुभ मुख्य द्वार';
        explanationEn = `Main entrance in ${info.nameEn} invites positive energy, smooth finances, and auspicious growth into your home.`;
        explanationHi = `${info.nameHi} में मुख्य द्वार घर में सकारात्मक ऊर्जा, आर्थिक स्थिरता और सुख-शांति का संचार करता है।`;
        remediesEn = [
          'Keep the entryway clean, well-lit with warm light, and free of shoe racks right at the door threshold.',
          'Place a brass auspicious symbol (Om or Swastik) or auspicious green plants near the entrance.'
        ];
        remediesHi = [
          'द्वार को सदैव स्वच्छ, प्रकाशित रखें और ठीक मुख्य चौखट पर जूते-चप्पल न रखें।',
          'द्वार के पास पीतल का स्वस्तिक अथवा सुंदर हरा पौधा रखें।'
        ];
      } else if (['NW', 'SSE', 'S'].includes(code)) {
        status = 'good';
        scoreContribution = 13.5;
        titleEn = 'Balanced Entrance Alignment';
        titleHi = 'संतुलित मुख्य द्वार';
        explanationEn = `Main entrance in ${info.nameEn} is balanced and functional. With light energization, it supports consistent progress.`;
        explanationHi = `${info.nameHi} में मुख्य द्वार संतुलित है। हल्के उपायों से यह नियमित उन्नति देता है।`;
        remediesEn = [
          'Enhance threshold with a brass or copper metallic strip embedded at the floor line.',
          'Use warm golden lighting on the exterior door canopy.'
        ];
        remediesHi = [
          'चौखट के नीचे पीतल या तांबे की पतली पट्टी लगाएं।',
          'प्रवेश द्वार पर सुनहरी अथवा वॉर्म लाइट का उपयोग करें।'
        ];
      } else {
        status = 'attention';
        scoreContribution = 7.0;
        titleEn = 'Entrance Needs Spatial Grounding';
        titleHi = 'मुख्य द्वार को ऊर्जा संतुलन की आवश्यकता';
        explanationEn = `Main entrance in ${info.nameEn} can sometimes create unexpected household expenses or energy drain if unrectified.`;
        explanationHi = `${info.nameHi} में मुख्य द्वार होने से कभी-कभी अप्रत्याशित खर्चे या ऊर्जा का क्षय महसूस हो सकता है।`;
        remediesEn = [
          'Zero Demolition Remedy: Install a 3mm Brass metal strip or yellow tape along the door threshold to ground and neutralize energy leaks.',
          'Place two energizing brass Pyramids or a small brass bowl of sea salt on the interior side of the doorway.',
          'Avoid red colors at the entrance; prefer warm cream or off-white door mats.'
        ];
        remediesHi = [
          'सरल उपाय: चौखट के फर्श पर पीली पट्टी या पीतल की 3mm स्ट्रिप लगाएं, बिना किसी तोड़फोड़ के।',
          'द्वार के अंदरूनी कोने में एक कटोरी में समुद्री नमक रखें (सप्ताह में एक बार बदलें)।',
          'प्रवेश द्वार पर लाल रंग से बचें; हल्के क्रीम अथवा ऑफ-व्हाइट मैट का प्रयोग करें।'
        ];
      }
      break;
    }

    case 'kitchen': {
      if (['SE', 'SSE'].includes(code)) {
        status = 'good';
        scoreContribution = 16.6;
        titleEn = 'Ideal Agni (Fire) Corner Placement';
        titleHi = 'आग्नेय कोण में सर्वोत्तम रसोई';
        explanationEn = `Kitchen in ${info.nameEn} is in harmony with the natural Agni (fire) element, supporting strong digestive health and financial vitality.`;
        explanationHi = `${info.nameHi} में रसोई होना अग्नि तत्व के सर्वथा अनुकूल है। यह परिवार के उत्तम स्वास्थ्य और धन लाभ को पुष्ट करता है।`;
        remediesEn = [
          'Face East while cooking to receive morning vitality and positive solar vibrations.',
          'Keep the burner clean and avoid placing drinking water dispensers directly next to the stove.'
        ];
        remediesHi = [
          'भोजन बनाते समय पूर्व दिशा की ओर मुंह रखें।',
          'गैस चूल्हे के ठीक बगल में पीने का पानी न रखें।'
        ];
      } else if (['NW', 'NNW', 'E'].includes(code)) {
        status = 'good';
        scoreContribution = 13.0;
        titleEn = 'Acceptable Kitchen Alignment';
        titleHi = 'स्वीकार्य रसोई स्थान';
        explanationEn = `Kitchen in ${info.nameEn} represents the secondary wind/air corner, which supports cooking without major friction.`;
        explanationHi = `${info.nameHi} में रसोई वायु तत्व से संचालित होती है, जो सामान्य रूप से अनुकूल मानी जाती है।`;
        remediesEn = [
          'Ensure good ventilation and exhaust around the cooking counter.',
          'Use warm, off-white or light pastel green accessories.'
        ];
        remediesHi = [
          'रसोई में स्वच्छ वायु संचार (एग्जॉस्ट) की अच्छी व्यवस्था रखें।',
          'रसोई की दीवारों व टाइल्स पर हल्के क्रीम या हल्के हरे रंग का प्रयोग करें।'
        ];
      } else {
        status = 'attention';
        scoreContribution = 6.5;
        titleEn = 'Water-Fire Interaction Detected';
        titleHi = 'जल एवं अग्नि का असंतुलन';
        explanationEn = `Kitchen in ${info.nameEn} places the fire stove in a water or stability zone, which can cause minor digestive sensitivity or frequent kitchen arguments.`;
        explanationHi = `${info.nameHi} में रसोई होने से जल और अग्नि तत्व आपस में टकराते हैं, जिससे कभी-कभी तनाव या स्वास्थ्य में उतार-चढ़ाव आ सकता है।`;
        remediesEn = [
          'Zero Demolition Remedy: Place a natural green marble or stone slab (approx. 2cm thick) directly under the gas stove to create an elemental barrier.',
          'Avoid black or blue granite countertops under the stove; cover with light ivory or wooden-toned heat-resistant mats.',
          'Face East while preparing meals to balance personal energy.'
        ];
        remediesHi = [
          'सरल उपाय: गैस चूल्हे के नीचे हरे रंग का संगमरमर (ग्रीन मार्बल) का एक स्लैब रख दें। यह जल-अग्नि टकराव को शांत करता है।',
          'चूल्हे के आसपास काले या गहरे नीले रंग से बचें; हल्के बादामी या क्रीम रंग का प्रयोग करें।',
          'खाना बनाते समय पूर्व दिशा की ओर मुंह रखें।'
        ];
      }
      break;
    }

    case 'bedroom': {
      if (['SW', 'SSW', 'S', 'WSW'].includes(code)) {
        status = 'good';
        scoreContribution = 16.6;
        titleEn = 'Supreme Earth Stability for Master Bedroom';
        titleHi = 'नैऋत्य/दक्षिण में श्रेष्ठ बेडरूम';
        explanationEn = `Master bedroom in ${info.nameEn} anchors the solid Earth element, providing profound restorative sleep, leadership clarity, and marital harmony.`;
        explanationHi = `${info.nameHi} में मास्टर बेडरूम पृथ्वी तत्व को मजबूत करता है। यह गहरी नींद, पारिवारिक स्थिरता और निर्णय क्षमता प्रदान करता है।`;
        remediesEn = [
          'Sleep with head towards South or East for optimal cardiovascular and mental rest.',
          'Use warm, earthy color tones (sandalwood cream, light brown, beige) in curtains and bed linens.'
        ];
        remediesHi = [
          'सोते समय सिर हमेशा दक्षिण या पूर्व दिशा की ओर रखें।',
          'कमरे में चंदन, बादामी या हल्के भूरे रंग के सुखद पर्दों का प्रयोग करें।'
        ];
      } else if (['W', 'NW', 'E'].includes(code)) {
        status = 'good';
        scoreContribution = 13.5;
        titleEn = 'Pleasant Restful Bedroom';
        titleHi = 'सुखद एवं शांत बेडरूम';
        explanationEn = `Master bedroom in ${info.nameEn} offers relaxed rest and good social rapport.`;
        explanationHi = `${info.nameHi} में बेडरूम शांति और सुकून प्रदान करता है।`;
        remediesEn = [
          'Ensure no mirrors directly reflect the sleeping bed.',
          'Keep the area under the bed clutter-free.'
        ];
        remediesHi = [
          'ध्यान रखें कि पलंग का प्रतिबिंब किसी शीशे में सीधा न दिखे।',
          'बिस्तर के नीचे पुराना कबाड़ या भारी सामान जमा न होने दें।'
        ];
      } else {
        status = 'attention';
        scoreContribution = 7.0;
        titleEn = 'Bedroom Needs Grounding';
        titleHi = 'बेडरूम को स्थिरता की आवश्यकता';
        explanationEn = `Master bedroom in ${info.nameEn} can cause an overactive mind at bedtime or frequent tossing and turning due to elevated air/fire vibrations.`;
        explanationHi = `${info.nameHi} में बेडरूम होने से रात में मन में बहुत विचार आते हैं या नींद में बार-बार खलल पड़ सकता है।`;
        remediesEn = [
          'Zero Demolition Remedy: Sleep strictly with your head towards South to tap into the Earth\'s natural geomagnetic balance.',
          'Place a pure natural Himalayan salt lamp or raw brass bowl on the nightstand.',
          'Use heavy earthy curtains (beige/camel) and avoid red or intense orange lighting in the room.'
        ];
        remediesHi = [
          'सरल उपाय: सोते समय अपना सिर अनिवार्य रूप से दक्षिण दिशा में रखें।',
          'बेड के पास एक छोटा हिमालयन सेंधा नमक का लैंप या पीतल की कटोरी रखें।',
          'कमरे में हल्के मिट्टी जैसे रंगों (बेज, चंदन) के पर्दे लगाएं और लाल रोशनी से बचें।'
        ];
      }
      break;
    }

    case 'toilet': {
      if (['SSW', 'WNW', 'ESE'].includes(code)) {
        status = 'good';
        scoreContribution = 16.6;
        titleEn = 'Perfect Classical Visarjan (Disposal) Zone';
        titleHi = 'उत्सर्जन के लिए सर्वोत्तम दिशा';
        explanationEn = `Toilet in ${info.nameEn} aligns with the classical Vedic zone of release and disposal, smoothly washing away negative waste without draining household wealth.`;
        explanationHi = `${info.nameHi} में टॉयलेट अपशिष्ट निष्कासन की आदर्श शास्त्रीय दिशा है। यह घर की समृद्धि को नुकसान पहुँचाए बिना नकारात्मकता को बाहर निकालता है।`;
        remediesEn = [
          'Keep the toilet lid closed when not in use.',
          'Maintain clean air flow and place a small sea salt bowl to absorb ambient moisture.'
        ];
        remediesHi = [
          'उपयोग के पश्चात टॉयलेट का ढक्कन बंद रखें।',
          'ताजी हवा के लिए वेंटिलेशन चालू रखें और एक कोने में कटोरी में नमक रखें।'
        ];
      } else if (['W', 'NW', 'S'].includes(code)) {
        status = 'good';
        scoreContribution = 12.0;
        titleEn = 'Manageable Bathroom Placement';
        titleHi = 'सामान्य टॉयलेट स्थान';
        explanationEn = `Toilet in ${info.nameEn} is in a neutral-to-manageable sector that requires only simple boundary discipline.`;
        explanationHi = `${info.nameHi} में टॉयलेट सामान्य क्षेत्र में है और हल्के नियमों से पूरी तरह संतुलित रहता है।`;
        remediesEn = [
          'Keep the bathroom door closed at all times.',
          'Use white or pale off-white tiles and floor mats.'
        ];
        remediesHi = [
          'टॉयलेट का दरवाजा हमेशा बंद रखें।',
          'सफेद या हल्के रंग के पायदान का प्रयोग करें।'
        ];
      } else {
        status = 'attention';
        scoreContribution = 5.0;
        titleEn = 'Toilet Placement Drains High Energy';
        titleHi = 'टॉयलेट से शुभ ऊर्जा का क्षय';
        explanationEn = `Toilet in ${info.nameEn} (especially near North/North-East or South-West) acts as a drainage funnel, which can slow down mental clarity or financial savings.`;
        explanationHi = `${info.nameHi} में टॉयलेट होने से घर की शुभ ऊर्जा या बचत में रुकावट महसूस हो सकती है।`;
        remediesEn = [
          'Zero Demolition Remedy: Place a 3-metal Zinc or Copper tape / wire along the boundary of the commode base to energetically quarantine the drain.',
          'Place a transparent glass bowl with unrefined sea salt in the corner (replace every 15 days).',
          'Fix a small 3-inch concave mirror or paste a neutral off-white wooden sheet on the exterior of the bathroom door.'
        ];
        remediesHi = [
          'सरल उपाय: बिना तोड़े, टॉयलेट कमोड के चारों ओर फर्श पर जिंक या तांबे की पट्टी/टेप लगा दें, जिससे यह ऊर्जा कट-ऑफ हो जाए।',
          'कांच की कटोरी में खड़ा सेंधा नमक रखें और हर 15 दिन में बदल दें।',
          'टॉयलेट का दरवाजा हमेशा बंद रखें और बाहर की ओर हल्के रंग का स्टिकर या छोटा दर्पण लगाएं।'
        ];
      }
      break;
    }

    case 'pooja': {
      if (['NE', 'NNE', 'N', 'ENE', 'E'].includes(code)) {
        status = 'good';
        scoreContribution = 16.6;
        titleEn = 'Divine Ishan (North-East) Sanctuary';
        titleHi = 'ईशान कोण में साक्षात देव स्थान';
        explanationEn = `Pooja / Mandir in ${info.nameEn} receives the highest cosmic bio-energy and pure morning light, fostering immense peace, sharp intuition, and family blessings.`;
        explanationHi = `${info.nameHi} में पूजा घर होने से घर में देवत्व, अद्भुत मानसिक शांति, बच्चों में एकाग्रता और सकारात्मक आशीर्वाद बना रहता है।`;
        remediesEn = [
          'Keep the mandir clean, lightweight, and clutter-free with an elevated wooden base.',
          'Face East or North while performing daily prayers or chanting.'
        ];
        remediesHi = [
          'मंदिर को लकड़ी की सुंदर चौकी पर थोड़ा ऊंचा और हमेशा स्वच्छ रखें।',
          'पूजा या ध्यान करते समय पूर्व या उत्तर दिशा की ओर मुख करें।'
        ];
      } else if (['W', 'NW'].includes(code)) {
        status = 'good';
        scoreContribution = 13.0;
        titleEn = 'Auspicious West Alignment';
        titleHi = 'शुभ पश्चिम संरेखण';
        explanationEn = `Pooja in ${info.nameEn} mirrors traditional classical temple deity orientations (facing East), providing serene devotion.`;
        explanationHi = `${info.nameHi} में मंदिर पारंपरिक मंदिरों की तरह देव-प्रतिमाओं को पूर्वोन्मुख रखता है, जो शुभ है।`;
        remediesEn = [
          'Use pure brass lamps and yellow or white flowers.',
          'Ensure the mandir is not sharing a common wall with any toilet.'
        ];
        remediesHi = [
          'पीतल के शुद्ध दीपकों का प्रयोग करें।',
          'सुनिश्चित करें कि मंदिर की दीवार टॉयलेट की दीवार से न जुड़ी हो।'
        ];
      } else {
        status = 'attention';
        scoreContribution = 6.0;
        titleEn = 'Mandir Needs Elevated Purity';
        titleHi = 'पूजा स्थल को अतिरिक्त शुद्धता की आवश्यकता';
        explanationEn = `Pooja room in ${info.nameEn} is in a heavy or conflicting zone, which may occasionally make spiritual focus feel distracted.`;
        explanationHi = `${info.nameHi} में पूजा स्थल होने से ध्यान एकाग्र करने में कभी-कभी कठिनाई महसूस हो सकती है।`;
        remediesEn = [
          'Zero Demolition Remedy: Mount the deities on a solid Teakwood or pure Sheesham wood platform raised at least 2 feet above the floor.',
          'Keep a small copper vessel filled with clean Gangajal and fresh basil (Tulsi) leaves in the North-East corner of the mandir.',
          'Face East or North while praying, regardless of which wall the shelf is mounted on.'
        ];
        remediesHi = [
          'सरल उपाय: मंदिर को फर्श से कम से कम 2 फीट ऊपर एक मजबूत लकड़ी के आसन पर स्थापित करें।',
          'मंदिर के उत्तर-पूर्व कोने में तांबे के लोटे में स्वच्छ जल और तुलसी पत्ता रखें।',
          'पूजा करते समय अपना मुख पूर्व या उत्तर की ओर रखें।'
        ];
      }
      break;
    }

    case 'children': {
      if (['NW', 'W', 'E', 'N', 'ENE'].includes(code)) {
        status = 'good';
        scoreContribution = 16.6;
        titleEn = 'Vibrant Intellect & Refreshing Hospitality';
        titleHi = 'उत्तम बौद्धिक विकास एवं सुखद कक्ष';
        explanationEn = `Children / Guest room in ${info.nameEn} supports active intellect, focused study habits, and joyful hospitality without lingering stagnation.`;
        explanationHi = `${info.nameHi} में यह कमरा बच्चों में एकाग्रता, पढ़ाई में रुचि और मेहमानों के लिए सुखद वातावरण तैयार करता है।`;
        remediesEn = [
          'Arrange the study desk so that students face North or East while studying.',
          'Use light green, sky blue, or cream pastel wall paints.'
        ];
        remediesHi = [
          'स्टडी टेबल को इस प्रकार रखें कि पढ़ते समय बच्चे का मुख उत्तर या पूर्व दिशा में रहे।',
          'कमरे में हल्का हरा, आसमानी या चंदन क्रीम रंग रखें।'
        ];
      } else {
        status = 'attention';
        scoreContribution = 8.0;
        titleEn = 'Room Concentration Needs Optimization';
        titleHi = 'एकाग्रता में सुधार की आवश्यकता';
        explanationEn = `Children/Guest room in ${info.nameEn} can sometimes cause restlessness, lethargy in finishing homework, or excessive guest stays.`;
        explanationHi = `${info.nameHi} में यह कमरा होने से पढ़ाई में आलस्य या बार-बार ध्यान भटकने की संभावना रहती है।`;
        remediesEn = [
          'Zero Demolition Remedy: Orient the study desk strictly facing East or North; place a small Brass crystal pyramid on the study desk.',
          'Keep the center of the room open and light.',
          'Use warm, cheerful lighting and avoid heavy dark furniture.'
        ];
        remediesHi = [
          'सरल उपाय: स्टडी टेबल को पूर्व या उत्तर मुखी करें और टेबल पर एक छोटा क्रिस्टल पिरामिड रखें।',
          'कमरे के बीच के स्थान को खाली और हल्का रखें।',
          'कमरे में पर्याप्त व सुखद प्रकाश रखें और भारी काले फर्नीचर से बचें।'
        ];
      }
      break;
    }
  }

  return {
    roomId,
    roomNameEn: room.nameEn,
    roomNameHi: room.nameHi,
    directionCode: code,
    directionNameEn: info.nameEn,
    directionNameHi: info.nameHi,
    degrees,
    status,
    scoreContribution,
    titleEn,
    titleHi,
    explanationEn,
    explanationHi,
    remediesEn,
    remediesHi
  };
}

export interface VastuReportResult {
  overallScore: number;
  gradeEn: string;
  gradeHi: string;
  summaryEn: string;
  summaryHi: string;
  goodItems: RoomEvaluation[];
  attentionItems: RoomEvaluation[];
  totalRoomsMapped: number;
}

export function generateVastuReport(recordedRooms: Record<RoomId, number>): VastuReportResult {
  const roomIds = Object.keys(recordedRooms) as RoomId[];
  const evaluations: RoomEvaluation[] = [];

  for (const roomId of roomIds) {
    const deg = recordedRooms[roomId];
    if (deg !== undefined && deg !== null) {
      evaluations.push(evaluateRoom(roomId, deg));
    }
  }

  if (evaluations.length === 0) {
    return {
      overallScore: 75,
      gradeEn: 'Neutral Baseline',
      gradeHi: 'प्रारंभिक आधार',
      summaryEn: 'Please map at least one or two rooms to see your accurate home Vastu score.',
      summaryHi: 'कृपया अपने घर का सही वास्तु स्कोर देखने के लिए कम से कम 1-2 कमरे दर्ज करें।',
      goodItems: [],
      attentionItems: [],
      totalRoomsMapped: 0
    };
  }

  // Calculate proportional score out of 100 based on recorded rooms
  const totalScorePoints = evaluations.reduce((sum, item) => sum + item.scoreContribution, 0);
  const maxPossible = evaluations.length * 16.6;
  let overallScore = Math.round((totalScorePoints / maxPossible) * 100);
  overallScore = Math.max(35, Math.min(98, overallScore));

  const goodItems = evaluations.filter(e => e.status === 'good');
  const attentionItems = evaluations.filter(e => e.status === 'attention');

  let gradeEn = 'Harmonious Space';
  let gradeHi = 'संतुलित एवं शुभ गृह';
  let summaryEn = 'Your home possesses strong natural energy alignment with a few practical touch-ups.';
  let summaryHi = 'आपके घर में प्राकृतिक ऊर्जा का अच्छा प्रवाह है, हल्के व्यावहारिक उपायों से यह और भी श्रेष्ठ हो जाएगा।';

  if (overallScore >= 85) {
    gradeEn = 'Exemplary Vastu Harmony';
    gradeHi = 'अति-उत्कृष्ट वास्तु संरेखण';
    summaryEn = 'Superb spatial alignment! The primary energy vectors are in strong resonance with natural elements.';
    summaryHi = 'अद्भुत ऊर्जा संरेखण! मुख्य कमरे प्राकृतिक तत्वों के साथ पूर्ण सामंजस्य में हैं।';
  } else if (overallScore >= 70) {
    gradeEn = 'Good Vastu Balance';
    gradeHi = 'शुभ एवं संतुलित वास्तु';
    summaryEn = 'Your home holds great potential with several positive rooms. Follow the simple zero-demolition remedies below for complete harmony.';
    summaryHi = 'घर की नींव मजबूत और शुभ है। कुछ कमरों में नीचे दिए गए सरल बिना-तोड़फोड़ उपायों को अपनाकर पूर्ण समृद्धि पाएं।';
  } else {
    gradeEn = 'Moderate Balance (Easily Correctable)';
    gradeHi = 'मध्यम संतुलन (सरल सुधार योग्य)';
    summaryEn = 'A few elemental clashes were detected. There is zero need to panic or break any walls — apply the practical color and metallic strip remedies below.';
    summaryHi = 'कुछ कमरों में तत्वीय असंतुलन है। किसी भी प्रकार की तोड़फोड़ या चिंता की कोई आवश्यकता नहीं है — केवल रंग और धातु पट्टी के सरल उपायों से इसे संतुलित करें।';
  }

  return {
    overallScore,
    gradeEn,
    gradeHi,
    summaryEn,
    summaryHi,
    goodItems,
    attentionItems,
    totalRoomsMapped: evaluations.length
  };
}
