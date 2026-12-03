import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Camera,
  CameraOff,
  CheckCircle2,
  Compass,
  Flame,
  Info,
  Lightbulb,
  Radio,
  ShieldAlert,
  Sparkles,
  Sun,
  Waves
} from 'lucide-react';
import { Language } from '../../types';
import {
  get16Direction,
  PanchtatvaElement,
  TagItemMeta,
  ZoneEnergyReading
} from '../../data/comprehensiveVastuEngine';

interface VastuEnergyAuraScannerProps {
  currentLang: Language;
  activeHeading: number;
  modeItems: TagItemMeta[];
  capturedReadings: Partial<Record<string, ZoneEnergyReading>>;
  onCaptureZoneEnergy: (itemId: string, reading: ZoneEnergyReading) => void;
}

const COLOR_PRESETS: {
  element: PanchtatvaElement;
  labelEn: string;
  labelHi: string;
  swatchClass: string;
}[] = [
  { element: 'Water', labelEn: 'Blue / Dark', labelHi: 'नीला / काला (जल)', swatchClass: 'bg-sky-600' },
  { element: 'Air', labelEn: 'Green / Wood', labelHi: 'हरा / लकड़ी (वायु)', swatchClass: 'bg-emerald-600' },
  { element: 'Fire', labelEn: 'Red / Orange', labelHi: 'लाल / नारंगी (अग्नि)', swatchClass: 'bg-rose-600' },
  { element: 'Earth', labelEn: 'Yellow / Beige', labelHi: 'पीला / क्रीम (पृथ्वी)', swatchClass: 'bg-amber-500' },
  { element: 'Space', labelEn: 'White / Grey', labelHi: 'सफेद / ग्रे (आकाश)', swatchClass: 'bg-stone-300' }
];

function classifyRgbToPanchtatva(r: number, g: number, b: number): {
  element: PanchtatvaElement;
  colorEn: string;
  colorHi: string;
} {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  if (lum < 0.16) {
    return { element: 'Water', colorEn: 'Deep Dark / Black', colorHi: 'गहरा काला / अंधकार (जल)' };
  }
  if (delta < 24) {
    return { element: 'Space', colorEn: 'White / Neutral Grey', colorHi: 'सफेद / ग्रे (आकाश)' };
  }

  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;

  if (hue >= 340 || hue < 32) {
    return { element: 'Fire', colorEn: 'Red / Warm Orange', colorHi: 'लाल / नारंगी (अग्नि)' };
  }
  if (hue >= 32 && hue < 72) {
    return { element: 'Earth', colorEn: 'Yellow / Warm Cream', colorHi: 'पीला / क्रीम (पृथ्वी)' };
  }
  if (hue >= 72 && hue < 168) {
    return { element: 'Air', colorEn: 'Green / Natural Tone', colorHi: 'हरा / प्राकृतिक (वायु)' };
  }
  if (hue >= 168 && hue < 265) {
    return { element: 'Water', colorEn: 'Blue / Aqua Tone', colorHi: 'नीला / जलीय (जल)' };
  }
  return { element: 'Fire', colorEn: 'Violet / Warm Magenta', colorHi: 'बैंगनी / गर्म (अग्नि)' };
}

