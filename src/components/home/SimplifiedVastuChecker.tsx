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
  Maximize2, 
  Sun, 
  Waves, 
  Cylinder, 
  Filter, 
  BatteryCharging, 
  Wind, 
  Flame, 
  Droplets, 
  Lock, 
  RefreshCw,
  ArrowRight, 
  RotateCcw, 
  Download, 
  Share2, 
  Sliders, 
  Check, 
  X, 
  Smartphone,
  Pause,
  Play,
  BookmarkCheck,
  ShieldCheck,
  Layers
} from 'lucide-react';
import { Language } from '../../types';
import { 
  ALL_TAG_ITEMS, 
  TagItemId, 
  TagCategory, 
  get16Direction, 
  get32EntrancePada,
  generateComprehensiveVastuReport, 
  ComprehensiveReportResult 
} from '../../data/comprehensiveVastuEngine';
import { downloadComprehensiveVastuPdf } from '../../utils/generateComprehensivePdf';
import { useAuth } from '../../context/AuthContext';
import { saveVastuReportToFirestore } from '../../services/firebase';

interface SimplifiedVastuCheckerProps {
  currentLang: Language;
  onOpenBooking?: (service?: string) => void;
}

export const SimplifiedVastuChecker: React.FC<SimplifiedVastuCheckerProps> = ({
  currentLang,
  onOpenBooking
}) => {
  const isHi = currentLang === 'hi';
  const { user, isAuthenticated, loginWithFirebaseGoogle } = useAuth();

  // Wizard Step: 'hero' | 'step1-lock' | 'step2-walk' | 'step3-report'
  const [currentStep, setCurrentStep] = useState<'hero' | 'step1-lock' | 'step2-walk' | 'step3-report'>('hero');

  // Active Category Tab in Step 2: 'rooms' | 'structure' | 'objects'
  const [activeTab, setActiveTab] = useState<TagCategory>('rooms');

  // Smoothed Sensor Readings
  const [liveHeading, setLiveHeading] = useState<number>(45); // default NE
  const [isSensorActive, setIsSensorActive] = useState<boolean>(false);
  const [sensorPermissionError, setSensorPermissionError] = useState<string | null>(null);
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [frozenHeading, setFrozenHeading] = useState<number>(45);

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

  // Smooth filter refs
  const smoothedHeadingRef = useRef<number>(45);
  const checkerRef = useRef<HTMLDivElement>(null);

  // Start Live Motion / Compass Sensor
  const initCompassSensor = async () => {
    setSensorPermissionError(null);

    // iOS 13+ requires explicit user gesture permission
    if (typeof (DeviceOrientationEvent as any)?.requestPermission === 'function') {
      try {
        const response = await (DeviceOrientationEvent as any).requestPermission();
        if (response !== 'granted') {
          setSensorPermissionError(
            isHi
              ? 'सेंसर अनुमति अस्वीकृत हुई। आप नीचे दिए गए मैन्युअल डायल का उपयोग कर सकते हैं।'
              : 'Motion sensor access denied. Use the manual dial below.'
          );
          setUseManualCompass(true);
          return;
        }
      } catch (err) {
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

  // Sensor Listener with Low-Pass Exponential Moving Average & 2° Deadband
  useEffect(() => {
    if (!isSensorActive || isFrozen) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      let rawHeading: number | null = null;

      // iOS WebKit Compass
      if ((e as any).webkitCompassHeading !== undefined && (e as any).webkitCompassHeading !== null) {
        rawHeading = (e as any).webkitCompassHeading;
      } 
      // Android / W3C standard absolute heading
      else if ((e as any).absolute && e.alpha !== null) {
        rawHeading = (360 - e.alpha) % 360;
      } else if (e.alpha !== null) {
        rawHeading = (360 - e.alpha) % 360;
      }

      if (rawHeading !== null) {
        const normalizedRaw = ((Math.round(rawHeading) % 360) + 360) % 360;
        const currentSmoothed = smoothedHeadingRef.current;

        // Circular delta calculation across 0/360 boundary
        const diff = ((normalizedRaw - currentSmoothed + 540) % 360) - 180;

        // 2° Deadband threshold: Ignore micro-jitter vibrations completely
        if (Math.abs(diff) < 2) {
          return;
        }

        // Exponential Moving Average (EMA) low-pass filter (alpha = 0.22)
        const nextSmoothed = ((currentSmoothed + diff * 0.22) + 360) % 360;
        smoothedHeadingRef.current = nextSmoothed;
        setLiveHeading(Math.round(nextSmoothed));
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute' as any, handleOrientation, true);

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('deviceorientationabsolute' as any, handleOrientation, true);
    };
  }, [isSensorActive, isFrozen]);

  // Current Active Heading
  const activeHeading = isFrozen 
    ? frozenHeading 
    : (useManualCompass ? manualHeading : liveHeading);

  const currentDir = get16Direction(activeHeading);

  // Scroll to checker container
  const scrollToChecker = () => {
    if (checkerRef.current) {
      checkerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Actions
  const handleStartVastuCheck = () => {
    setCurrentStep('step1-lock');
    initCompassSensor();
    setTimeout(scrollToChecker, 60);
  };

  const handleLockCenter = () => {
    setLockedCenterHeading(activeHeading);
    setCurrentStep('step2-walk');
    setTimeout(scrollToChecker, 60);
  };

  const handleToggleFreeze = () => {
    if (!isFrozen) {
      setFrozenHeading(activeHeading);
      setIsFrozen(true);
    } else {
      setIsFrozen(false);
    }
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
    const report = generateComprehensiveVastuReport(taggedRecords);
    setReportResult(report);
    setCurrentStep('step3-report');
    setIsSavedToCloud(false);
    setTimeout(scrollToChecker, 60);

    // Auto-save to cloud if user is logged in
    if (user?.uid) {
      saveVastuReportToFirestore(user.uid, report)
        .then(() => setIsSavedToCloud(true))
        .catch(() => {});
    }
  };

  const handleResetCheck = () => {
    setTaggedRecords({});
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
      console.error('PDF error:', err);
      alert(isHi ? 'पीडीएफ डाउनलोड में समस्या आई, कृपया पुनः प्रयास करें।' : 'Failed to generate PDF. Please try again.');
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const handleShareWhatsApp = () => {
    if (!reportResult) return;
    const shareText = isHi
      ? `मैंने अपने घर का संपूर्ण वास्तु वैदिक विजडम से सिर्फ 2 मिनट में चेक किया! मेरा स्कोर: ${reportResult.overallScore}/100 (${reportResult.gradeHi})। आप भी अपने घर का वास्तु निःशुल्क जांचें: https://www.vedicwisdom.world`
      : `I just checked my home's complete Vastu in 2 minutes with Vedic Wisdom! My Home Score: ${reportResult.overallScore}/100 (${reportResult.gradeEn}). Check yours for free: https://www.vedicwisdom.world`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const handleCloudSave = async () => {
    if (!reportResult) return;
    if (!isAuthenticated) {
      try {
        await loginWithFirebaseGoogle();
      } catch (err) {
        return;
      }
    }
    if (user?.uid) {
      await saveVastuReportToFirestore(user.uid, reportResult);
      setIsSavedToCloud(true);
    }
  };

  // Render Icon Helper
  const renderItemIcon = (iconName: string, className = 'w-5 h-5') => {
    switch (iconName) {
      case 'DoorOpen': return <DoorOpen className={className} />;
      case 'ChefHat': return <ChefHat className={className} />;
      case 'BedDouble': return <BedDouble className={className} />;
      case 'BookOpen': return <BookOpen className={className} />;
      case 'Sparkles': return <Sparkles className={className} />;
      case 'Bath': return <Bath className={className} />;
      case 'Footprints': return <Footprints className={className} />;
      case 'Maximize2': return <Maximize2 className={className} />;
      case 'Sun': return <Sun className={className} />;
      case 'Waves': return <Waves className={className} />;
      case 'Cylinder': return <Cylinder className={className} />;
      case 'Filter': return <Filter className={className} />;
      case 'BatteryCharging': return <BatteryCharging className={className} />;
      case 'Wind': return <Wind className={className} />;
      case 'Flame': return <Flame className={className} />;
      case 'Droplets': return <Droplets className={className} />;
      case 'Lock': return <Lock className={className} />;
      case 'RefreshCw': return <RefreshCw className={className} />;
      default: return <Compass className={className} />;
    }
  };

  const taggedCount = Object.keys(taggedRecords).length;
  const currentCategoryItems = ALL_TAG_ITEMS.filter(item => item.category === activeTab);

  return (
    <div ref={checkerRef} className="w-full transition-colors duration-300">
      
      {/* ============================================================== */}
      {/* 1. HERO SECTION (Sandalwood Cream & Obsidian Slate)            */}
      {/* ============================================================== */}
      <section className="relative overflow-hidden pt-6 pb-12 sm:pt-10 sm:pb-16 bg-[#FAF6F0] dark:bg-[#121110] border-b border-[#E8DEC8] dark:border-[#262320] transition-colors duration-300">
        
        {/* Subtle Warm Sacred Aura */}
        <div className="absolute inset-0 pointer-events-none opacity-30 dark:opacity-15 flex items-center justify-center">
          <div className="w-[480px] h-[480px] rounded-full bg-radial from-[#D4AF37]/20 via-transparent to-transparent blur-3xl" />
        </div>

        <div className="container max-w-3xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-4">
          
          {/* Minimalist Vector SVG Logo */}
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white dark:bg-[#1C1A18] shadow-sm border border-[#E8DEC8] dark:border-[#2D2A26]">
            <svg 
              className="w-10 h-10 text-[#4A0E17] dark:text-[#E0A96D]" 
              viewBox="0 0 100 100" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Vedic Wisdom Emblem"
            >
              <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="41" stroke="#D4AF37" strokeWidth="1.5" />
              <path d="M50 14 L53 32 L50 28 L47 32 Z" fill="#4A0E17" className="dark:fill-[#E0A96D]" />
              <path d="M50 86 L53 68 L50 72 L47 68 Z" fill="#D4AF37" />
              <path d="M14 50 L32 47 L28 50 L32 53 Z" fill="#D4AF37" />
              <path d="M86 50 L68 47 L72 50 L68 53 Z" fill="#D4AF37" />
              <circle cx="50" cy="50" r="8" fill="#4A0E17" className="dark:fill-[#D4AF37]" />
              <circle cx="50" cy="50" r="3.5" fill="#FAF6F0" className="dark:fill-[#121110]" />
            </svg>
          </div>

          {/* Trust Badge */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#4A0E17]/8 dark:bg-[#D4AF37]/15 border border-[#4A0E17]/15 dark:border-[#D4AF37]/30 text-xs font-bold text-[#4A0E17] dark:text-[#F3E5AB]">
            <span className="w-2 h-2 rounded-full bg-[#4A0E17] dark:bg-[#D4AF37] animate-pulse" />
            <span>
              {isHi
                ? '१००% वैज्ञानिक • बिना तोड़फोड़ • २ मिनट में सटीक रिपोर्ट'
                : '100% Practical • Zero-Demolition • Instant 2-Min Report'}
            </span>
          </div>

          {/* Primary Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1E1B18] dark:text-[#F5F3EF] leading-tight">
            {isHi ? (
              <>अपने घर का वास्तु जांचें केवल <span className="text-[#4A0E17] dark:text-[#E0A96D]">2 मिनट में</span> — बस घूमें और टैप करें</>
            ) : (
              <>Check Your Home's Vastu in <span className="text-[#4A0E17] dark:text-[#E0A96D]">2 Minutes</span> — Just Walk & Tap</>
            )}
          </h1>

          {/* Subtitle */}
          <p className="max-w-xl mx-auto text-sm sm:text-base text-[#4A453E] dark:text-[#B8B2A7] font-normal leading-relaxed">
            {isHi
              ? 'बिना किसी जटिल नक़्शे या कठिन भाषा के। अपने घर के केंद्र में खड़े हों, मोबाइल को कमरों, सीढ़ी व मुख्य उपकरणों की ओर घुमाएं और पाएं संपूर्ण रिपोर्ट व बिना-तोड़फोड़ के सरल उपाय।'
              : 'Zero complex blueprints. Stand at the center of your home, point your phone at key rooms, stairs, and appliances, and get an instant Vastu score with actionable zero-demolition remedies.'}
          </p>

          {/* Primary Single CTA Button */}
          {currentStep === 'hero' && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={handleStartVastuCheck}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#4A0E17] hover:bg-[#5E121E] text-[#FAF6F0] font-bold text-base sm:text-lg shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center space-x-3 cursor-pointer border border-[#D4AF37]/40"
              >
                <span>{isHi ? 'शुरू करें फ्री वास्तु जांच' : 'Start Free Home Vastu Check'}</span>
                <ArrowRight className="w-5 h-5 text-[#D4AF37]" />
              </button>
            </div>
          )}

          {/* 3 Step Magic Quick Indicator */}
          <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-3 max-w-md mx-auto text-left">
            <div className={`p-2.5 rounded-xl border text-xs transition-all ${currentStep === 'step1-lock' ? 'bg-[#4A0E17] text-white border-[#4A0E17] shadow-sm' : 'bg-white/80 dark:bg-[#1C1A18] text-[#5A544C] dark:text-[#A8A298] border-[#E8DEC8] dark:border-[#2D2A26]'}`}>
              <div className="font-bold text-[10px] opacity-75">{isHi ? 'चरण १' : 'Step 1'}</div>
              <div className="font-bold text-xs mt-0.5 truncate">{isHi ? 'सेंटर लॉक' : 'Center Lock'}</div>
            </div>
            <div className={`p-2.5 rounded-xl border text-xs transition-all ${currentStep === 'step2-walk' ? 'bg-[#4A0E17] text-white border-[#4A0E17] shadow-sm' : 'bg-white/80 dark:bg-[#1C1A18] text-[#5A544C] dark:text-[#A8A298] border-[#E8DEC8] dark:border-[#2D2A26]'}`}>
              <div className="font-bold text-[10px] opacity-75">{isHi ? 'चरण २' : 'Step 2'}</div>
              <div className="font-bold text-xs mt-0.5 truncate">{isHi ? 'घूमें और टैप करें' : 'Walk & Tap'}</div>
            </div>
            <div className={`p-2.5 rounded-xl border text-xs transition-all ${currentStep === 'step3-report' ? 'bg-[#4A0E17] text-white border-[#4A0E17] shadow-sm' : 'bg-white/80 dark:bg-[#1C1A18] text-[#5A544C] dark:text-[#A8A298] border-[#E8DEC8] dark:border-[#2D2A26]'}`}>
              <div className="font-bold text-[10px] opacity-75">{isHi ? 'चरण ३' : 'Step 3'}</div>
              <div className="font-bold text-xs mt-0.5 truncate">{isHi ? 'सटीक रिपोर्ट' : 'Vastu Report'}</div>
            </div>
          </div>

        </div>
      </section>


      {/* ============================================================== */}
      {/* 2. STEP 1: BRAHMASTHAN CENTER LOCK & SMOOTHED SENSOR           */}
      {/* ============================================================== */}
      {currentStep === 'step1-lock' && (
        <section className="py-8 sm:py-14 bg-white dark:bg-[#161514] transition-colors duration-300">
          <div className="container max-w-lg mx-auto px-4 sm:px-6">
            
            <div className="p-6 sm:p-8 rounded-3xl bg-[#FAF6F0] dark:bg-[#1C1A18] border-2 border-[#E8DEC8] dark:border-[#2D2A26] shadow-xl text-center space-y-6">
              
              {/* Badge */}
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#4A0E17]/10 dark:bg-[#D4AF37]/15 text-[#4A0E17] dark:text-[#F3E5AB] text-xs font-bold">
                <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{isHi ? 'चरण १: ब्रह्मस्थान केंद्र लॉक' : 'Step 1: Center Lock (Brahmasthan)'}</span>
              </div>

              {/* Title & Visual Instruction */}
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18] dark:text-[#F5F3EF]">
                  {isHi ? 'घर के केंद्र (ब्रह्मस्थान) में खड़े हों' : 'Stand at the Center of Your Home'}
                </h2>
                <p className="mt-2 text-[#4A453E] dark:text-[#B8B2A7] text-xs sm:text-sm leading-relaxed">
                  {isHi 
                    ? 'घर के बीचों-बीच खड़े हों, किसी भी दीवार की ओर मुख करें। हमारा ऑइल-डैम्प्ड स्मूथ कंपास सटीक दिशा लॉक करेगा।'
                    : 'Stand approximately in the middle of your home, face any outer wall, and tap Lock Center.'}
                </p>
              </div>

              {/* Smooth Oil-Damped Compass Dial */}
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 mx-auto flex items-center justify-center">
                
                {/* Outer Ring */}
                <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#D4AF37]/40 dark:border-[#D4AF37]/30 bg-white/50 dark:bg-black/20" />

                {/* Rotating Stabilized Compass Needle Dial */}
                <div 
                  className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full border-4 border-[#4A0E17] dark:border-[#D4AF37] bg-white dark:bg-[#24211E] shadow-md flex items-center justify-center transition-transform duration-300 ease-out"
                  style={{ transform: `rotate(${-activeHeading}deg)` }}
                >
                  <div className="absolute top-2 font-bold text-xs text-[#DC2626]">N</div>
                  <div className="absolute bottom-2 font-bold text-xs text-stone-400">S</div>
                  <div className="absolute right-2 font-bold text-xs text-stone-400">E</div>
                  <div className="absolute left-2 font-bold text-xs text-stone-400">W</div>
                  <div className="w-1.5 h-4 bg-[#DC2626] absolute top-5 rounded-full" />
                </div>

                {/* Fixed Center Anchor Icon */}
                <div className="absolute z-10 flex flex-col items-center justify-center">
                  <div className="w-11 h-11 rounded-full bg-[#4A0E17] text-[#FAF6F0] flex items-center justify-center shadow-lg border-2 border-[#D4AF37]">
                    <Smartphone className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <div className="mt-1 px-2.5 py-0.5 rounded-full bg-[#4A0E17] text-[10px] font-mono font-bold text-white shadow-xs">
                    {activeHeading}° {currentDir.code}
                  </div>
                </div>

              </div>

              {/* Live Facing Readout */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#24211E] border border-[#E8DEC8] dark:border-[#2D2A26] flex items-center justify-between">
                <div className="text-left">
                  <span className="text-[11px] text-[#7A7265] dark:text-[#9E9689] block">
                    {isHi ? 'वर्तमान दिशा' : 'Facing Direction'}
                  </span>
                  <strong className="text-sm sm:text-base font-bold text-[#1E1B18] dark:text-[#F5F3EF]">
                    {isHi ? currentDir.nameHi : currentDir.nameEn} • {activeHeading}°
                  </strong>
                </div>

                {/* Freeze / Lock Reading Toggle Button */}
                <button
                  type="button"
                  onClick={handleToggleFreeze}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                    isFrozen
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200'
                  }`}
                  title={isFrozen ? 'Unlock live compass' : 'Freeze current angle'}
                >
                  {isFrozen ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{isFrozen ? (isHi ? 'अनफ्रीज़' : 'Live') : (isHi ? 'फ्रीज़' : 'Freeze')}</span>
                </button>
              </div>

              {/* Sensor Error / Desktop Fallback Toggle */}
              {sensorPermissionError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-left text-xs text-amber-800 dark:text-amber-200 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>{sensorPermissionError}</span>
                </div>
              )}

              {/* Manual Rotary Slider for Desktop */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setUseManualCompass(!useManualCompass)}
                  className="text-xs font-semibold text-[#7A7265] dark:text-[#A8A298] hover:text-[#4A0E17] dark:hover:text-[#D4AF37] underline cursor-pointer inline-flex items-center space-x-1"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>
                    {useManualCompass
                      ? (isHi ? 'वापस ऑटो-सेंसर चालू करें' : 'Switch back to auto-sensor')
                      : (isHi ? 'कंप्यूटर या मैन्युअल डायल उपयोग करें' : 'Use manual dial slider')}
                  </span>
                </button>

                {useManualCompass && (
                  <div className="mt-3 p-3.5 rounded-2xl bg-white dark:bg-[#24211E] border border-[#E8DEC8] dark:border-[#2D2A26] text-left space-y-2">
                    <div className="flex justify-between text-xs font-bold text-[#1E1B18] dark:text-[#F5F3EF]">
                      <span>{isHi ? 'मैन्युअल कोण स्लाइडर' : 'Manual Compass Angle'}</span>
                      <span className="text-[#4A0E17] dark:text-[#D4AF37] font-mono">{manualHeading}° ({currentDir.code})</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="359"
                      value={manualHeading}
                      onChange={(e) => setManualHeading(Number(e.target.value))}
                      className="w-full accent-[#4A0E17] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-stone-400 font-bold">
                      <span>N (0°)</span>
                      <span>E (90°)</span>
                      <span>S (180°)</span>
                      <span>W (270°)</span>
                      <span>N (360°)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Big Action Button */}
              <button
                type="button"
                onClick={handleLockCenter}
                className="w-full py-4 rounded-2xl bg-[#4A0E17] hover:bg-[#5E121E] text-[#FAF6F0] font-bold text-base shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center space-x-2 cursor-pointer border border-[#D4AF37]/40"
              >
                <Lock className="w-5 h-5 text-[#D4AF37]" />
                <span>{isHi ? 'सेंटर लॉक करें और शुरू करें' : 'Lock Center & Start'}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

            </div>

          </div>
        </section>
      )}


      {/* ============================================================== */}
      {/* 3. STEP 2: WALK & TAP TAGGING ACROSS 3 CATEGORIES              */}
      {/* ============================================================== */}
      {currentStep === 'step2-walk' && (
        <section className="py-6 sm:py-12 bg-white dark:bg-[#161514] transition-colors duration-300">
          <div className="container max-w-3xl mx-auto px-4 sm:px-6 space-y-5">

            {/* STICKY STABILIZED LIVE COMPASS HEADER */}
            <div className="sticky top-16 z-30 p-3.5 sm:p-4 rounded-2xl bg-[#FAF6F0]/95 dark:bg-[#1C1A18]/95 backdrop-blur-md border-2 border-[#4A0E17]/25 dark:border-[#D4AF37]/35 shadow-lg flex items-center justify-between gap-3">
              
              <div className="flex items-center space-x-3">
                {/* Mini Needle */}
                <div 
                  className="w-11 h-11 rounded-full border-2 border-[#4A0E17] dark:border-[#D4AF37] bg-white dark:bg-[#24211E] flex items-center justify-center shadow-xs transition-transform duration-300 ease-out shrink-0"
                  style={{ transform: `rotate(${-activeHeading}deg)` }}
                >
                  <div className="w-1 h-3.5 bg-[#DC2626] absolute top-1 rounded-full" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#4A0E17] dark:bg-[#D4AF37]" />
                </div>

                <div>
                  <div className="text-[10px] font-bold text-[#7A7265] dark:text-[#9E9689] uppercase tracking-wide flex items-center gap-1.5">
                    <span>{isHi ? 'दिशा संरेखण' : 'Live Direction'}</span>
                    {isFrozen && (
                      <span className="px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black text-[9px]">
                        LOCKED
                      </span>
                    )}
                  </div>
                  <div className="font-serif text-sm sm:text-base font-bold text-[#1E1B18] dark:text-[#F5F3EF]">
                    {isHi ? currentDir.nameHi : currentDir.nameEn}
                    <span className="text-xs font-mono ml-1.5 text-[#B45309] dark:text-[#E0A96D]">
                      • {activeHeading}°
                    </span>
                  </div>
                </div>
              </div>

              {/* Controls: Freeze Toggle + Tagged Counter */}
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleToggleFreeze}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1 transition-all cursor-pointer ${
                    isFrozen
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-white dark:bg-[#24211E] text-stone-700 dark:text-stone-300 border border-[#E8DEC8] dark:border-[#2D2A26] hover:bg-stone-100'
                  }`}
                  title={isFrozen ? 'Unlock reading' : 'Freeze reading'}
                >
                  {isFrozen ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{isFrozen ? (isHi ? 'अनफ्रीज़' : 'Live') : (isHi ? 'फ्रीज़' : 'Freeze')}</span>
                </button>

                <span className="px-3 py-1.5 rounded-xl bg-[#4A0E17] text-[#FAF6F0] text-xs font-bold shadow-xs">
                  {taggedCount} {isHi ? 'दर्ज' : 'Tagged'}
                </span>
              </div>

            </div>

            {/* Quick Walk Guide */}
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] dark:bg-[#1C1A18] border border-[#E8DEC8] dark:border-[#2D2A26] flex items-center justify-between text-xs text-[#5A544C] dark:text-[#B8B2A7]">
              <span>
                {isHi
                  ? 'कमरे या सामान की ओर फोन घुमाएं और नीचे कार्ड पर टैप करें।'
                  : 'Point phone towards the item and tap its card below to tag.'}
              </span>
              <button
                type="button"
                onClick={() => setUseManualCompass(!useManualCompass)}
                className="text-[#4A0E17] dark:text-[#E0A96D] font-bold underline ml-2 cursor-pointer"
              >
                {useManualCompass ? (isHi ? 'सेंसर' : 'Sensor') : (isHi ? 'स्लाइडर' : 'Manual')}
              </button>
            </div>

            {/* Manual Slider if active */}
            {useManualCompass && (
              <div className="p-3.5 rounded-2xl bg-[#FAF6F0] dark:bg-[#1C1A18] border border-[#E8DEC8] dark:border-[#2D2A26] space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-[#1E1B18] dark:text-[#F5F3EF]">
                  <span>{isHi ? 'मैन्युअल दिशा समायोजन' : 'Adjust Compass Degree'}</span>
                  <span className="text-[#4A0E17] dark:text-[#D4AF37] font-mono">{manualHeading}° ({currentDir.code})</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={manualHeading}
                  onChange={(e) => setManualHeading(Number(e.target.value))}
                  className="w-full accent-[#4A0E17] cursor-pointer"
                />
              </div>
            )}

            {/* 3 ORGANIZED CATEGORY TABS */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#FAF6F0] dark:bg-[#1C1A18] border border-[#E8DEC8] dark:border-[#2D2A26]">
              <button
                type="button"
                onClick={() => setActiveTab('rooms')}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'rooms'
                    ? 'bg-[#4A0E17] text-[#FAF6F0] shadow-sm'
                    : 'text-[#5A544C] dark:text-[#A8A298] hover:text-[#1E1B18] dark:hover:text-white'
                }`}
              >
                {isHi ? '१. मुख्य कमरे (Rooms)' : '1. Rooms'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('structure')}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'structure'
                    ? 'bg-[#4A0E17] text-[#FAF6F0] shadow-sm'
                    : 'text-[#5A544C] dark:text-[#A8A298] hover:text-[#1E1B18] dark:hover:text-white'
                }`}
              >
                {isHi ? '२. बनावट व खुला (Structure)' : '2. Structure'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('objects')}
                className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'objects'
                    ? 'bg-[#4A0E17] text-[#FAF6F0] shadow-sm'
                    : 'text-[#5A544C] dark:text-[#A8A298] hover:text-[#1E1B18] dark:hover:text-white'
                }`}
              >
                {isHi ? '३. मुख्य सामान (Objects)' : '3. Objects'}
              </button>
            </div>

            {/* TAG ITEM CARDS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentCategoryItems.map((item) => {
                const recordedDeg = taggedRecords[item.id];
                const isTagged = recordedDeg !== undefined && recordedDeg !== null;
                const recDir = isTagged ? get16Direction(recordedDeg) : null;
                const pada = (isTagged && item.id === 'entrance') ? get32EntrancePada(recordedDeg) : null;

                return (
                  <div
                    key={item.id}
                    onClick={() => handleTapItem(item.id)}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer select-none ${
                      isTagged
                        ? 'bg-emerald-50/90 dark:bg-emerald-950/25 border-emerald-500 shadow-sm scale-[1.01]'
                        : 'bg-[#FAF6F0] dark:bg-[#1C1A18] border-[#E8DEC8] dark:border-[#2D2A26] hover:border-[#4A0E17]/40 dark:hover:border-[#D4AF37]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2.5 rounded-xl ${
                          isTagged 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-white dark:bg-[#24211E] text-[#4A0E17] dark:text-[#E0A96D] border border-[#E8DEC8] dark:border-[#2D2A26]'
                        }`}>
                          {renderItemIcon(item.icon, 'w-5 h-5')}
                        </div>
                        <div>
                          <h3 className="font-serif text-sm sm:text-base font-bold text-[#1E1B18] dark:text-[#F5F3EF] leading-tight">
                            {isHi ? item.nameHi : item.nameEn}
                          </h3>
                          <p className="text-[11px] text-[#7A7265] dark:text-[#9E9689] mt-0.5 line-clamp-1">
                            {isHi ? item.subtitleHi : item.subtitleEn}
                          </p>
                        </div>
                      </div>

                      {/* Tag State */}
                      {isTagged ? (
                        <div className="flex items-center space-x-1">
                          <button
                            type="button"
                            onClick={(e) => handleRemoveItem(item.id, e)}
                            className="p-1 rounded-full text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                            title="Remove"
                            aria-label="Remove item"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] font-bold text-[#4A0E17] dark:text-[#E0A96D] px-2 py-0.5 rounded-lg bg-white dark:bg-[#24211E] border border-[#E8DEC8] dark:border-[#2D2A26]">
                          {isHi ? '+ टैप करें' : '+ Tap'}
                        </span>
                      )}
                    </div>

                    {/* Bottom Status Feedback */}
                    <div className="mt-2.5 pt-2 border-t border-stone-200/60 dark:border-stone-800 flex items-center justify-between text-xs">
                      {isTagged && recDir ? (
                        <div className="text-emerald-700 dark:text-emerald-300 font-bold flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate">
                            {isHi 
                              ? `✓ ${recDir.nameHi} (${Math.round(recordedDeg)}°)`
                              : `✓ Saved in ${recDir.nameEn} • ${Math.round(recordedDeg)}°`}
                            {pada && ` [${pada.code}]`}
                          </span>
                        </div>
                      ) : (
                        <div className="text-[#8A8275] dark:text-[#7A746B] text-[10px] truncate">
                          {isHi ? `आदर्श: ${item.recommendedDirectionHi}` : `Ideal: ${item.recommendedDirectionEn}`}
                        </div>
                      )}

                      <span className="text-[10px] text-stone-400">
                        {isTagged ? (isHi ? 'अपडेट हेतु पुनः टैप करें' : 'Tap to update') : ''}
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep('step1-lock')}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isHi ? 'पुनः सेंटर लॉक करें' : 'Re-lock Center'}</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateReport}
                disabled={taggedCount === 0}
                className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                  taggedCount > 0
                    ? 'bg-[#4A0E17] hover:bg-[#5E121E] text-[#FAF6F0] shadow-lg hover:-translate-y-0.5 border border-[#D4AF37]/40'
                    : 'bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                <span>
                  {isHi 
                    ? `मेरा संपूर्ण वास्तु रिपोर्ट देखें (${taggedCount} मदें)` 
                    : `Generate My Vastu Report (${taggedCount} Items)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </section>
      )}


      {/* ============================================================== */}
      {/* 4. STEP 3: DETAILED DIAGNOSTIC & ZERO-DEMOLITION REMEDIES      */}
      {/* ============================================================== */}
      {currentStep === 'step3-report' && reportResult && (
        <section className="py-8 sm:py-14 bg-[#FAF6F0] dark:bg-[#121110] transition-colors duration-300">
          <div className="container max-w-4xl mx-auto px-4 sm:px-6 space-y-6">

            {/* Back button & Title Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8DEC8] dark:border-[#262320] pb-4">
              <div>
                <button
                  type="button"
                  onClick={() => setCurrentStep('step2-walk')}
                  className="text-xs font-semibold text-[#7A7265] dark:text-[#A8A298] hover:text-[#4A0E17] dark:hover:text-[#D4AF37] flex items-center space-x-1 mb-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isHi ? 'मदें बदलें या जोड़ें' : 'Adjust Tagged Items'}</span>
                </button>
                <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#1E1B18] dark:text-[#F5F3EF]">
                  {isHi ? 'गृह वास्तु निदान एवं संपूर्ण रिपोर्ट' : 'Home Vastu Diagnostic & Remedial Report'}
                </h2>
                <div className="text-[11px] font-mono text-[#7A7265] dark:text-[#9E9689] mt-0.5">
                  Report ID: {reportResult.reportId} • {reportResult.totalTagged} Items Analyzed
                </div>
              </div>

              {/* Action Buttons: PDF + WhatsApp + Cloud Save */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isHi ? 'व्हाट्सएप' : 'WhatsApp'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCloudSave}
                  className={`px-3 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer transition-all ${
                    isSavedToCloud
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-[#1C1A18] text-stone-800 dark:text-stone-200 border border-[#E8DEC8] dark:border-[#2D2A26]'
                  }`}
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  <span>{isSavedToCloud ? (isHi ? 'क्लाउड में सेव है' : 'Saved to Cloud') : (isHi ? 'रिपोर्ट सेव करें' : 'Save to Cloud')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isPdfGenerating}
                  className="px-4 py-2 rounded-xl bg-[#4A0E17] hover:bg-[#5E121E] text-[#FAF6F0] text-xs font-bold shadow-sm border border-[#D4AF37]/40 flex items-center space-x-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>
                    {isPdfGenerating 
                      ? (isHi ? 'डाउनलोड हो रहा है...' : 'Generating...') 
                      : (isHi ? 'PDF डाउनलोड करें' : 'Download PDF')}
                  </span>
                </button>
              </div>
            </div>

            {/* Overall Home Vastu Score Card */}
            <div className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-[#1C1A18] border-2 border-[#E8DEC8] dark:border-[#2D2A26] shadow-lg flex flex-col sm:flex-row items-center gap-6">
              
              {/* Circular Gauge */}
              <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke="#E8DEC8"
                    strokeWidth="9"
                    fill="none"
                    className="dark:stroke-stone-800"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke={reportResult.overallScore >= 70 ? '#10B981' : '#F59E0B'}
                    strokeWidth="9"
                    strokeDasharray="264"
                    strokeDashoffset={264 - (264 * reportResult.overallScore) / 100}
                    strokeLinecap="round"
                    fill="none"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-3xl font-extrabold text-[#1E1B18] dark:text-[#F5F3EF]">
                    {reportResult.overallScore}
                  </span>
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    / 100
                  </span>
                </div>
              </div>

              {/* Assessment Breakdown */}
              <div className="space-y-1.5 text-center sm:text-left flex-1">
                <div className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isHi ? reportResult.gradeHi : reportResult.gradeEn}</span>
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#1E1B18] dark:text-[#F5F3EF]">
                  {reportResult.overallScore >= 80 
                    ? (isHi ? 'शुभ एवं संतुलित ऊर्जा क्षेत्र' : 'Auspicious Spatial Energy Field')
                    : (isHi ? 'व्यावहारिक उपायों से शत-प्रतिशत सुधार संभव' : 'Zero-Demolition Correction Plan Available')}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A453E] dark:text-[#B8B2A7] leading-relaxed">
                  {isHi ? reportResult.summaryHi : reportResult.summaryEn}
                </p>
                <div className="pt-1 text-[11px] text-[#7A7265] dark:text-[#9E9689] flex flex-wrap gap-3 justify-center sm:justify-start">
                  <span>{isHi ? `कमरे: ${reportResult.roomsCount}` : `Rooms: ${reportResult.roomsCount}`}</span>
                  <span>•</span>
                  <span>{isHi ? `बनावट: ${reportResult.structureCount}` : `Structure: ${reportResult.structureCount}`}</span>
                  <span>•</span>
                  <span>{isHi ? `उपकरण: ${reportResult.objectsCount}` : `Objects: ${reportResult.objectsCount}`}</span>
                </div>
              </div>

            </div>

            {/* 1. BALANCED SECTION (GREEN) */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <h3 className="font-serif text-lg font-bold text-emerald-800 dark:text-emerald-300">
                  {isHi ? 'संतुलित एवं शुभ स्थान (Balanced Elements)' : 'Balanced & Auspicious Placements'}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold">
                  {reportResult.balancedItems.length}
                </span>
              </div>

              {reportResult.balancedItems.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1C1A18] border border-[#E8DEC8] dark:border-[#2D2A26] text-xs text-stone-500">
                  {isHi ? 'कोई मद इस श्रेणी में नहीं है।' : 'No balanced items recorded.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {reportResult.balancedItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#1C1A18] border-2 border-emerald-200 dark:border-emerald-900/50 shadow-xs space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1E1B18] dark:text-[#F5F3EF]">
                            {isHi ? item.nameHi : item.nameEn}
                          </h4>
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            {isHi ? item.directionNameHi : item.directionNameEn} ({Math.round(item.degrees)}°)
                            {item.padaInfo && ` • ${item.padaInfo.code} (${item.padaInfo.nameEn})`}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {isHi ? 'संतुलित' : 'Balanced'}
                        </span>
                      </div>

                      <p className="text-xs text-[#4A453E] dark:text-[#B8B2A7] leading-relaxed">
                        {isHi ? item.diagnosticHi : item.diagnosticEn}
                      </p>

                      <div className="pt-1.5 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-500 space-y-1">
                        {(isHi ? item.remediesHi : item.remediesEn).slice(0, 2).map((rem, idx) => (
                          <div key={idx} className="flex items-start space-x-1.5">
                            <span className="text-emerald-500 font-bold">•</span>
                            <span>{rem}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. DEFECTS & ZERO-DEMOLITION REMEDIES (RED / AMBER) */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <h3 className="font-serif text-lg font-bold text-red-800 dark:text-red-300">
                  {isHi ? 'सुधार की आवश्यकता एवं बिना-तोड़फोड़ के उपाय (Zero-Demolition Remedies)' : 'Suboptimal Placements & Zero-Demolition Remedies'}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/50 text-red-800 dark:text-red-300 font-bold">
                  {reportResult.defectItems.length + reportResult.attentionItems.length}
                </span>
              </div>

              {[...reportResult.defectItems, ...reportResult.attentionItems].length === 0 ? (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isHi
                      ? 'अद्भुत! आपके दर्ज किए गए सभी कमरे, बनावट व उपकरण पूर्ण रूप से अनुकूल दिशाओं में हैं।'
                      : 'Excellent! All mapped rooms, structures, and appliances are in auspicious zones.'}
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  {[...reportResult.defectItems, ...reportResult.attentionItems].map((item) => (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#1C1A18] border-2 border-red-200 dark:border-red-900/60 shadow-xs space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-stone-100 dark:border-stone-800 pb-2.5">
                        <div className="flex items-center space-x-2.5">
                          <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm sm:text-base text-[#1E1B18] dark:text-[#F5F3EF]">
                              {isHi ? item.nameHi : item.nameEn}
                            </h4>
                            <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                              {isHi ? item.directionNameHi : item.directionNameEn} ({Math.round(item.degrees)}°)
                              {item.padaInfo && ` • ${item.padaInfo.code} (${item.padaInfo.nameEn})`}
                            </span>
                          </div>
                        </div>

                        <span className="self-start sm:self-auto text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
                          {item.status === 'defect' 
                            ? (isHi ? 'दिशा दोष' : 'Defect') 
                            : (isHi ? 'ध्यान दें' : 'Attention')}
                        </span>
                      </div>

                      {/* Diagnostic Explanation (100% calm, no fear-mongering) */}
                      <p className="text-xs sm:text-sm text-[#4A453E] dark:text-[#B8B2A7] leading-relaxed">
                        {isHi ? item.diagnosticHi : item.diagnosticEn}
                      </p>

                      {/* Practical Zero-Demolition Remedy Box */}
                      <div className="p-3.5 rounded-xl bg-[#FAF6F0] dark:bg-[#24211E] border border-[#E8DEC8] dark:border-[#2D2A26] space-y-1.5">
                        <div className="flex items-center space-x-1.5 text-xs font-bold text-[#4A0E17] dark:text-[#E0A96D]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{isHi ? 'सरल बिना-तोड़फोड़ के उपाय (Zero-Demolition Steps):' : 'Zero-Demolition Remedial Steps:'}</span>
                        </div>
                        <ul className="space-y-1 text-xs text-[#3E3932] dark:text-[#D4CEC3]">
                          {(isHi ? item.remediesHi : item.remediesEn).map((rem, idx) => (
                            <li key={idx} className="flex items-start space-x-2">
                              <span className="text-[#D4AF37] font-bold mt-0.5">✓</span>
                              <span>{rem}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Final Action Bar */}
            <div className="p-5 rounded-3xl bg-[#4A0E17] text-[#FAF6F0] border-2 border-[#D4AF37]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-0.5 text-center sm:text-left">
                <h4 className="font-serif text-base sm:text-lg font-bold text-white">
                  {isHi ? 'संदीप के. त्रिपाठी के साथ 1-on-1 परामर्श' : 'Want a 1-on-1 Personal Consultation?'}
                </h4>
                <p className="text-xs text-stone-200">
                  {isHi
                    ? '10+ वर्षों का अनुभव • पूर्णतः बिना तोड़फोड़ • आवासीय एवं व्यापारिक वास्तु योजना।'
                    : '10+ Years Experience • 0% Demolition • Complete Residential & Business Guidance.'}
                </p>
              </div>

              <div className="flex items-center space-x-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleResetCheck}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                >
                  {isHi ? 'पुनः जांचें' : 'Retake'}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBooking ? onOpenBooking('vastu') : window.open('https://wa.me/919039757766', '_blank')}
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#B48F28] text-stone-950 text-xs sm:text-sm font-bold shadow-md cursor-pointer transition-all hover:scale-105"
                >
                  {isHi ? 'परामर्श बुक करें' : 'Book Session'}
                </button>
              </div>
            </div>

          </div>
        </section>
      )}

    </div>
  );
};
