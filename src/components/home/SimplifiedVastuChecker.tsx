import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  DoorOpen,
  ChefHat,
  BedDouble,
  Bath,
  Sparkles,
  BookOpen,
  Footprints,
  Sun,
  Waves,
  Cylinder,
  BatteryCharging,
  Wind,
  Flame,
  Droplets,
  Lock,
  Unlock,
  RefreshCw,
  ArrowRight,
  RotateCcw,
  Download,
  Share2,
  Sliders,
  Check,
  X,
  Smartphone,
  BookmarkCheck,
  ShieldCheck,
  Layers,
  Wine,
  Monitor,
  Trash2,
  Utensils,
  Sofa,
  Zap,
  Users,
  Car,
  Trees,
  Pill,
  Dog,
  UserCheck,
  Archive,
  Landmark,
  Tv,
  Clock,
  Calculator,
  Crown,
  Megaphone,
  ShoppingCart,
  FlaskConical,
  Armchair,
  Scale,
  Home,
  Building2,
  FileBarChart2
} from 'lucide-react';
import { Language } from '../../types';
import {
  ALL_TAG_ITEMS,
  TagItemId,
  VastuPropertyMode,
  get16Direction,
  get32EntrancePada,
  generateComprehensiveVastuReport,
  ComprehensiveReportResult,
  EvaluatedItem
} from '../../data/comprehensiveVastuEngine';
import { downloadComprehensiveVastuPdf } from '../../utils/generateComprehensivePdf';
import { useAuth } from '../../context/AuthContext';
import { saveVastuReportToFirestore } from '../../services/firebase';

interface SimplifiedVastuCheckerProps {
  currentLang: Language;
  onOpenBooking?: (service?: string) => void;
}

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Compass,
  DoorOpen,
  Wind,
  Wine,
  BedDouble,
  Waves,
  Layers,
  Sun,
  Monitor,
  Trash2,
  Utensils,
  Sofa,
  Zap,
  Users,
  Car,
  Trees,
  Flame,
  BatteryCharging,
  ChefHat,
  Lock,
  Sparkles,
  Pill,
  Dog,
  UserCheck,
  Footprints,
  Archive,
  BookOpen,
  Landmark,
  Tv,
  Bath,
  Clock,
  Cylinder,
  RefreshCw,
  Calculator,
  Droplets,
  Crown,
  Megaphone,
  ShoppingCart,
  FlaskConical,
  Armchair,
  Scale
};