export const VastuEnergyAuraScanner: React.FC<VastuEnergyAuraScannerProps> = ({
  currentLang,
  activeHeading,
  modeItems,
  capturedReadings,
  onCaptureZoneEnergy
}) => {
  const isHi = currentLang === 'hi';
  const currentDir = get16Direction(activeHeading);

  // Zone selector
  const [selectedItemId, setSelectedItemId] = useState<string>(modeItems[0]?.id || '');
  useEffect(() => {
    if (modeItems.length > 0 && !modeItems.some((m) => m.id === selectedItemId)) {
      setSelectedItemId(modeItems[0].id);
    }
  }, [modeItems, selectedItemId]);

  // Sensor state (EMF / Motion / Magnetometer variance)
  const [sensorsEnabled, setSensorsEnabled] = useState<boolean>(false);
  const [sensorStatusMsg, setSensorStatusMsg] = useState<string | null>(null);
  const [stressScore, setStressScore] = useState<number>(28); // 0-100 variance index

  // Camera state
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [luminancePercent, setLuminancePercent] = useState<number>(64);
  const [detectedElement, setDetectedElement] = useState<PanchtatvaElement>('Earth');
  const [dominantColorEn, setDominantColorEn] = useState<string>('Yellow / Warm Cream');
  const [dominantColorHi, setDominantColorHi] = useState<string>('पीला / क्रीम (पृथ्वी)');

  // Capture confirmation toast
  const [justCapturedId, setJustCapturedId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const varianceSamplesRef = useRef<number[]>([]);

  // Request Motion + Orientation + Generic Magnetometer permissions
  const handleEnableSensors = async () => {
    setSensorStatusMsg(null);
    try {
      if (typeof (DeviceMotionEvent as any)?.requestPermission === 'function') {
        const res = await (DeviceMotionEvent as any).requestPermission();
        if (res !== 'granted') {
          setSensorStatusMsg(
            isHi ? 'मोशन सेंसर अनुमति नहीं मिली। मैन्युअल अनुमान सक्रिय है।' : 'Motion permission denied. Using manual estimation.'
          );
          return;
        }
      }
      if (typeof (DeviceOrientationEvent as any)?.requestPermission === 'function') {
        await (DeviceOrientationEvent as any).requestPermission().catch(() => {});
      }
      setSensorsEnabled(true);
      setSensorStatusMsg(
        isHi ? 'मल्टी-सेंसर EMF व मोशन ट्रैकिंग सक्रिय है।' : 'Multi-sensor EMF & motion variance tracking active.'
      );
    } catch {
      setSensorsEnabled(true);
    }
  };

  // 500ms Throttled EMF / Geopathic Stress Variance Analyzer
  useEffect(() => {
    if (!sensorsEnabled) return;

    let magSensor: any = null;

    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (acc && acc.x !== null && acc.y !== null && acc.z !== null) {
        const mag = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
        varianceSamplesRef.current.push(mag);
        if (varianceSamplesRef.current.length > 30) varianceSamplesRef.current.shift();
      }
    };

    window.addEventListener('devicemotion', handleMotion, true);

    // Optional Generic Sensor API Magnetometer
    if (typeof (window as any).Magnetometer === 'function') {
      try {
        magSensor = new (window as any).Magnetometer({ frequency: 10 });
        magSensor.addEventListener('reading', () => {
          const flux = Math.sqrt(
            magSensor.x * magSensor.x + magSensor.y * magSensor.y + magSensor.z * magSensor.z
          );
          varianceSamplesRef.current.push(flux);
          if (varianceSamplesRef.current.length > 30) varianceSamplesRef.current.shift();
        });
        magSensor.start();
      } catch {
        // Fallback smoothly to DeviceMotion variance
      }
    }

    const timer = window.setInterval(() => {
      const samples = varianceSamplesRef.current;
      if (samples.length >= 4) {
        const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
        const variance = samples.reduce((a, b) => a + (b - mean) ** 2, 0) / samples.length;
        const stdDev = Math.sqrt(variance);
        // Map sensor noise/flux fluctuation into 15-92 stress index
        const computedStress = Math.min(92, Math.max(15, Math.round(20 + stdDev * 18)));
        setStressScore(computedStress);
      }
    }, 500);

    return () => {
      window.removeEventListener('devicemotion', handleMotion, true);
      if (magSensor && typeof magSensor.stop === 'function') {
        try {
          magSensor.stop();
        } catch {
          // ignore
        }
      }
      window.clearInterval(timer);
    };
  }, [sensorsEnabled]);

  // Camera Aura & Luminance Scanner (500ms Offscreen Canvas Sampling)
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const toggleCamera = async () => {
    if (cameraActive) {
      stopCamera();
      return;
    }

    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        isHi
          ? 'इस ब्राउज़र में लाइव कैमरा समर्थित नहीं है। नीचे मैन्युअल लाइट व रंग चुनें।'
          : 'Live camera not available on this browser. Use manual light & color controls below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError(
        isHi
          ? 'कैमरा अनुमति अस्वीकृत हुई। आप नीचे मैन्युअल लाइट व रंग से स्कैन कर सकते हैं।'
          : 'Camera permission denied. Use the manual room light & wall color controls below.'
      );
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    if (!cameraActive) return;

    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
      canvasRef.current.width = 64;
      canvasRef.current.height = 64;
    }

    const interval = window.setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, 64, 64);
      // Sample central 32x32 patch
      const data = ctx.getImageData(16, 16, 32, 32).data;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      const pxCount = data.length / 4;

      for (let i = 0; i < data.length; i += 4) {
        sumR += data[i];
        sumG += data[i + 1];
        sumB += data[i + 2];
      }

      const avgR = Math.round(sumR / pxCount);
      const avgG = Math.round(sumG / pxCount);
      const avgB = Math.round(sumB / pxCount);

      const lumPct = Math.min(100, Math.max(5, Math.round(((0.299 * avgR + 0.587 * avgG + 0.114 * avgB) / 255) * 100)));
      const aura = classifyRgbToPanchtatva(avgR, avgG, avgB);

      setLuminancePercent(lumPct);
      setDetectedElement(aura.element);
      setDominantColorEn(aura.colorEn);
      setDominantColorHi(aura.colorHi);
    }, 500);

    return () => window.clearInterval(interval);
  }, [cameraActive]);

  // Compute Energy Balance % (0-100), Energy State, Stress Level, & Zone Cross-Reference
  const stressLevel: 'low' | 'moderate' | 'high' =
    stressScore < 42 ? 'low' : stressScore < 72 ? 'moderate' : 'high';

  const zoneEl = currentDir.element;
  const isDirectClash =
    (zoneEl === 'Water' && detectedElement === 'Fire') ||
    (zoneEl === 'Fire' && detectedElement === 'Water') ||
    (zoneEl === 'Earth' && detectedElement === 'Air') ||
    (zoneEl === 'Space' && detectedElement === 'Fire');

  // Energy Balance calculation: optimal light (50-85%) + low stress + element harmony = Balanced (40-75%)
  let energyPercent = Math.round(luminancePercent * 0.55 + (100 - stressScore) * 0.25 + (isDirectClash ? 28 : 10));
  if (luminancePercent < 25) energyPercent = Math.min(36, energyPercent);
  if (stressScore >= 72 || (isDirectClash && luminancePercent > 75)) energyPercent = Math.max(78, energyPercent);
  energyPercent = Math.min(98, Math.max(12, energyPercent));

  const energyState: 'low' | 'balanced' | 'over_active' =
    energyPercent <= 39 ? 'low' : energyPercent <= 75 ? 'balanced' : 'over_active';

  // Cross-reference Aura Conflict & Zero-Demolition Remedy
  let auraConflictEn = `Harmonious ${dominantColorEn} aura matches ${currentDir.nameEn} (${currentDir.code}).`;
  let auraConflictHi = `${dominantColorHi} आभा ${currentDir.nameHi} (${currentDir.code}) के अनुकूल है।`;
  let auraRemedyEn = 'Maintain clean natural airflow and soft balanced lighting.';
  let auraRemedyHi = 'स्वच्छ वायु प्रवाह और संतुलित प्रकाश बनाए रखें।';

  if (luminancePercent < 30 && ['N', 'NNE', 'NE', 'E', 'ENE'].includes(currentDir.code)) {
    auraConflictEn = `Low Brightness (${luminancePercent}%) in ${currentDir.nameEn} blocks clarity and positive inflow.`;
    auraConflictHi = `${currentDir.nameHi} में कम रोशनी (${luminancePercent}%) सकारात्मक ऊर्जा को रोक रही है।`;
    auraRemedyEn = 'Add warm-white 4000K LED lighting and keep curtains open during morning hours.';
    auraRemedyHi = 'सुबह पर्दे खुले रखें और 4000K वार्म-व्हाइट LED लाइट लगाएं।';
  } else if (isDirectClash) {
    auraConflictEn = `${detectedElement} color aura (${dominantColorEn}) clashes with ${currentDir.nameEn} (${zoneEl} element).`;
    auraConflictHi = `${dominantColorHi} का ${currentDir.nameHi} (${currentDir.elementHi}) के साथ तत्वीय टकराव है।`;
    auraRemedyEn = `Shift wall/curtain accents to ${currentDir.colorEn} and apply ${currentDir.metalEn}.`;
    auraRemedyHi = `दीवार/पर्दे का रंग ${currentDir.colorHi} करें और ${currentDir.metalHi} लगाएं।`;
  } else if (stressLevel === 'high') {
    auraConflictEn = `Elevated EMF / magnetic fluctuation detected in ${currentDir.nameEn}.`;
    auraConflictHi = `${currentDir.nameHi} में उच्च चुंबकीय / EMF तनाव पाया गया।`;
    auraRemedyEn = 'Unplug unused chargers at night, keep electronics 2ft from bed/desk, and place a sea-salt bowl.';
    auraRemedyHi = 'अतिरिक्त चार्जर बंद रखें, उपकरण थोड़ी दूरी पर रखें और कटोरी में समुद्री नमक रखें।';
  }

  const handleCapture = () => {
    if (!selectedItemId) return;
    const reading: ZoneEnergyReading = {
      degrees: Math.round(activeHeading),
      energyPercent,
      energyState,
      stressLevel,
      luminancePercent,
      dominantColorEn,
      dominantColorHi,
      detectedElement,
      auraConflictEn,
      auraConflictHi,
      auraRemedyEn,
      auraRemedyHi
    };
    onCaptureZoneEnergy(selectedItemId, reading);
    setJustCapturedId(selectedItemId);
    setTimeout(() => setJustCapturedId(null), 2200);
  };

  const stateBadge =
    energyState === 'low'
      ? {
          label: isHi ? 'कम ऊर्जा क्षेत्र (Low)' : 'Low / Exhausted Energy',
          cls: 'bg-amber-100 text-amber-900 dark:bg-[#F3E3C3] dark:text-[#4A2E16]',
          ring: 'border-amber-500'
        }
      : energyState === 'balanced'
      ? {
          label: isHi ? 'संतुलित ऊर्जा क्षेत्र (Balanced)' : 'Balanced Energy',
          cls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-[#1B6B50]',
          ring: 'border-emerald-500'
        }
      : {
          label: isHi ? 'अत्यधिक ऊर्जा / तनाव (Over-Active)' : 'Over-Active / High Stress',
          cls: 'bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200',
          ring: 'border-rose-500'
        };

  return (
    <div className="space-y-5">
      {/* Scanner Header Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border border-[#DEC07C] dark:border-stone-800 shadow-lg space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-[#F3E3C3] text-[#4A2E16]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#4A2E16] dark:text-[#4A2E16]">
                {isHi ? 'लाइव वास्तु ऊर्जा एवं आभा स्कैनर' : 'Live Vastu Energy & Aura Scanner'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-[#3B2410]">
                {isHi
                  ? '100% ब्राउज़र-आधारित लाइट, रंग आभा और EMF तनाव विश्लेषण'
                  : '100% local browser-based luminance, color aura & magnetic variance scan'}
              </p>
            </div>
          </div>

          <div className="px-3 py-1 rounded-full bg-[#F3E3C3]/10 dark:bg-amber-500/20 text-xs font-bold text-[#4A2E16] dark:text-[#4A2E16] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>
              {currentDir.code} • {Math.round(activeHeading)}°
            </span>
          </div>
        </div>

        {/* Energy Balance Gauge & Stress Indicator */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center p-4 rounded-2xl bg-[#FDFBF5] dark:bg-[#F3E6CE] border border-[#DEC07C] dark:border-stone-800">
          {/* Circular Gauge */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <div
              className={`w-36 h-36 rounded-full border-8 ${stateBadge.ring} bg-[#FFFDF8] dark:bg-[#FAF0D7] flex flex-col items-center justify-center shadow-inner transition-colors`}
            >
              <span className="text-3xl font-black text-[#4A2E16] dark:text-[#4A2E16] tabular-nums">
                {energyPercent}%
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                {isHi ? 'ऊर्जा संतुलन' : 'Energy Balance'}
              </span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${stateBadge.cls}`}>
              {stateBadge.label}
            </span>
          </div>

          {/* Real-time Telemetry Breakdown */}
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <span className="flex items-center gap-2 font-bold text-stone-700 dark:text-[#3B2410]">
                <Radio className="w-4 h-4 text-[#4A2E16] dark:text-[#4A2E16]" />
                <span>{isHi ? 'EMF / जियोपैथिक तनाव:' : 'EMF / Geopathic Stress:'}</span>
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-extrabold ${
                  stressLevel === 'low'
                    ? 'bg-emerald-100 text-emerald-800'
                    : stressLevel === 'moderate'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {stressLevel === 'low'
                  ? isHi
                    ? 'निम्न (Low)'
                    : 'Low'
                  : stressLevel === 'moderate'
                  ? isHi
                    ? 'मध्यम (Moderate)'
                    : 'Moderate'
                  : isHi
                  ? 'उच्च (High)'
                  : 'High'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <span className="flex items-center gap-2 font-bold text-stone-700 dark:text-[#3B2410]">
                <Sun className="w-4 h-4 text-amber-500" />
                <span>{isHi ? 'प्रकाश / चमक स्तर:' : 'Room Luminance:'}</span>
              </span>
              <span className="font-mono font-bold text-[#4A2E16] dark:text-[#4A2E16]">{luminancePercent}%</span>
            </div>

            <div className="p-3 rounded-xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <span className="flex items-center gap-2 font-bold text-stone-700 dark:text-[#3B2410]">
                <Flame className="w-4 h-4 text-rose-500" />
                <span>{isHi ? 'प्रमुख आभा रंग:' : 'Dominant Aura:'}</span>
              </span>
              <span className="font-bold text-[#4A2E16] dark:text-[#4A2E16]">
                {isHi ? dominantColorHi : dominantColorEn}
              </span>
            </div>
          </div>
        </div>

        {/* Sensor & Camera Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleEnableSensors}
            className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-2 transition-all cursor-pointer ${
              sensorsEnabled
                ? 'bg-emerald-50 dark:bg-[#FAF0D7] border-emerald-500 text-emerald-800 dark:text-[#1B6B50]'
                : 'bg-[#FDFBF5] dark:bg-[#F3E3C3] border-[#4A2E16]/30 text-[#4A2E16] dark:text-[#4A2E16]'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>
              {sensorsEnabled
                ? isHi
                  ? '✓ EMF व मोशन सेंसर सक्रिय'
                  : '✓ EMF & Motion Sensors Active'
                : isHi
                ? 'EMF व मोशन सेंसर चालू करें'
                : 'Enable EMF & Motion Sensors'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleCamera}
            className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-2 transition-all cursor-pointer ${
              cameraActive
                ? 'bg-rose-50 dark:bg-[#FAF0D7] border-rose-500 text-rose-800 dark:text-rose-300'
                : 'bg-[#F3E3C3] border-[#4A2E16] text-white'
            }`}
          >
            {cameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4 text-[#4A2E16]" />}
            <span>
              {cameraActive
                ? isHi
                  ? 'कैमरा स्कैन बंद करें'
                  : 'Stop Camera Aura Scan'
                : isHi
                ? 'कमरे की लाइट व रंग स्कैन करें (Camera)'
                : 'Scan Room Light & Color Aura'}
            </span>
          </button>
        </div>

        {sensorStatusMsg && (
          <p className="text-xs text-emerald-700 dark:text-[#1B6B50] font-medium">{sensorStatusMsg}</p>
        )}
        {cameraError && <p className="text-xs text-amber-700 dark:text-[#4A2E16] font-medium">{cameraError}</p>}

        {/* Live Camera Video Preview (100% Local Processing) */}
        {cameraActive && (
          <div className="relative rounded-2xl overflow-hidden border-2 border-[#4A2E16] bg-black h-48 sm:h-56">
            <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-amber-300/90 flex items-center justify-center">
                <span className="text-[10px] font-bold text-[#4A2E16] bg-[#FAF0D7] px-1.5 py-0.5 rounded">
                  AURA SAMPLE
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Graceful Manual Light / Wall Color Fallback (Works on Desktop & Camera-Denied Devices) */}
        {!cameraActive && (
          <div className="p-4 rounded-2xl bg-[#FDFBF5] dark:bg-[#F3E3C3] border border-[#DEC07C] dark:border-stone-800 space-y-3">
            <div className="flex justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-stone-700 dark:text-[#3B2410]">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>{isHi ? 'कमरे की रोशनी (मैन्युअल अनुमान):' : 'Room Brightness (Manual Estimate):'}</span>
              </span>
              <span className="font-mono text-[#4A2E16] dark:text-[#4A2E16]">{luminancePercent}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={luminancePercent}
              onChange={(e) => setLuminancePercent(Number(e.target.value))}
              className="w-full accent-[#4A2E16] dark:accent-amber-400 cursor-pointer"
            />

            <div className="text-xs font-bold text-stone-700 dark:text-[#3B2410] pt-1">
              {isHi ? 'दीवार / कमरे का प्रमुख रंग चुनें:' : 'Select Dominant Wall / Room Color:'}
            </div>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.element}
                  type="button"
                  onClick={() => {
                    setDetectedElement(preset.element);
                    setDominantColorEn(preset.labelEn);
                    setDominantColorHi(preset.labelHi);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                    detectedElement === preset.element
                      ? 'border-[#4A2E16] bg-[#F3E3C3] text-white'
                      : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-[#FAF0D7] text-stone-700 dark:text-[#3B2410]'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${preset.swatchClass} border border-white/50`} />
                  <span>{isHi ? preset.labelHi : preset.labelEn}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Live Cross-Reference Insight */}
        <div
          className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
            isDirectClash || stressLevel === 'high' || (luminancePercent < 30 && ['N', 'NNE', 'NE', 'E', 'ENE'].includes(currentDir.code))
              ? 'bg-amber-50 dark:bg-[#F3E6CE]/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-[#4A2E16]'
              : 'bg-emerald-50 dark:bg-[#FAF0D7] border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-[#1B6B50]'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            {isDirectClash || stressLevel === 'high' ? (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            ) : (
              <Waves className="w-4 h-4 shrink-0" />
            )}
            <span>{isHi ? auraConflictHi : auraConflictEn}</span>
          </div>
          <p className="opacity-90">
            <strong>{isHi ? 'तुरंत उपाय:' : 'Quick Remedy:'}</strong> {isHi ? auraRemedyHi : auraRemedyEn}
          </p>
        </div>

        {/* Capture Zone Energy Reading Action */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <select
            value={selectedItemId}
            onChange={(e) => setSelectedItemId(e.target.value)}
            aria-label="Select Zone to Capture Energy"
            className="flex-1 px-3.5 py-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FDFBF5] dark:bg-[#F3E3C3] text-xs sm:text-sm font-bold text-[#4A2E16] dark:text-[#4A2E16] cursor-pointer"
          >
            {modeItems.map((item) => (
              <option key={item.id} value={item.id}>
                {isHi ? item.nameHi : item.nameEn}
                {capturedReadings[item.id] ? ` (✓ ${capturedReadings[item.id]?.energyPercent}%)` : ''}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCapture}
            className="py-3 px-6 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            <CheckCircle2 className="w-4 h-4 text-[#4A2E16]" />
            <span>
              {justCapturedId === selectedItemId
                ? isHi
                  ? '✓ ऊर्जा दर्ज हो गई!'
                  : '✓ Reading Captured!'
                : isHi
                ? 'ज़ोन ऊर्जा कैप्चर करें'
                : 'Capture Zone Energy Reading'}
            </span>
          </button>
        </div>

        {/* Sensor & Traditional Disclaimer */}
        <div className="flex items-start gap-2 p-3 rounded-xl bg-stone-100 dark:bg-[#F3E3C3]/70 text-[11px] text-stone-600 dark:text-[#3B2410]">
          <Info className="w-4 h-4 shrink-0 text-[#4A2E16] dark:text-[#4A2E16] mt-0.5" />
          <span>
            {isHi
              ? 'अस्वीकरण: मोबाइल सेंसर केवल शैक्षिक वास्तु मार्गदर्शन हेतु परिवेशीय प्रकाश, रंग और चुंबकीय उतार-चढ़ाव का अनुमान लगाते हैं। यह कोई चिकित्सा या औद्योगिक विकिरण मीटर नहीं है। कैमरा वीडियो पूरी तरह आपके फोन में ही प्रोसेस होता है।'
              : 'Disclaimer: Mobile sensors estimate ambient light, color aura, and magnetic variance strictly for educational Vastu guidance and are not medical or industrial radiation meters. Camera frames are processed 100% locally and never uploaded.'}
          </span>
        </div>
      </div>
    </div>
  );
};
