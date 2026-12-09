import type { PanchtatvaElement } from './vastuCatalog12';

export type PlotShape = 'regular' | 'irregular' | 'triangular' | 'circular';
export type IrregularCorner = 'NE' | 'SE' | 'SW' | 'NW';
export type IrregularMode = 'cut' | 'extended';

export interface PlotGeometryInput {
  shape: PlotShape;
  lengthFt?: number;
  widthFt?: number;
  irregularCorner?: IrregularCorner;
  irregularMode?: IrregularMode;
}

export interface ZoneGeometryMetric {
  code: string;
  nameEn: string;
  nameHi: string;
  degreeStart: number;
  degreeEnd: number;
  centerDeg: number;
  element: PanchtatvaElement;
  ratio: number; // 1.0 = balanced, <0.88 = deficient, >1.12 = extended
  geometryStatus: 'deficient' | 'balanced' | 'extended';
}

export interface PlotGeometryAnalysis {
  shape: PlotShape;
  shapeLabelEn: string;
  shapeLabelHi: string;
  lengthFt: number;
  widthFt: number;
  isEstimatedDimensions: boolean;
  areaSqFt: number;
  aspectRatio: number;
  perimeterFt: number;
  effectiveRadiusFt: number;
  centroidPct: { x: number; y: number };
  centroidOffsetPct: { dx: number; dy: number };
  polygonPoints: { x: number; y: number }[];
  zoneMetrics: ZoneGeometryMetric[];
  deficientZones: string[];
  extendedZones: string[];
  summaryEn: string;
  summaryHi: string;
}

