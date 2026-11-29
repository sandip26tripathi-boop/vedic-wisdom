import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  CheckCircle2, 
  AlertTriangle, 
  DoorOpen, 
  Flame, 
  Bed, 
  Bath, 
  Sparkles, 
  BookOpen, 
  ArrowRight, 
  RotateCcw, 
  Download, 
  Share2, 
  Sliders, 
  Lock, 
  ChevronRight,
  ShieldCheck,
  Check,
  X,
  Smartphone
} from 'lucide-react';
import { Language } from '../../types';
import { 
  ROOMS_CONFIG, 
  RoomId, 
  getDirectionFromHeading, 
  generateVastuReport, 
  VastuReportResult 
} from '../../data/simpleVastuEngine';
import { downloadSimpleVastuPdf } from '../../utils/generateSimpleVastuPdf';

interface SimplifiedVastuCheckerProps {
  currentLang: Language;
  onOpenBooking?: (service?: string) => void;
  onScrollToPro?: () => void;
}

export const SimplifiedVastuChecker: React.FC<SimplifiedVastuCheckerProps> = ({
  currentLang,
  onOpenBooking,
  onScrollToPro
}) => {
  const isHi = currentLang === 'hi';

  // Wizard Step: 'hero' | 'step1-lock' | 'step2-walk' | 'step3-report'
  const [currentStep, setCurrentStep] = useState<'hero' | 'step1-lock' | 'step2-walk' | 'step3-report'>('hero');

  // Live heading in degrees (0 - 359)
  const [liveHeading, setLiveHeading] = useState<number>(45); // default NE
  const [isSensorActive, setIsSensorActive] = useState<boolean>(false);
  const [sensorPermissionError, setSensorPermissionError] = useState<string | null>(null);
  const [manualHeading, setManualHeading] = useState<number>(45);
  const [useManualCompass, setUseManualCompass] = useState<boolean>(false);

  // Center locked heading
  const [lockedCenterHeading, setLockedCenterHeading] = useState<number | null>(null);

  // Recorded rooms: roomId -> degrees
  const [recordedRooms, setRecordedRooms] = useState<Partial<Record<RoomId, number>>>({});

  // Active room for manual override modal / popover
  const [directionPickerRoom, setDirectionPickerRoom] = useState<RoomId | null>(null);

  // Generated Report Result
  const [reportResult, setReportResult] = useState<VastuReportResult | null>(null);
  const [isPdfGenerating, setIsPdfGenerating] = useState<boolean>(false);

  // Container refs for smooth scrolling
  const checkerRef = useRef<HTMLDivElement>(null);

  // Start live orientation sensor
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
              : 'Compass sensor access denied. You can use the manual compass dial below.'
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

  // Sensor event listener
  useEffect(() => {
    if (!isSensorActive) return;

    let lastHeading = liveHeading;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      let heading: number | null = null;

      // iOS WebKit Compass
      if ((e as any).webkitCompassHeading !== undefined && (e as any).webkitCompassHeading !== null) {
        heading = (e as any).webkitCompassHeading;
      } 
      // Android / W3C standard absolute heading
      else if ((e as any).absolute && e.alpha !== null) {
        heading = (360 - e.alpha) % 360;
      } else if (e.alpha !== null) {
        heading = (360 - e.alpha) % 360;
      }

      if (heading !== null) {
        // Damping / low-pass filter to prevent jitter
        const normalized = ((Math.round(heading) % 360) + 360) % 360;
        // Smooth transition across 0/360 boundary
        const diff = (normalized - lastHeading + 540) % 360 - 180;
        const smoothed = (lastHeading + diff * 0.4 + 360) % 360;
        lastHeading = Math.round(smoothed);
        setLiveHeading(Math.round(smoothed));
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    window.addEventListener('deviceorientationabsolute' as any, handleOrientation, true);

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('deviceorientationabsolute' as any, handleOrientation, true);
    };
  }, [isSensorActive]);

  // Current active heading (either live sensor or manual dial)
  const activeHeading = useManualCompass ? manualHeading : liveHeading;
  const currentDirection = getDirectionFromHeading(activeHeading);

  // Scroll to checker container
  const scrollToChecker = () => {
    if (checkerRef.current) {
      checkerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handler: Start from Hero
  const handleStartVastuCheck = () => {
    setCurrentStep('step1-lock');
    initCompassSensor();
    setTimeout(scrollToChecker, 50);
  };

  // Handler: Lock Center & Start
  const handleLockCenter = () => {
    setLockedCenterHeading(activeHeading);
    setCurrentStep('step2-walk');
    setTimeout(scrollToChecker, 50);
  };

  // Handler: Tap Room Card to Save Current Direction
  const handleTapRoom = (roomId: RoomId) => {
    setRecordedRooms((prev) => ({
      ...prev,
      [roomId]: activeHeading
    }));
  };

  // Handler: Clear / Remove a room
  const handleRemoveRoom = (roomId: RoomId, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecordedRooms((prev) => {
      const next = { ...prev };
      delete next[roomId];
      return next;
    });
  };

  // Handler: Generate Report
  const handleGenerateReport = () => {
    const report = generateVastuReport(recordedRooms as Record<RoomId, number>);
    setReportResult(report);
    setCurrentStep('step3-report');
    setTimeout(scrollToChecker, 50);
  };

  // Handler: Retake / Reset
  const handleResetCheck = () => {
    setRecordedRooms({});
    setReportResult(null);
    setCurrentStep('step1-lock');
    setTimeout(scrollToChecker, 50);
  };

  // Handler: Download PDF
  const handleDownloadPdf = async () => {
    if (!reportResult) return;
    try {
      setIsPdfGenerating(true);
      await downloadSimpleVastuPdf(reportResult, currentLang);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert(isHi ? 'पीडीएफ बनाने में त्रुटि हुई, कृपया पुनः प्रयास करें।' : 'Failed to generate PDF. Please try again.');
    } finally {
      setIsPdfGenerating(false);
    }
  };

  // Handler: WhatsApp Share
  const handleShareWhatsApp = () => {
    if (!reportResult) return;
    const shareText = isHi
      ? `मैंने अपने घर का वास्तु वैदिक विजडम एआई से केवल 2 मिनट में चेक किया! मेरा घर वास्तु स्कोर है: ${reportResult.overallScore}/100 (${reportResult.gradeHi})। आप भी अपने घर का वास्तु निःशुल्क जांचें: https://vedicwisdom.in`
      : `I just checked my home's Vastu in 2 minutes with Vedic Wisdom AI! My Home Vastu Score is ${reportResult.overallScore}/100 (${reportResult.gradeEn}). Check yours for free: https://vedicwisdom.in`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  // Icon mapper helper
  const renderRoomIcon = (iconName: string, className = 'w-6 h-6') => {
    switch (iconName) {
      case 'DoorOpen': return <DoorOpen className={className} />;
      case 'Flame': return <Flame className={className} />;
      case 'Bed': return <Bed className={className} />;
      case 'Bath': return <Bath className={className} />;
      case 'Sparkles': return <Sparkles className={className} />;
      case 'BookOpen': return <BookOpen className={className} />;
      default: return <Compass className={className} />;
    }
  };

  const markedRoomsCount = Object.keys(recordedRooms).length;

  return (
    <div ref={checkerRef} className="w-full transition-colors duration-300">
      
      {/* ============================================================== */}
      {/* 1. HERO SECTION (Serene Sandalwood Cream & Deep Maroon)         */}
      {/* ============================================================== */}
      <section className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20 bg-[#FAF6F0] dark:bg-[#150B0E] border-b border-[#EAE0D2] dark:border-[#38161D] transition-colors duration-300">
        
        {/* Subtle Decorative Aura */}
        <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20 flex items-center justify-center">
          <div className="w-[500px] h-[500px] rounded-full bg-radial from-[#D4AF37]/25 via-transparent to-transparent blur-3xl" />
        </div>

        <div className="container max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center">
          
          {/* Clean SVG Vedic Wisdom Logo */}
          <div className="inline-flex items-center justify-center p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#201015] shadow-md border border-[#EAE0D2] dark:border-[#4A1821] mb-5">
            <svg 
              className="w-10 h-10 sm:w-12 sm:h-12 text-[#4A0E17] dark:text-[#E0A96D]" 
              viewBox="0 0 100 100" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Vedic Wisdom Emblem"
            >
              {/* Sacred Outer Ring */}
              <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="41" stroke="#D4AF37" strokeWidth="1.5" />
              {/* Compass Cardinal Points */}
              <path d="M50 14 L53 32 L50 28 L47 32 Z" fill="#4A0E17" className="dark:fill-[#E0A96D]" />
              <path d="M50 86 L53 68 L50 72 L47 68 Z" fill="#D4AF37" />
              <path d="M14 50 L32 47 L28 50 L32 53 Z" fill="#D4AF37" />
              <path d="M86 50 L68 47 L72 50 L68 53 Z" fill="#D4AF37" />
              {/* Lotus / Sacred Geometry Center */}
              <polygon points="50,26 65,42 60,65 40,65 35,42" stroke="currentColor" strokeWidth="1.8" fill="none" opacity="0.8" />
              <polygon points="50,74 35,58 40,35 60,35 65,58" stroke="#D4AF37" strokeWidth="1.8" fill="none" opacity="0.8" />
              <circle cx="50" cy="50" r="8" fill="#4A0E17" className="dark:fill-[#D4AF37]" />
              <circle cx="50" cy="50" r="3" fill="#FAF6F0" className="dark:fill-[#150B0E]" />
            </svg>
          </div>

          {/* Trust Pill */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#4A0E17]/10 dark:bg-[#D4AF37]/15 border border-[#4A0E17]/20 dark:border-[#D4AF37]/30 text-xs font-semibold text-[#4A0E17] dark:text-[#F3E5AB] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#4A0E17] dark:bg-[#D4AF37] animate-pulse" />
            <span>
              {isHi
                ? '१००% निःशुल्क • बिना तोड़फोड़ • २ मिनट में परिणाम'
                : '100% Free • Zero-Demolition • Instant 2-Min Analysis'}
            </span>
          </div>

          {/* Primary Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-[#4A0E17] dark:text-white leading-[1.2] mb-4">
            {isHi ? (
              <>अपने घर का वास्तु जांचें केवल <span className="text-[#B45309] dark:text-[#E0A96D]">2 मिनट में</span> — बस घूमें और टैप करें</>
            ) : (
              <>Check Your Home's Vastu in <span className="text-[#B45309] dark:text-[#E0A96D]">2 Minutes</span> — Just Walk & Tap</>
            )}
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-700 dark:text-stone-300 font-normal leading-relaxed mb-8">
            {isHi
              ? 'बिना किसी जटिल नक़्शे या कठिन भाषा के। अपने घर के बीच में खड़े हों, अपने मोबाइल को कमरों की ओर घुमाएं और पाएं सरल, व्यावहारिक वास्तु स्कोर व बिना-तोड़फोड़ उपाय।'
              : 'No complex floor plans or technical jargon needed. Simply stand at your home\'s center, point your phone at key rooms, and get an instant Vastu score with practical zero-demolition remedies.'}
          </p>

          {/* Single Prominent High-Contrast CTA Button */}
          {currentStep === 'hero' && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleStartVastuCheck}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#4A0E17] hover:bg-[#60131F] text-[#FAF6F0] font-bold text-base sm:text-lg shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center space-x-3 cursor-pointer group border border-[#D4AF37]/40"
              >
                <span>{isHi ? 'शुरू करें फ्री वास्तु जांच' : 'Start Free Home Vastu Check'}</span>
                <ArrowRight className="w-5 h-5 text-[#D4AF37] group-hover:translate-x-1 transition-transform" />
              </button>

              {onScrollToPro && (
                <button
                  type="button"
                  onClick={onScrollToPro}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-white/80 dark:bg-[#201015] hover:bg-white text-stone-800 dark:text-stone-200 font-semibold text-sm border border-[#EAE0D2] dark:border-[#4A1821] shadow-xs cursor-pointer transition-colors"
                >
                  {isHi ? 'उन्नत प्रो फीचर्स देखें (शीघ्र उपलब्ध)' : 'Explore Pro Features (Coming Soon)'}
                </button>
              )}
            </div>
          )}

          {/* 3 Step Magic Quick Pills */}
          <div className="mt-10 grid grid-cols-3 gap-2 sm:gap-4 max-w-xl mx-auto text-left">
            <div className={`p-2.5 sm:p-3 rounded-xl border text-xs transition-all ${currentStep === 'step1-lock' ? 'bg-[#4A0E17] text-white border-[#4A0E17] shadow-md' : 'bg-white/80 dark:bg-[#1E0F14] text-stone-600 dark:text-stone-300 border-[#EAE0D2] dark:border-[#38161D]'}`}>
              <div className="font-bold text-[11px] sm:text-xs opacity-75">{isHi ? 'चरण १' : 'Step 1'}</div>
              <div className="font-semibold text-xs sm:text-sm mt-0.5 truncate">{isHi ? 'सेंटर लॉक' : 'Center Lock'}</div>
            </div>
            <div className={`p-2.5 sm:p-3 rounded-xl border text-xs transition-all ${currentStep === 'step2-walk' ? 'bg-[#4A0E17] text-white border-[#4A0E17] shadow-md' : 'bg-white/80 dark:bg-[#1E0F14] text-stone-600 dark:text-stone-300 border-[#EAE0D2] dark:border-[#38161D]'}`}>
              <div className="font-bold text-[11px] sm:text-xs opacity-75">{isHi ? 'चरण २' : 'Step 2'}</div>
              <div className="font-semibold text-xs sm:text-sm mt-0.5 truncate">{isHi ? 'घूमें और टैप करें' : 'Walk & Tap'}</div>
            </div>
            <div className={`p-2.5 sm:p-3 rounded-xl border text-xs transition-all ${currentStep === 'step3-report' ? 'bg-[#4A0E17] text-white border-[#4A0E17] shadow-md' : 'bg-white/80 dark:bg-[#1E0F14] text-stone-600 dark:text-stone-300 border-[#EAE0D2] dark:border-[#38161D]'}`}>
              <div className="font-bold text-[11px] sm:text-xs opacity-75">{isHi ? 'चरण ३' : 'Step 3'}</div>
              <div className="font-semibold text-xs sm:text-sm mt-0.5 truncate">{isHi ? 'वास्तु रिपोर्ट' : 'Vastu Report'}</div>
            </div>
          </div>

        </div>
      </section>


      {/* ============================================================== */}
      {/* 2. STEP 1: CENTER LOCK SCREEN (Brahmasthan Anchor)             */}
      {/* ============================================================== */}
      {currentStep === 'step1-lock' && (
        <section className="py-10 sm:py-16 bg-white dark:bg-[#12080B] transition-colors duration-300">
          <div className="container max-w-xl mx-auto px-4 sm:px-6">
            
            <div className="p-6 sm:p-8 rounded-3xl bg-[#FAF6F0] dark:bg-[#1D0E13] border-2 border-[#EAE0D2] dark:border-[#4A1821] shadow-xl text-center space-y-6">
              
              {/* Badge */}
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#4A0E17]/10 dark:bg-[#D4AF37]/15 text-[#4A0E17] dark:text-[#F3E5AB] text-xs font-bold">
                <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{isHi ? 'चरण १: ब्रह्मस्थान केंद्र लॉक' : 'Step 1: Brahmasthan Center Lock'}</span>
              </div>

              {/* Title & Visual Instruction */}
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A0E17] dark:text-white">
                  {isHi ? 'अपने घर के केंद्र में खड़े हों' : 'Stand at the Center of Your Home'}
                </h2>
                <p className="mt-2 text-stone-600 dark:text-stone-300 text-sm leading-relaxed">
                  {isHi 
                    ? 'घर के बीचों-बीच (ब्रह्मस्थान) खड़े हों, किसी भी दीवार की ओर मुंह करें और नीचे दिए गए बटन पर टैप करें।'
                    : 'Stand approximately in the middle of your home, face any outer wall, and tap Lock Center.'}
                </p>
              </div>

              {/* Brahmasthan Graphic / Compass Dial */}
              <div className="relative w-52 h-52 sm:w-60 sm:h-60 mx-auto flex items-center justify-center">
                
                {/* Floor Grid Outline */}
                <div className="absolute inset-0 rounded-2xl border-2 border-dashed border-[#D4AF37]/50 dark:border-[#D4AF37]/30 bg-white/60 dark:bg-black/20 flex items-center justify-center">
                  <div className="absolute w-full h-[1px] bg-[#D4AF37]/20" />
                  <div className="absolute h-full w-[1px] bg-[#D4AF37]/20" />
                </div>

                {/* Rotating Compass Ring */}
                <div 
                  className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full border-4 border-[#4A0E17] dark:border-[#D4AF37] bg-white dark:bg-[#2A121A] shadow-lg flex items-center justify-center transition-transform duration-200"
                  style={{ transform: `rotate(${-activeHeading}deg)` }}
                >
                  {/* North Indicator */}
                  <div className="absolute top-2 font-bold text-xs text-[#DC2626]">N</div>
                  <div className="absolute bottom-2 font-bold text-xs text-stone-400">S</div>
                  <div className="absolute right-2 font-bold text-xs text-stone-400">E</div>
                  <div className="absolute left-2 font-bold text-xs text-stone-400">W</div>

                  {/* Dial ticks */}
                  <div className="w-1 h-3 bg-[#DC2626] absolute top-5 rounded-full" />
                </div>

                {/* Fixed Center Anchor (Brahmasthan) */}
                <div className="absolute z-10 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#4A0E17] text-[#FAF6F0] flex items-center justify-center shadow-lg border-2 border-[#D4AF37]">
                    <Smartphone className="w-5 h-5 text-[#D4AF37] animate-bounce" />
                  </div>
                  <div className="mt-1 px-2 py-0.5 rounded-full bg-[#4A0E17] text-[10px] font-bold text-white shadow-xs">
                    {activeHeading}° {currentDirection.code}
                  </div>
                </div>

              </div>

              {/* Current Direction Text */}
              <div className="p-3 rounded-xl bg-white dark:bg-[#251016] border border-[#EAE0D2] dark:border-[#4A1821] text-xs font-semibold text-stone-700 dark:text-stone-300">
                <span>{isHi ? 'वर्तमान दिशा: ' : 'Facing: '}</span>
                <strong className="text-[#4A0E17] dark:text-[#E0A96D] text-sm">
                  {isHi ? currentDirection.info.nameHi : currentDirection.info.nameEn} ({activeHeading}°)
                </strong>
                <span className="block text-[11px] text-stone-500 mt-0.5">
                  {isHi ? currentDirection.info.elementHi : currentDirection.info.elementEn}
                </span>
              </div>

              {/* Sensor Permission Error / Manual Slider Toggle */}
              {sensorPermissionError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-left text-xs text-amber-800 dark:text-amber-200">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <span>{sensorPermissionError}</span>
                  </div>
                </div>
              )}

              {/* Desktop / Manual Dial Slider */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setUseManualCompass(!useManualCompass)}
                  className="text-xs font-medium text-stone-500 hover:text-[#4A0E17] dark:hover:text-[#D4AF37] underline cursor-pointer inline-flex items-center space-x-1"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>
                    {useManualCompass 
                      ? (isHi ? 'वापस ऑटो-सेंसर चालू करें' : 'Switch back to auto-sensor')
                      : (isHi ? 'कंप्यूटर या मैन्युअल डायल उपयोग करें' : 'Use manual compass dial for desktop')}
                  </span>
                </button>

                {useManualCompass && (
                  <div className="mt-3 p-3 rounded-xl bg-white dark:bg-[#201015] border border-[#EAE0D2] dark:border-[#38161D] text-left space-y-2">
                    <div className="flex justify-between text-xs font-bold text-stone-700 dark:text-stone-300">
                      <span>{isHi ? 'मैन्युअल दिशा स्लाइडर' : 'Manual Angle Slider'}</span>
                      <span className="text-[#4A0E17] dark:text-[#D4AF37]">{manualHeading}°</span>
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

              {/* Primary Lock CTA */}
              <button
                type="button"
                onClick={handleLockCenter}
                className="w-full py-4 rounded-2xl bg-[#4A0E17] hover:bg-[#60131F] text-[#FAF6F0] font-bold text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center space-x-2 cursor-pointer border border-[#D4AF37]/40"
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
      {/* 3. STEP 2: WALK & TAP ROOM SELECTOR (Visual & Effortless)      */}
      {/* ============================================================== */}
      {currentStep === 'step2-walk' && (
        <section className="py-8 sm:py-14 bg-white dark:bg-[#12080B] transition-colors duration-300">
          <div className="container max-w-3xl mx-auto px-4 sm:px-6 space-y-6">

            {/* Top Compass Ring & Live Heading Indicator */}
            <div className="sticky top-16 z-30 p-4 sm:p-5 rounded-2xl bg-[#FAF6F0]/95 dark:bg-[#1E0F14]/95 backdrop-blur-md border-2 border-[#4A0E17]/20 dark:border-[#D4AF37]/30 shadow-lg flex items-center justify-between gap-4">
              
              <div className="flex items-center space-x-3.5">
                {/* Mini Compass Ring */}
                <div 
                  className="w-12 h-12 rounded-full border-2 border-[#4A0E17] dark:border-[#D4AF37] bg-white dark:bg-[#251016] flex items-center justify-center shadow-xs transition-transform duration-150 shrink-0"
                  style={{ transform: `rotate(${-activeHeading}deg)` }}
                >
                  <div className="w-1 h-3.5 bg-[#DC2626] absolute top-1 rounded-full" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#4A0E17] dark:bg-[#D4AF37]" />
                </div>

                <div>
                  <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wide">
                    {isHi ? 'वर्तमान दिशा (घूमें)' : 'Current Direction'}
                  </div>
                  <div className="font-serif text-base sm:text-lg font-bold text-[#4A0E17] dark:text-white leading-tight">
                    {isHi ? currentDirection.info.nameHi : currentDirection.info.nameEn}
                    <span className="text-xs font-mono ml-2 text-[#B45309] dark:text-[#E0A96D]">
                      • {activeHeading}°
                    </span>
                  </div>
                </div>
              </div>

              {/* Marked Rooms Counter Pill */}
              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-[#4A0E17] text-[#FAF6F0] text-xs font-bold shadow-xs">
                  {markedRoomsCount} / 6 {isHi ? 'कमरे दर्ज' : 'Rooms'}
                </span>
                <span className="block text-[10px] text-stone-500 mt-0.5">
                  {markedRoomsCount >= 2 
                    ? (isHi ? 'रिपोर्ट तैयार है!' : 'Ready for report') 
                    : (isHi ? 'कम से कम २ कमरे चुनें' : 'Select at least 2')}
                </span>
              </div>

            </div>

            {/* Instruction Banner */}
            <div className="p-4 rounded-2xl bg-[#FAF6F0] dark:bg-[#180C10] border border-[#EAE0D2] dark:border-[#38161D] flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                <Smartphone className="w-4 h-4 text-[#4A0E17] dark:text-[#D4AF37] shrink-0" />
                <span>
                  {isHi
                    ? 'मोबाइल को कमरे की ओर घुमाएं और नीचे उस कमरे के कार्ड पर टैप करें।'
                    : 'Point phone towards a room and tap its card below to record direction.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setUseManualCompass(!useManualCompass)}
                className="text-xs text-[#B45309] dark:text-[#E0A96D] font-bold underline shrink-0 ml-2 cursor-pointer"
              >
                {useManualCompass ? (isHi ? 'सेंसर' : 'Sensor') : (isHi ? 'डायल' : 'Manual')}
              </button>
            </div>

            {/* Manual Slider if enabled */}
            {useManualCompass && (
              <div className="p-4 rounded-2xl bg-[#FAF6F0] dark:bg-[#1D0E13] border border-[#EAE0D2] dark:border-[#4A1821] space-y-2">
                <div className="flex justify-between text-xs font-bold text-stone-700 dark:text-stone-300">
                  <span>{isHi ? 'मैन्युअल दिशा चुने' : 'Manual Angle Adjust'}</span>
                  <span className="text-[#4A0E17] dark:text-[#D4AF37] font-mono">{manualHeading}° ({currentDirection.code})</span>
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

            {/* 6 Large Touch-Friendly Visual Room Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              {ROOMS_CONFIG.map((room) => {
                const recordedDeg = recordedRooms[room.id];
                const isMarked = recordedDeg !== undefined && recordedDeg !== null;
                const recordedDir = isMarked ? getDirectionFromHeading(recordedDeg) : null;

                return (
                  <div
                    key={room.id}
                    onClick={() => handleTapRoom(room.id)}
                    className={`relative p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer select-none ${
                      isMarked
                        ? 'bg-emerald-50/90 dark:bg-emerald-950/20 border-emerald-500 shadow-md scale-[1.01]'
                        : 'bg-[#FAF6F0] dark:bg-[#1A0E12] border-[#EAE0D2] dark:border-[#38161D] hover:border-[#4A0E17]/50 dark:hover:border-[#D4AF37]/50 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      
                      <div className="flex items-center space-x-3">
                        <div className={`p-3 rounded-xl ${
                          isMarked 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-white dark:bg-[#251016] text-[#4A0E17] dark:text-[#E0A96D] border border-[#EAE0D2] dark:border-[#4A1821]'
                        }`}>
                          {renderRoomIcon(room.iconName, 'w-6 h-6')}
                        </div>
                        <div>
                          <h3 className="font-serif text-base font-bold text-stone-900 dark:text-white leading-tight">
                            {isHi ? room.nameHi : room.nameEn}
                          </h3>
                          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-1">
                            {isHi ? room.subtitleHi : room.subtitleEn}
                          </p>
                        </div>
                      </div>

                      {/* Status / Checkmark Indicator */}
                      {isMarked ? (
                        <div className="flex items-center space-x-1">
                          <button
                            type="button"
                            onClick={(e) => handleRemoveRoom(room.id, e)}
                            className="p-1 rounded-full text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                            title="Remove"
                            aria-label="Remove room"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-[#4A0E17] dark:text-[#E0A96D] px-2.5 py-1 rounded-lg bg-white dark:bg-[#251016] border border-[#EAE0D2] dark:border-[#4A1821]">
                          {isHi ? '+ टैप करें' : '+ Tap here'}
                        </span>
                      )}

                    </div>

                    {/* Bottom Status Feedback */}
                    <div className="mt-3 pt-3 border-t border-stone-200/60 dark:border-stone-800 flex items-center justify-between text-xs">
                      {isMarked && recordedDir ? (
                        <div className="flex items-center space-x-1.5 text-emerald-700 dark:text-emerald-300 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span>
                            {isHi 
                              ? `✓ ${recordedDir.info.nameHi} (${Math.round(recordedDeg)}°) में सहेजा गया` 
                              : `✓ Saved in ${recordedDir.info.nameEn} • ${Math.round(recordedDeg)}°`}
                          </span>
                        </div>
                      ) : (
                        <div className="text-stone-400 dark:text-stone-500 text-[11px]">
                          {isHi 
                            ? `आदर्श दिशा: ${room.recommendedDirectionHi}` 
                            : `Recommended: ${room.recommendedDirectionEn}`}
                        </div>
                      )}

                      <span className="text-[11px] text-stone-400 hover:text-stone-600 dark:hover:text-stone-200">
                        {isMarked ? (isHi ? 'बदलने हेतु पुनः टैप करें' : 'Tap again to update') : ''}
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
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
                disabled={markedRoomsCount === 0}
                className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                  markedRoomsCount > 0
                    ? 'bg-[#4A0E17] hover:bg-[#60131F] text-[#FAF6F0] shadow-xl hover:-translate-y-0.5 border border-[#D4AF37]/40'
                    : 'bg-stone-300 dark:bg-stone-800 text-stone-500 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                <span>
                  {isHi 
                    ? `मेरा वास्तु रिपोर्ट देखें (${markedRoomsCount} कमरे)` 
                    : `Generate My Vastu Report (${markedRoomsCount} Rooms)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </section>
      )}


      {/* ============================================================== */}
      {/* 4. STEP 3: SIMPLE, ACTIONABLE VASTU REPORT & REMEDIES           */}
      {/* ============================================================== */}
      {currentStep === 'step3-report' && reportResult && (
        <section className="py-10 sm:py-16 bg-[#FAF6F0] dark:bg-[#12080B] transition-colors duration-300">
          <div className="container max-w-4xl mx-auto px-4 sm:px-6 space-y-8">

            {/* Back button & Title Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE0D2] dark:border-[#38161D] pb-5">
              <div>
                <button
                  type="button"
                  onClick={() => setCurrentStep('step2-walk')}
                  className="text-xs font-semibold text-stone-500 hover:text-[#4A0E17] dark:hover:text-[#D4AF37] flex items-center space-x-1 mb-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isHi ? 'कमरे बदलें या जोड़ें' : 'Adjust Mapped Rooms'}</span>
                </button>
                <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#4A0E17] dark:text-white">
                  {isHi ? 'आपके घर का वास्तु विश्लेषण एवं स्कोर' : 'Your Home Vastu Analysis & Score'}
                </h2>
              </div>

              {/* Action Buttons: PDF + WhatsApp */}
              <div className="flex items-center space-x-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center space-x-1.5 cursor-pointer transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{isHi ? 'शेयर करें' : 'Share'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isPdfGenerating}
                  className="px-4 py-2.5 rounded-xl bg-[#4A0E17] hover:bg-[#60131F] text-[#FAF6F0] text-xs font-bold shadow-md border border-[#D4AF37]/40 flex items-center space-x-2 cursor-pointer transition-all"
                >
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                  <span>
                    {isPdfGenerating 
                      ? (isHi ? 'पीडीएफ बन रहा है...' : 'Creating PDF...') 
                      : (isHi ? 'क्लीन PDF डाउनलोड करें' : 'Download Clean PDF')}
                  </span>
                </button>
              </div>
            </div>

            {/* Overall Home Vastu Score Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1D0E13] border-2 border-[#EAE0D2] dark:border-[#4A1821] shadow-xl flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
              
              {/* Circular Score Badge */}
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke="#EAE0D2"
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
                  <span className="font-serif text-3xl sm:text-4xl font-extrabold text-[#4A0E17] dark:text-white">
                    {reportResult.overallScore}
                  </span>
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                    / 100
                  </span>
                </div>
              </div>

              {/* Score Assessment Summary */}
              <div className="space-y-2 text-center sm:text-left">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isHi ? reportResult.gradeHi : reportResult.gradeEn}</span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                  {reportResult.overallScore >= 80 
                    ? (isHi ? 'शुभ एवं संतुलित ऊर्जा क्षेत्र' : 'Auspicious Spatial Harmony')
                    : (isHi ? 'व्यावहारिक सुधार से पूर्ण संतुलन संभव' : 'Easily Balanced with Zero Demolition')}
                </h3>
                <p className="text-stone-600 dark:text-stone-300 text-sm leading-relaxed">
                  {isHi ? reportResult.summaryHi : reportResult.summaryEn}
                </p>
                <div className="pt-1 text-xs text-stone-500">
                  {isHi ? `कुल विश्लेषित कमरे: ${reportResult.totalRoomsMapped} | शून्य तोड़फोड़ सिद्धांत` : `Total Rooms Mapped: ${reportResult.totalRoomsMapped} | 100% Non-Demolition Approach`}
                </div>
              </div>

            </div>

            {/* WHAT IS GOOD SECTION (Green Cards) */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <h3 className="font-serif text-xl font-bold text-emerald-800 dark:text-emerald-300">
                  {isHi ? 'क्या सही है (सकारात्मक कमरे)' : 'What is Good (Auspicious Placements)'}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold">
                  {reportResult.goodItems.length}
                </span>
              </div>

              {reportResult.goodItems.length === 0 ? (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#1A0E12] border border-[#EAE0D2] dark:border-[#38161D] text-xs text-stone-500">
                  {isHi ? 'कोई कमरा दर्ज नहीं है।' : 'No rooms in this category yet.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reportResult.goodItems.map((item) => (
                    <div
                      key={item.roomId}
                      className="p-5 rounded-2xl bg-white dark:bg-[#1A0E12] border-2 border-emerald-200 dark:border-emerald-900/60 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-base text-stone-900 dark:text-white">
                              {isHi ? item.roomNameHi : item.roomNameEn}
                            </h4>
                            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              {isHi ? item.directionNameHi : item.directionNameEn} ({Math.round(item.degrees)}°)
                            </span>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {isHi ? 'शुभ' : 'Auspicious'}
                        </span>
                      </div>

                      <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                        {isHi ? item.explanationHi : item.explanationEn}
                      </p>

                      <div className="pt-2 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-500 space-y-1">
                        <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                          {isHi ? 'ऊर्जा वृद्धि हेतु सुझाव:' : 'Energy Enhancement:'}
                        </div>
                        {(isHi ? item.remediesHi : item.remediesEn).map((rem, idx) => (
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

            {/* WHAT NEEDS ATTENTION & ZERO-DEMOLITION REMEDIES (Soft Red/Amber Cards) */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <h3 className="font-serif text-xl font-bold text-[#991B1B] dark:text-[#F87171]">
                  {isHi ? 'क्या सुधार की आवश्यकता है एवं सरल उपाय' : 'What Needs Attention & Zero-Demolition Remedies'}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/50 text-red-800 dark:text-red-300 font-bold">
                  {reportResult.attentionItems.length}
                </span>
              </div>

              {reportResult.attentionItems.length === 0 ? (
                <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isHi
                      ? 'अद्भुत! आपके दर्ज किए गए सभी कमरे पूर्ण रूप से अनुकूल दिशाओं में हैं। किसी सुधार की आवश्यकता नहीं है।'
                      : 'Excellent! All mapped rooms are in positive sectors. No directional defects detected.'}
                  </span>
                </div>
              ) : (
                <div className="space-y-4">
                  {reportResult.attentionItems.map((item) => (
                    <div
                      key={item.roomId}
                      className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#1D0E13] border-2 border-red-200 dark:border-red-900/60 shadow-sm space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300">
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-base sm:text-lg text-stone-900 dark:text-white">
                              {isHi ? item.roomNameHi : item.roomNameEn}
                            </h4>
                            <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                              {isHi ? item.directionNameHi : item.directionNameEn} ({Math.round(item.degrees)}°)
                            </span>
                          </div>
                        </div>

                        <span className="self-start sm:self-auto text-xs font-bold px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
                          {isHi ? item.titleHi : item.titleEn}
                        </span>
                      </div>

                      {/* Calm Explanation (No fear mongering) */}
                      <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                        {isHi ? item.explanationHi : item.explanationEn}
                      </p>

                      {/* Simple Zero-Demolition Remedies Box */}
                      <div className="p-4 rounded-xl bg-[#FAF6F0] dark:bg-[#251016] border border-[#EAE0D2] dark:border-[#4A1821] space-y-2">
                        <div className="flex items-center space-x-2 text-xs font-bold text-[#4A0E17] dark:text-[#E0A96D]">
                          <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                          <span>{isHi ? 'सरल बिना-तोड़फोड़ उपाय (Zero-Demolition Remedies):' : 'Simple Zero-Demolition Remedies:'}</span>
                        </div>
                        <ul className="space-y-1.5 text-xs text-stone-700 dark:text-stone-300">
                          {(isHi ? item.remediesHi : item.remediesEn).map((rem, idx) => (
                            <li key={idx} className="flex items-start space-x-2">
                              <span className="text-[#D4AF37] font-bold text-sm leading-none mt-0.5">✓</span>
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

            {/* Bottom Final CTA Bar */}
            <div className="p-6 rounded-3xl bg-[#4A0E17] text-[#FAF6F0] border-2 border-[#D4AF37]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center sm:text-left">
                <h4 className="font-serif text-lg font-bold text-white">
                  {isHi ? 'संदीप के. त्रिपाठी के साथ व्यक्तिगत परामर्श' : 'Want a 1-on-1 Detailed Consultation?'}
                </h4>
                <p className="text-xs text-stone-200 max-w-md">
                  {isHi
                    ? 'अपने घर, फ्लैट अथवा व्यवसाय के लिए संपूर्ण एस्ट्रो-वास्तु एवं बिना-तोड़फोड़ योजना हेतु चर्चा करें।'
                    : 'Get a customized non-demolition layout & Astro-Vastu review directly with Sandeep K. Tripathi.'}
                </p>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                <button
                  type="button"
                  onClick={handleResetCheck}
                  className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  {isHi ? 'पुनः जांचें' : 'Retake Check'}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBooking ? onOpenBooking('vastu') : window.open('https://wa.me/919039757766', '_blank')}
                  className="px-6 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#B48F28] text-stone-950 text-xs sm:text-sm font-bold shadow-lg cursor-pointer transition-all hover:scale-105"
                >
                  {isHi ? 'अपॉइंटमेंट बुक करें' : 'Book 1-on-1 Session'}
                </button>
              </div>
            </div>

          </div>
        </section>
      )}

    </div>
  );
};