export const SimplifiedVastuChecker: React.FC<SimplifiedVastuCheckerProps> = ({
  currentLang
}) => {
  const isHi = currentLang === 'hi';
  const { user } = useAuth();

  // Property Mode: 'home' | 'office'
  const [propertyMode, setPropertyMode] = useState<VastuPropertyMode>('home');

  // Wizard Step: 'hero' | 'step1-lock' | 'step2-walk' | 'step3-report'
  const [currentStep, setCurrentStep] = useState<'hero' | 'step1-lock' | 'step2-walk' | 'step3-report'>('hero');

  // Smoothed & Throttled Sensor Readings (500ms interval + 3° dead-band + circular sin/cos alpha=0.05)
  const [liveHeading, setLiveHeading] = useState<number>(45);
  const [isSensorActive, setIsSensorActive] = useState<boolean>(false);
  const [sensorPermissionError, setSensorPermissionError] = useState<string | null>(null);

  // 2-Second Averager Lock State
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [frozenHeading, setFrozenHeading] = useState<number>(45);
  const [isCapturingLock, setIsCapturingLock] = useState<boolean>(false);
  const [captureProgress, setCaptureProgress] = useState<number>(0);

  // Manual Dial Fallback for Desktops
  const [useManualCompass, setUseManualCompass] = useState<boolean>(false);
  const [manualHeading, setManualHeading] = useState<number>(45);

  // Locked Center Orientation
  const [lockedCenterHeading, setLockedCenterHeading] = useState<number | null>(null);

  // Recorded Tagged Items: itemId -> degrees
  const [taggedRecords, setTaggedRecords] = useState<Partial<Record<TagItemId, number>>>({});

  // Generated Report Result
  const [reportResult, setReportResult] = useState<ComprehensiveReportResult | null>(null);
  const [isPdfGenerating, setIsPdfGenerating] = useState<boolean>(false);
  const [isSavedToCloud, setIsSavedToCloud] = useState<boolean>(false);

  // Circular Vector Filter Refs (heavy damping alpha = 0.05)
  const sinSmoothRef = useRef<number>(Math.sin((45 * Math.PI) / 180));
  const cosSmoothRef = useRef<number>(Math.cos((45 * Math.PI) / 180));
  const displayedHeadingRef = useRef<number>(45);

  // 2-Second Averager Samples
  const captureSamplesRef = useRef<{ sin: number; cos: number }[]>([]);
  const checkerRef = useRef<HTMLDivElement>(null);

  // Start Live Motion / Compass Sensor
  const initCompassSensor = async () => {
    setSensorPermissionError(null);

    if (typeof (DeviceOrientationEvent as any)?.requestPermission === 'function') {
      try {
        const response = await (DeviceOrientationEvent as any).requestPermission();
        if (response !== 'granted') {
          setSensorPermissionError(
            isHi
              ? 'सेंसर अनुमति अस्वीकृत हुई। आप नीचे दिए गए मैन्युअल डायल का उपयोग कर सकते हैं।'
              : 'Motion sensor access denied. Use the manual compass dial below.'
          );
          setUseManualCompass(true);
          return;
        }
      } catch {
        setSensorPermissionError(
          isHi
            ? 'डिवाइस सेंसर समर्थित नहीं है। मैन्युअल डायल का उपयोग करें।'
            : 'Motion sensors not supported on this browser. Use manual dial.'
        );
        setUseManualCompass(true);
        return;
      }
    }

    setIsSensorActive(true);
  };

  // 1. Circular Vector Low-Pass Filter (alpha = 0.05) + 500ms Throttled UI + 3° Dead-Band
  useEffect(() => {
    if (!isSensorActive || isFrozen) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      let rawHeading: number | null = null;

      if ((e as any).webkitCompassHeading !== undefined && (e as any).webkitCompassHeading !== null) {
        rawHeading = (e as any).webkitCompassHeading;
      } else if ((e as any).absolute && e.alpha !== null) {
        rawHeading = (360 - e.alpha) % 360;
      } else if (e.alpha !== null) {
        rawHeading = (360 - e.alpha) % 360;
      }

      if (rawHeading !== null && !Number.isNaN(rawHeading)) {
        const normRad = (((rawHeading % 360) + 360) % 360) * (Math.PI / 180);
        const rawSin = Math.sin(normRad);
        const rawCos = Math.cos(normRad);

        // Heavy damping alpha = 0.05
        const alpha = 0.05;
        sinSmoothRef.current = sinSmoothRef.current * (1 - alpha) + rawSin * alpha;
        cosSmoothRef.current = cosSmoothRef.current * (1 - alpha) + rawCos * alpha;

        if (isCapturingLock) {
          captureSamplesRef.current.push({ sin: rawSin, cos: rawCos });
        }
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute' as any, handleOrientation, true);

    // 500ms Throttled UI Update + 3° Dead-Band Threshold
    const uiInterval = window.setInterval(() => {
      const angleRad = Math.atan2(sinSmoothRef.current, cosSmoothRef.current);
      const nextDeg = ((Math.round((angleRad * 180) / Math.PI) % 360) + 360) % 360;

      // Circular delta check against currently displayed heading
      const diff = ((nextDeg - displayedHeadingRef.current + 540) % 360) - 180;
      if (Math.abs(diff) >= 3) {
        displayedHeadingRef.current = nextDeg;
        setLiveHeading(nextDeg);
      }
    }, 500);

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('deviceorientationabsolute' as any, handleOrientation, true);
      window.clearInterval(uiInterval);
    };
  }, [isSensorActive, isFrozen, isCapturingLock]);

  // Current Active Heading
  const activeHeading = isFrozen
    ? frozenHeading
    : useManualCompass
    ? manualHeading
    : liveHeading;

  const currentDir = get16Direction(activeHeading);

  // Scroll helper
  const scrollToChecker = () => {
    if (checkerRef.current) {
      checkerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStartVastuCheck = (mode?: VastuPropertyMode) => {
    if (mode) setPropertyMode(mode);
    setCurrentStep('step1-lock');
    initCompassSensor();
    setTimeout(scrollToChecker, 60);
  };

  const handleSwitchMode = (mode: VastuPropertyMode) => {
    setPropertyMode(mode);
    if (currentStep === 'hero' || currentStep === 'step3-report') {
      setCurrentStep('step2-walk');
      if (!isSensorActive) initCompassSensor();
    }
    setTimeout(scrollToChecker, 60);
  };

  const handleLockCenter = () => {
    setLockedCenterHeading(activeHeading);
    setCurrentStep('step2-walk');
    setTimeout(scrollToChecker, 60);
  };

  // 2-Second Averager Lock / Unlock Handler
  const handleToggleLockDirection = () => {
    if (isFrozen) {
      setIsFrozen(false);
      setIsCapturingLock(false);
      setCaptureProgress(0);
      return;
    }

    // If using manual dial or no live sensor, freeze immediately
    if (useManualCompass || !isSensorActive) {
      setFrozenHeading(activeHeading);
      setIsFrozen(true);
      return;
    }

    // Start 2-second circular averaging capture
    captureSamplesRef.current = [
      {
        sin: Math.sin((activeHeading * Math.PI) / 180),
        cos: Math.cos((activeHeading * Math.PI) / 180)
      }
    ];
    setIsCapturingLock(true);
    setCaptureProgress(10);

    const startTime = Date.now();
    const duration = 2000;

    const progressTimer = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setCaptureProgress(pct);

      if (elapsed >= duration) {
        window.clearInterval(progressTimer);
        const samples = captureSamplesRef.current;
        let avgDeg = activeHeading;
        if (samples.length > 0) {
          const sumSin = samples.reduce((acc, s) => acc + s.sin, 0);
          const sumCos = samples.reduce((acc, s) => acc + s.cos, 0);
          avgDeg = ((Math.round((Math.atan2(sumSin, sumCos) * 180) / Math.PI) % 360) + 360) % 360;
        }
        setFrozenHeading(avgDeg);
        setIsFrozen(true);
        setIsCapturingLock(false);
        setCaptureProgress(0);
      }
    }, 100);
  };

  const handleTapItem = (id: TagItemId) => {
    setTaggedRecords((prev) => ({
      ...prev,
      [id]: activeHeading
    }));
  };

  const handleRemoveItem = (id: TagItemId, e: React.MouseEvent) => {
    e.stopPropagation();
    setTaggedRecords((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleGenerateReport = () => {
    const report = generateComprehensiveVastuReport(taggedRecords, propertyMode);
    setReportResult(report);
    setCurrentStep('step3-report');
    setIsSavedToCloud(false);
    setTimeout(scrollToChecker, 60);

    if (user?.id) {
      saveVastuReportToFirestore(user.id, report)
        .then(() => setIsSavedToCloud(true))
        .catch(() => {});
    }
  };

  const handleResetCheck = () => {
    setTaggedRecords((prev) => {
      const next = { ...prev };
      ALL_TAG_ITEMS.filter((i) => i.mode === propertyMode).forEach((i) => {
        delete next[i.id];
      });
      return next;
    });
    setReportResult(null);
    setCurrentStep('step1-lock');
    setTimeout(scrollToChecker, 60);
  };

  const handleDownloadPdf = async () => {
    if (!reportResult) return;
    try {
      setIsPdfGenerating(true);
      await downloadComprehensiveVastuPdf(reportResult, currentLang);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const handleShareWhatsApp = () => {
    if (!reportResult) return;
    const modeLabel = reportResult.mode === 'office' ? 'Office Vastu' : 'Home Vastu';
    const text = isHi
      ? `मैंने Vedic Wisdom – AI Vastu Pro पर अपना ${modeLabel} स्कोर (${reportResult.overallScore}/100) जांचा! बिना तोड़फोड़ उपाय देखें: https://vedicwisdom.world`
      : `I checked my ${modeLabel} Score (${reportResult.overallScore}/100) on Vedic Wisdom – AI Vastu Pro! Check yours in 2 minutes: https://vedicwisdom.world`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  // Filtered Items for current mode (Home: 33, Office: 19)
  const modeItems = ALL_TAG_ITEMS.filter((item) => item.mode === propertyMode);
  const taggedCountForMode = modeItems.filter((item) => taggedRecords[item.id] !== undefined).length;

  const renderIcon = (iconName: string, className: string) => {
    const IconComponent = ICON_MAP[iconName] || Compass;
    return <IconComponent className={className} />;
  };

  const renderEvaluatedCard = (item: EvaluatedItem) => {
    const isBalanced = item.status === 'balanced';
    const isNeutral = item.status === 'needs_attention';

    const borderClass = isBalanced
      ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20'
      : isNeutral
      ? 'border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20'
      : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/40 dark:bg-rose-950/20';

    const badgeClass = isBalanced
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
      : isNeutral
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
      : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300';

    const statusLabel = isBalanced
      ? isHi
        ? 'शुभ (Auspicious)'
        : 'Auspicious'
      : isNeutral
      ? isHi
        ? 'सामान्य (Neutral)'
        : 'Neutral'
      : isHi
      ? 'अशुभ (Inauspicious)'
      : 'Inauspicious';

    const remedies = isHi ? item.remediesHi : item.remediesEn;

    return (
      <div key={item.id} className={`p-4 sm:p-5 rounded-2xl border ${borderClass} space-y-3`}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-sm sm:text-base text-[#1E1B18] dark:text-[#F5F3EF]">
              {isHi ? item.nameHi : item.nameEn}
            </h4>
            <p className="text-xs font-semibold text-[#8B4513] dark:text-amber-300">
              {isHi ? item.directionNameHi : item.directionNameEn} • {Math.round(item.degrees)}°
              {item.padaInfo && ` • Pada ${item.padaInfo.code} (${item.padaInfo.devtaName})`}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${badgeClass}`}>
            {statusLabel}
          </span>
        </div>

        {/* Diagnostic */}
        <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          {isHi ? item.diagnosticHi : item.diagnosticEn}
        </p>

        {/* Panchtatva Element Conflict, Color Balancing & Metal Strip Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-black/25 border border-stone-200 dark:border-stone-800">
            <div className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
              {isHi ? 'पंचतत्व स्थिति' : 'Panchtatva Element'}
            </div>
            <div className="font-semibold text-[#1E1B18] dark:text-stone-200 mt-0.5">
              {isHi ? item.panchtatvaConflictHi : item.panchtatvaConflictEn}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-black/25 border border-stone-200 dark:border-stone-800">
            <div className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
              {isHi ? 'रंग संतुलन' : 'Color Balancing'}
            </div>
            <div className="font-semibold text-[#1E1B18] dark:text-stone-200 mt-0.5">
              {isHi ? item.colorBalancingHi : item.colorBalancingEn}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-black/25 border border-stone-200 dark:border-stone-800">
            <div className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
              {isHi ? 'धातु पट्टी उपाय' : 'Metal Strip Remedy'}
            </div>
            <div className="font-semibold text-[#4A0E17] dark:text-amber-300 mt-0.5">
              {isHi ? item.metalStripHi : item.metalStripEn}
            </div>
          </div>
        </div>

        {/* Zero-Demolition Steps */}
        <div className="pt-1">
          <div className="text-xs font-bold text-[#4A0E17] dark:text-amber-200 mb-1.5">
            {isBalanced
              ? isHi
                ? 'शुभता बनाए रखने के सुझाव:'
                : 'Best Practices:'
              : isHi
              ? 'सरल बिना-तोड़फोड़ उपाय (Zero-Demolition):'
              : 'Zero-Demolition Remedies:'}
          </div>
          <ul className="space-y-1">
            {remedies.map((rem, idx) => (
              <li key={idx} className="text-xs text-stone-700 dark:text-stone-300 flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{rem}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={checkerRef}
      className="w-full py-6 sm:py-10 px-3 sm:px-6 lg:px-8 pb-24 sm:pb-16 bg-[#FAF6F0] dark:bg-[#121110] text-[#1E1B18] dark:text-[#F5F3EF] transition-colors"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* =================================================================
            HERO SECTION
        ================================================================== */}
        {currentStep === 'hero' && (
          <div className="text-center space-y-6 py-4 sm:py-8">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#4A0E17]/10 dark:bg-amber-500/15 border border-[#4A0E17]/20 dark:border-amber-500/30 text-xs font-bold text-[#4A0E17] dark:text-amber-300">
              <Compass className="w-4 h-4" />
              <span>
                {isHi
                  ? 'ऑयल-डैम्प्ड अल्ट्रा-स्टेबल कंपास • शून्य तोड़फोड़'
                  : 'Oil-Damped Ultra-Stable Compass • Zero Demolition'}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#1E1B18] dark:text-white leading-tight">
              {isHi
                ? 'अपने घर व ऑफिस का वास्तु जांचें केवल 2 मिनट में'
                : 'Check Your Home & Office Vastu in 2 Minutes'}
            </h1>

            <p className="text-sm sm:text-lg text-stone-600 dark:text-stone-300 max-w-2xl mx-auto">
              {isHi
                ? 'बस केंद्र में खड़े हों, दिशा लॉक करें, और चलते हुए कमरे व उपकरण टैप करें। तुरंत पंचतत्व और धातु-पट्टी उपाय रिपोर्ट प्राप्त करें।'
                : 'Stand at the center, lock your direction with our ultra-steady compass, and tap each zone as you walk. Get instant Panchtatva & metal-strip remedies.'}
            </p>

            {/* Two Prominent Top Mode Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto pt-2">
              <button
                type="button"
                onClick={() => handleStartVastuCheck('home')}
                className="group text-left p-5 rounded-3xl bg-white dark:bg-[#1A1816] border-2 border-[#4A0E17]/20 hover:border-[#4A0E17] dark:border-amber-500/20 dark:hover:border-amber-400 shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-[0.98]"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 rounded-2xl bg-[#4A0E17] text-amber-300">
                    <Home className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-[#4A0E17] dark:bg-amber-900/40 dark:text-amber-200">
                    {isHi ? '33 आवासीय ज़ोन' : '33 Home Zones'}
                  </span>
                </div>
                <h2 className="font-serif text-xl font-bold text-[#1E1B18] dark:text-white">
                  {isHi ? 'होम वास्तु ज़ोन (Home Vastu)' : 'Home Vastu Zones'}
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                  {isHi
                    ? 'मुख्य द्वार (32-पद), रसोई, बेडरूम, मंदिर, टॉयलेट, सीढ़ी, इन्वर्टर व बोरवेल जांचें।'
                    : 'Check Entrance (32-Pada), Kitchen, Bedroom, Temple, Toilet, Stairs, Inverter & Borewell.'}
                </p>
                <div className="mt-4 inline-flex items-center text-xs font-extrabold text-[#4A0E17] dark:text-amber-400 group-hover:translate-x-1 transition-transform">
                  <span>{isHi ? 'होम वास्तु जांच शुरू करें' : 'Start Home Vastu Check'}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleStartVastuCheck('office')}
                className="group text-left p-5 rounded-3xl bg-white dark:bg-[#1A1816] border-2 border-[#4A0E17]/20 hover:border-[#4A0E17] dark:border-amber-500/20 dark:hover:border-amber-400 shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-[0.98]"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-[#4A0E17] to-[#781827] text-amber-300">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-[#4A0E17] dark:bg-amber-900/40 dark:text-amber-200">
                    {isHi ? '19 ऑफिस ज़ोन' : '19 Office Zones'}
                  </span>
                </div>
                <h2 className="font-serif text-xl font-bold text-[#1E1B18] dark:text-white">
                  {isHi ? 'ऑफिस वास्तु ज़ोन (Office Vastu)' : 'Office Vastu Zones'}
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                  {isHi
                    ? 'CEO कक्ष, अकाउंट्स, रिसेप्शन, मार्केटिंग, R&D, परचेज, कंप्यूटर व वॉशरूम जांचें।'
                    : 'Check CEO Room, Accounts, Reception, Marketing, R&D, Purchase, Weight Machine & Washroom.'}
                </p>
                <div className="mt-4 inline-flex items-center text-xs font-extrabold text-[#4A0E17] dark:text-amber-400 group-hover:translate-x-1 transition-transform">
                  <span>{isHi ? 'ऑफिस वास्तु जांच शुरू करें' : 'Start Office Vastu Check'}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            TOP MODE SWITCHER BAR (Visible in Step 1, 2, 3)
        ================================================================== */}
        {currentStep !== 'hero' && (
          <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-stone-200/80 dark:bg-stone-900 border border-stone-300 dark:border-stone-800">
            <button
              type="button"
              onClick={() => handleSwitchMode('home')}
              className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                propertyMode === 'home'
                  ? 'bg-[#4A0E17] text-white shadow-md'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>{isHi ? 'होम वास्तु (33)' : 'Home Vastu Zones'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchMode('office')}
              className={`flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                propertyMode === 'office'
                  ? 'bg-[#4A0E17] text-white shadow-md'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>{isHi ? 'ऑफिस वास्तु (19)' : 'Office Vastu Zones'}</span>
            </button>
          </div>
        )}

        {/* =================================================================
            STEP 1: CENTER LOCK (BRAHMASTHAN ANCHOR)
        ================================================================== */}
        {currentStep === 'step1-lock' && (
          <div className="p-5 sm:p-8 rounded-3xl bg-white dark:bg-[#1A1816] border border-[#EAE0D2] dark:border-stone-800 shadow-xl space-y-6 text-center">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-xs font-bold text-[#4A0E17] dark:text-amber-300">
              <span>{isHi ? 'चरण 1: केंद्र (ब्रह्मस्थान) लॉक करें' : 'Step 1: Lock Center (Brahmasthan)'}</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18] dark:text-white">
              {propertyMode === 'office'
                ? isHi
                  ? 'ऑफिस के ठीक बीच में खड़े हों'
                  : 'Stand at the Center of Your Office'
                : isHi
                ? 'घर के ठीक बीच (ब्रह्मस्थान) में खड़े हों'
                : 'Stand at the Center of Your Home'}
            </h2>

            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto">
              {isHi
                ? 'किसी भी दीवार की ओर मुख करके फोन को सीधा पकड़ें। हमारा स्थिर कंपास धीरे-धीरे सटीक डिग्री दिखाएगा।'
                : 'Hold your phone flat facing any wall. Our oil-damped circular compass stabilizes smoothly without jitter.'}
            </p>

            {/* Live Smoothed Compass Dial */}
            <div className="flex flex-col items-center space-y-4 py-2">
              <div className="relative w-44 h-44 rounded-full border-4 border-[#4A0E17] dark:border-amber-500/60 bg-[#FAF6F0] dark:bg-[#121110] flex items-center justify-center shadow-inner">
                {/* Rotating Needle */}
                <div
                  className="absolute inset-2 transition-transform duration-500 ease-out flex items-start justify-center"
                  style={{ transform: `rotate(${activeHeading}deg)` }}
                >
                  <div className="w-1.5 h-16 bg-gradient-to-t from-transparent to-rose-600 rounded-full" />
                </div>

                <div className="z-10 text-center">
                  <div className="text-3xl font-black text-[#4A0E17] dark:text-amber-300 tabular-nums">
                    {Math.round(activeHeading)}°
                  </div>
                  <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
                    {currentDir.code} • {isHi ? currentDir.nameHi : currentDir.nameEn}
                  </div>
                </div>
              </div>

              {sensorPermissionError && (
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">{sensorPermissionError}</p>
              )}

              {/* Manual Dial Slider Fallback */}
              <div className="w-full max-w-xs space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setUseManualCompass(!useManualCompass)}
                    className="flex items-center space-x-1 text-[#4A0E17] dark:text-amber-400 font-bold underline cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>
                      {useManualCompass
                        ? isHi
                          ? 'ऑटो सेंसर चालू करें'
                          : 'Use Auto Sensor'
                        : isHi
                        ? 'डेस्कटॉप / मैन्युअल डायल चुनें'
                        : 'Manual Dial (Desktop)'}
                    </span>
                  </button>
                  <span className="text-stone-500 font-mono">{Math.round(activeHeading)}°</span>
                </div>

                {useManualCompass && (
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={manualHeading}
                    onChange={(e) => setManualHeading(Number(e.target.value))}
                    className="w-full accent-[#4A0E17] dark:accent-amber-500 cursor-pointer"
                  />
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLockCenter}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#781827] text-white font-bold text-base shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-95 inline-flex items-center justify-center space-x-2"
            >
              <Lock className="w-5 h-5 text-amber-300" />
              <span>{isHi ? 'केंद्र लॉक करें और आगे बढ़ें' : 'Lock Center & Start Walk'}</span>
            </button>
          </div>
        )}

        {/* =================================================================
            STEP 2: WALK & TAP 3-COLUMN GRID (HOME OR OFFICE)
        ================================================================== */}
        {currentStep === 'step2-walk' && (
          <div className="space-y-5">
            {/* Sticky Ultra-Stable Compass Bar */}
            <div className="sticky top-20 z-30 p-4 rounded-2xl bg-gradient-to-r from-[#4A0E17] via-[#5A111C] to-[#3A0A11] text-white shadow-xl border border-[#D4AF37]/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="relative w-12 h-12 rounded-full border-2 border-[#D4AF37] bg-black/30 flex items-center justify-center shrink-0">
                    <div
                      className="w-1 h-5 bg-amber-300 rounded-full origin-bottom transition-transform duration-500 ease-out"
                      style={{ transform: `translateY(-25%) rotate(${activeHeading}deg)` }}
                    />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-black text-amber-300 tabular-nums">
                        {Math.round(activeHeading)}°
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/15 text-xs font-bold">
                        {currentDir.code}
                      </span>
                      {isFrozen && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">
                          {isHi ? 'लॉक्ड' : 'LOCKED'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-amber-100 font-medium">
                      {isHi ? currentDir.nameHi : currentDir.nameEn}
                    </div>
                  </div>
                </div>

                {/* 2-Second Averager Lock / Unlock Button */}
                <button
                  type="button"
                  onClick={handleToggleLockDirection}
                  disabled={isCapturingLock}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all cursor-pointer shadow-md ${
                    isFrozen
                      ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  }`}
                >
                  {isFrozen ? (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>{isHi ? 'अनलॉक / अगला कमरा' : 'Unlock / Next Room'}</span>
                    </>
                  ) : isCapturingLock ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>
                        {isHi ? `स्थिर हो रहा है (${captureProgress}%)` : `Averaging (${captureProgress}%)`}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>{isHi ? 'दिशा लॉक करें (2s)' : 'Lock Direction'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Manual Touch-Rotate Dial Slider inside sticky bar when enabled or on desktop */}
              <div className="flex items-center gap-3 pt-1 border-t border-white/15 text-xs">
                <button
                  type="button"
                  onClick={() => setUseManualCompass(!useManualCompass)}
                  className="text-amber-200 hover:text-white underline font-semibold shrink-0 cursor-pointer"
                >
                  {useManualCompass
                    ? isHi
                      ? 'ऑटो सेंसर'
                      : 'Auto Sensor'
                    : isHi
                    ? 'मैन्युअल डायल'
                    : 'Manual Dial'}
                </button>
                {useManualCompass ? (
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={manualHeading}
                    onChange={(e) => {
                      setManualHeading(Number(e.target.value));
                      if (isFrozen) setIsFrozen(false);
                    }}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                ) : (
                  <span className="text-[11px] text-amber-100/80 truncate">
                    {isHi
                      ? '500ms स्टेबल फिल्टर सक्रिय • स्थान पर जाकर नीचे कार्ड टैप करें'
                      : '500ms oil-damped compass active • Walk to zone & tap card below'}
                  </span>
                )}
              </div>
            </div>

            {/* Section Title */}
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1E1B18] dark:text-white">
                  {propertyMode === 'office'
                    ? isHi
                      ? 'ऑफिस वास्तु ज़ोन (19 स्थान)'
                      : 'Office Vastu Zones (19 Items)'
                    : isHi
                    ? 'होम वास्तु ज़ोन (33 स्थान)'
                    : 'Home Vastu Zones (33 Items)'}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {isHi
                    ? 'किसी भी आइकन पर टैप करके उसकी वर्तमान दिशा दर्ज करें।'
                    : 'Tap any icon card to save its current compass direction.'}
                </p>
              </div>
              <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#4A0E17]/10 dark:bg-amber-500/20 text-[#4A0E17] dark:text-amber-300">
                {taggedCountForMode} {isHi ? 'दर्ज' : 'Tagged'}
              </div>
            </div>

            {/* 3-Column Icon Grid */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              {modeItems.map((item) => {
                const savedDeg = taggedRecords[item.id];
                const isTagged = savedDeg !== undefined;
                const savedDir = isTagged ? get16Direction(savedDeg) : null;
                const isEntrance = item.id === 'entrance' || item.id === 'office_entrance';
                const pada = isTagged && isEntrance ? get32EntrancePada(savedDeg) : null;

                return (
                  <div
                    key={item.id}
                    onClick={() => handleTapItem(item.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleTapItem(item.id);
                    }}
                    className={`relative p-3 sm:p-4 rounded-2xl border-2 text-center flex flex-col items-center justify-between transition-all cursor-pointer select-none active:scale-95 min-h-[116px] ${
                      isTagged
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 shadow-md'
                        : 'bg-white dark:bg-[#1A1816] border-[#EAE0D2] dark:border-stone-800 hover:border-[#4A0E17]/50 dark:hover:border-amber-500/50 shadow-xs'
                    }`}
                  >
                    {isTagged && (
                      <button
                        type="button"
                        onClick={(e) => handleRemoveItem(item.id, e)}
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-900/70 text-rose-700 dark:text-rose-200 flex items-center justify-center hover:bg-rose-200 cursor-pointer"
                        aria-label="Remove"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}

                    <div
                      className={`p-2.5 rounded-xl mb-2 ${
                        isTagged
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#FAF6F0] dark:bg-stone-800 text-[#4A0E17] dark:text-amber-300'
                      }`}
                    >
                      {renderIcon(item.icon, 'w-5 h-5 sm:w-6 sm:h-6')}
                    </div>

                    <div className="text-[11px] sm:text-xs font-bold leading-tight text-[#1E1B18] dark:text-stone-100 line-clamp-2">
                      {isHi ? item.nameHi : item.nameEn}
                    </div>

                    {isTagged && savedDir ? (
                      <div className="mt-1.5 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                        ✓ {savedDir.code} • {Math.round(savedDeg)}°
                        {pada ? ` (${pada.code})` : ''}
                      </div>
                    ) : (
                      <div className="mt-1.5 text-[10px] text-stone-400 font-medium">
                        {isHi ? 'टैप करें' : 'Tap to tag'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Generate Report CTA */}
            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleGenerateReport}
                disabled={taggedCountForMode === 0}
                className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#781827] text-white font-bold text-base shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <FileBarChart2 className="w-5 h-5 text-amber-300" />
                <span>
                  {isHi
                    ? `मेरी ${propertyMode === 'office' ? 'ऑफिस' : 'होम'} वास्तु रिपोर्ट बनाएं (${taggedCountForMode})`
                    : `Generate ${propertyMode === 'office' ? 'Office' : 'Home'} Vastu Report (${taggedCountForMode})`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetCheck}
                className="py-4 px-5 rounded-2xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 font-semibold text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{isHi ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 3: COMPREHENSIVE ELEMENT BALANCING REPORT
        ================================================================== */}
        {currentStep === 'step3-report' && reportResult && (
          <div className="space-y-6">
            {/* Score Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#4A0E17] via-[#5C121D] to-[#2B070C] text-white shadow-2xl border border-[#D4AF37]/40">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="text-center sm:text-left space-y-2">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {reportResult.mode === 'office'
                        ? isHi
                          ? 'ऑफिस वास्तु रिपोर्ट'
                          : 'Office Vastu Report'
                        : isHi
                        ? 'होम वास्तु रिपोर्ट'
                        : 'Home Vastu Report'}{' '}
                      • {reportResult.reportId}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                    {isHi ? reportResult.gradeHi : reportResult.gradeEn}
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-100/90 max-w-xl">
                    {isHi ? reportResult.summaryHi : reportResult.summaryEn}
                  </p>
                </div>

                <div className="w-32 h-32 rounded-full border-4 border-[#D4AF37] bg-black/30 flex flex-col items-center justify-center shrink-0 shadow-inner">
                  <span className="text-3xl font-black text-amber-300">{reportResult.overallScore}</span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-100">/ 100</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isPdfGenerating}
                  className="flex-1 min-w-[180px] py-3 px-4 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-amber-300 transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {isPdfGenerating
                      ? isHi
                        ? 'PDF बन रहा है...'
                        : 'Generating PDF...'
                      : isHi
                      ? 'ब्रांडेड PDF डाउनलोड करें'
                      : 'Download Branded PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="py-3 px-4 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-emerald-400 transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-md"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{isHi ? 'WhatsApp पर शेयर करें' : 'Share WhatsApp'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep('step2-walk')}
                  className="py-3 px-4 rounded-xl bg-white/15 text-white font-bold text-xs sm:text-sm hover:bg-white/25 transition-colors cursor-pointer"
                >
                  {isHi ? '← और स्थान जोड़ें' : '← Edit / Add Zones'}
                </button>
              </div>

              {isSavedToCloud && (
                <div className="mt-3 text-xs text-emerald-300 flex items-center space-x-1.5">
                  <BookmarkCheck className="w-4 h-4" />
                  <span>{isHi ? 'आपके खाते में सुरक्षित रूप से सहेजा गया।' : 'Saved privately to your cloud account.'}</span>
                </div>
              )}
            </div>

            {/* Inauspicious (Red) & Neutral (Amber) Section */}
            {(reportResult.defectItems.length > 0 || reportResult.attentionItems.length > 0) && (
              <div className="space-y-3">
                <h3 className="font-serif text-lg font-bold text-rose-800 dark:text-rose-300 flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5" />
                  <span>
                    {isHi
                      ? `सुधार एवं पंचतत्व संतुलन (${reportResult.defectItems.length + reportResult.attentionItems.length})`
                      : `Element Conflicts & Zero-Demolition Remedies (${reportResult.defectItems.length + reportResult.attentionItems.length})`}
                  </span>
                </h3>
                <div className="space-y-3">
                  {reportResult.defectItems.map(renderEvaluatedCard)}
                  {reportResult.attentionItems.map(renderEvaluatedCard)}
                </div>
              </div>
            )}

            {/* Auspicious (Green) Section */}
            {reportResult.balancedItems.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-serif text-lg font-bold text-emerald-800 dark:text-emerald-300 flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    {isHi
                      ? `शुभ एवं संतुलित स्थान (${reportResult.balancedItems.length})`
                      : `Auspicious & Balanced Zones (${reportResult.balancedItems.length})`}
                  </span>
                </h3>
                <div className="space-y-3">{reportResult.balancedItems.map(renderEvaluatedCard)}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* =================================================================
          DEDICATED BOTTOM NAVIGATION BAR (HOME VASTU | OFFICE VASTU | REPORT)
      ================================================================== */}
      <nav
        aria-label="Vastu Mode Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#FAF6F0]/95 dark:bg-[#121110]/95 backdrop-blur-xl border-t border-[#EAE0D2] dark:border-stone-800 px-3 py-2 shadow-2xl sm:hidden"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleSwitchMode('home')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
              propertyMode === 'home' && currentStep !== 'step3-report'
                ? 'bg-[#4A0E17] text-amber-300'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            <Home className="w-4 h-4 mb-0.5" />
            <span>{isHi ? 'होम वास्तु' : 'Home Vastu'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchMode('office')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
              propertyMode === 'office' && currentStep !== 'step3-report'
                ? 'bg-[#4A0E17] text-amber-300'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            <Building2 className="w-4 h-4 mb-0.5" />
            <span>{isHi ? 'ऑफिस वास्तु' : 'Office Vastu'}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateReport}
            disabled={taggedCountForMode === 0}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-40 ${
              currentStep === 'step3-report'
                ? 'bg-emerald-700 text-white'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            <FileBarChart2 className="w-4 h-4 mb-0.5" />
            <span>
              {isHi ? 'रिपोर्ट' : 'Report'} ({taggedCountForMode})
            </span>
          </button>
        </div>
      </nav>
    </section>
  );
};