export const ZONES_16_META: {
  code: string;
  nameEn: string;
  nameHi: string;
  element: PanchtatvaElement;
  centerDeg: number;
  attributeEn: string;
  attributeHi: string;
  idealUseEn: string;
  idealUseHi: string;
}[] = [
  {
    code: 'N',
    nameEn: 'North (Kubera)',
    nameHi: 'उत्तर (कुबेर)',
    element: 'Water',
    centerDeg: 0,
    attributeEn: 'Governs new opportunities, career momentum, and liquid wealth inflow.',
    attributeHi: 'नए अवसरों, करियर गति और धन आगमन का प्रमुख क्षेत्र।',
    idealUseEn: 'Main entrance (N3/N4), living room, study desk, or clean open circulation.',
    idealUseHi: 'मुख्य द्वार (N3/N4), बैठक कक्ष, अध्ययन डेस्क या स्वच्छ खुला स्थान।'
  },
  {
    code: 'NNE',
    nameEn: 'North-North-East',
    nameHi: 'उत्तर-उत्तर-पूर्व (NNE)',
    element: 'Water',
    centerDeg: 22.5,
    attributeEn: 'Supports physical immunity, healing recovery, and vitality.',
    attributeHi: 'रोग-प्रतिरोधक क्षमता, स्वास्थ्य लाभ और जीवनी शक्ति का क्षेत्र।',
    idealUseEn: 'Health remedies storage, calm healing nook, or pure drinking water.',
    idealUseHi: 'स्वास्थ्य संबंधी औषधि, शांत विश्राम स्थान या शुद्ध पेयजल।'
  },
  {
    code: 'NE',
    nameEn: 'North-East (Ishanya)',
    nameHi: 'ईशान कोण (NE)',
    element: 'Water',
    centerDeg: 45,
    attributeEn: 'Sacred zone of mental clarity, wisdom, foresight, and pure Prana.',
    attributeHi: 'मानसिक स्पष्टता, विवेक, दूरदर्शिता और शुद्ध प्राण ऊर्जा का पवित्र क्षेत्र।',
    idealUseEn: 'Meditation sanctuary, pooja room, underground water source, open light.',
    idealUseHi: 'ध्यान कक्ष, पूजा स्थान, भूमिगत जल स्रोत और भरपूर प्राकृतिक प्रकाश।'
  },
  {
    code: 'ENE',
    nameEn: 'East-North-East',
    nameHi: 'पूर्व-उत्तर-पूर्व (ENE)',
    element: 'Air',
    centerDeg: 67.5,
    attributeEn: 'Radiates freshness, cheerfulness, vitality, and social warmth.',
    attributeHi: 'ताजगी, प्रसन्नता, उत्साह और सकारात्मक सामाजिक ऊर्जा का क्षेत्र।',
    idealUseEn: 'Family lounge, indoor greenery, morning exercise, or reception.',
    idealUseHi: 'पारिवारिक बैठक, हरियाली, प्रातःकालीन योग या स्वागत कक्ष।'
  },
  {
    code: 'E',
    nameEn: 'East (Indra)',
    nameHi: 'पूर्व (इंद्र)',
    element: 'Air',
    centerDeg: 90,
    attributeEn: 'Governs social connectivity, public recognition, and institutional support.',
    attributeHi: 'सामाजिक संपर्क, मान-सम्मान और प्रशासनिक सहयोग का क्षेत्र।',
    idealUseEn: 'Main entrance (E3/E4), drawing room, morning sunlight windows.',
    idealUseHi: 'मुख्य द्वार (E3/E4), ड्राइंग रूम और प्रातःकालीन सूर्य प्रकाश वाली खिड़कियां।'
  },
  {
    code: 'ESE',
    nameEn: 'East-South-East',
    nameHi: 'पूर्व-दक्षिण-पूर्व (ESE)',
    element: 'Air',
    centerDeg: 112.5,
    attributeEn: 'Represents mental churning, analytical thought, and transformative processing.',
    attributeHi: 'गहन चिंतन, विश्लेषण और मंथन की ऊर्जा से जुड़ा क्षेत्र।',
    idealUseEn: 'Churning/utility room, washing machine, or analytical work desk.',
    idealUseHi: 'यूटिलिटी क्षेत्र, वॉशिंग मशीन या विश्लेषणात्मक कार्य।'
  },
  {
    code: 'SE',
    nameEn: 'South-East (Agneya)',
    nameHi: 'आग्नेय कोण (SE)',
    element: 'Fire',
    centerDeg: 135,
    attributeEn: 'Seat of Agni governing liquid cash flow, security, and operational drive.',
    attributeHi: 'अग्नि तत्व का मुख्य केंद्र — नकदी प्रवाह, सुरक्षा और कार्यशक्ति का आधार।',
    idealUseEn: 'Kitchen gas stove, electrical panel, inverter, or power equipment.',
    idealUseHi: 'रसोई गैस चूल्हा, इलेक्ट्रिकल पैनल, इन्वर्टर या ऊर्जा उपकरण।'
  },
  {
    code: 'SSE',
    nameEn: 'South-South-East',
    nameHi: 'दक्षिण-दक्षिण-पूर्व (SSE)',
    element: 'Fire',
    centerDeg: 157.5,
    attributeEn: 'Channels physical stamina, courage, confidence, and decisive power.',
    attributeHi: 'शारीरिक शक्ति, साहस, आत्मविश्वास और निर्णय क्षमता का क्षेत्र।',
    idealUseEn: 'Exercise area, active workstation, or dynamic execution zone.',
    idealUseHi: 'व्यायाम स्थान, सक्रिय कार्यक्षेत्र या ऊर्जावान गतिविधि कक्ष।'
  },
  {
    code: 'S',
    nameEn: 'South (Yama)',
    nameHi: 'दक्षिण (यम)',
    element: 'Fire',
    centerDeg: 180,
    attributeEn: 'Governs fame, relaxation, sound sleep, and steady authority.',
    attributeHi: 'यश-कीर्ति, गहन विश्राम, शांति और सुदृढ़ प्रतिष्ठा का क्षेत्र।',
    idealUseEn: 'Bedroom, main entrance (S3/S4), dining, or executive seating.',
    idealUseHi: 'शयनकक्ष, मुख्य द्वार (S3/S4), डाइनिंग या वरिष्ठ कार्य स्थान।'
  },
  {
    code: 'SSW',
    nameEn: 'South-South-West',
    nameHi: 'दक्षिण-दक्षिण-पश्चिम (SSW)',
    element: 'Earth',
    centerDeg: 202.5,
    attributeEn: 'Natural disposal and release zone clearing stagnant or waste matter.',
    attributeHi: 'विसर्जन व अनावश्यक बोझ को मुक्त करने का प्राकृतिक क्षेत्र।',
    idealUseEn: 'Toilet/washroom, dustbin, or non-essential scrap clearance.',
    idealUseHi: 'शौचालय, डस्टबिन या अनुपयोगी वस्तुओं के निकास हेतु उपयुक्त।'
  },
  {
    code: 'SW',
    nameEn: 'South-West (Nairutya)',
    nameHi: 'नैऋत्य कोण (SW)',
    element: 'Earth',
    centerDeg: 225,
    attributeEn: 'Anchor of stability, skill mastery, family bonding, and asset protection.',
    attributeHi: 'स्थिरता, कार्य-कौशल, पारिवारिक संबंध और संपत्ति सुरक्षा का आधार।',
    idealUseEn: 'Master bedroom, family photos, senior head office, heavy storage.',
    idealUseHi: 'मुख्य शयनकक्ष, पारिवारिक चित्र, प्रमुख कार्यालय या भारी अलमारी।'
  },
  {
    code: 'WSW',
    nameEn: 'West-South-West',
    nameHi: 'पश्चिम-दक्षिण-पश्चिम (WSW)',
    element: 'Space',
    centerDeg: 247.5,
    attributeEn: 'Governs education, deep learning, knowledge retention, and savings.',
    attributeHi: 'शिक्षा, गहन अध्ययन, ज्ञान संचय और बचत का प्रमुख क्षेत्र।',
    idealUseEn: 'Study room, library bookshelf, financial locker/savings cabinet.',
    idealUseHi: 'अध्ययन कक्ष, पुस्तकालय, तिजोरी या बचत दस्तावेज़।'
  },
  {
    code: 'W',
    nameEn: 'West (Varuna)',
    nameHi: 'पश्चिम (वरुण)',
    element: 'Space',
    centerDeg: 270,
    attributeEn: 'Zone of manifestation, steady profits, and fulfillment of ambitions.',
    attributeHi: 'लाभ प्राप्ति, कार्य सिद्धि और महत्वाकांक्षाओं की पूर्ति का क्षेत्र।',
    idealUseEn: 'Main entrance (W3/W4), dining room, study, or accounts desk.',
    idealUseHi: 'मुख्य द्वार (W3/W4), भोजन कक्ष, अध्ययन या लेखा विभाग।'
  },
  {
    code: 'WNW',
    nameEn: 'West-North-West',
    nameHi: 'पश्चिम-उत्तर-पश्चिम (WNW)',
    element: 'Space',
    centerDeg: 292.5,
    attributeEn: 'Facilitates emotional release, detoxification, and mental unloading.',
    attributeHi: 'मानसिक तनाव मुक्ति और भावनात्मक शुद्धि का सहायक क्षेत्र।',
    idealUseEn: 'Washroom, laundry utility, or short guest relaxation.',
    idealUseHi: 'स्नानघर, लॉन्ड्री या अल्पकालिक विश्राम स्थान।'
  },
  {
    code: 'NW',
    nameEn: 'North-West (Vayu)',
    nameHi: 'वायव्य कोण (NW)',
    element: 'Space',
    centerDeg: 315,
    attributeEn: 'Attracts helpful people, banking/vendor support, and smooth mobility.',
    attributeHi: 'सहायक लोगों का सहयोग, बैंकिंग सहायता और गतिशीलता का क्षेत्र।',
    idealUseEn: 'Guest bedroom, finished goods dispatch, vehicle parking.',
    idealUseHi: 'अतिथि कक्ष, तैयार माल प्रेषण या वाहन पार्किंग।'
  },
  {
    code: 'NNW',
    nameEn: 'North-North-West',
    nameHi: 'उत्तर-उत्तर-पश्चिम (NNW)',
    element: 'Water',
    centerDeg: 337.5,
    attributeEn: 'Harmonizes interpersonal attraction, charisma, and relational warmth.',
    attributeHi: 'आकर्षण, मधुर संवाद और संबंधों में सामंजस्य का क्षेत्र।',
    idealUseEn: 'Couple lounge, client welcoming corner, or creative showcase.',
    idealUseHi: 'संवाद कक्ष, स्वागत कॉर्नर या रचनात्मक प्रदर्शनी स्थान।'
  }
];

