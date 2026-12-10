import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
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
  FileBarChart2,
  Store,
  MapPin,
  Stethoscope,
  Factory,
  Hotel,
  GraduationCap,
  Warehouse,
  Dumbbell,
  Tractor,
  Maximize2,
  TrendingUp,
  Activity,
  HeartPulse,
  Cog,
  Truck,
  ChevronDown,
  ChevronUp,
  Satellite,
  Navigation,
  MessageCircle,
  ClipboardCheck,
  Mail,
  Eye,
  Volume2,
  VolumeX,
  Ruler,
  BarChart3,
  Minus,
  Plus
} from 'lucide-react';
import { Language } from '../../types';
import {
  ALL_TAG_ITEMS,
  PROPERTY_CATEGORIES,
  HOME_PART2_IDS,
  OFFICE_PART2_IDS,
  TagItemId,
  VastuPropertyMode,
  ZoneEnergyReading,
  PlotShape,
  IrregularCorner,
  IrregularMode,
  PlotGeometryInput,
  get16Direction,
  get32EntrancePada,
  generateComprehensiveVastuReport,
  ComprehensiveReportResult,
  EvaluatedItem
} from '../../data/comprehensiveVastuEngine';
import {
  VastuScoreGaugeChart,
  Zone16BarChart,
  PanchtatvaRingChart,
  Entrance32PadaArcChart,
  PlotGeometryDiagram
} from '../reports/VastuSvgCharts';
import { useAuth } from '../../context/AuthContext';
import {
  saveVastuReportToFirestore,
  flushPendingReports,
  saveClientLeadToFirestore
} from '../../services/firebase';
import { SelfHealingBoundary } from '../common/SelfHealingBoundary';

const VastuEnergyAuraScanner = lazy(() =>
  import('./VastuEnergyAuraScanner').then((m) => ({ default: m.VastuEnergyAuraScanner }))
);

const FloorPlanVastuAnalyzer = lazy(() =>
  import('./FloorPlanVastuAnalyzer').then((m) => ({ default: m.FloorPlanVastuAnalyzer }))
);

const DailyVastuTipCard = lazy(() =>
  import('./DailyVastuTipCard.tsx').then((m) => ({ default: m.DailyVastuTipCard }))
);

import {
  advanceUnwrappedAngle,
  computeCircularMeanDegrees,
  computeTrueNorthFromAlpha,
  computeTrueNorthFromWebkitHeading,
  createCircularFilterState,
  getScreenOrientationAngle,
  normalizeAngle,
  shortestAngleDelta,
  stepCircularLowPass
} from '../../utils/compassMath';
import type { SatelliteTrueNorthSyncPayload } from './SatelliteCompassOverlay';

const SatelliteCompassOverlay = lazy(() =>
  import('./SatelliteCompassOverlay').then((m) => ({ default: m.SatelliteCompassOverlay }))
);

const VedicVastuCoursesPanel = lazy(() =>
  import('../courses/VedicVastuCoursesPanel.tsx').then((m) => ({
    default: m.VedicVastuCoursesPanel
  }))
);

const UNLOCKED_MODES = new Set<VastuPropertyMode>([
  'home',
  'office',
  'shop',
  'plot',
  'hospital',
  'restaurant',
  'factory',
  'hotel',
  'school',
  'warehouse',
  'salon',
  'farmhouse'
]);

interface SimplifiedVastuCheckerProps {
  currentLang: Language;
  onOpenUserManual?: () => void;
  onOpenDeleteData?: () => void;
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
  Scale,
  Home,
  Building2,
  Store,
  MapPin,
  Stethoscope,
  Factory,
  Hotel,
  GraduationCap,
  Warehouse,
  Dumbbell,
  Tractor,
  Maximize2,
  TrendingUp,
  Activity,
  HeartPulse,
  Cog,
  Truck
};

const QUICK_FACING_OPTIONS = [
  { labelEn: 'North', labelHi: 'उत्तर (N)', deg: 0 },
  { labelEn: 'North-East', labelHi: 'ईशान (NE)', deg: 45 },
  { labelEn: 'East', labelHi: 'पूर्व (E)', deg: 90 },
  { labelEn: 'South-East', labelHi: 'आग्नेय (SE)', deg: 135 },
  { labelEn: 'South', labelHi: 'दक्षिण (S)', deg: 180 },
  { labelEn: 'South-West', labelHi: 'नैऋत्य (SW)', deg: 225 },
  { labelEn: 'West', labelHi: 'पश्चिम (W)', deg: 270 },
  { labelEn: 'North-West', labelHi: 'वायव्य (NW)', deg: 315 }
];