function computePolygonAreaAndCentroid(pts: { x: number; y: number }[]): {
  area: number;
  cx: number;
  cy: number;
} {
  let twiceArea = 0;
  let cxSum = 0;
  let cySum = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % n];
    const cross = p0.x * p1.y - p1.x * p0.y;
    twiceArea += cross;
    cxSum += (p0.x + p1.x) * cross;
    cySum += (p0.y + p1.y) * cross;
  }
  const area = Math.abs(twiceArea) / 2;
  if (Math.abs(twiceArea) < 1e-6) {
    const avgX = pts.reduce((s, p) => s + p.x, 0) / n;
    const avgY = pts.reduce((s, p) => s + p.y, 0) / n;
    return { area: 0, cx: avgX, cy: avgY };
  }
  return {
    area,
    cx: cxSum / (3 * twiceArea),
    cy: cySum / (3 * twiceArea)
  };
}

function pointInPolygon(x: number, y: number, poly: { x: number; y: number }[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function buildShapePolygon(
  shape: PlotShape,
  corner: IrregularCorner,
  mode: IrregularMode
): { x: number; y: number }[] {
  if (shape === 'regular') {
    return [
      { x: 10, y: 10 },
      { x: 90, y: 10 },
      { x: 90, y: 90 },
      { x: 10, y: 90 }
    ];
  }

  if (shape === 'triangular') {
    return [
      { x: 50, y: 8 },
      { x: 92, y: 90 },
      { x: 8, y: 90 }
    ];
  }

  if (shape === 'circular') {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      pts.push({ x: 50 + 40 * Math.cos(a), y: 50 + 40 * Math.sin(a) });
    }
    return pts;
  }

  // Irregular L-shape (Cut or Extended quadrant corner)
  if (mode === 'cut') {
    switch (corner) {
      case 'NE':
        return [
          { x: 10, y: 10 },
          { x: 56, y: 10 },
          { x: 56, y: 42 },
          { x: 90, y: 42 },
          { x: 90, y: 90 },
          { x: 10, y: 90 }
        ];
      case 'SE':
        return [
          { x: 10, y: 10 },
          { x: 90, y: 10 },
          { x: 90, y: 58 },
          { x: 56, y: 58 },
          { x: 56, y: 90 },
          { x: 10, y: 90 }
        ];
      case 'SW':
        return [
          { x: 10, y: 10 },
          { x: 90, y: 10 },
          { x: 90, y: 90 },
          { x: 44, y: 90 },
          { x: 44, y: 58 },
          { x: 10, y: 58 }
        ];
      case 'NW':
        return [
          { x: 44, y: 10 },
          { x: 90, y: 10 },
          { x: 90, y: 90 },
          { x: 10, y: 90 },
          { x: 10, y: 42 },
          { x: 44, y: 42 }
        ];
    }
  }

  // Extended L-shape (projected wing at chosen corner)
  switch (corner) {
    case 'NE':
      return [
        { x: 15, y: 26 },
        { x: 58, y: 26 },
        { x: 58, y: 6 },
        { x: 94, y: 6 },
        { x: 94, y: 88 },
        { x: 15, y: 88 }
      ];
    case 'SE':
      return [
        { x: 15, y: 12 },
        { x: 94, y: 12 },
        { x: 94, y: 94 },
        { x: 58, y: 94 },
        { x: 58, y: 74 },
        { x: 15, y: 74 }
      ];
    case 'SW':
      return [
        { x: 6, y: 12 },
        { x: 85, y: 12 },
        { x: 85, y: 74 },
        { x: 42, y: 74 },
        { x: 42, y: 94 },
        { x: 6, y: 94 }
      ];
    case 'NW':
      return [
        { x: 6, y: 6 },
        { x: 42, y: 6 },
        { x: 42, y: 26 },
        { x: 85, y: 26 },
        { x: 85, y: 88 },
        { x: 6, y: 88 }
      ];
  }
}

export function analyzePlotGeometry(input: PlotGeometryInput): PlotGeometryAnalysis {
  const hasLen = typeof input.lengthFt === 'number' && Number.isFinite(input.lengthFt) && input.lengthFt > 0;
  const hasWid = typeof input.widthFt === 'number' && Number.isFinite(input.widthFt) && input.widthFt > 0;
  const isEstimatedDimensions = !hasLen || !hasWid;

  const lengthFt = hasLen ? Math.max(8, Math.min(500, input.lengthFt!)) : 40;
  const widthFt = hasWid ? Math.max(8, Math.min(500, input.widthFt!)) : 30;
  const corner: IrregularCorner = input.irregularCorner || 'NE';
  const mode: IrregularMode = input.irregularMode || 'cut';

  const polygonPoints = buildShapePolygon(input.shape, corner, mode);
  const { area: normArea, cx, cy } = computePolygonAreaAndCentroid(polygonPoints);

  // Sample 16-zone area distribution around centroid using a fine 60x60 grid inside [0,100]^2
  const zoneCounts = new Array(16).fill(0);
  let totalSamples = 0;

  if (input.shape === 'circular') {
    for (let i = 0; i < 16; i++) zoneCounts[i] = 100;
    totalSamples = 1600;
  } else {
    const scaleX = widthFt >= lengthFt ? 1 : widthFt / lengthFt;
    const scaleY = lengthFt >= widthFt ? 1 : lengthFt / widthFt;
    for (let gx = 2; gx <= 98; gx += 1.5) {
      for (let gy = 2; gy <= 98; gy += 1.5) {
        if (pointInPolygon(gx, gy, polygonPoints)) {
          const dx = (gx - cx) * scaleX;
          const dy = (gy - cy) * scaleY;
          if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) continue;
          const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
          const zIdx = Math.floor(((deg + 11.25) % 360) / 22.5) % 16;
          zoneCounts[zIdx] += 1;
          totalSamples += 1;
        }
      }
    }
  }

  const avgPerZone = totalSamples > 0 ? totalSamples / 16 : 1;
  const zoneMetrics: ZoneGeometryMetric[] = ZONES_16_META.map((z, idx) => {
    const rawRatio = input.shape === 'circular' ? 1 : zoneCounts[idx] / avgPerZone;
    const ratio = Math.round(rawRatio * 100) / 100;
    const geometryStatus: 'deficient' | 'balanced' | 'extended' =
      ratio < 0.86 ? 'deficient' : ratio > 1.14 ? 'extended' : 'balanced';

    const degreeStart = ((z.centerDeg - 11.25) + 360) % 360;
    const degreeEnd = (z.centerDeg + 11.25) % 360;

    return {
      code: z.code,
      nameEn: z.nameEn,
      nameHi: z.nameHi,
      degreeStart,
      degreeEnd,
      centerDeg: z.centerDeg,
      element: z.element,
      ratio,
      geometryStatus
    };
  });

  const deficientZones = zoneMetrics.filter((m) => m.geometryStatus === 'deficient').map((m) => m.code);
  const extendedZones = zoneMetrics.filter((m) => m.geometryStatus === 'extended').map((m) => m.code);

  const rawRectArea = lengthFt * widthFt;
  const areaFactor = input.shape === 'regular' ? 1 : normArea / (80 * 80);
  const areaSqFt = Math.round(rawRectArea * areaFactor);
  const aspectRatio = Math.round((Math.max(lengthFt, widthFt) / Math.min(lengthFt, widthFt)) * 100) / 100;
  const perimeterFt =
    input.shape === 'circular'
      ? Math.round(Math.PI * ((lengthFt + widthFt) / 2) * 10) / 10
      : input.shape === 'triangular'
      ? Math.round((widthFt + 2 * Math.hypot(widthFt / 2, lengthFt)) * 10) / 10
      : Math.round(2 * (lengthFt + widthFt) * 10) / 10;

  const effectiveRadiusFt = Math.max(6, Math.min(lengthFt, widthFt) / 2);

  const shapeLabelMap: Record<PlotShape, { en: string; hi: string }> = {
    regular: { en: 'Regular (Rectangle / Square)', hi: 'नियमित (आयताकार / वर्गाकार)' },
    irregular: {
      en: `Irregular / L-Shape (${corner} ${mode === 'cut' ? 'Cut' : 'Extended'})`,
      hi: `अनियमित / L-आकार (${corner} ${mode === 'cut' ? 'कटा हुआ' : 'बढ़ा हुआ'})`
    },
    triangular: { en: 'Triangular Plot', hi: 'त्रिभुजाकार भूखंड' },
    circular: { en: 'Circular / Oval Plot', hi: 'गोलाकार / अंडाकार भूखंड' }
  };

  let summaryEn = '';
  let summaryHi = '';
  const dimNoteEn = isEstimatedDimensions
    ? `Estimated using standard 30 × 40 ft proportions (${areaSqFt} sq.ft).`
    : `Exact dimensions ${lengthFt} × ${widthFt} ft (${areaSqFt} sq.ft, ratio 1:${aspectRatio}).`;
  const dimNoteHi = isEstimatedDimensions
    ? `अनुमानित मानक अनुपात 30 × 40 फीट (${areaSqFt} वर्ग फीट) के आधार पर गणना।`
    : `सटीक माप ${lengthFt} × ${widthFt} फीट (${areaSqFt} वर्ग फीट, अनुपात 1:${aspectRatio})।`;

  if (input.shape === 'circular') {
    summaryEn = `${dimNoteEn} Radially balanced geometry around the central Brahmasthan with uniform 16-zone harmonic symmetry.`;
    summaryHi = `${dimNoteHi} केंद्रीय ब्रह्मस्थान के चारों ओर सभी 16 दिशाओं में गोलाकार व सममित ऊर्जा संतुलन है।`;
  } else if (input.shape === 'regular') {
    summaryEn =
      aspectRatio <= 2
        ? `${dimNoteEn} Balanced 4-corner Vedic Vastu Purusha Mandala geometry with centered Brahmasthan.`
        : `${dimNoteEn} Elongated rectangular aspect ratio (1:${aspectRatio}); mild directional weighting applied across narrow sectors.`;
    summaryHi =
      aspectRatio <= 2
        ? `${dimNoteHi} चारों कोनों और केंद्रीय ब्रह्मस्थान के साथ संतुलित वास्तु पुरुष मंडल ज्यामिति।`
        : `${dimNoteHi} लंबाई-चौड़ाई का अनुपात (1:${aspectRatio}) कुछ अधिक है; संकीर्ण दिशाओं में हल्का भार समायोजन किया गया है।`;
  } else {
    summaryEn = `${dimNoteEn} Brahmasthan centroid shifted (${Math.round(cx - 50)}%, ${Math.round(cy - 50)}%). Deficient zones: ${deficientZones.join(', ') || 'None'}; Extended zones: ${extendedZones.join(', ') || 'None'}.`;
    summaryHi = `${dimNoteHi} ब्रह्मस्थान केंद्र (${Math.round(cx - 50)}%, ${Math.round(cy - 50)}%) पर विस्थापित है। न्यून (कटे) क्षेत्र: ${deficientZones.join(', ') || 'कोई नहीं'}; बढ़े हुए क्षेत्र: ${extendedZones.join(', ') || 'कोई नहीं'}।`;
  }

  return {
    shape: input.shape,
    shapeLabelEn: shapeLabelMap[input.shape].en,
    shapeLabelHi: shapeLabelMap[input.shape].hi,
    lengthFt,
    widthFt,
    isEstimatedDimensions,
    areaSqFt,
    aspectRatio,
    perimeterFt,
    effectiveRadiusFt,
    centroidPct: { x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10 },
    centroidOffsetPct: {
      dx: Math.round((cx - 50) * 10) / 10,
      dy: Math.round((cy - 50) * 10) / 10
    },
    polygonPoints,
    zoneMetrics,
    deficientZones,
    extendedZones,
    summaryEn,
    summaryHi
  };
}

export interface EntrancePadaOverlapItem {
  code: string;
  devtaName: string;
  devtaNameHi: string;
  quadrant: 'North' | 'East' | 'South' | 'West';
  degreeRange: string;
  isBeneficial: boolean;
  overlapDeg: number;
  overlapPercent: number;
  characteristicsEn: string;
  characteristicsHi: string;
  effectEn: string;
  effectHi: string;
}

export interface EntranceGeometryResult {
  centerDeg: number;
  doorWidthFt: number;
  effectiveRadiusFt: number;
  angularSpanDeg: number;
  startDeg: number;
  endDeg: number;
  beneficialOverlapPct: number;
  imbalancedOverlapPct: number;
  status: 'balanced' | 'needs_attention' | 'defect';
  padas: EntrancePadaOverlapItem[];
}

export function computeEntranceArcSpanDeg(doorWidthFt: number, radiusFt: number): number {
  const safeWidth = Math.max(1.5, Math.min(30, doorWidthFt));
  const safeRadius = Math.max(6, radiusFt);
  const spanRad = 2 * Math.atan(safeWidth / 2 / safeRadius);
  return Math.max(4, Math.min(45, (spanRad * 180) / Math.PI));
}

export function calculateEntrancePadaOverlapFromList(
  centerDeg: number,
  doorWidthFt: number,
  effectiveRadiusFt: number,
  padaCatalog: {
    code: string;
    devta: string;
    devtaHi: string;
    quadrant: 'North' | 'East' | 'South' | 'West';
    degreeRange: string;
    isBeneficial: boolean;
    characteristicsEn: string;
    characteristicsHi: string;
    effectEn: string;
    effectHi: string;
  }[]
): EntranceGeometryResult {
  const normCenter = ((centerDeg % 360) + 360) % 360;
  const angularSpanDeg = computeEntranceArcSpanDeg(doorWidthFt, effectiveRadiusFt);
  const halfSpan = angularSpanDeg / 2;
  const rawStart = normCenter - halfSpan;
  const rawEnd = normCenter + halfSpan;

  const overlaps: { idx: number; deg: number }[] = [];

  for (let i = 0; i < 32; i++) {
    const pStart = i * 11.25;
    const pEnd = (i + 1) * 11.25;
    // Test across [-360, 0, +360] shifts to handle 360°/0° wrap cleanly
    let totalOverlap = 0;
    for (const shift of [-360, 0, 360]) {
      const a0 = rawStart + shift;
      const a1 = rawEnd + shift;
      const lo = Math.max(a0, pStart);
      const hi = Math.min(a1, pEnd);
      if (hi > lo + 0.05) {
        totalOverlap += hi - lo;
      }
    }
    if (totalOverlap > 0.05) {
      overlaps.push({ idx: i, deg: totalOverlap });
    }
  }

  if (overlaps.length === 0) {
    const fallbackIdx = Math.floor(normCenter / 11.25) % 32;
    overlaps.push({ idx: fallbackIdx, deg: angularSpanDeg });
  }

  const totalDeg = overlaps.reduce((s, o) => s + o.deg, 0);
  // Sort by overlap descending, keeping highest overlap primary, or preserve clockwise arc order
  let runningPct = 0;
  const padas: EntrancePadaOverlapItem[] = overlaps.map((o, idx) => {
    const p = padaCatalog[o.idx];
    const pct =
      idx === overlaps.length - 1
        ? Math.round((100 - runningPct) * 10) / 10
        : Math.round((o.deg / totalDeg) * 1000) / 10;
    runningPct += pct;
    return {
      code: p.code,
      devtaName: p.devta,
      devtaNameHi: p.devtaHi,
      quadrant: p.quadrant,
      degreeRange: p.degreeRange,
      isBeneficial: p.isBeneficial,
      overlapDeg: Math.round(o.deg * 100) / 100,
      overlapPercent: Math.max(0.1, pct),
      characteristicsEn: p.characteristicsEn,
      characteristicsHi: p.characteristicsHi,
      effectEn: p.effectEn,
      effectHi: p.effectHi
    };
  });

  const beneficialOverlapPct = Math.round(
    padas.filter((p) => p.isBeneficial).reduce((s, p) => s + p.overlapPercent, 0) * 10
  ) / 10;
  const imbalancedOverlapPct = Math.round((100 - beneficialOverlapPct) * 10) / 10;

  const status: 'balanced' | 'needs_attention' | 'defect' =
    beneficialOverlapPct >= 80 ? 'balanced' : beneficialOverlapPct > 0 ? 'needs_attention' : 'defect';

  return {
    centerDeg: Math.round(normCenter * 10) / 10,
    doorWidthFt,
    effectiveRadiusFt: Math.round(effectiveRadiusFt * 10) / 10,
    angularSpanDeg: Math.round(angularSpanDeg * 100) / 100,
    startDeg: Math.round((((rawStart % 360) + 360) % 360) * 10) / 10,
    endDeg: Math.round((((rawEnd % 360) + 360) % 360) * 10) / 10,
    beneficialOverlapPct,
    imbalancedOverlapPct,
    status,
    padas
  };
}