export const SimplifiedVastuChecker: React.FC<SimplifiedVastuCheckerProps> = ({
  currentLang,
  onOpenUserManual,
  onOpenDeleteData
}) => {
  const isHi = currentLang === 'hi';
  const { user } = useAuth();

  // Client Name, Plot Geometry (Shape + Dimensions), & Door Width Geometry
  const [clientName, setClientName] = useState<string>('');
  const [clientNameError, setClientNameError] = useState<string | null>(null);
  const [doorWidthMode, setDoorWidthMode] = useState<'3.5' | '4' | '8' | 'custom'>('3.5');
  const [customDoorWidthFt, setCustomDoorWidthFt] = useState<string>('3.5');
  const [plotShape, setPlotShape] = useState<PlotShape>('regular');
  const [plotLengthFt, setPlotLengthFt] = useState<string>('');
  const [plotWidthFt, setPlotWidthFt] = useState<string>('');
  const [irregularCorner, setIrregularCorner] = useState<IrregularCorner>('NE');
  const [irregularMode, setIrregularMode] = useState<IrregularMode>('cut');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isSampleReportOpen, setIsSampleReportOpen] = useState<boolean>(false);
  const clientNameInputRef = useRef<HTMLInputElement>(null);
  const hasRestoredDraftRef = useRef<boolean>(false);

  const [isLeadCaptureOpen, setIsLeadCaptureOpen] = useState(false);
  const [pendingPostCaptureAction, setPendingPostCaptureAction] = useState<'pdf' | 'whatsapp-self' | null>(null);
  const [capturedClientLead, setCapturedClientLead] = useState<{
    fullName: string;
    whatsappNumber: string;
    countryCode: string;
  } | null>(null);
  const [leadFullName, setLeadFullName] = useState('');
  const [leadCountryCode, setLeadCountryCode] = useState('+91');
  const [leadWhatsapp, setLeadWhatsapp] = useState('');
  const [leadConsent, setLeadConsent] = useState(true);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [isSavingLead, setIsSavingLead] = useState(false);

  const isInsecureHttpOrigin =
    typeof window !== 'undefined' &&
    window.location.protocol === 'http:' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1';

  // Property Mode across 12 Categories & Primary Analysis Mode (Mode A: Compass vs Mode B: Floor Plan)
  const [propertyMode, setPropertyMode] = useState<VastuPropertyMode>('home');
  const [analysisMode, setAnalysisMode] = useState<'walk' | 'floorplan'>('walk');
  const [subSectionTab, setSubSectionTab] = useState<'part1' | 'part2' | 'scanner'>('part1');

  // Wizard Step: 'hero' | 'more-sections' | 'step1-lock' | 'step2-walk' | 'step3-report'
  const [currentStep, setCurrentStep] = useState<'hero' | 'more-sections' | 'step1-lock' | 'step2-walk' | 'step3-report'>('hero');
  const [lockedModuleNotice, setLockedModuleNotice] = useState<{ nameEn: string; nameHi: string } | null>(null);

  // Direction Lock Mode: 3-Mode Zero-Deflection (Mobile Compass | Satellite Rooftop | Quick Facing)
  const [lockMode, setLockMode] = useState<'quick' | 'compass' | 'satellite'>('compass');

  // Smoothed & Oil-Damped True North Sensor Readings (500ms circular vector low-pass)
  const [liveHeading, setLiveHeading] = useState<number>(0);
  const [visualDialDeg, setVisualDialDeg] = useState<number>(0);
  const [isSensorActive, setIsSensorActive] = useState<boolean>(false);
  const [sensorPermissionError, setSensorPermissionError] = useState<string | null>(null);
  const [isRelativeSensorOnly, setIsRelativeSensorOnly] = useState<boolean>(false);
  const [sensorSource, setSensorSource] = useState<'none' | 'absolute' | 'webkit' | 'relative'>('none');
  const [iosCompassAccuracy, setIosCompassAccuracy] = useState<number | null>(null);
  const [showCalibrationHint, setShowCalibrationHint] = useState<boolean>(false);
  const [calibrationOffset, setCalibrationOffset] = useState<number>(0);
  const [satelliteSyncInfo, setSatelliteSyncInfo] = useState<SatelliteTrueNorthSyncPayload | null>(null);

  // Lock Direction Stabilization State
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [frozenHeading, setFrozenHeading] = useState<number>(0);
  const [isCapturingLock, setIsCapturingLock] = useState<boolean>(false);
  const [captureProgress, setCaptureProgress] = useState<number>(0);

  // Manual Dial / Quick Facing Degree
  const [useManualCompass, setUseManualCompass] = useState<boolean>(false);
  const [manualHeading, setManualHeading] = useState<number>(0);

  // Recorded Tagged Items: itemId -> degrees & Energy Aura Readings
  const [taggedRecords, setTaggedRecords] = useState<Partial<Record<TagItemId, number>>>({});
  const [energyReadings, setEnergyReadings] = useState<Partial<Record<TagItemId, ZoneEnergyReading>>>({});

  // Generated Report Result & QR
  const [reportResult, setReportResult] = useState<ComprehensiveReportResult | null>(null);
  const [reportQrUrl, setReportQrUrl] = useState<string | null>(null);
  const [isPdfGenerating, setIsPdfGenerating] = useState<boolean>(false);
  const [isSavedToCloud, setIsSavedToCloud] = useState<boolean>(false);

  // Circular Vector Low-Pass Filter Refs (500ms oil-damped time constant)
  const circularFilterRef = useRef(createCircularFilterState());
  const latestSmoothedRef = useRef<number>(0);
  const latestRawSensorRef = useRef<number | null>(null);
  const isCapturingLockRef = useRef<boolean>(false);
  const displayedHeadingRef = useRef<number>(0);
  const hasAbsoluteSensorRef = useRef<boolean>(false);
  const hasReceivedSensorEventRef = useRef<boolean>(false);
  const captureSamplesDegRef = useRef<number[]>([]);
  const checkerRef = useRef<HTMLDivElement>(null);
  const skipFirstDraftSaveRef = useRef<boolean>(true);

  // Pre-fill Client Name if authenticated user exists
  useEffect(() => {
    if (user?.name && !clientName) {
      setClientName(user.name);
      if (!leadFullName) setLeadFullName(user.name);
    }
  }, [user?.name]);

  // Preserve & auto-restore audit inputs across mobile Google Auth redirect reloads
  useEffect(() => {
    if (hasRestoredDraftRef.current) return;
    hasRestoredDraftRef.current = true;
    try {
      const raw = window.sessionStorage.getItem('vw_audit_draft_state');
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.clientName) setClientName(saved.clientName);
      if (saved.propertyMode) setPropertyMode(saved.propertyMode);
      if (saved.plotShape) setPlotShape(saved.plotShape);
      if (saved.plotLengthFt !== undefined) setPlotLengthFt(String(saved.plotLengthFt));
      if (saved.plotWidthFt !== undefined) setPlotWidthFt(String(saved.plotWidthFt));
      if (saved.irregularCorner) setIrregularCorner(saved.irregularCorner);
      if (saved.irregularMode) setIrregularMode(saved.irregularMode);
      if (saved.doorWidthMode) setDoorWidthMode(saved.doorWidthMode);
      if (saved.customDoorWidthFt) setCustomDoorWidthFt(String(saved.customDoorWidthFt));
      if (saved.taggedRecords && typeof saved.taggedRecords === 'object') setTaggedRecords(saved.taggedRecords);
      if (saved.energyReadings && typeof saved.energyReadings === 'object') setEnergyReadings(saved.energyReadings);
      if (saved.isFrozen && typeof saved.frozenHeading === 'number') {
        setIsFrozen(true);
        setFrozenHeading(saved.frozenHeading);
      }
      if (saved.currentStep && saved.currentStep !== 'step3-report') {
        setCurrentStep(saved.currentStep);
      }
    } catch {
      // Ignore storage parse failure
    }
  }, []);

  useEffect(() => {
    if (skipFirstDraftSaveRef.current) {
      skipFirstDraftSaveRef.current = false;
      return;
    }
    try {
      const draft = {
        clientName,
        propertyMode,
        currentStep,
        plotShape,
        plotLengthFt,
        plotWidthFt,
        irregularCorner,
        irregularMode,
        doorWidthMode,
        customDoorWidthFt,
        taggedRecords,
        energyReadings,
        isFrozen,
        frozenHeading
      };
      window.sessionStorage.setItem('vw_audit_draft_state', JSON.stringify(draft));
    } catch {
      // Ignore quota errors
    }
  }, [
    clientName,
    propertyMode,
    currentStep,
    plotShape,
    plotLengthFt,
    plotWidthFt,
    irregularCorner,
    irregularMode,
    doorWidthMode,
    customDoorWidthFt,
    taggedRecords,
    energyReadings,
    isFrozen,
    frozenHeading
  ]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto-flush offline-queued reports when connectivity returns
  useEffect(() => {
    if (!user?.id) return;
    flushPendingReports(user.id).catch(() => {});
    const onOnline = () => flushPendingReports(user.id).catch(() => {});
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [user?.id]);

  // Self-Healing Sensor Stall Watchdog (switches smoothly to Manual Dial + shows calibration hint if no sensor responds in 3.5s)
  useEffect(() => {
    if (!isSensorActive || isFrozen || useManualCompass) return;
    hasReceivedSensorEventRef.current = false;
    const stallTimer = window.setTimeout(() => {
      if (!hasReceivedSensorEventRef.current) {
        setUseManualCompass(true);
        setShowCalibrationHint(true);
        setSensorPermissionError(
          isHi
            ? 'लाइव कंपास सेंसर नहीं मिला — मैन्युअल डायल सक्रिय है। सटीक दिशा के लिए सैटेलाइट रूफटॉप मोड या नीचे -1°/+1° का उपयोग करें।'
            : 'Live compass sensor unavailable on this device — switched smoothly to Manual Dial. Use Satellite Rooftop or -1°/+1° fine-tune below.'
        );
      }
    }, 3500);
    return () => window.clearTimeout(stallTimer);
  }, [isSensorActive, isFrozen, useManualCompass, isHi]);

  // Start / Calibrate Live Motion & Compass Sensor (Explicit iOS 13+ Permission + Figure-8 Calibration Hint)
  const initCompassSensor = async (openCalibrationPrompt = false) => {
    setSensorPermissionError(null);
    if (openCalibrationPrompt) {
      setShowCalibrationHint(true);
    }

    const DeviceOrientationCtor =
      typeof window !== 'undefined'
        ? (window.DeviceOrientationEvent as unknown as {
            requestPermission?: () => Promise<'granted' | 'denied'>;
          })
        : undefined;

    if (typeof DeviceOrientationCtor?.requestPermission === 'function') {
      try {
        const response = await DeviceOrientationCtor.requestPermission();
        if (response !== 'granted') {
          setSensorPermissionError(
            isHi
              ? 'iOS मोशन सेंसर अनुमति अस्वीकृत हुई। कृपया Safari सेटिंग्स से अनुमति दें अथवा सैटेलाइट रूफटॉप / मैन्युअल डायल चुनें।'
              : 'iOS motion sensor access denied. Allow Motion & Orientation Access or use Satellite Rooftop / Manual Dial.'
          );
          setShowCalibrationHint(true);
          setUseManualCompass(true);
          return;
        }
      } catch {
        setSensorPermissionError(
          isHi
            ? 'इस ब्राउज़र पर लाइव सेंसर समर्थित नहीं है। सैटेलाइट रूफटॉप या मैन्युअल डायल का उपयोग करें।'
            : 'Motion sensors require an explicit tap on HTTPS mobile Safari/Chrome. Use Satellite Rooftop or Manual Dial.'
        );
        setShowCalibrationHint(true);
        setUseManualCompass(true);
        return;
      }
    }

    circularFilterRef.current = createCircularFilterState();
    setUseManualCompass(false);
    setIsFrozen(false);
    setIsSensorActive(true);
  };

  // Sync isCapturingLock ref so toggle never tears down active orientation listeners mid-capture
  useEffect(() => {
    isCapturingLockRef.current = isCapturingLock;
  }, [isCapturingLock]);

  // True North Orientation Engine:
  // 1. Prioritize `deviceorientationabsolute` (Android Chrome True North: `(360 - alpha + screenAngle) % 360`)
  // 2. Fallback to `deviceorientation` with `webkitCompassHeading` (iOS Safari) + screen orientation compensation
  // 3. 500ms oil-damped circular vector low-pass smoothing (`atan2(sin, cos)`) — zero 0°/360° wrap jump
  useEffect(() => {
    if (!isSensorActive || isFrozen) return;

    circularFilterRef.current = createCircularFilterState();
    hasAbsoluteSensorRef.current = false;
    setIsRelativeSensorOnly(false);
    setIosCompassAccuracy(null);

    let relativeWarnTimer: number | undefined;

    const processHeadingSample = (
      trueBearingDeg: number,
      source: 'absolute' | 'webkit' | 'relative',
      iosAccuracy?: number
    ) => {
      hasReceivedSensorEventRef.current = true;
      latestRawSensorRef.current = trueBearingDeg;

      if (source === 'absolute' || source === 'webkit') {
        hasAbsoluteSensorRef.current = true;
        setSensorSource(source);
        setIsRelativeSensorOnly(false);
        if (relativeWarnTimer !== undefined) {
          window.clearTimeout(relativeWarnTimer);
          relativeWarnTimer = undefined;
        }
      } else if (!hasAbsoluteSensorRef.current && relativeWarnTimer === undefined) {
        relativeWarnTimer = window.setTimeout(() => {
          if (!hasAbsoluteSensorRef.current && hasReceivedSensorEventRef.current) {
            setSensorSource('relative');
            setIsRelativeSensorOnly(true);
            setShowCalibrationHint(true);
          }
        }, 1500);
      }

      if (typeof iosAccuracy === 'number' && Number.isFinite(iosAccuracy)) {
        setIosCompassAccuracy(iosAccuracy);
        if (iosAccuracy < 0 || iosAccuracy > 25) {
          setShowCalibrationHint(true);
        }
      }

      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const wasSeeded = circularFilterRef.current.seeded;
      const smoothed = stepCircularLowPass(circularFilterRef.current, trueBearingDeg, nowMs, 500);
      latestSmoothedRef.current = smoothed;

      if (!wasSeeded) {
        const initDeg = Math.round(smoothed) % 360;
        displayedHeadingRef.current = initDeg;
        setLiveHeading(initDeg);
      }

      if (isCapturingLockRef.current) {
        captureSamplesDegRef.current.push(trueBearingDeg);
      }
    };

    const handleAbsoluteOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null && !Number.isNaN(e.alpha)) {
        const screenAngle = getScreenOrientationAngle();
        const bearing = computeTrueNorthFromAlpha(e.alpha, screenAngle);
        processHeadingSample(bearing, 'absolute');
      }
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      const webkitAccuracy = (e as unknown as { webkitCompassAccuracy?: number }).webkitCompassAccuracy;
      const screenAngle = getScreenOrientationAngle();

      if (typeof webkitHeading === 'number' && !Number.isNaN(webkitHeading)) {
        const bearing = computeTrueNorthFromWebkitHeading(webkitHeading, screenAngle);
        processHeadingSample(bearing, 'webkit', webkitAccuracy);
      } else if (
        !hasAbsoluteSensorRef.current &&
        (e as unknown as { absolute?: boolean }).absolute === true &&
        e.alpha !== null &&
        !Number.isNaN(e.alpha)
      ) {
        const bearing = computeTrueNorthFromAlpha(e.alpha, screenAngle);
        processHeadingSample(bearing, 'absolute');
      } else if (!hasAbsoluteSensorRef.current && e.alpha !== null && !Number.isNaN(e.alpha)) {
        const bearing = computeTrueNorthFromAlpha(e.alpha, screenAngle);
        processHeadingSample(bearing, 'relative');
      }
    };

    window.addEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleAbsoluteOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    // Smooth 80ms UI sync driven by the 500ms oil-damped circular low-pass filter
    const uiInterval = window.setInterval(() => {
      if (!circularFilterRef.current.seeded) return;
      const smoothed = latestSmoothedRef.current;
      const diff = Math.abs(shortestAngleDelta(displayedHeadingRef.current, smoothed));
      if (diff >= 0.5) {
        const rounded = Math.round(normalizeAngle(smoothed)) % 360;
        displayedHeadingRef.current = smoothed;
        setLiveHeading(rounded);
      }
    }, 80);

    return () => {
      window.removeEventListener('deviceorientationabsolute' as keyof WindowEventMap, handleAbsoluteOrientation as EventListener, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.clearInterval(uiInterval);
      if (relativeWarnTimer !== undefined) {
        window.clearTimeout(relativeWarnTimer);
      }
    };
  }, [isSensorActive, isFrozen]);

  const rawActiveHeading = isFrozen
    ? frozenHeading
    : lockMode === 'quick' || useManualCompass
    ? manualHeading
    : liveHeading;

  const activeHeading = isFrozen
    ? normalizeAngle(frozenHeading)
    : lockMode === 'quick' || useManualCompass
    ? normalizeAngle(manualHeading)
    : normalizeAngle(rawActiveHeading + calibrationOffset);

  // Continuous unwrapped angle so CSS compass dial NEVER spins 358° backward across 0°/360°
  useEffect(() => {
    setVisualDialDeg((prev) => advanceUnwrappedAngle(prev, activeHeading));
  }, [activeHeading]);

  const currentDir = get16Direction(activeHeading);
  const currentPada = get32EntrancePada(activeHeading);

  const scrollToChecker = () => {
    checkerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleStartVastuCheck = (mode?: VastuPropertyMode) => {
    if (mode && !UNLOCKED_MODES.has(mode)) {
      const meta = PROPERTY_CATEGORIES.find((c) => c.id === mode);
      setLockedModuleNotice({
        nameEn: meta?.nameEn || mode,
        nameHi: meta?.nameHi || mode
      });
      return;
    }
    setLockedModuleNotice(null);
    if (mode) setPropertyMode(mode);
    setLockMode('compass');
    setSubSectionTab('part1');
    setCurrentStep('step1-lock');
    initCompassSensor();
    setTimeout(scrollToChecker, 60);
  };

  const handleSwitchMode = (mode: VastuPropertyMode) => {
    if (!UNLOCKED_MODES.has(mode)) {
      const meta = PROPERTY_CATEGORIES.find((c) => c.id === mode);
      setLockedModuleNotice({
        nameEn: meta?.nameEn || mode,
        nameHi: meta?.nameHi || mode
      });
      return;
    }
    setLockedModuleNotice(null);
    setPropertyMode(mode);
    setSubSectionTab('part1');
    if (currentStep === 'hero' || currentStep === 'more-sections' || currentStep === 'step3-report') {
      setCurrentStep('step2-walk');
    }
    setTimeout(scrollToChecker, 60);
  };

  // Fine-tune nudge (-1° / +1°) — works seamlessly whether Locked, Manual, or Live Sensor
  const handleNudgeHeading = (deltaDeg: number) => {
    if (isFrozen) {
      setFrozenHeading((prev) => Math.round(normalizeAngle(prev + deltaDeg)));
      return;
    }
    if (lockMode === 'quick' || useManualCompass || !isSensorActive) {
      setManualHeading((prev) => Math.round(normalizeAngle(prev + deltaDeg)));
      return;
    }
    setCalibrationOffset((prev) => Math.round(shortestAngleDelta(0, prev + deltaDeg)));
  };

  // Sync Indoor Mobile Compass heading with Satellite Rooftop True North Bearing
  const handleSyncFromSatellite = (payload: SatelliteTrueNorthSyncPayload) => {
    setSatelliteSyncInfo(payload);
    setManualHeading(Math.round(normalizeAngle(payload.trueNorthBearing)));
    if (isSensorActive && !useManualCompass && latestRawSensorRef.current !== null) {
      const exactOffset = Math.round(
        shortestAngleDelta(latestRawSensorRef.current, payload.trueNorthBearing)
      );
      setCalibrationOffset(exactOffset);
    } else {
      setCalibrationOffset(payload.magneticOffsetDeg);
    }
  };

  const handleLockCenterAndProceed = (deg?: number) => {
    const finalDeg = Math.round(normalizeAngle(deg !== undefined ? deg : activeHeading));
    setManualHeading(finalDeg);
    setFrozenHeading(finalDeg);
    setIsFrozen(true);
    setCurrentStep('step2-walk');
    setTimeout(scrollToChecker, 60);
  };

  const handleToggleLockDirection = () => {
    if (isFrozen) {
      setIsFrozen(false);
      setIsCapturingLock(false);
      setCaptureProgress(0);
      return;
    }

    if (lockMode !== 'compass' || useManualCompass || !isSensorActive) {
      setFrozenHeading(Math.round(normalizeAngle(activeHeading)));
      setIsFrozen(true);
      return;
    }

    captureSamplesDegRef.current = [
      latestRawSensorRef.current !== null ? latestRawSensorRef.current : liveHeading
    ];
    setIsCapturingLock(true);
    setCaptureProgress(15);

    const startTime = Date.now();
    const duration = 900;
    const progressTimer = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setCaptureProgress(pct);

      if (elapsed >= duration) {
        window.clearInterval(progressTimer);
        const samples = captureSamplesDegRef.current;
        const avgRawDeg = samples.length > 0 ? computeCircularMeanDegrees(samples) : liveHeading;
        const finalLocked = Math.round(normalizeAngle(avgRawDeg + calibrationOffset)) % 360;
        setFrozenHeading(finalLocked);
        setIsFrozen(true);
        setIsCapturingLock(false);
        setCaptureProgress(0);
      }
    }, 80);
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

  const handleCaptureZoneEnergy = (itemId: string, reading: ZoneEnergyReading) => {
    setEnergyReadings((prev) => ({
      ...prev,
      [itemId]: reading
    }));
    setTaggedRecords((prev) => ({
      ...prev,
      [itemId]: prev[itemId] ?? reading.degrees
    }));
  };

  const handleGenerateReport = async (
    overrideRecords?: Partial<Record<TagItemId, number>>,
    floorPlanImageUrl?: string,
    modeOverride?: VastuPropertyMode,
    energyOverride?: Partial<Record<TagItemId, ZoneEnergyReading>>
  ) => {
    const resolvedClientName = (clientName || capturedClientLead?.fullName || user?.name || '').trim();
    if (resolvedClientName.length < 2) {
      setClientNameError(
        isHi
          ? 'कृपया रिपोर्ट तैयार करने से पहले ग्राहक का पूरा नाम दर्ज करें।'
          : 'Please enter the Client Full Name before generating the Vastu report.'
      );
      clientNameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      clientNameInputRef.current?.focus();
      return;
    }
    setClientNameError(null);
    if (!leadFullName) {
      setLeadFullName(resolvedClientName);
    }

    const activeMode = modeOverride || propertyMode;
    const recordsToUse = overrideRecords || taggedRecords;
    const readingsToUse = energyOverride || energyReadings;
    if (overrideRecords) {
      setTaggedRecords(overrideRecords);
    }
    const resolvedDoorWidthFt = (() => {
      if (doorWidthMode === 'custom') {
        const parsed = parseFloat(customDoorWidthFt);
        return Number.isFinite(parsed) && parsed > 0 ? Math.min(40, Math.max(1, parsed)) : 3.5;
      }
      return parseFloat(doorWidthMode) || 3.5;
    })();

    const parsedLength = parseFloat(plotLengthFt);
    const parsedWidth = parseFloat(plotWidthFt);
    const plotInput: PlotGeometryInput = {
      shape: plotShape,
      lengthFt: Number.isFinite(parsedLength) && parsedLength > 0 ? parsedLength : undefined,
      widthFt: Number.isFinite(parsedWidth) && parsedWidth > 0 ? parsedWidth : undefined,
      irregularCorner,
      irregularMode
    };

    const report = generateComprehensiveVastuReport(
      recordsToUse,
      activeMode,
      readingsToUse,
      floorPlanImageUrl,
      resolvedClientName,
      resolvedDoorWidthFt,
      plotInput
    );

    // Opportunistic server-side verification via protected /api/vastu/evaluate (non-blocking 2.5s timeout)
    try {
      const controller = new AbortController();
      const t = window.setTimeout(() => controller.abort(), 2500);
      const res = await fetch('/api/vastu/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: propertyMode, taggedRecords: recordsToUse }),
        signal: controller.signal
      });
      window.clearTimeout(t);
      if (res.ok) {
        const verified = await res.json();
        if (verified?.reportId) {
          report.reportId = verified.reportId;
        }
      }
    } catch {
      // Offline or edge timeout: seamlessly continue with client evaluation
    }

    setReportResult(report);
    setCurrentStep('step3-report');
    setIsSavedToCloud(false);
    setTimeout(scrollToChecker, 60);

    try {
      const QRCode = await import('qrcode');
      const qr = await QRCode.toDataURL(
        `https://vedic-wisdom-coral.vercel.app/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`,
        { width: 140, margin: 1, color: { dark: '#4A2E16', light: '#FFFFFF' } }
      );
      setReportQrUrl(qr);
    } catch {
      setReportQrUrl(null);
    }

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

  // Sign-in gate disabled: reports generate directly without authentication.

  const executePdfDownload = async () => {
    if (!reportResult) return;
    try {
      setIsPdfGenerating(true);
      const { downloadComprehensiveVastuPdf } = await import('../../utils/generateComprehensivePdf');
      await downloadComprehensiveVastuPdf(reportResult, currentLang);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const executeSendReportToMyWhatsApp = (leadOverride?: {
    fullName: string;
    whatsappNumber: string;
    countryCode: string;
  }) => {
    if (!reportResult) return;
    const lead = leadOverride || capturedClientLead;
    const cat = PROPERTY_CATEGORIES.find((c) => c.id === reportResult.mode);
    const label = cat ? (isHi ? cat.nameHi : cat.nameEn) : reportResult.mode;
    const balancedNames = reportResult.balancedItems
      .slice(0, 4)
      .map((i) => (isHi ? i.nameHi : i.nameEn))
      .join(', ');
    const defectNames = reportResult.defectItems
      .slice(0, 4)
      .map((i) => (isHi ? i.nameHi : i.nameEn))
      .join(', ');

    const text = isHi
      ? `🙏 *वास्तुवेद एआई — वैदिक विज़डम वास्तु रिपोर्ट*\n👤 *रिपोर्ट तैयार की गई:* ${lead?.fullName || reportResult.clientName || 'ग्राहक'}\n🆔 *रिपोर्ट ID:* ${reportResult.reportId}\n🏠 *श्रेणी:* ${label}\n📊 *वास्तु स्कोर:* ${reportResult.overallScore}/100 (${reportResult.gradeHi})\n✅ *संतुलित क्षेत्र:* ${balancedNames || 'उपलब्ध नहीं'}\n⚠️ *सुधार योग्य क्षेत्र:* ${defectNames || 'कोई गंभीर दोष नहीं'}\n\n🌐 https://vedic-wisdom-coral.vercel.app\n📞 वास्तु विशेषज्ञ डेस्क (व्हाट्सएप): +91 9039757766`
      : `🙏 *VastuVeda AI — Vedic Wisdom Report*\n👤 *Prepared For:* ${lead?.fullName || reportResult.clientName || 'Client'}\n🆔 *Report ID:* ${reportResult.reportId}\n🏠 *Property:* ${label}\n📊 *Vastu Score:* ${reportResult.overallScore}/100 (${reportResult.gradeEn})\n✅ *Auspicious Zones:* ${balancedNames || 'N/A'}\n⚠️ *Needs Attention:* ${defectNames || 'None'}\n\n🌐 https://vedic-wisdom-coral.vercel.app\n📞 Vastu Specialist Desk (WhatsApp): +91 9039757766`;

    const phoneDigits = lead?.whatsappNumber?.replace(/\D/g, '') || '';
    const targetUrl =
      phoneDigits.length >= 10
        ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`
        : `https://wa.me/?text=${encodeURIComponent(text)}`;

    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadPdf = async () => {
    if (!reportResult) return;
    if (!capturedClientLead) {
      setPendingPostCaptureAction('pdf');
      setLeadError(null);
      if (user?.name && !leadFullName) setLeadFullName(user.name);
      setIsLeadCaptureOpen(true);
      return;
    }
    await executePdfDownload();
  };

  const handleSendReportToMyWhatsApp = () => {
    if (!reportResult) return;
    if (!capturedClientLead) {
      setPendingPostCaptureAction('whatsapp-self');
      setLeadError(null);
      if (user?.name && !leadFullName) setLeadFullName(user.name);
      setIsLeadCaptureOpen(true);
      return;
    }
    executeSendReportToMyWhatsApp();
  };

  const handleLeadCaptureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError(null);

    const trimmedName = leadFullName.trim();
    const rawDigits = leadWhatsapp.replace(/\D/g, '');
    if (trimmedName.length < 2) {
      setLeadError(isHi ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }
    if (rawDigits.length < 7 || rawDigits.length > 15) {
      setLeadError(
        isHi
          ? 'कृपया सही व्हाट्सएप मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid WhatsApp mobile number.'
      );
      return;
    }
    if (!leadConsent) {
      setLeadError(
        isHi
          ? 'कृपया रिपोर्ट प्राप्त करने हेतु सहमति चुनें।'
          : 'Please tick the consent checkbox to proceed.'
      );
      return;
    }

    const fullWhatsapp = `${leadCountryCode}${rawDigits}`;
    const leadData = {
      fullName: trimmedName,
      whatsappNumber: fullWhatsapp,
      countryCode: leadCountryCode
    };

    try {
      setIsSavingLead(true);
      if (user?.id && reportResult) {
        await saveClientLeadToFirestore({
          ...leadData,
          uid: user.id,
          reportId: reportResult.reportId,
          mode: reportResult.mode,
          overallScore: reportResult.overallScore,
          consent: true
        });
      }
      setCapturedClientLead(leadData);
      setIsLeadCaptureOpen(false);
      const nextAction = pendingPostCaptureAction;
      setPendingPostCaptureAction(null);
      if (nextAction === 'pdf') {
        await executePdfDownload();
      } else if (nextAction === 'whatsapp-self') {
        executeSendReportToMyWhatsApp(leadData);
      }
    } catch (err) {
      console.warn('Lead capture save fallback:', err);
      // Still allow user to download/send their report seamlessly
      setCapturedClientLead(leadData);
      setIsLeadCaptureOpen(false);
      const nextAction = pendingPostCaptureAction;
      setPendingPostCaptureAction(null);
      if (nextAction === 'pdf') {
        await executePdfDownload();
      } else if (nextAction === 'whatsapp-self') {
        executeSendReportToMyWhatsApp(leadData);
      }
    } finally {
      setIsSavingLead(false);
    }
  };

  const handleShareWhatsApp = () => {
    if (!reportResult) return;
    const cat = PROPERTY_CATEGORIES.find((c) => c.id === reportResult.mode);
    const label = cat ? (isHi ? cat.nameHi : cat.nameEn) : reportResult.mode;
    const text = isHi
      ? `मैंने वास्तुवेद एआई — वैदिक विज़डम पर अपना ${label} स्कोर (${reportResult.overallScore}/100) जांचा! https://vedic-wisdom-coral.vercel.app`
      : `I checked my ${label} Score (${reportResult.overallScore}/100) on VastuVeda AI — Vedic Wisdom! Check yours in 2 minutes: https://vedic-wisdom-coral.vercel.app`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleToggleListenReport = () => {
    if (!reportResult || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const takeaways = (isHi ? reportResult.topTakeawaysHi : reportResult.topTakeawaysEn).join(' ');
    const speechText = isHi
      ? `वास्तुवेद एआई वैदिक विज़डम रिपोर्ट। ${reportResult.clientName ? `ग्राहक: ${reportResult.clientName}।` : ''} आपका समग्र वास्तु स्कोर 100 में से ${reportResult.overallScore} है। ${reportResult.gradeHi}। ${reportResult.summaryHi} मुख्य बिंदु: ${takeaways} शुभ स्थान: ${reportResult.balancedItems.length}, सुधार योग्य स्थान: ${reportResult.defectItems.length}।`
      : `VastuVeda AI Vedic Wisdom Report${reportResult.clientName ? ` prepared for ${reportResult.clientName}` : ''}. Your overall Vastu harmony score is ${reportResult.overallScore} out of 100. ${reportResult.gradeEn}. ${reportResult.summaryEn} Key takeaways: ${takeaways} Balanced rooms: ${reportResult.balancedItems.length}, imbalanced rooms needing attention: ${reportResult.defectItems.length}.`;

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = isHi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const primaryCategories = PROPERTY_CATEGORIES.filter((c) => c.isPrimary);
  const secondaryCategories = PROPERTY_CATEGORIES.filter((c) => !c.isPrimary);
  const currentCatMeta = PROPERTY_CATEGORIES.find((c) => c.id === propertyMode) || PROPERTY_CATEGORIES[0];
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
      ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-[#FAF0D7]'
      : isNeutral
      ? 'border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-[#F3E6CE]/20'
      : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/40 dark:bg-[#FAF0D7]';

    const badgeClass = isBalanced
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-[#1B6B50]'
      : isNeutral
      ? 'bg-amber-100 text-amber-800 dark:bg-[#F3E3C3] dark:text-[#4A2E16]'
      : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300';

    const statusLabel = isBalanced
      ? isHi
        ? 'शुभ / अनुकूल'
        : 'AUSPICIOUS'
      : isNeutral
      ? isHi
        ? 'सामान्य'
        : 'NEUTRAL / AVERAGE'
      : isHi
      ? 'अशुभ / दोषपूर्ण'
      : 'INAUSPICIOUS';

    const touchedPadaLabel =
      item.touchedPadas && item.touchedPadas.length > 0
        ? item.touchedPadas
            .map((p) => `${p.code} (${isHi ? p.devtaNameHi : p.devtaName})`)
            .join(', ')
        : item.padaInfo
        ? `${item.padaInfo.code} (${isHi ? item.padaInfo.devtaNameHi : item.padaInfo.devtaName})`
        : null;

    return (
      <div key={item.id} className={`vastu-report-card print-avoid-break p-4 sm:p-5 rounded-2xl border ${borderClass} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-sm sm:text-base text-[#4A2E16] dark:text-[#3B2410]">
              {isHi ? item.nameHi : item.nameEn}
            </h4>
            <p className="text-xs font-semibold text-[#8B4513] dark:text-[#4A2E16]">
              {isHi ? item.directionNameHi : item.directionNameEn} • {Math.round(item.degrees)}°
              {touchedPadaLabel && ` • ${isHi ? 'पद:' : 'Pada:'} ${touchedPadaLabel}`}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${badgeClass}`}>{statusLabel}</span>
        </div>

        <p className="text-xs sm:text-sm text-stone-700 dark:text-[#3B2410] leading-relaxed">
          {isHi ? item.diagnosticHi : item.diagnosticEn}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-[#FAF0D7] border border-stone-200 dark:border-stone-800">
            <div className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
              {isHi ? 'पंचतत्व स्थिति' : 'Panchtatva Balance'}
            </div>
            <div className="font-semibold text-[#4A2E16] dark:text-[#3B2410] mt-0.5">
              {isHi ? item.panchtatvaConflictHi : item.panchtatvaConflictEn}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-[#FAF0D7] border border-stone-200 dark:border-stone-800">
            <div className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
              {isHi ? 'दिशात्मक रंग सामंजस्य' : 'Directional Color Harmony'}
            </div>
            <div className="font-semibold text-[#4A2E16] dark:text-[#3B2410] mt-0.5">
              {isHi ? item.colorBalancingHi : item.colorBalancingEn}
            </div>
          </div>
        </div>

        {item.energyReading && (
          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-[#F3E6CE]/20 border border-amber-300/60 dark:border-amber-800/50 text-xs space-y-1">
            <div className="font-bold text-[#4A2E16] dark:text-[#4A2E16] flex flex-wrap items-center justify-between gap-2">
              <span>
                {isHi ? 'लाइव ऊर्जा एवं आभा स्कैन:' : 'Live Energy & Aura Scan:'}{' '}
                {item.energyReading.energyPercent}% (
                {item.energyReading.energyState === 'low'
                  ? isHi
                    ? 'कम ऊर्जा'
                    : 'Low'
                  : item.energyReading.energyState === 'balanced'
                  ? isHi
                    ? 'संतुलित'
                    : 'Balanced'
                  : isHi
                  ? 'अत्यधिक / तनाव'
                  : 'Over-Active'}
                )
              </span>
              <span className="text-[11px] font-semibold text-stone-600 dark:text-[#3B2410]">
                {isHi ? 'तनाव:' : 'Stress:'} {item.energyReading.stressLevel.toUpperCase()} •{' '}
                {isHi ? 'रोशनी:' : 'Light:'} {item.energyReading.luminancePercent}%
              </span>
            </div>
            <p className="text-stone-700 dark:text-[#3B2410]">
              {isHi ? item.energyReading.auraConflictHi : item.energyReading.auraConflictEn}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      id="vastu-audit"
      ref={checkerRef}
      className="w-full py-6 sm:py-10 px-3 sm:px-6 lg:px-8 pb-24 sm:pb-16 bg-[#FDFBF5] dark:bg-[#F3E6CE] text-[#4A2E16] dark:text-[#3B2410] transition-colors"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Polite HTTPS Notice when accessed over insecure http:// non-localhost origin */}
        {isInsecureHttpOrigin && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-amber-100/90 dark:bg-[#F3E6CE]/60 border-2 border-[#DEC07C] text-[#4A2E16] dark:text-[#3B2410] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-[#4A2E16] shrink-0 mt-0.5" />
              <span>
                {isHi
                  ? 'मोबाइल कंपास और कैमरा सेंसर के लिए सुरक्षित HTTPS आवश्यक है। कृपया आधिकारिक लिंक खोलें: '
                  : 'Mobile Compass & Camera sensors require a secure HTTPS origin. Please open the official site: '}
                <a
                  href="https://vedic-wisdom-coral.vercel.app/"
                  className="font-bold underline text-[#4A2E16] dark:text-[#D4AF5A]"
                >
                  https://vedic-wisdom-coral.vercel.app
                </a>
              </span>
            </div>
          </div>
        )}
        {/* =================================================================
            HERO & 12-CATEGORY REQUIREMENT SELECTOR
        ================================================================== */}
        {currentStep === 'hero' && (
          <div className="text-center space-y-6 py-4 sm:py-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#F3E3C3]/10 dark:bg-amber-500/15 border border-[#4A2E16]/20 dark:border-amber-500/30 text-xs font-bold text-[#4A2E16] dark:text-[#4A2E16]">
              <Compass className="w-4 h-4" />
              <span>
                {isHi
                  ? '3-मोड ज़ीरो-डिफ्लेक्शन लॉक • 12 प्रॉपर्टी श्रेणियां • 0% तोड़फोड़'
                  : '3-Mode Zero-Deflection Lock • 12 Property Types • 0% Demolition'}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#4A2E16] dark:text-[#4A2E16] leading-tight">
              {isHi
                ? 'किसी भी प्रॉपर्टी का वास्तु जांचें — केवल 2 मिनट में'
                : 'Check Vastu for Any Property in 2 Minutes'}
            </h1>

            <p className="text-sm sm:text-base md:text-[17px] leading-relaxed text-[#3B2410] max-w-3xl mx-auto font-medium">
              {isHi
                ? 'अपनी प्रॉपर्टी का प्रकार चुनें, 3 ज़ीरो-डिफ्लेक्शन सटीक तरीकों (500ms ऑयल-डैम्प्ड ट्रू नॉर्थ कंपास, सैटेलाइट रूफटॉप ऑटो-ब्रह्मस्थान, या क्विक फेसिंग) से ट्रू नॉर्थ सेट करें, और तुरंत पंचतत्व एवं 32-पद वास्तु संतुलन PDF रिपोर्ट प्राप्त करें।'
                : 'Choose your property type, calibrate True North via 3 zero-deflection precision modes (500ms Oil-Damped True North Compass, Satellite Rooftop Auto-Brahmasthan, or Quick Facing), and generate an instant Panchtatva & 32-Pada Spatial Harmony PDF.'}
            </p>

            {/* Primary CTA + Secondary "View Sample Report" Button */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleStartVastuCheck('home')}
                className="min-h-[50px] px-6 py-3 rounded-2xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] hover:opacity-95 border border-[#B88628] text-[#38210D] font-extrabold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <Compass className="w-5 h-5 text-[#4A2E16]" />
                <span>{isHi ? 'निःशुल्क वास्तु जांच शुरू करें' : 'Start Free Vastu Check'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsSampleReportOpen(true)}
                className="min-h-[50px] px-6 py-3 rounded-2xl bg-[#FFFDF8] hover:bg-[#FAF0D7] border-2 border-[#B88628] text-[#4A2E16] font-bold text-sm sm:text-base shadow-sm hover:shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <Eye className="w-5 h-5 text-[#B88628]" />
                <span>{isHi ? 'सैंपल रिपोर्ट देखें' : 'View Sample Report'}</span>
              </button>
            </div>

            {/* ONLY 2 Primary Property Cards: Home Vastu & Office Vastu */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto pt-2 text-left">
              {primaryCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleStartVastuCheck(cat.id)}
                  className="group p-5 sm:p-6 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border-2 border-[#4A2E16]/20 hover:border-[#4A2E16] dark:border-amber-500/20 dark:hover:border-amber-400 shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-[0.98] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-3 rounded-2xl bg-[#F3E3C3] text-[#4A2E16]">
                        {renderIcon(cat.icon, 'w-6 h-6')}
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-[#4A2E16] dark:bg-[#F3E3C3] dark:text-[#4A2E16]">
                        {isHi ? cat.itemCountLabelHi : cat.itemCountLabelEn}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A2E16] dark:text-[#3B2410]">
                      {isHi ? cat.nameHi : cat.nameEn}
                    </h2>
                    <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[#4A2E16]/85 dark:text-[#3B2410]/85 mt-2">
                      {isHi ? cat.descHi : cat.descEn}
                    </p>
                  </div>
                  <div className="mt-5 min-h-[48px] inline-flex items-center text-[17px] font-extrabold text-[#4A2E16] dark:text-[#D4AF5A] group-hover:translate-x-1 transition-transform">
                    <span>{isHi ? 'जांच शुरू करें' : 'Start Vastu Check'}</span>
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </div>
                </button>
              ))}
            </div>

            {/* Separate "More Vastu Sections" Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setLockedModuleNotice(null);
                  setCurrentStep('more-sections');
                  setTimeout(scrollToChecker, 60);
                }}
                className="min-h-[48px] inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-[#FFFDF8] dark:bg-[#FAF0D7] border-2 border-[#DEC07C]/60 dark:border-[#DEC07C]/50 text-[16px] sm:text-[17px] font-bold text-[#4A2E16] dark:text-[#D4AF5A] shadow-sm hover:shadow-md hover:border-[#4A2E16] transition-all cursor-pointer"
              >
                <Layers className="w-5 h-5 shrink-0" />
                <span>
                  {isHi
                    ? 'अन्य 10 वास्तु क्षेत्र (दुकान, प्लॉट, अस्पताल, फैक्ट्री...)'
                    : 'More Vastu Sections (Shop, Plot, Hospital, Factory...)'}
                </span>
                <ArrowRight className="w-4 h-4 text-[#B45309] shrink-0" />
              </button>
            </div>

            {/* Clarity Block 1: 4-Badge Pillar Strip (16-Zone & 32-Pada Guidance Anchor) */}
            <div id="vastu-guidance" className="max-w-4xl mx-auto pt-4 scroll-mt-24">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {[
                  {
                    icon: Compass,
                    en: '16 Vastu Zones',
                    hi: '16 वास्तु ज़ोन'
                  },
                  {
                    icon: DoorOpen,
                    en: '32 Main Entrance Padas',
                    hi: '32 मुख्य द्वार पद'
                  },
                  {
                    icon: ShieldCheck,
                    en: 'Zero-Demolition Spatial Harmony',
                    hi: '0% तोड़फोड़ वास्तु संतुलन'
                  },
                  {
                    icon: FileBarChart2,
                    en: 'Bilingual Hindi/English PDF',
                    hi: 'द्विभाषी हिंदी/अंग्रेज़ी PDF'
                  }
                ].map((pillar, idx) => {
                  const PillarIcon = pillar.icon;
                  return (
                    <div
                      key={idx}
                      className="px-3.5 py-3 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] shadow-xs flex items-center justify-center gap-2 text-center"
                    >
                      <PillarIcon className="w-4 h-4 text-[#B88628] shrink-0" />
                      <span className="text-xs sm:text-[13px] font-bold text-[#4A2E16] leading-snug">
                        {isHi ? pillar.hi : pillar.en}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Clarity Block 2: 3-Step "How It Works" Visual Guide */}
            <div className="max-w-4xl mx-auto p-5 sm:p-6 rounded-3xl bg-[#FFFDF8] border border-[#DEC07C] shadow-md text-left space-y-4">
              <div className="text-center space-y-1">
                <span className="inline-block px-3 py-0.5 rounded-full bg-[#FAF0D7] border border-[#DEC07C] text-[11px] font-extrabold uppercase tracking-wider text-[#B88628]">
                  {isHi ? '3 आसान चरणों में कार्यप्रणाली' : 'How It Works — 3 Simple Steps'}
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A2E16]">
                  {isHi
                    ? 'VastuVeda AI से 2 मिनट में संपूर्ण रिपोर्ट पाएं'
                    : 'Get Your Complete Spatial Audit in 2 Minutes'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {[
                  {
                    step: '1',
                    icon: Compass,
                    titleEn: 'Lock True North',
                    titleHi: 'ट्रू नॉर्थ लॉक करें',
                    descEn: 'Compass, Quick Facing, or Satellite Rooftop',
                    descHi: 'कंपास, क्विक फेसिंग या सैटेलाइट रूफटॉप व्यू से दिशा सेट करें'
                  },
                  {
                    step: '2',
                    icon: DoorOpen,
                    titleEn: 'Select Main Entrance & Room Zones',
                    titleHi: 'मुख्य द्वार व कमरे चुनें',
                    descEn: '16-Zone & 32-Pada Mapping',
                    descHi: '16-ज़ोन एवं 32-पद मुख्य द्वार मैपिंग करें'
                  },
                  {
                    step: '3',
                    icon: Download,
                    titleEn: 'Download Instant PDF Report',
                    titleHi: 'तुरंत PDF रिपोर्ट डाउनलोड करें',
                    descEn: 'Instant Panchtatva & 32-Pada PDF Report',
                    descHi: 'तुरंत पंचतत्व व 32-पद PDF रिपोर्ट प्राप्त करें'
                  }
                ].map((item) => {
                  const StepIcon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="p-4 rounded-2xl bg-[#FAF0D7]/60 border border-[#DEC07C] space-y-2 flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F3E3C3] border border-[#B88628]/40 text-[11px] font-extrabold text-[#4A2E16]">
                          {isHi ? `चरण ${item.step}` : `Step ${item.step}`}
                        </span>
                        <div className="p-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#B88628]">
                          <StepIcon className="w-4 h-4" />
                        </div>
                      </div>
                      <div>
                        <h3 className="font-serif text-base font-bold text-[#4A2E16]">
                          {isHi ? item.titleHi : item.titleEn}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#3B2410] mt-1 leading-relaxed">
                          {isHi ? item.descHi : item.descEn}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily Morning Vastu Wisdom & Auspicious Tip Engine (Lazy Loaded Post-Hero) */}
            <Suspense fallback={<div className="max-w-4xl mx-auto mt-8 h-48 rounded-3xl bg-white/60 dark:bg-[#FAF0D7]/60 animate-pulse" />}>
              <DailyVastuTipCard currentLang={currentLang} />
            </Suspense>

            {/* 5-Tier Vedic Vastu Shastra Educational Curriculum */}
            <div className="max-w-4xl mx-auto pt-4">
              <Suspense fallback={<div className="h-48 rounded-3xl bg-[#FFFDF8] animate-pulse" />}>
                <VedicVastuCoursesPanel currentLang={currentLang} />
              </Suspense>
            </div>
          </div>
        )}

        {/* =================================================================
            SEPARATE "MORE VASTU SECTIONS" VIEW (LOCKED FOR NEXT RELEASE)
        ================================================================== */}
        {currentStep === 'more-sections' && (
          <div className="space-y-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A2E16] dark:text-[#3B2410]">
                  {isHi ? 'सभी 10 विशेष वास्तु क्षेत्र चुनें' : 'Specialized Vastu Property Categories'}
                </h2>
                <p className="text-[16px] sm:text-[17px] leading-[1.6] text-stone-700 dark:text-[#3B2410] mt-1">
                  {isHi
                    ? 'दुकान, प्लॉट, अस्पताल, रेस्टोरेंट, फैक्ट्री, होटल, स्कूल, गोदाम, सैलून और फार्महाउस में से किसी भी श्रेणी का तुरंत वास्तु ऑडिट शुरू करें।'
                    : 'Launch an instant 16-Zone Panchtatva & 32-Pada audit for Shop, Plot, Hospital, Restaurant, Factory, Hotel, School, Warehouse, Salon, or Farmhouse.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLockedModuleNotice(null);
                  setCurrentStep('hero');
                }}
                className="min-h-[48px] px-5 py-2.5 rounded-xl border-2 border-[#DEC07C]/50 bg-[#FFFDF8] dark:bg-[#FAF0D7] text-[16px] font-bold text-[#4A2E16] dark:text-[#D4AF5A] cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                {isHi ? '← होम / ऑफिस पर वापस जाएं' : '← Back to Home & Office'}
              </button>
            </div>

            {/* Polite Notice Banner when a Locked Module is Clicked */}
            {lockedModuleNotice && (
              <div
                role="status"
                className="p-5 rounded-3xl bg-gradient-to-r from-[#FAF3DF] via-[#DEC07C]/25 to-[#FAF3DF] dark:from-[#F3E6CE] dark:to-[#FAF0D7] border-2 border-[#DEC07C] shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-2xl bg-[#DEC07C]/20 text-[#B45309] dark:text-[#D4AF5A] shrink-0">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#4A2E16] dark:text-[#3B2410]">
                      {isHi
                        ? `${lockedModuleNotice.nameHi} — अगले संस्करण में उपलब्ध`
                        : `${lockedModuleNotice.nameEn} — Available in Next Release`}
                    </h3>
                    <p className="text-[16px] leading-[1.55] text-[#4A2E16]/85 dark:text-[#3B2410]/85 mt-1">
                      {isHi
                        ? 'यह विशेष वास्तु मॉड्यूल आगामी अपडेट के लिए लॉक है। तब तक आप हमारे 100% सक्रिय होम वास्तु या ऑफिस वास्तु चेकर का उपयोग कर सकते हैं।'
                        : 'This specialized module is currently locked for upcoming updates. In the meantime, you can use our 100% active Home Vastu or Office Vastu analyzer.'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStartVastuCheck('home')}
                    className="min-h-[48px] px-4 py-2 rounded-xl bg-[#F3E3C3] text-[#F9F5EE] text-[15px] font-bold cursor-pointer hover:bg-[#5E131E]"
                  >
                    {isHi ? 'होम वास्तु जांचें' : 'Check Home Vastu'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartVastuCheck('office')}
                    className="min-h-[48px] px-4 py-2 rounded-xl border border-[#DEC07C] bg-white dark:bg-[#F3E3C3] text-[#4A2E16] dark:text-[#D4AF5A] text-[15px] font-bold cursor-pointer"
                  >
                    {isHi ? 'ऑफिस वास्तु' : 'Office Vastu'}
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 text-left">
              {secondaryCategories.map((cat) => {
                const isCatUnlocked = UNLOCKED_MODES.has(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleStartVastuCheck(cat.id)}
                    aria-label={`${isHi ? cat.nameHi : cat.nameEn} — ${isCatUnlocked ? (isHi ? 'जांच शुरू करें' : 'Start Vastu Check') : (isHi ? 'लॉक' : 'Locked')}`}
                    className="p-5 rounded-2xl bg-[#FFFDF8] border-2 border-[#DEC07C]/50 hover:border-[#B88628] shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="p-2.5 rounded-xl bg-[#FAF0D7] text-[#8B6F21]">
                          {renderIcon(cat.icon, 'w-5 h-5')}
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-[11px] font-bold text-emerald-800">
                          <span>{isHi ? cat.itemCountLabelHi : cat.itemCountLabelEn}</span>
                        </span>
                      </div>
                      <div className="font-serif text-[18px] font-bold text-[#4A2E16]">
                        {isHi ? cat.nameHi : cat.nameEn}
                      </div>
                      <div className="text-[14px] leading-[1.5] text-[#3B2410]/85 mt-1.5 line-clamp-2">
                        {isHi ? cat.descHi : cat.descEn}
                      </div>
                    </div>
                    <div className="mt-4 pt-2.5 border-t border-[#DEC07C]/60 text-[13px] font-extrabold text-[#4A2E16] inline-flex items-center gap-1.5">
                      <span>{isHi ? 'जांच शुरू करें' : 'Start Vastu Check'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B88628] shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================
            ACTIVE PROPERTY CATEGORY SWITCHER BAR (Steps 1, 2, 3)
        ================================================================== */}
        {currentStep !== 'hero' && currentStep !== 'more-sections' && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border border-[#DEC07C] dark:border-stone-800 shadow-xs">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-[#F3E3C3] text-[#4A2E16]">
                {renderIcon(currentCatMeta.icon, 'w-4 h-4')}
              </div>
              <div>
                <div className="text-xs font-bold text-[#4A2E16] dark:text-[#4A2E16]">
                  {isHi ? currentCatMeta.nameHi : currentCatMeta.nameEn}
                </div>
                <div className="text-[10px] text-stone-500">
                  {isHi ? currentCatMeta.itemCountLabelHi : currentCatMeta.itemCountLabelEn}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={propertyMode}
                onChange={(e) => handleSwitchMode(e.target.value as VastuPropertyMode)}
                aria-label="Select Property Category"
                className="min-h-[44px] px-3 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FDFBF5] dark:bg-[#F3E3C3] text-sm font-bold text-[#4A2E16] dark:text-[#3B2410] cursor-pointer"
              >
                {PROPERTY_CATEGORIES.map((c) => {
                  const unlocked = UNLOCKED_MODES.has(c.id);
                  return (
                    <option key={c.id} value={c.id} disabled={!unlocked}>
                      {unlocked
                        ? isHi
                          ? c.nameHi
                          : c.nameEn
                        : `🔒 ${isHi ? c.nameHi : c.nameEn} (${isHi ? 'अगले संस्करण में' : 'Next Release'})`}
                    </option>
                  );
                })}
              </select>

              <button
                type="button"
                onClick={() => setCurrentStep('hero')}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-stone-600 dark:text-[#3B2410] hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                {isHi ? 'सभी श्रेणियां' : 'All 12'}
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            MOBILE-FIRST INPUTS: CLIENT NAME, PLOT SHAPE, DIMENSIONS & DOOR WIDTH
        ================================================================== */}
        {(currentStep === 'step1-lock' || currentStep === 'step2-walk') && (
          <div className="p-4 sm:p-5 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border-2 border-[#DEC07C] shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              {/* 1. Client Full Name */}
              <div className="md:col-span-6 space-y-1">
                <label
                  htmlFor="vastu-client-name"
                  className="block text-xs sm:text-sm font-bold text-[#4A2E16]"
                >
                  {isHi
                    ? 'ग्राहक / प्रॉपर्टी स्वामी का पूरा नाम * (रिपोर्ट पर दिखेगा)'
                    : 'Client Full Name * (Displayed on Report & PDF)'}
                </label>
                <input
                  ref={clientNameInputRef}
                  id="vastu-client-name"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    setLeadFullName(e.target.value);
                    if (clientNameError) setClientNameError(null);
                  }}
                  placeholder={isHi ? 'उदा. राजेश शर्मा' : 'e.g. Rajesh Sharma'}
                  className={`w-full min-h-[46px] px-4 py-2 rounded-xl border-2 bg-[#FDFBF5] text-sm sm:text-base font-semibold text-[#4A2E16] focus:outline-none ${
                    clientNameError
                      ? 'border-rose-500 ring-1 ring-rose-500'
                      : 'border-[#DEC07C] focus:border-[#B88628]'
                  }`}
                />
              </div>

              {/* 2. Optional Two-Box Plot Dimensions (Length x Width in ft) */}
              <div className="md:col-span-6 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#4A2E16] flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-[#B88628]" />
                    <span>
                      {isHi ? 'प्लॉट का आकार (फ़ीट में — वैकल्पिक)' : 'Plot Dimensions in ft (Optional)'}
                    </span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#8B6F21]">
                    {isHi ? 'खाली छोड़ने पर: 30×40 ft मानक' : 'Blank = 30×40 ft std'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="5"
                    max="1000"
                    step="0.5"
                    inputMode="decimal"
                    value={plotLengthFt}
                    onChange={(e) => setPlotLengthFt(e.target.value)}
                    placeholder={isHi ? 'लंबाई (उदा. 40 ft)' : 'Length (e.g. 40 ft)'}
                    aria-label="Plot Length in feet"
                    className="w-full min-h-[46px] px-3 py-2 rounded-xl border-2 border-[#DEC07C] bg-[#FDFBF5] text-sm font-semibold text-[#4A2E16] focus:border-[#B88628] focus:outline-none"
                  />
                  <input
                    type="number"
                    min="5"
                    max="1000"
                    step="0.5"
                    inputMode="decimal"
                    value={plotWidthFt}
                    onChange={(e) => setPlotWidthFt(e.target.value)}
                    placeholder={isHi ? 'चौड़ाई (उदा. 30 ft)' : 'Width (e.g. 30 ft)'}
                    aria-label="Plot Width in feet"
                    className="w-full min-h-[46px] px-3 py-2 rounded-xl border-2 border-[#DEC07C] bg-[#FDFBF5] text-sm font-semibold text-[#4A2E16] focus:border-[#B88628] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 3. 1-Tap Plot Shape Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs sm:text-sm font-bold text-[#4A2E16]">
                {isHi ? '1-टैप प्लॉट / घर का आकार चुनें' : '1-Tap Plot Shape Selector (Geometry & Brahmasthan Math)'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    {
                      id: 'regular' as PlotShape,
                      en: 'Regular (Rect/Sq)',
                      hi: 'नियमित (आयात/वर्ग)',
                      svg: <rect x="5" y="7" width="22" height="18" rx="2" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.14" />
                    },
                    {
                      id: 'irregular' as PlotShape,
                      en: 'Irregular / L-Shape',
                      hi: 'असम / कटा-बढ़ा (L)',
                      svg: <path d="M5,7 H27 V15 H16 V25 H5 Z" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.14" />
                    },
                    {
                      id: 'triangular' as PlotShape,
                      en: 'Triangular (Trikona)',
                      hi: 'त्रिकोणीय',
                      svg: <polygon points="16,5 28,25 4,25" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.14" />
                    },
                    {
                      id: 'circular' as PlotShape,
                      en: 'Circular / Oval',
                      hi: 'गोलाकार / अंडाकार',
                      svg: <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.14" />
                    }
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setPlotShape(s.id)}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      plotShape === s.id
                        ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border-[#B88628] text-[#38210D] shadow-sm font-extrabold'
                        : 'bg-[#FDFBF5] border-[#DEC07C] text-[#4A2E16] hover:bg-[#F3E3C3] font-bold'
                    }`}
                  >
                    <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0 text-[#4A2E16]">
                      {s.svg}
                    </svg>
                    <span className="text-xs leading-tight">{isHi ? s.hi : s.en}</span>
                  </button>
                ))}
              </div>

              {plotShape === 'irregular' && (
                <div className="p-3 rounded-xl bg-[#FAF0D7]/70 border border-[#DEC07C] flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-[#4A2E16]">
                    {isHi ? 'प्रभावित कोना:' : 'Corner Adjustment:'}
                  </span>
                  {(['NE', 'SE', 'SW', 'NW'] as IrregularCorner[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setIrregularCorner(c)}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                        irregularCorner === c
                          ? 'bg-[#4A2E16] text-[#FAF0D7] border-[#4A2E16]'
                          : 'bg-[#FFFDF8] text-[#4A2E16] border-[#DEC07C]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                  <span className="font-bold text-[#4A2E16] ml-1">{isHi ? 'प्रकार:' : 'Type:'}</span>
                  {(['cut', 'extended'] as IrregularMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setIrregularMode(m)}
                      className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                        irregularMode === m
                          ? 'bg-[#B88628] text-white border-[#8B6F21]'
                          : 'bg-[#FFFDF8] text-[#4A2E16] border-[#DEC07C]'
                      }`}
                    >
                      {m === 'cut' ? (isHi ? 'कटा हुआ' : 'Cut / Missing') : isHi ? 'बढ़ा हुआ' : 'Extended Corner'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Main Entrance Door Width Selector (32-Pada Arc Span) */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#4A2E16]">
                  {isHi
                    ? 'मुख्य द्वार की चौड़ाई — सटीक 32-पद प्रतिशत गणना'
                    : 'Main Entrance Door Width (Actual 32-Pada Overlap % Math)'}
                </span>
                <span className="text-[11px] font-semibold text-[#8B6F21]">
                  {isHi ? 'मानक द्वार: 3.5 ft' : 'Standard Door: 3.5 ft'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: '3.5', en: '3.5 ft (Default)', hi: '3.5 ft (मानक)' },
                    { id: '4', en: '4 ft (Wide)', hi: '4 ft (चौड़ा द्वार)' },
                    { id: '8', en: '8 ft (Main Gate)', hi: '8 ft (मुख्य गेट)' },
                    { id: 'custom', en: 'Custom (ft)', hi: 'कस्टम (ft)' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDoorWidthMode(opt.id)}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      doorWidthMode === opt.id
                        ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border-[#B88628] text-[#38210D] shadow-sm'
                        : 'bg-[#FDFBF5] border-[#DEC07C] text-[#4A2E16] hover:bg-[#F3E3C3]'
                    }`}
                  >
                    {isHi ? opt.hi : opt.en}
                  </button>
                ))}
              </div>
              {doorWidthMode === 'custom' && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min="1"
                    max="40"
                    step="0.5"
                    inputMode="decimal"
                    value={customDoorWidthFt}
                    onChange={(e) => setCustomDoorWidthFt(e.target.value)}
                    placeholder={isHi ? 'चौड़ाई फ़ीट में (जैसे 5.5)' : 'Enter width in ft (e.g. 5.5)'}
                    className="w-56 min-h-[42px] px-3 py-1.5 rounded-xl border-2 border-[#DEC07C] bg-[#FDFBF5] text-sm font-semibold text-[#4A2E16]"
                  />
                  <span className="text-xs font-bold text-[#4A2E16]">ft</span>
                </div>
              )}
            </div>

            {clientNameError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-bold">
                {clientNameError}
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            TWO PRIMARY WAYS TO CHECK VASTU (MODE A: COMPASS | MODE B: FLOOR PLAN)
        ================================================================== */}
        {(currentStep === 'step1-lock' || currentStep === 'step2-walk') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-stone-200/80 dark:bg-[#F3E3C3] border border-stone-300 dark:border-stone-800">
            <button
              type="button"
              onClick={() => setAnalysisMode('walk')}
              className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                analysisMode === 'walk'
                  ? 'bg-[#F3E3C3] text-[#4A2E16] shadow-md'
                  : 'text-stone-700 dark:text-[#3B2410] hover:bg-white/60 dark:hover:bg-stone-800'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>{isHi ? 'तरीका 1: लाइव वॉक व टैप कंपास' : 'Mode A: Live Walk & Tap Compass'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAnalysisMode('floorplan')}
              className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                analysisMode === 'floorplan'
                  ? 'bg-[#F3E3C3] text-[#4A2E16] shadow-md'
                  : 'text-stone-700 dark:text-[#3B2410] hover:bg-white/60 dark:hover:bg-stone-800'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>{isHi ? 'तरीका 2: नक्शा / फ्लोर प्लान अपलोड (JPG/PDF)' : 'Mode B: Upload Map / Floor Plan (JPG/PNG/PDF)'}</span>
            </button>
          </div>
        )}

        {/* MODE B: INTERACTIVE FLOOR PLAN ANALYZER */}
        {(currentStep === 'step1-lock' || currentStep === 'step2-walk') && analysisMode === 'floorplan' && (
          <SelfHealingBoundary
            moduleName={isHi ? 'फ्लोर प्लान विश्लेषक' : 'Floor Plan Analyzer'}
            isHi={isHi}
            onAutoReset={() => setAnalysisMode('walk')}
          >
            <Suspense
              fallback={
                <div className="py-16 flex justify-center">
                  <div className="w-8 h-8 rounded-full border-2 border-[#4A2E16] border-t-transparent animate-spin" />
                </div>
              }
            >
              <FloorPlanVastuAnalyzer
                currentLang={currentLang}
                propertyMode={propertyMode}
                modeItems={modeItems}
                onGenerateFloorPlanReport={(taggedMap, annotatedImageUrl) => {
                  handleGenerateReport(taggedMap, annotatedImageUrl);
                }}
              />
            </Suspense>
          </SelfHealingBoundary>
        )}

        {/* =================================================================
            STEP 1: 3-MODE TRUE NORTH LOCK (MOBILE COMPASS | SATELLITE ROOFTOP | QUICK FACING)
        ================================================================== */}
        {currentStep === 'step1-lock' && analysisMode === 'walk' && (
          <SelfHealingBoundary moduleName={isHi ? 'ट्रू नॉर्थ कंपास एवं सैटेलाइट मॉड्यूल' : 'True North Compass & Satellite Module'} isHi={isHi}>
          <div className="p-4 sm:p-7 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border-2 border-[#DEC07C] shadow-xl space-y-5">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#FAF0D7] border border-[#DEC07C] text-xs font-bold text-[#4A2E16]">
                <Compass className="w-3.5 h-3.5 text-[#B88628]" />
                <span>
                  {isHi
                    ? 'चरण 1: सटीक ट्रू नॉर्थ एवं ब्रह्मस्थान लॉक (3-मोड)'
                    : 'Step 1: Precision True North & Brahmasthan Lock'}
                </span>
              </div>
              <h2 className="font-serif text-xl sm:text-3xl font-bold text-[#4A2E16]">
                {lockMode === 'satellite'
                  ? isHi
                    ? 'वैश्विक सैटेलाइट रूफटॉप पिनपॉइंट एवं GPS सीमा ट्रेस (ऑटो ब्रह्मस्थान)'
                    : 'Global Satellite Rooftop Pinpoint & GPS Boundary Walk'
                  : lockMode === 'quick'
                  ? isHi
                    ? 'अपनी मुख्य दिशा चुनें और डिग्री समायोजित करें'
                    : 'Select Primary Facing & Fine-Tune Exact Degree'
                  : isHi
                  ? 'मोबाइल को सपाट पकड़ें और ट्रू नॉर्थ लॉक करें'
                  : 'Hold Phone Flat & Lock Exact True North Direction'}
              </h2>
            </div>

            {/* 3-Mode Selector Tabs: Mobile Compass | Satellite Rooftop | Quick Facing */}
            <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#F3E3C3]/80 border border-[#DEC07C]">
              <button
                type="button"
                onClick={() => setLockMode('compass')}
                className={`min-h-[44px] py-2 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  lockMode === 'compass'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] border border-[#B88628] shadow-sm'
                    : 'text-[#4A2E16] hover:bg-[#FFFDF8]/70'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>{isHi ? 'मोबाइल कंपास' : 'Mobile Compass'}</span>
              </button>

              <button
                type="button"
                onClick={() => setLockMode('satellite')}
                className={`min-h-[44px] py-2 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  lockMode === 'satellite'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] border border-[#B88628] shadow-sm'
                    : 'text-[#4A2E16] hover:bg-[#FFFDF8]/70'
                }`}
              >
                <Satellite className="w-4 h-4 shrink-0" />
                <span>{isHi ? 'सैटेलाइट रूफटॉप' : 'Satellite Rooftop'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLockMode('quick');
                  setIsFrozen(false);
                }}
                className={`min-h-[44px] py-2 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  lockMode === 'quick'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] border border-[#B88628] shadow-sm'
                    : 'text-[#4A2E16] hover:bg-[#FFFDF8]/70'
                }`}
              >
                <Navigation className="w-4 h-4 shrink-0" />
                <span>{isHi ? 'क्विक फेसिंग' : 'Quick Facing'}</span>
              </button>
            </div>

            {/* Satellite True North Sync Active Banner */}
            {satelliteSyncInfo && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-400/80 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isHi
                      ? `सैटेलाइट ट्रू नॉर्थ सिंक सक्रिय: ${Math.round(satelliteSyncInfo.trueNorthBearing)}°${
                          calibrationOffset !== 0
                            ? ` (इनडोर चुंबकीय सुधार ${calibrationOffset > 0 ? '+' : ''}${calibrationOffset}°)`
                            : ''
                        }`
                      : `Synced to Satellite True North (${Math.round(satelliteSyncInfo.trueNorthBearing)}°)${
                          calibrationOffset !== 0
                            ? ` • Indoor Offset ${calibrationOffset > 0 ? '+' : ''}${calibrationOffset}°`
                            : ''
                        }`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {lockMode === 'compass' && isSensorActive && !useManualCompass && latestRawSensorRef.current !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        if (latestRawSensorRef.current === null) return;
                        const exactOffset = Math.round(
                          shortestAngleDelta(latestRawSensorRef.current, satelliteSyncInfo.trueNorthBearing)
                        );
                        setCalibrationOffset(exactOffset);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold hover:bg-emerald-500 cursor-pointer"
                    >
                      {isHi ? 'सुई अभी मिलाएं' : 'Align Live Needle Now'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSatelliteSyncInfo(null);
                      setCalibrationOffset(0);
                    }}
                    className="text-[11px] font-bold underline text-emerald-800 hover:text-emerald-950 cursor-pointer"
                  >
                    {isHi ? 'सिंक रीसेट' : 'Clear Sync'}
                  </button>
                </div>
              </div>
            )}

            {/* MODE 1: TRUE NORTH 500ms OIL-DAMPED MOBILE COMPASS */}
            {lockMode === 'compass' && (
              <div className="space-y-4 text-center">
                {/* Explicit iOS Permission + Figure-8 Calibration Trigger Bar */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => initCompassSensor(true)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#FAF0D7] to-[#F3E3C3] hover:from-[#F3E3C3] hover:to-[#EFE0C2] text-[#4A2E16] text-xs font-extrabold cursor-pointer border-2 border-[#B88628] shadow-xs inline-flex items-center gap-1.5"
                  >
                    <Compass className="w-4 h-4 text-[#B88628]" />
                    <span>
                      {isHi ? 'कंपास चालू / कैलिब्रेट करें' : 'Enable / Calibrate Compass'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLockMode('satellite')}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF0D7] text-[#4A2E16] text-xs font-bold cursor-pointer border border-[#DEC07C] inline-flex items-center gap-1.5"
                  >
                    <Satellite className="w-4 h-4 text-emerald-700" />
                    <span>{isHi ? 'सैटेलाइट से ट्रू नॉर्थ सिंक करें' : 'Sync with Satellite Map'}</span>
                  </button>
                </div>

                {/* Live Sensor Source & Accuracy Status Pill */}
                <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
                  <span
                    className={`px-3 py-1 rounded-full border ${
                      isFrozen
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                        : sensorSource === 'absolute' || sensorSource === 'webkit'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : useManualCompass
                        ? 'bg-[#FAF0D7] border-[#DEC07C] text-[#4A2E16]'
                        : 'bg-amber-50 border-amber-300 text-amber-900'
                    }`}
                  >
                    {isFrozen
                      ? isHi
                        ? 'दिशा लॉक्ड (स्थिर)'
                        : 'Direction Locked (Frozen)'
                      : useManualCompass
                      ? isHi
                        ? 'मैन्युअल डायल सक्रिय'
                        : 'Manual Dial Active'
                      : sensorSource === 'absolute'
                      ? isHi
                        ? 'सटीक ट्रू नॉर्थ • 500ms स्मूद'
                        : 'True North Absolute • 500ms Oil-Damped'
                      : sensorSource === 'webkit'
                      ? isHi
                        ? `iOS सटीक कंपास${iosCompassAccuracy !== null && iosCompassAccuracy >= 0 ? ` (±${Math.round(iosCompassAccuracy)}°)` : ''}`
                        : `iOS True Compass${iosCompassAccuracy !== null && iosCompassAccuracy >= 0 ? ` (±${Math.round(iosCompassAccuracy)}°)` : ''}`
                      : sensorSource === 'relative'
                      ? isHi
                        ? 'रिलेटिव सेंसर — कैलिब्रेट या सैटेलाइट सिंक करें'
                        : 'Relative Sensor — Calibrate or Sync Satellite'
                      : isHi
                      ? 'सेंसर चालू करने के लिए ऊपर टैप करें'
                      : 'Tap Enable / Calibrate Compass above'}
                  </span>
                </div>

                {/* Figure-8 Calibration Hint Panel (Auto-shown on low accuracy / relative / unavailable / manual request) */}
                {(showCalibrationHint || isRelativeSensorOnly || (iosCompassAccuracy !== null && (iosCompassAccuracy < 0 || iosCompassAccuracy > 25))) && (
                  <div className="max-w-lg mx-auto p-3.5 rounded-2xl bg-[#FAF0D7] border border-[#B88628] text-left flex items-start gap-3 shadow-xs">
                    <div className="shrink-0 w-12 h-12 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] flex items-center justify-center">
                      <svg viewBox="0 0 48 28" className="w-10 h-6 text-[#B88628]" fill="none">
                        <path
                          d="M14 6C8.5 6 4 10 4 14C4 18 8.5 22 14 22C20 22 28 6 34 6C39.5 6 44 10 44 14C44 18 39.5 22 34 22C28 22 20 6 14 6Z"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <circle cx="14" cy="6" r="2.5" fill="#DC2626" />
                      </svg>
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#4A2E16]">
                          {isHi ? 'त्वरित फिगर-8 (∞) कंपास कैलिब्रेशन' : 'Quick Figure-8 (∞) Calibration Hint'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowCalibrationHint(false)}
                          className="p-0.5 text-[#4A2E16]/70 hover:text-[#4A2E16] cursor-pointer"
                          aria-label="Dismiss calibration hint"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#3B2410]">
                        {isHi
                          ? 'फ़ोन को हवा में 2–3 बार अंग्रेज़ी के "8" (∞) आकार में घुमाएं और लोहे के ग्रिल/स्पीकर/मैग्नेटिक कवर से 3 फीट दूर रखें। इनडोर स्टील के कारण विचलन हो तो सैटेलाइट रूफटॉप से ट्रू नॉर्थ सिंक करें।'
                          : 'Wave your phone smoothly in a Figure-8 (∞) motion 2–3 times away from iron grilles, speakers, or magnetic cases. For indoor rebar interference, sync with Satellite Rooftop True North.'}
                      </p>
                      {sensorPermissionError && (
                        <p className="text-[11px] font-bold text-rose-800 pt-0.5">{sensorPermissionError}</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-col items-center space-y-4">
                  {/* Fixed 12-o'clock Lubber-Line Pointer + Unwrapped 500ms Oil-Damped Compass Dial */}
                  <div className="relative w-60 h-60 sm:w-64 sm:h-64 rounded-full border-4 border-[#4A2E16] bg-[#FDFBF5] flex items-center justify-center shadow-inner overflow-hidden">
                    {/* Fixed Top 12-o'clock Pointer */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
                      <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-t-[16px] border-l-transparent border-r-transparent border-t-[#B88628] drop-shadow" />
                      <div className="w-0.5 h-5 bg-rose-600 rounded-full" />
                    </div>

                    {/* Smooth Continuous Unwrapped 360° Background Dial (Zero 0°/360° Wrap Whip) */}
                    <div
                      className="absolute inset-2.5 rounded-full border border-dashed border-[#4A2E16]/35 pointer-events-none"
                      style={{
                        transform: `rotate(${-visualDialDeg}deg)`,
                        transition: 'transform 140ms linear'
                      }}
                    >
                      <span className="absolute top-1 left-1/2 -translate-x-1/2 text-xs font-black text-rose-600">N</span>
                      <span className="absolute top-5 right-6 text-[9px] font-bold text-[#8B6F21]">NE</span>
                      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#4A2E16]">E</span>
                      <span className="absolute bottom-5 right-6 text-[9px] font-bold text-[#8B6F21]">SE</span>
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xs font-bold text-[#4A2E16]">S</span>
                      <span className="absolute bottom-5 left-6 text-[9px] font-bold text-[#8B6F21]">SW</span>
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#4A2E16]">W</span>
                      <span className="absolute top-5 left-6 text-[9px] font-bold text-[#8B6F21]">NW</span>
                    </div>

                    <div className="z-10 text-center bg-[#FDFBF5]/95 px-4 py-2 rounded-2xl border border-[#DEC07C]/70 shadow-xs">
                      <div className="text-4xl font-black text-[#4A2E16] tabular-nums leading-none">
                        {Math.round(activeHeading)}°
                      </div>
                      <div className="text-xs font-bold text-[#3B2410] mt-1">
                        {currentDir.code} • {isHi ? currentDir.nameHi : currentDir.nameEn}
                      </div>
                      <div className="text-[10px] font-bold text-[#8B6F21] mt-0.5">
                        {isHi ? 'पद:' : 'Pada:'} {currentPada.code} ({isHi ? currentPada.devtaNameHi : currentPada.devtaName})
                      </div>
                    </div>
                  </div>

                  {/* Manual Fine-Tune Stepper (-1° / +1°) + Prominent Lock Direction Button */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5 w-full max-w-md">
                    <button
                      type="button"
                      onClick={() => handleNudgeHeading(-1)}
                      className="min-h-[46px] px-4 py-2 rounded-xl bg-[#FAF0D7] hover:bg-[#F3E3C3] border-2 border-[#DEC07C] text-[#4A2E16] font-black text-sm flex items-center gap-1 cursor-pointer active:scale-95"
                      aria-label="Fine-tune compass minus 1 degree"
                    >
                      <Minus className="w-4 h-4" />
                      <span>1°</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleLockDirection}
                      disabled={isCapturingLock}
                      className={`flex-1 min-w-[165px] min-h-[46px] px-5 py-2.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md border-2 ${
                        isFrozen
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-700'
                          : 'bg-[#4A2E16] hover:bg-[#3B2410] text-[#FAF0D7] border-[#B88628]'
                      }`}
                    >
                      {isFrozen ? (
                        <>
                          <Unlock className="w-4 h-4" />
                          <span>{isHi ? 'लॉक खोलें' : 'Unlock Direction'}</span>
                        </>
                      ) : isCapturingLock ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>{isHi ? `स्थिर हो रहा है... ${captureProgress}%` : `Locking... ${captureProgress}%`}</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 text-[#E5B95C]" />
                          <span>{isHi ? 'दिशा लॉक करें' : 'Lock Direction'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNudgeHeading(1)}
                      className="min-h-[46px] px-4 py-2 rounded-xl bg-[#FAF0D7] hover:bg-[#F3E3C3] border-2 border-[#DEC07C] text-[#4A2E16] font-black text-sm flex items-center gap-1 cursor-pointer active:scale-95"
                      aria-label="Fine-tune compass plus 1 degree"
                    >
                      <Plus className="w-4 h-4" />
                      <span>1°</span>
                    </button>
                  </div>

                  {/* Manual Dial Toggle & Fine Slider */}
                  <div className="w-full max-w-md p-3 rounded-2xl bg-[#FDFBF5] border border-[#DEC07C] space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#4A2E16]">
                      <span>{isHi ? 'मैन्युअल डिग्री डायल (0°–359°)' : 'Manual Degree Dial (0°–359°)'}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (useManualCompass) {
                            initCompassSensor(false);
                          } else {
                            setManualHeading(Math.round(activeHeading));
                            setUseManualCompass(true);
                          }
                        }}
                        className="text-[11px] font-extrabold underline text-[#B88628] cursor-pointer"
                      >
                        {useManualCompass
                          ? isHi
                            ? 'लाइव सेंसर पर लौटें'
                            : 'Switch to Live Sensor'
                          : isHi
                          ? 'मैन्युअल मोड चुनें'
                          : 'Use Manual Dial'}
                      </button>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="359"
                      value={Math.round(activeHeading)}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setUseManualCompass(true);
                        setManualHeading(val);
                        if (isFrozen) setFrozenHeading(val);
                      }}
                      aria-label={isHi ? 'कंपास दिशा घुमाएं' : 'Rotate Compass Dial'}
                      className="w-full accent-[#B88628] cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLockCenterAndProceed(activeHeading)}
                  className="w-full sm:w-auto min-h-[50px] px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] font-extrabold text-base shadow-lg hover:shadow-xl cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#4A2E16]" />
                  <span>
                    {isHi
                      ? `दिशा कन्फर्म करें (${Math.round(activeHeading)}°) और ज़ोन चुनें`
                      : `Confirm Direction (${Math.round(activeHeading)}°) & Start Walk`}
                  </span>
                </button>
              </div>
            )}

            {/* MODE 2: SATELLITE ROOFTOP & AUTOMATIC BRAHMASTHAN CENTROID */}
            {lockMode === 'satellite' && (
              <SelfHealingBoundary
                moduleName={isHi ? 'सैटेलाइट रूफटॉप मैप' : 'Satellite Rooftop Map'}
                isHi={isHi}
                onAutoReset={() => setLockMode('compass')}
              >
                <Suspense
                  fallback={
                    <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs font-bold text-[#4A2E16]">
                      <div className="w-8 h-8 rounded-full border-2 border-[#B88628] border-t-transparent animate-spin" />
                      <span>{isHi ? 'सैटेलाइट मैप लोड हो रहा है...' : 'Loading Satellite Rooftop Map...'}</span>
                    </div>
                  }
                >
                  <SatelliteCompassOverlay
                    currentLang={currentLang}
                    initialAngle={Math.round(activeHeading)}
                    liveRawCompassHeading={latestRawSensorRef.current}
                    isLiveCompassActive={isSensorActive && !useManualCompass}
                    onSyncTrueNorth={handleSyncFromSatellite}
                    onLockTrueNorth={(deg, payload) => {
                      if (payload) {
                        handleSyncFromSatellite(payload);
                      }
                      handleLockCenterAndProceed(deg);
                    }}
                  />
                </Suspense>
              </SelfHealingBoundary>
            )}

            {/* MODE 3: QUICK 8-DIRECTION FACING + EXACT DEGREE FINE-TUNE */}
            {lockMode === 'quick' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {QUICK_FACING_OPTIONS.map((opt) => {
                    const isSelected = Math.abs(shortestAngleDelta(manualHeading, opt.deg)) <= 11;
                    return (
                      <button
                        key={opt.deg}
                        type="button"
                        onClick={() => setManualHeading(opt.deg)}
                        className={`min-h-[54px] p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border-[#B88628] text-[#38210D] shadow-md font-extrabold'
                            : 'bg-[#FDFBF5] border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] font-bold'
                        }`}
                      >
                        <div className="text-sm">{isHi ? opt.labelHi : opt.labelEn}</div>
                        <div className="text-[11px] font-mono opacity-80">{opt.deg}°</div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-4 rounded-2xl bg-[#FDFBF5] border border-[#DEC07C] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#4A2E16]">
                      {currentDir.code} • {isHi ? currentDir.nameHi : currentDir.nameEn} •{' '}
                      {isHi ? 'पद:' : 'Pada:'} {currentPada.code}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleNudgeHeading(-1)}
                        className="w-9 h-9 rounded-xl bg-[#FAF0D7] border border-[#DEC07C] text-[#4A2E16] font-black flex items-center justify-center cursor-pointer"
                        aria-label="Minus 1 degree"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="min-w-[60px] text-center font-mono text-base font-black text-[#4A2E16]">
                        {Math.round(manualHeading)}°
                      </span>
                      <button
                        type="button"
                        onClick={() => handleNudgeHeading(1)}
                        className="w-9 h-9 rounded-xl bg-[#FAF0D7] border border-[#DEC07C] text-[#4A2E16] font-black flex items-center justify-center cursor-pointer"
                        aria-label="Plus 1 degree"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={Math.round(manualHeading)}
                    onChange={(e) => setManualHeading(Number(e.target.value))}
                    className="w-full accent-[#B88628] cursor-pointer"
                  />
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => handleLockCenterAndProceed(manualHeading)}
                    className="w-full sm:w-auto min-h-[50px] px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] font-extrabold text-base shadow-lg cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Lock className="w-5 h-5 text-[#4A2E16]" />
                    <span>
                      {isHi
                        ? `दिशा लॉक करें (${Math.round(manualHeading)}°) और आगे बढ़ें`
                        : `Lock Direction (${Math.round(manualHeading)}°) & Start Walk`}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <p className="text-[11px] leading-relaxed text-[#3B2410]/85 max-w-2xl mx-auto p-2.5 rounded-xl bg-[#FAF0D7]/70 border border-[#DEC07C] text-center">
              {isHi
                ? 'सटीकता नोट: हमारा 500ms ऑयल-डैम्प्ड सर्कुलर कंपास Android और iOS के सटीक ट्रू नॉर्थ सेंसर को स्क्रीन रोटेशन के साथ समायोजित करता है। लोहे/सरिया के प्रभाव को पूरी तरह हटाने के लिए सैटेलाइट रूफटॉप पर छत के कोने टैप करके ब्रह्मस्थान और ट्रू नॉर्थ सिंक करें।'
                : 'Accuracy Notice: Our 500ms oil-damped circular compass prioritizes Android True North (`deviceorientationabsolute`) and iOS `webkitCompassHeading` with screen-angle compensation. To eliminate indoor rebar/electrical deflection, tap your rooftop corners in Satellite Rooftop mode to auto-compute the Brahmasthan and sync True North.'}
            </p>
          </div>
          </SelfHealingBoundary>
        )}

        {/* =================================================================
            STEP 2: WALK & TAP 3-COLUMN ICON GRID
        ================================================================== */}
        {currentStep === 'step2-walk' && analysisMode === 'walk' && (
          <div className="space-y-5">
            {/* Sticky Ultra-Stable True North Compass Bar */}
            <div className="sticky top-16 sm:top-20 z-30 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] text-[#4A2E16] shadow-xl border-2 border-[#DEC07C] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center space-x-3">
                  {/* Fixed Top Pointer + Unwrapped 500ms Oil-Damped Mini Dial */}
                  <div className="relative w-12 h-12 rounded-full border-2 border-[#B88628] bg-[#FFFDF8] flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[4px] border-r-[4px] border-t-[7px] border-l-transparent border-r-transparent border-t-[#B88628]" />
                    <div
                      className="absolute inset-1 rounded-full border border-dashed border-[#4A2E16]/30 flex items-start justify-center"
                      style={{
                        transform: `rotate(${-visualDialDeg}deg)`,
                        transition: 'transform 140ms linear'
                      }}
                    >
                      <span className="text-[8px] font-black text-rose-600 leading-none">N</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-2xl font-black text-[#4A2E16] tabular-nums">{Math.round(activeHeading)}°</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFFDF8] border border-[#DEC07C] text-xs font-extrabold text-[#4A2E16]">{currentDir.code}</span>
                      {isFrozen && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase">
                          {isHi ? 'लॉक्ड' : 'LOCKED'}
                        </span>
                      )}
                      {satelliteSyncInfo && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-emerald-900 text-[10px] font-extrabold">
                          {isHi ? 'ट्रू नॉर्थ सिंक' : 'True North Sync'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#3B2410] font-semibold">
                      {isHi ? currentDir.nameHi : currentDir.nameEn} • {currentPada.code} ({isHi ? currentPada.devtaNameHi : currentPada.devtaName})
                    </div>
                  </div>
                </div>

                {/* Compact -1° / +1° Fine-Tune + Mode Switch + Lock Direction */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleNudgeHeading(-1)}
                    className="w-9 h-9 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF0D7] border border-[#DEC07C] text-[#4A2E16] font-black flex items-center justify-center cursor-pointer"
                    aria-label="Fine-tune minus 1 degree"
                    title="-1°"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudgeHeading(1)}
                    className="w-9 h-9 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF0D7] border border-[#DEC07C] text-[#4A2E16] font-black flex items-center justify-center cursor-pointer"
                    aria-label="Fine-tune plus 1 degree"
                    title="+1°"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentStep('step1-lock')}
                    className="px-3 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF0D7] border border-[#DEC07C] text-[#4A2E16] text-xs font-bold cursor-pointer"
                  >
                    {isHi ? 'सैटेलाइट / कैलिब्रेट' : 'Satellite / Calibrate'}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleLockDirection}
                    disabled={isCapturingLock}
                    className={`px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center space-x-1.5 transition-all cursor-pointer shadow-md border ${
                      isFrozen
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] border-[#B88628]'
                    }`}
                  >
                    {isFrozen ? (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        <span>{isHi ? 'अनलॉक / अगला' : 'Unlock / Next'}</span>
                      </>
                    ) : isCapturingLock ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{captureProgress}%</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{isHi ? 'दिशा लॉक करें' : 'Lock Direction'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Direction Dial inside sticky bar */}
              <div className="flex items-center gap-3 pt-1.5 border-t border-[#DEC07C]/60 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    if (lockMode !== 'compass' || useManualCompass) {
                      setLockMode('compass');
                      initCompassSensor(false);
                    } else {
                      setManualHeading(Math.round(activeHeading));
                      setUseManualCompass(true);
                    }
                  }}
                  className="text-[#4A2E16] hover:text-[#B88628] underline font-bold shrink-0 cursor-pointer"
                >
                  {lockMode === 'compass' && !useManualCompass
                    ? isHi
                      ? 'मैन्युअल डायल'
                      : 'Manual Dial'
                    : isHi
                    ? 'लाइव सेंसर'
                    : 'Live Sensor'}
                </button>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={Math.round(activeHeading)}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setUseManualCompass(true);
                    setManualHeading(val);
                    if (isFrozen) setFrozenHeading(val);
                  }}
                  className="w-full accent-[#B88628] cursor-pointer"
                />
              </div>
            </div>

            {/* Section Title */}
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#4A2E16] dark:text-[#4A2E16]">
                  {isHi ? currentCatMeta.nameHi : currentCatMeta.nameEn}
                </h2>
                <p className="text-xs text-stone-500 dark:text-[#3B2410]">
                  {isHi
                    ? 'कंपास या स्लाइडर से दिशा चुनें और नीचे आइकन कार्ड पर टैप करें।'
                    : 'Set direction above and tap any icon card below to record it.'}
                </p>
              </div>
              <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#F3E3C3]/10 dark:bg-amber-500/20 text-[#4A2E16] dark:text-[#4A2E16]">
                {taggedCountForMode} {isHi ? 'दर्ज' : 'Tagged'}
              </div>
            </div>

            {/* Sub-Section Tabs: Part 1, Part 2, and Live Energy & Aura Scanner */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-stone-200/80 dark:bg-[#F3E3C3] border border-stone-300 dark:border-stone-800">
              {(propertyMode === 'home' || propertyMode === 'office') ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSubSectionTab('part1')}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      subSectionTab === 'part1'
                        ? 'bg-[#F3E3C3] text-[#4A2E16] shadow-md'
                        : 'text-stone-700 dark:text-[#3B2410] hover:bg-white/60 dark:hover:bg-stone-800'
                    }`}
                  >
                    {propertyMode === 'home'
                      ? isHi
                        ? 'भाग 1 — कमरे व बनावट'
                        : 'Part 1 — Rooms'
                      : isHi
                      ? 'भाग 1 — केबिन व विभाग'
                      : 'Part 1 — Cabins'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubSectionTab('part2')}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      subSectionTab === 'part2'
                        ? 'bg-[#F3E3C3] text-[#4A2E16] shadow-md'
                        : 'text-stone-700 dark:text-[#3B2410] hover:bg-white/60 dark:hover:bg-stone-800'
                    }`}
                  >
                    {propertyMode === 'home'
                      ? isHi
                        ? 'भाग 2 — वस्तुएं व उपकरण'
                        : 'Part 2 — Objects'
                      : isHi
                      ? 'भाग 2 — ऑफिस उपकरण'
                      : 'Part 2 — Equipment'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setSubSectionTab('part1')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    subSectionTab !== 'scanner'
                      ? 'bg-[#F3E3C3] text-[#4A2E16] shadow-md'
                      : 'text-stone-700 dark:text-[#3B2410] hover:bg-white/60 dark:hover:bg-stone-800'
                  }`}
                >
                  {isHi ? 'सभी ज़ोन (3-कॉलम ग्रिड)' : 'All Zones (3-Col Grid)'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setSubSectionTab('scanner')}
                className={`col-span-2 sm:col-span-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  subSectionTab === 'scanner'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-md'
                    : 'bg-amber-50 dark:bg-[#F3E6CE]/30 text-[#4A2E16] dark:text-[#4A2E16] border border-amber-300/60 dark:border-amber-700/50'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{isHi ? 'लाइव ऊर्जा एवं आभा स्कैनर' : 'Live Energy & Aura Scanner'}</span>
              </button>
            </div>

            {subSectionTab === 'scanner' ? (
              <SelfHealingBoundary
                moduleName={isHi ? 'लाइव ऊर्जा स्कैनर' : 'Energy & Aura Scanner'}
                isHi={isHi}
                onAutoReset={() => setSubSectionTab('part1')}
              >
                <Suspense
                  fallback={
                    <div className="py-12 flex justify-center">
                      <div className="w-8 h-8 rounded-full border-2 border-[#4A2E16] border-t-transparent animate-spin" />
                    </div>
                  }
                >
                  <VastuEnergyAuraScanner
                    currentLang={currentLang}
                    activeHeading={activeHeading}
                    modeItems={modeItems}
                    capturedReadings={energyReadings}
                    onCaptureZoneEnergy={handleCaptureZoneEnergy}
                  />
                </Suspense>
              </SelfHealingBoundary>
            ) : (
            /* 3-Column Icon Grid */
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              {modeItems
                .filter((item) => {
                  if (propertyMode === 'home') {
                    return subSectionTab === 'part2' ? HOME_PART2_IDS.has(item.id) : !HOME_PART2_IDS.has(item.id);
                  }
                  if (propertyMode === 'office') {
                    return subSectionTab === 'part2' ? OFFICE_PART2_IDS.has(item.id) : !OFFICE_PART2_IDS.has(item.id);
                  }
                  return true;
                })
                .map((item) => {
                const savedDeg = taggedRecords[item.id];
                const isTagged = savedDeg !== undefined;
                const savedDir = isTagged ? get16Direction(savedDeg) : null;
                const isEntrance = Boolean((item as any).isEntrance || item.id === 'entrance' || item.id === 'office_entrance');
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
                        ? 'bg-emerald-50 dark:bg-[#FAF0D7] border-emerald-500 shadow-md'
                        : 'bg-[#FFFDF8] dark:bg-[#FAF0D7] border-[#DEC07C] dark:border-stone-800 hover:border-[#4A2E16]/50 dark:hover:border-amber-500/50 shadow-xs'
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
                          : 'bg-[#FDFBF5] dark:bg-[#FAF0D7] text-[#4A2E16] dark:text-[#4A2E16]'
                      }`}
                    >
                      {renderIcon(item.icon, 'w-5 h-5 sm:w-6 sm:h-6')}
                    </div>

                    <div className="text-[11px] sm:text-xs font-bold leading-tight text-[#4A2E16] dark:text-stone-100 line-clamp-2">
                      {isHi ? item.nameHi : item.nameEn}
                    </div>

                    {isTagged && savedDir ? (
                      <div className="mt-1.5 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                        ✓ {savedDir.code} • {Math.round(savedDeg)}°{pada ? ` (${pada.code})` : ''}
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
            )}

            {/* Generate Report CTA */}
            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => handleGenerateReport()}
                disabled={taggedCountForMode === 0}
                className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] font-bold text-base shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <FileBarChart2 className="w-5 h-5 text-[#4A2E16]" />
                <span>
                  {isHi
                    ? `मेरी वास्तु रिपोर्ट बनाएं (${taggedCountForMode})`
                    : `Generate My Vastu Report (${taggedCountForMode})`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetCheck}
                className="py-4 px-5 rounded-2xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#F3E3C3] text-stone-700 dark:text-[#3B2410] font-semibold text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{isHi ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            STEP 3: REPORT + ANTI-COPY DIAGONAL WATERMARK + EXPERT ADVICE
        ================================================================== */}
        {currentStep === 'step3-report' && reportResult && (
          <div
            onContextMenu={(e) => e.preventDefault()}
            onCopy={(e) => e.preventDefault()}
            className="relative overflow-hidden rounded-3xl select-none space-y-6"
          >
            {/* Repeating Anti-Copy Diagonal Watermark Overlay (Non-Overlapping 380x180 Tiles at -30deg) */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 z-20 overflow-hidden opacity-[0.06]"
            >
              <div className="w-[1560px] h-[1600px] -translate-x-1/4 -translate-y-1/4 -rotate-[30deg] flex flex-wrap content-start justify-center">
                {Array.from({ length: 32 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-[380px] h-[180px] shrink-0 flex items-center justify-center font-serif text-sm font-black tracking-wider text-[#8B4513] dark:text-[#DEC07C] whitespace-nowrap"
                  >
                    VASTUVEDA AI • VEDIC WISDOM
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 space-y-6">
            {/* Score Banner + Gauge + Prepared For + QR Code */}
            <div className="vastu-report-card print-avoid-break p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] text-[#4A2E16] shadow-2xl border border-[#DEC07C]/40">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="text-center sm:text-left space-y-2">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/60 border border-[#DEC07C] text-[#4A2E16] text-xs font-bold">
                    <ShieldCheck className="w-4 h-4 text-[#B88628]" />
                    <span>
                      {isHi ? 'वास्तुवेद एआई — वैदिक विज़डम' : 'VastuVeda AI — Vedic Wisdom'} • {isHi ? currentCatMeta.nameHi : currentCatMeta.nameEn} • {reportResult.reportId}
                    </span>
                  </div>
                  {reportResult.clientName && (
                    <div className="inline-flex sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#B88628]/50 text-sm sm:text-base font-extrabold text-[#4A2E16] shadow-xs">
                      <span>
                        {isHi ? 'रिपोर्ट तैयार की गई:' : 'Prepared For:'}
                      </span>
                      <span className="text-[#8B4513]">{reportResult.clientName}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-bold text-[#4A2E16]">
                    <span className="px-2.5 py-1 rounded-lg bg-white/70 border border-[#DEC07C]">
                      {isHi ? reportResult.plotGeometry.shapeLabelHi : reportResult.plotGeometry.shapeLabelEn}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/70 border border-[#DEC07C]">
                      {reportResult.plotGeometry.lengthFt} × {reportResult.plotGeometry.widthFt} ft
                      {reportResult.plotGeometry.isEstimatedDimensions
                        ? isHi
                          ? ' (अनुमानित मानक)'
                          : ' (Estimated Std)'
                        : ''}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                    {isHi ? reportResult.gradeHi : reportResult.gradeEn}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#3B2410] max-w-xl">
                    {isHi ? reportResult.summaryHi : reportResult.summaryEn}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="bg-[#FFFDF8]/90 rounded-2xl p-2 border border-[#DEC07C] shadow-inner">
                    <VastuScoreGaugeChart score={reportResult.overallScore} isHi={isHi} className="w-40 h-28" />
                  </div>

                  {reportQrUrl && (
                    <div className="hidden sm:flex flex-col items-center bg-white p-1.5 rounded-xl">
                      <img src={reportQrUrl} alt="Report QR" className="w-20 h-20" />
                      <span className="text-[8px] font-bold text-[#4A2E16] mt-0.5">
                        {isHi ? 'सत्यापन हेतु स्कैन करें' : 'SCAN TO VERIFY'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#DEC07C]/40 flex flex-wrap gap-2.5 print:hidden">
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
                        ? '15-20 पेज PDF बन रहा है...'
                        : 'Generating 15-20 Page PDF...'
                      : isHi
                      ? 'पूर्ण PDF डोजियर डाउनलोड करें'
                      : 'Download 15-20 Page PDF Dossier'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleListenReport}
                  className={`min-h-[48px] py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-md border ${
                    isSpeaking
                      ? 'bg-[#4A2E16] text-[#FAF0D7] border-[#4A2E16]'
                      : 'bg-[#FFFDF8] text-[#4A2E16] border-[#B88628] hover:bg-[#FAF0D7]'
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#B88628]" />}
                  <span>
                    {isSpeaking
                      ? isHi
                        ? 'ऑडियो रोकें'
                        : 'Stop Audio'
                      : isHi
                      ? 'रिपोर्ट सुनें (ऑडियो)'
                      : 'Listen to Report'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSendReportToMyWhatsApp}
                  className="min-h-[48px] py-3 px-4 rounded-xl bg-emerald-600 text-white font-extrabold text-xs sm:text-sm hover:bg-emerald-500 transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {isHi ? 'मेरी रिपोर्ट WhatsApp पर पाएं' : 'Send Report Summary to My WhatsApp'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="min-h-[48px] py-3 px-4 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-emerald-400 transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-md"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{isHi ? 'WhatsApp पर शेयर करें' : 'Share WhatsApp'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep('step2-walk')}
                  className="py-3 px-4 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] font-bold text-xs sm:text-sm hover:bg-[#FAF0D7] transition-colors cursor-pointer"
                >
                  {isHi ? '← और स्थान जोड़ें' : '← Edit / Add Zones'}
                </button>

                {onOpenDeleteData && (
                  <button
                    type="button"
                    onClick={onOpenDeleteData}
                    className="min-h-[48px] py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 font-bold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                    <span>{isHi ? 'मेरा सारा डेटा हटाएं' : 'Delete All My Data'}</span>
                  </button>
                )}

                {onOpenUserManual && (
                  <button
                    type="button"
                    onClick={onOpenUserManual}
                    className="min-h-[48px] py-3 px-4 rounded-xl bg-[#FAF0D7] hover:bg-[#F3E3C3] border border-[#DEC07C] text-[#4A2E16] font-bold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <BookOpen className="w-4 h-4 text-[#B88628]" />
                    <span>{isHi ? 'उपयोग मार्गदर्शिका' : 'User Manual'}</span>
                  </button>
                )}
              </div>

              {isSavedToCloud && (
                <div className="mt-3 text-xs text-emerald-800 flex items-center space-x-1.5 font-semibold">
                  <BookmarkCheck className="w-4 h-4" />
                  <span>{isHi ? 'आपके खाते में सुरक्षित रूप से सहेजा गया।' : 'Saved privately to your cloud account.'}</span>
                </div>
              )}
            </div>

            {/* Instant-Read Simplicity Dashboard: Top 3 Key Takeaways + Traffic-Light Pills */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Top 3 Key Takeaways */}
              <div className="lg:col-span-7 vastu-report-card print-avoid-break p-5 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-md space-y-3">
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#4A2E16] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B88628]" />
                  <span>{isHi ? 'मुख्य 3 निष्कर्ष' : 'Top 3 Key Takeaways'}</span>
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-[#3B2410]">
                  {(isHi ? reportResult.topTakeawaysHi : reportResult.topTakeawaysEn).map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#FAF0D7]/60 border border-[#DEC07C]/70">
                      <span className="w-5 h-5 rounded-full bg-[#B88628] text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="font-semibold leading-relaxed">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Traffic-Light Room Status Pills */}
              <div className="lg:col-span-5 vastu-report-card print-avoid-break p-5 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-md space-y-3">
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#4A2E16] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#B88628]" />
                  <span>{isHi ? 'ट्रैफिक-लाइट कक्ष स्थिति' : 'Traffic-Light Room Status Pills'}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {reportResult.balancedItems.map((it) => (
                    <span
                      key={`pill-b-${it.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 border border-emerald-400 text-emerald-900 text-xs font-extrabold"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      <span>{isHi ? it.nameHi : it.nameEn} • {isHi ? 'उत्तम' : 'Auspicious'}</span>
                    </span>
                  ))}
                  {reportResult.attentionItems.map((it) => (
                    <span
                      key={`pill-a-${it.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-400 text-amber-950 text-xs font-extrabold"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-600" />
                      <span>{isHi ? it.nameHi : it.nameEn} • {isHi ? 'सामान्य' : 'Moderate'}</span>
                    </span>
                  ))}
                  {reportResult.defectItems.map((it) => (
                    <span
                      key={`pill-d-${it.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-100 border border-rose-400 text-rose-900 text-xs font-extrabold"
                    >
                      <span className="w-2 h-2 rounded-full bg-rose-600" />
                      <span>{isHi ? it.nameHi : it.nameEn} • {isHi ? 'ध्यान योग्य' : 'Priority'}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 3 Lightweight Pure-SVG Visual Charts + Plot Geometry Card */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="vastu-report-card print-avoid-break p-4 sm:p-5 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-md">
                <Zone16BarChart zones={reportResult.zone16Breakdown} isHi={isHi} className="w-full h-auto" />
              </div>

              <div className="vastu-report-card print-avoid-break p-4 sm:p-5 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-md">
                <PanchtatvaRingChart elements={reportResult.panchtatvaBalance} isHi={isHi} className="w-full h-auto" />
              </div>

              <div className="vastu-report-card print-avoid-break p-4 sm:p-5 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-md">
                <PlotGeometryDiagram plot={reportResult.plotGeometry} isHi={isHi} className="w-full h-auto" />
                <p className="text-xs text-[#3B2410] mt-2 leading-relaxed">
                  {isHi ? reportResult.plotGeometry.summaryHi : reportResult.plotGeometry.summaryEn}
                </p>
              </div>

              {reportResult.entranceEvaluations[0]?.entranceGeometry && (
                <div className="vastu-report-card print-avoid-break p-4 sm:p-5 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-md">
                  <Entrance32PadaArcChart
                    entrance={reportResult.entranceEvaluations[0].entranceGeometry}
                    isHi={isHi}
                    className="w-full h-auto"
                  />
                </div>
              )}
            </div>

            {/* Dedicated Main Entrance 32-Pada Evaluation Card */}
            {reportResult.entranceEvaluations && reportResult.entranceEvaluations.length > 0 && (
              <div className="vastu-report-card print-avoid-break p-5 sm:p-6 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border-2 border-[#B88628] shadow-xl space-y-4">
                <div className="vastu-section-heading flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DEC07C]">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-xl bg-[#F3E3C3] text-[#4A2E16]">
                      <DoorOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#4A2E16]">
                        {isHi
                          ? 'मुख्य द्वार 32-पद वास्तु पुरुष मंडल मूल्यांकन'
                          : 'Main Entrance 32-Pada Vastu Purusha Mandala Evaluation'}
                      </h3>
                      <p className="text-xs text-[#3B2410]">
                        {isHi
                          ? 'प्रत्येक दिशा में केवल 2 विशिष्ट पद (N3, N4, E3, E4, S3, S4, W3, W4) ही पूर्णतः लाभदायक माने जाते हैं।'
                          : 'Only two Padas per quadrant (N3, N4, E3, E4, S3, S4, W3, W4) yield auspicious results; remaining Padas create specific imbalances.'}
                      </p>
                    </div>
                  </div>
                </div>

                {reportResult.entranceEvaluations.map((ent) => (
                  <div key={`pada-eval-${ent.id}`} className="space-y-3">
                    <div className="text-xs sm:text-sm font-bold text-[#4A2E16] flex flex-wrap items-center gap-2">
                      <span>{isHi ? ent.nameHi : ent.nameEn}:</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FAF0D7] border border-[#DEC07C]">
                        {isHi ? ent.directionNameHi : ent.directionNameEn} • {Math.round(ent.degrees)}°
                      </span>
                      {ent.entranceGeometry && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAF0D7] border border-[#DEC07C]">
                          {ent.entranceGeometry.doorWidthFt} ft ({ent.entranceGeometry.angularSpanDeg}°)
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F3E3C3] text-[#4A2E16]">
                        {ent.touchedPadas?.length || 1} {isHi ? 'पद स्पर्शित' : 'Pada(s) Touched'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(ent.touchedPadas || []).map((p) => (
                        <div
                          key={`${ent.id}-${p.code}`}
                          className={`vastu-pada-card print-avoid-break p-4 rounded-2xl border-2 space-y-2 ${
                            p.isBeneficial
                              ? 'bg-emerald-50/70 border-emerald-400 text-[#1B4332]'
                              : 'bg-rose-50/70 border-rose-300 text-[#4A1C1C]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="text-sm sm:text-base font-extrabold text-[#4A2E16]">
                                {p.code} – {isHi ? p.devtaNameHi : p.devtaName}
                              </div>
                              <div className="text-[11px] font-semibold text-stone-600">
                                {isHi
                                  ? `${p.quadrant === 'North' ? 'उत्तर' : p.quadrant === 'East' ? 'पूर्व' : p.quadrant === 'South' ? 'दक्षिण' : 'पश्चिम'} क्षेत्र`
                                  : `${p.quadrant} Quadrant`}{' '}
                                • {p.degreeRange}
                                {typeof p.overlapPercent === 'number' &&
                                  (isHi
                                    ? ` • विस्तार: ${p.overlapPercent}% (${p.overlapDeg}°)`
                                    : ` • Overlap: ${p.overlapPercent}% (${p.overlapDeg}°)`)}
                              </div>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                                p.isBeneficial
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-rose-600 text-white'
                              }`}
                            >
                              {p.isBeneficial
                                ? isHi
                                  ? 'लाभदायक पद'
                                  : 'Auspicious / Beneficial'
                                : isHi
                                ? 'हानिकारक पद'
                                : 'Inauspicious / Imbalanced'}
                            </span>
                          </div>

                          <div className="text-xs leading-relaxed text-[#3B2410]">
                            <strong className="text-[#4A2E16]">
                              {isHi ? 'पद की विशेषता: ' : 'Pada Characteristics: '}
                            </strong>
                            {isHi ? p.characteristicsHi : p.characteristicsEn}
                          </div>

                          <div
                            className={`text-xs leading-relaxed p-2.5 rounded-xl border ${
                              p.isBeneficial
                                ? 'bg-white/80 border-emerald-200 text-emerald-950'
                                : 'bg-white/80 border-rose-200 text-rose-950'
                            }`}
                          >
                            {isHi ? p.effectHi : p.effectEn}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Annotated Floor Plan Preview (when generated from Mode B) */}
            {reportResult.floorPlanImageUrl && (
              <div className="vastu-report-card print-avoid-break p-4 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border border-[#DEC07C] dark:border-stone-800 shadow-lg space-y-2.5">
                <div className="vastu-section-heading text-xs sm:text-sm font-bold text-[#4A2E16] dark:text-[#4A2E16] flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  <span>
                    {isHi
                      ? '16-ज़ोन वास्तु चक्र एवं पिन किया गया फ्लोर प्लान'
                      : 'Annotated Floor Plan with 16-Zone Vastu Grid & Color Pins'}
                  </span>
                </div>
                <img
                  src={reportResult.floorPlanImageUrl}
                  alt="Annotated Vastu Floor Plan"
                  className="w-full max-h-[420px] object-contain rounded-2xl border border-stone-200 dark:border-stone-800 bg-white"
                />
              </div>
            )}

            {/* Inauspicious & Neutral Section */}
            {(reportResult.defectItems.length > 0 || reportResult.attentionItems.length > 0) && (
              <div className="space-y-3">
                <h3 className="vastu-section-heading font-serif text-lg font-bold text-rose-800 dark:text-rose-300 flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5" />
                  <span>
                    {isHi
                      ? `पंचतत्व असंतुलन एवं सुधार योग्य क्षेत्र (${reportResult.defectItems.length + reportResult.attentionItems.length})`
                      : `Element Conflicts & Zones Requiring Balancing (${reportResult.defectItems.length + reportResult.attentionItems.length})`}
                  </span>
                </h3>
                <div className="space-y-3">
                  {reportResult.defectItems.map(renderEvaluatedCard)}
                  {reportResult.attentionItems.map(renderEvaluatedCard)}
                </div>
              </div>
            )}

            {/* Auspicious Section */}
            {reportResult.balancedItems.length > 0 && (
              <div className="space-y-3">
                <h3 className="vastu-section-heading font-serif text-lg font-bold text-emerald-800 dark:text-[#1B6B50] flex items-center space-x-2">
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

            {/* ===============================================================
                FINAL MANDATORY SECTION: SUMMARY & ENERGIZED SAMAGRI ADVISORY
            ================================================================ */}
            <div className="vastu-report-card print-avoid-break p-5 sm:p-7 rounded-3xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border-2 border-[#4A2E16] dark:border-amber-500/60 shadow-xl space-y-5">
              <div className="vastu-section-heading flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-stone-200 dark:border-stone-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-[#F3E3C3] text-[#4A2E16]">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#4A2E16] dark:text-[#4A2E16]">
                      {isHi ? 'वास्तु विश्लेषण सारांश एवं महत्वपूर्ण निर्देश' : 'Vastu Diagnostic Summary & Important Advisory'}
                    </h3>
                    <p className="text-xs text-stone-600 font-semibold">
                      {isHi ? 'वास्तुवेद एआई — वैदिक विज़डम • व्हाट्सएप: +91 9039757766' : 'VastuVeda AI — Vedic Wisdom • WhatsApp: +91 9039757766'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 1. What is Already Well-Balanced */}
              <div className="print-avoid-break p-4 rounded-2xl bg-emerald-50/60 dark:bg-[#FAF0D7] border border-emerald-200 dark:border-emerald-800/50 space-y-2">
                <h4 className="vastu-section-heading text-sm font-bold text-emerald-800 dark:text-[#1B6B50]">
                  1. {isHi ? 'आपके घर/प्रॉपर्टी में क्या-क्या संतुलित है:' : 'What is Already Well-Balanced (No Changes Needed):'}
                </h4>
                {(isHi ? reportResult.expertAdvice.wellBalancedHi : reportResult.expertAdvice.wellBalancedEn).length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-stone-700 dark:text-[#3B2410]">
                    {(isHi ? reportResult.expertAdvice.wellBalancedHi : reportResult.expertAdvice.wellBalancedEn).map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-stone-500">
                    {isHi ? 'अधिक शुभ स्थान देखने के लिए अन्य कमरे भी टैप करें।' : 'Tag additional positive zones to see balanced highlights.'}
                  </p>
                )}
              </div>

              {/* 2. Exact Zones & Items Requiring Treatment */}
              <div className="print-avoid-break p-4 rounded-2xl bg-rose-50/60 dark:bg-[#FAF0D7] border border-rose-200 dark:border-rose-800/50 space-y-2">
                <h4 className="vastu-section-heading text-sm font-bold text-rose-800 dark:text-rose-300">
                  2. {isHi ? 'कहाँ-कहाँ पर विशेषज्ञ सुधार की ज़रूरत है:' : 'Zones & Areas Requiring Expert Balancing:'}
                </h4>
                {(isHi ? reportResult.expertAdvice.treatmentNeededHi : reportResult.expertAdvice.treatmentNeededEn).length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-stone-700 dark:text-[#3B2410]">
                    {(isHi ? reportResult.expertAdvice.treatmentNeededHi : reportResult.expertAdvice.treatmentNeededEn).map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-emerald-700 dark:text-[#1B6B50] font-semibold">
                    {isHi ? 'बधाई! किसी बड़े सुधार की आवश्यकता नहीं है।' : 'Excellent! Zero priority defects detected in tagged zones.'}
                  </p>
                )}
              </div>

              {/* 3. Highlighted Important Advisory Note (Replaces DIY Remedies List) */}
              <div className="vastu-advisory-box print-avoid-break p-5 rounded-2xl bg-gradient-to-br from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-2 border-[#B88628] shadow-md space-y-3">
                <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#4A2E16]">
                  <ShieldCheck className="w-5 h-5 text-[#B88628] shrink-0" />
                  <span>
                    {isHi ? 'महत्वपूर्ण निर्देश' : 'Important Advisory Note'}
                  </span>
                </div>

                {isHi ? (
                  <p className="text-xs sm:text-sm font-semibold text-[#4A2E16] leading-relaxed">
                    उपाय एवं सामग्री संबंधी महत्वपूर्ण नोट: इस रिपोर्ट से संबंधित सटीक वास्तु समाधान एवं शास्त्रोक्त विधि से अभिमंत्रित वास्तु सामग्री के लिए कृपया सीधे वैदिक विज़डम के वास्तु विशेषज्ञ डेस्क (व्हाट्सएप: +91 9039757766) से प्रमाणित सामग्री प्राप्त करके ही उपयोग करें।
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm font-semibold text-[#3B2410] leading-relaxed">
                    Note on Remedies &amp; Energized Materials: For authentic, direction-specific Vastu corrections and properly energized Vastu articles, please obtain and use only verified materials directly through the Vastu Specialist Desk at Vedic Wisdom (WhatsApp: +91 9039757766).
                  </p>
                )}

                <div className="pt-2 flex flex-wrap gap-2.5 print:hidden">
                  <a
                    href={`https://wa.me/919039757766?text=${encodeURIComponent(
                      isHi
                        ? `नमस्ते वैदिक विज़डम विशेषज्ञ डेस्क, मैं ${reportResult.clientName || capturedClientLead?.fullName || user?.name || 'ग्राहक'} हूँ। रिपोर्ट ${reportResult.reportId} (स्कोर: ${reportResult.overallScore}/100) के लिए मुझे दिशा-विशिष्ट वास्तु मार्गदर्शन एवं अभिमंत्रित वास्तु सामग्री की जानकारी चाहिए।`
                        : `Hello Vedic Wisdom Specialist Desk, I am ${reportResult.clientName || capturedClientLead?.fullName || user?.name || 'a client'}. For Report ${reportResult.reportId} (Score: ${reportResult.overallScore}/100), I would like verified direction-specific Vastu guidance and energized Vastu articles.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {isHi
                        ? 'वैदिक विज़डम विशेषज्ञ डेस्क (व्हाट्सएप: +91 9039757766)'
                        : 'Contact Vedic Wisdom Specialist Desk (WhatsApp: +91 9039757766)'}
                    </span>
                  </a>

                  <a
                    href={`mailto:ask.vedicwisdom@gmail.com?subject=${encodeURIComponent(
                      `VastuVeda AI Report Inquiry - ${reportResult.reportId} (Score ${reportResult.overallScore}/100)`
                    )}`}
                    className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DEC07C] bg-white hover:bg-[#FAF0D7] text-[#4A2E16] text-xs sm:text-sm font-bold shadow-xs transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>ask.vedicwisdom@gmail.com</span>
                  </a>
                </div>
              </div>
            </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Mobile Quick Navigation */}
      <nav
        aria-label="Vastu Quick Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#FDFBF5]/95 dark:bg-[#F3E6CE]/95 backdrop-blur-xl border-t border-[#DEC07C] dark:border-stone-800 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:hidden print:hidden"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleSwitchMode('home')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
              propertyMode === 'home' && currentStep !== 'step3-report'
                ? 'bg-[#F3E3C3] text-[#4A2E16]'
                : 'text-stone-600 dark:text-[#3B2410]'
            }`}
          >
            <Home className="w-4 h-4 mb-0.5" />
            <span>{isHi ? 'होम वास्तु' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchMode('office')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
              propertyMode === 'office' && currentStep !== 'step3-report'
                ? 'bg-[#F3E3C3] text-[#4A2E16]'
                : 'text-stone-600 dark:text-[#3B2410]'
            }`}
          >
            <Building2 className="w-4 h-4 mb-0.5" />
            <span>{isHi ? 'ऑफिस वास्तु' : 'Office'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleGenerateReport()}
            disabled={taggedCountForMode === 0}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-40 ${
              currentStep === 'step3-report' ? 'bg-emerald-700 text-white' : 'text-stone-600 dark:text-[#3B2410]'
            }`}
          >
            <FileBarChart2 className="w-4 h-4 mb-0.5" />
            <span>
              {isHi ? 'रिपोर्ट' : 'Report'} ({taggedCountForMode})
            </span>
          </button>
        </div>
      </nav>

      {/* Sign-in gate disabled: reports open directly without Gmail/Sign-In modal */}

      {/* =================================================================
          MODAL 2: CLIENT WHATSAPP NUMBER CAPTURE BEFORE DOWNLOAD / SEND
      ================================================================== */}
      {isLeadCaptureOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? 'रिपोर्ट भेजने हेतु व्हाट्सएप विवरण' : 'WhatsApp Details to Send or Download Report'}
          className="fixed inset-0 z-[80] bg-[#FAF0D7] backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleLeadCaptureSubmit}
            className="w-full max-w-md rounded-3xl bg-[#FDFBF5] dark:bg-[#FAF0D7] border-2 border-[#DEC07C] shadow-2xl p-6 space-y-4 text-[#4A2E16] dark:text-[#3B2410]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-700 text-white">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#4A2E16] dark:text-[#D4AF5A]">
                    {isHi ? 'रिपोर्ट प्राप्त करने हेतु विवरण' : 'Enter Details to Receive Your Report'}
                  </h3>
                  <p className="text-xs font-semibold text-stone-600 dark:text-[#3B2410]">
                    {isHi ? 'PDF डाउनलोड एवं WhatsApp सारांश के लिए' : 'For Branded PDF & WhatsApp Summary'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLeadCaptureOpen(false)}
                aria-label="Close"
                className="p-1.5 rounded-xl text-stone-500 hover:text-[#25382E] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">
                  {isHi ? 'पूरा नाम' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={leadFullName}
                  onChange={(e) => setLeadFullName(e.target.value)}
                  placeholder={isHi ? 'उदा. राजेश शर्मा' : 'e.g. Rajesh Sharma'}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-[#DEC07C]/40 bg-white dark:bg-[#F3E3C3] text-[16px] focus:outline-none focus:border-[#4A2E16]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">
                  {isHi ? 'व्हाट्सएप नंबर' : 'WhatsApp Number'}
                </label>
                <div className="flex gap-2">
                  <select
                    value={leadCountryCode}
                    onChange={(e) => setLeadCountryCode(e.target.value)}
                    aria-label="Country Code"
                    className="min-h-[48px] px-3 py-2.5 rounded-xl border-2 border-[#DEC07C]/40 bg-white dark:bg-[#F3E3C3] text-[15px] font-bold"
                  >
                    <option value="+91">🇮🇳 +91 (IN)</option>
                    <option value="+1">🇺🇸 +1 (US/CA)</option>
                    <option value="+44">🇬🇧 +44 (UK)</option>
                    <option value="+971">🇦🇪 +971 (UAE)</option>
                    <option value="+61">🇦🇺 +61 (AU)</option>
                    <option value="+65">🇸🇬 +65 (SG)</option>
                    <option value="+49">🇩🇪 +49 (DE)</option>
                    <option value="+977">🇳🇵 +977 (NP)</option>
                  </select>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={leadWhatsapp}
                    onChange={(e) => setLeadWhatsapp(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-[#DEC07C]/40 bg-white dark:bg-[#F3E3C3] text-[16px] focus:outline-none focus:border-[#4A2E16]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={leadConsent}
                  onChange={(e) => setLeadConsent(e.target.checked)}
                  className="mt-1 w-5 h-5 accent-[#4A2E16] rounded shrink-0 cursor-pointer"
                />
                <span className="text-xs sm:text-sm leading-[1.5] text-stone-700 dark:text-[#3B2410]">
                  {isHi
                    ? 'मैं वैदिक विज़डम को अपनी वास्तु रिपोर्ट एवं शैक्षिक शोध मार्गदर्शन विवरण व्हाट्सएप पर भेजने की सहमति देता/देती हूं।'
                    : 'I consent to Vedic Wisdom sending my Vastu report summary and educational research guidance via WhatsApp.'}
                </span>
              </label>
            </div>

            {leadError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-[#FAF0D7] border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-sm font-medium">
                {leadError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSavingLead}
              className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] hover:opacity-95 border border-[#B88628] text-[#38210D] font-bold text-[17px] shadow-md cursor-pointer disabled:opacity-60"
            >
              {isSavingLead
                ? isHi
                  ? 'सहेजा जा रहा है...'
                  : 'Saving...'
                : pendingPostCaptureAction === 'whatsapp-self'
                ? isHi
                  ? 'WhatsApp पर रिपोर्ट भेजें'
                  : 'Send Report Summary to WhatsApp'
                : isHi
                ? 'सहेजें व PDF डाउनलोड करें'
                : 'Save & Download Branded PDF'}
            </button>
          </form>
        </div>
      )}

      {/* =================================================================
          MODAL 3: SAMPLE 32-PADA & PANCHTATVA REPORT PREVIEW MODAL
      ================================================================== */}
      {isSampleReportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? 'सैंपल 32-पद व पंचतत्व वास्तु रिपोर्ट' : 'Sample 32-Pada & Panchtatva Report Preview'}
          className="fixed inset-0 z-[80] bg-[#FAF0D7]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div
            className="fixed inset-0 cursor-pointer"
            onClick={() => setIsSampleReportOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FDFBF5] border-2 border-[#B88628] shadow-2xl text-[#4A2E16]">
            {/* Modal Header */}
            <div className="sticky top-0 z-20 px-5 sm:px-6 py-4 bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-b border-[#DEC07C] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#B88628]">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#4A2E16]">
                    {isHi ? 'सैंपल रिपोर्ट पूर्वावलोकन — वास्तुवेद एआई' : 'Sample Report Preview — VastuVeda AI'}
                  </h3>
                  <p className="text-xs font-semibold text-[#3B2410]">
                    {isHi
                      ? 'वैदिक विज़डम • 32-पद मुख्य द्वार एवं पंचतत्व विश्लेषण नमूना'
                      : 'Vedic Wisdom • 32-Pada Entrance & Panchtatva Report Card Preview'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSampleReportOpen(false)}
                aria-label={isHi ? 'सैंपल पूर्वावलोकन बंद करें' : 'Close sample preview'}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* Sample Report Score Banner */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF8] border-2 border-[#DEC07C] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FAF0D7] border border-[#DEC07C] text-[11px] font-bold text-[#4A2E16]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B88628]" />
                    <span>
                      {isHi
                        ? 'वास्तुवेद एआई — वैदिक विज़डम • सैंपल #VW-HOM-842190'
                        : 'VastuVeda AI — Vedic Wisdom • SAMPLE #VW-HOM-842190'}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-[#4A2E16]">
                    {isHi ? 'रिपोर्ट तैयार की गई: ' : 'Prepared For: '}
                    <span className="text-[#8B4513]">
                      {isHi ? 'आरव शर्मा (नमूना प्रॉपर्टी)' : 'Aarav Sharma (Sample Property)'}
                    </span>
                  </div>
                  <p className="text-xs text-[#3B2410]">
                    {isHi
                      ? 'अति-उत्कृष्ट वास्तु संरेखण • मुख्य द्वार 2-पद विस्तार व पंचतत्व संतुलन विश्लेषण'
                      : 'Exemplary Vastu Harmony • Main Entrance 2-Pada Span & Panchtatva Analysis'}
                  </p>
                </div>
                <div className="w-20 h-20 rounded-full border-4 border-[#DEC07C] bg-[#FAF0D7] flex flex-col items-center justify-center shrink-0 mx-auto sm:mx-0">
                  <span className="text-2xl font-black text-[#4A2E16]">86</span>
                  <span className="text-[10px] font-bold text-[#3B2410]">/ 100</span>
                </div>
              </div>

              {/* Sample 32-Pada Main Entrance Evaluation Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFDF8] border-2 border-[#B88628] space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-[#DEC07C]">
                  <DoorOpen className="w-5 h-5 text-[#B88628]" />
                  <div>
                    <h4 className="font-serif text-base font-bold text-[#4A2E16]">
                      {isHi
                        ? 'मुख्य द्वार 32-पद वास्तु मूल्यांकन (नमूना: 336° उत्तर)'
                        : 'Sample Main Entrance 32-Pada Evaluation (336° North • 2 Padas)'}
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Beneficial Pada Sample: N3 */}
                  <div className="p-3.5 rounded-2xl bg-emerald-50/75 border-2 border-emerald-400 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#4A2E16]">
                        {isHi ? 'N3 – मुख्य' : 'N3 – Mukhya'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold">
                        {isHi ? 'लाभदायक पद' : 'Auspicious'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#3B2410]">
                      <strong>{isHi ? 'विशेषता:' : 'Characteristics:'}</strong>{' '}
                      {isHi
                        ? 'उत्तर दिशा का अत्यंत शुभ मुख्य पद, जो करियर में प्रगति, बुद्धि और धन आगमन देता है।'
                        : 'Auspicious North gateway (Kuber Axis) governing career breakthroughs and wealth.'}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-950 bg-white/80 p-2 rounded-lg border border-emerald-200">
                      {isHi
                        ? 'लाभ: करियर व व्यवसाय में नए अवसर और निरंतर धन लाभ लाता है।'
                        : 'Benefit: Brings continuous career opportunities and strong financial inflow.'}
                    </p>
                  </div>

                  {/* Imbalanced Pada Sample: N2 */}
                  <div className="p-3.5 rounded-2xl bg-rose-50/75 border-2 border-rose-300 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#4A2E16]">
                        {isHi ? 'N2 – नाग' : 'N2 – Naga'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                        {isHi ? 'हानिकारक पद' : 'Imbalanced'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#3B2410]">
                      <strong>{isHi ? 'विशेषता:' : 'Characteristics:'}</strong>{' '}
                      {isHi
                        ? 'असुरक्षा, ईर्ष्या और संबंधों में अस्थिरता देने वाला उत्तर-वायव्य पद।'
                        : 'Insecure North-North-West zone prone to jealousy and unstable relationships.'}
                    </p>
                    <p className="text-[11px] font-semibold text-rose-950 bg-white/80 p-2 rounded-lg border border-rose-200">
                      {isHi
                        ? 'हानि: प्रतिस्पर्धा का भय और सहयोगियों के बीच विश्वास की कमी हो सकती है।'
                        : 'Loss / Imbalance: Causes hidden rivalry and lack of trust among associates.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sample Panchtatva Zone Card */}
              <div className="p-4 rounded-2xl bg-[#FFFDF8] border border-emerald-300 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-[#4A2E16]">
                      {isHi ? 'रसोईघर — आग्नेय कोण (SE • 135°)' : 'Kitchen — South-East (Agni • 135°)'}
                    </h4>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                    {isHi ? 'शुभ / अनुकूल' : 'AUSPICIOUS'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FAF0D7]/50 border border-[#DEC07C]">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block">
                      {isHi ? 'पंचतत्व स्थिति' : 'Panchtatva Balance'}
                    </span>
                    <span className="font-semibold text-[#4A2E16]">
                      {isHi ? 'संतुलित — अग्नि तत्व के अनुकूल' : 'Balanced — Fire (Agni) harmonizes cleanly'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF0D7]/50 border border-[#DEC07C]">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block">
                      {isHi ? 'दिशात्मक रंग सामंजस्य' : 'Directional Color Harmony'}
                    </span>
                    <span className="font-semibold text-[#4A2E16]">
                      {isHi ? 'मूंगा लाल, नारंगी या हल्का गुलाबी रंग' : 'Coral Red, Warm Orange, or Soft Pink'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sample Advisory Note */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-2 border-[#B88628] text-xs space-y-1.5">
                <div className="font-extrabold text-[#4A2E16]">
                  {isHi ? 'महत्वपूर्ण निर्देश' : 'Important Advisory Note'}
                </div>
                <p className="text-[#3B2410] font-semibold leading-relaxed">
                  {isHi
                    ? 'उपाय एवं सामग्री संबंधी महत्वपूर्ण नोट: इस रिपोर्ट से संबंधित सटीक वास्तु समाधान एवं शास्त्रोक्त विधि से अभिमंत्रित वास्तु सामग्री के लिए कृपया सीधे वैदिक विज़डम के वास्तु विशेषज्ञ डेस्क (व्हाट्सएप: +91 9039757766) से प्रमाणित सामग्री प्राप्त करके ही उपयोग करें।'
                    : 'Note on Remedies & Energized Materials: For authentic, direction-specific Vastu corrections and properly energized Vastu articles, please obtain and use only verified materials directly through the Vastu Specialist Desk at Vedic Wisdom (WhatsApp: +91 9039757766).'}
                </p>
              </div>

              {/* Modal Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsSampleReportOpen(false)}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#DEC07C] bg-[#FFFDF8] text-[#4A2E16] text-sm font-bold hover:bg-[#FAF0D7] cursor-pointer"
                >
                  {isHi ? 'बंद करें' : 'Close'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSampleReportOpen(false);
                    handleStartVastuCheck('home');
                  }}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-sm font-extrabold shadow-md hover:opacity-95 cursor-pointer inline-flex items-center gap-2"
                >
                  <span>{isHi ? 'अपनी वास्तु जांच शुरू करें' : 'Start My Vastu Audit'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
