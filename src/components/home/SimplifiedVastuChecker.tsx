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
  LogIn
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
  get16Direction,
  get32EntrancePada,
  generateComprehensiveVastuReport,
  ComprehensiveReportResult,
  EvaluatedItem
} from '../../data/comprehensiveVastuEngine';
import { downloadComprehensiveVastuPdf } from '../../utils/generateComprehensivePdf';
import { useAuth } from '../../context/AuthContext';
import {
  saveVastuReportToFirestore,
  flushPendingReports,
  saveClientLeadToFirestore
} from '../../services/firebase';
import { SelfHealingBoundary } from '../common/SelfHealingBoundary';

const SatelliteCompassOverlay = lazy(() =>
  import('./SatelliteCompassOverlay').then((m) => ({ default: m.SatelliteCompassOverlay }))
);

const VastuEnergyAuraScanner = lazy(() =>
  import('./VastuEnergyAuraScanner').then((m) => ({ default: m.VastuEnergyAuraScanner }))
);

const FloorPlanVastuAnalyzer = lazy(() =>
  import('./FloorPlanVastuAnalyzer').then((m) => ({ default: m.FloorPlanVastuAnalyzer }))
);
import { DailyVastuTipCard } from './DailyVastuTipCard.tsx';

const UNLOCKED_MODES = new Set<VastuPropertyMode>(['home', 'office']);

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

export const SimplifiedVastuChecker: React.FC<SimplifiedVastuCheckerProps> = ({ currentLang }) => {
  const isHi = currentLang === 'hi';
  const { user, isAuthenticated, loginWithFirebaseGoogle } = useAuth();

  // Gmail Sign-In Gate & Client WhatsApp Lead Capture State
  const [isGmailGateOpen, setIsGmailGateOpen] = useState(false);
  const [isSigningInWithGmail, setIsSigningInWithGmail] = useState(false);
  const [gmailGateError, setGmailGateError] = useState<string | null>(null);
  const pendingReportArgsRef = useRef<{
    overrideRecords?: Partial<Record<TagItemId, number>>;
    floorPlanImageUrl?: string;
  } | null>(null);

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

  // 3 Reliable Direction Lock Modes: 'quick' | 'compass' | 'satellite'
  const [lockMode, setLockMode] = useState<'quick' | 'compass' | 'satellite'>('quick');

  // Smoothed & Throttled Sensor Readings (900ms interval + 3° dead-band + circular sin/cos alpha=0.03)
  const [liveHeading, setLiveHeading] = useState<number>(0);
  const [isSensorActive, setIsSensorActive] = useState<boolean>(false);
  const [sensorPermissionError, setSensorPermissionError] = useState<string | null>(null);
  const [calibrationOffset, setCalibrationOffset] = useState<number>(0);

  // 2-Second Averager Lock State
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

  // Circular Vector Filter Refs (heavy damping alpha = 0.03)
  const sinSmoothRef = useRef<number>(0);
  const cosSmoothRef = useRef<number>(1);
  const displayedHeadingRef = useRef<number>(0);
  const hasAbsoluteSensorRef = useRef<boolean>(false);
  const hasReceivedSensorEventRef = useRef<boolean>(false);
  const captureSamplesRef = useRef<{ sin: number; cos: number }[]>([]);
  const checkerRef = useRef<HTMLDivElement>(null);

  // Auto-flush offline-queued reports when connectivity returns
  useEffect(() => {
    if (!user?.id) return;
    flushPendingReports(user.id).catch(() => {});
    const onOnline = () => flushPendingReports(user.id).catch(() => {});
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [user?.id]);

  // Self-Healing Sensor Stall Watchdog (switches smoothly to Manual Dial if no sensor responds in 3.5s)
  useEffect(() => {
    if (!isSensorActive || isFrozen || useManualCompass) return;
    hasReceivedSensorEventRef.current = false;
    const stallTimer = window.setTimeout(() => {
      if (!hasReceivedSensorEventRef.current) {
        setUseManualCompass(true);
        setSensorPermissionError(
          isHi
            ? 'लाइव सेंसर उपलब्ध नहीं है — स्वतः मैन्युअल डायल सक्रिय कर दिया गया है।'
            : 'No live compass hardware detected — auto-switched smoothly to Manual Dial.'
        );
      }
    }, 3500);
    return () => window.clearTimeout(stallTimer);
  }, [isSensorActive, isFrozen, useManualCompass, isHi]);

  // Start Live Motion / Compass Sensor
  const initCompassSensor = async () => {
    setSensorPermissionError(null);
    if (typeof (DeviceOrientationEvent as any)?.requestPermission === 'function') {
      try {
        const response = await (DeviceOrientationEvent as any).requestPermission();
        if (response !== 'granted') {
          setSensorPermissionError(
            isHi
              ? 'सेंसर अनुमति अस्वीकृत हुई। आप क्विक फेसिंग या मैन्युअल डायल का उपयोग कर सकते हैं।'
              : 'Motion sensor access denied. Use Quick-Select Facing or Manual Dial.'
          );
          setUseManualCompass(true);
          return;
        }
      } catch {
        setSensorPermissionError(
          isHi
            ? 'डिवाइस सेंसर समर्थित नहीं है। क्विक फेसिंग या मैन्युअल डायल का उपयोग करें।'
            : 'Motion sensors not supported on this browser. Use Quick-Select or Manual Dial.'
        );
        setUseManualCompass(true);
        return;
      }
    }
    setIsSensorActive(true);
  };

  // True Magnetic Heading + Screen Orientation Compensation + Circular Vector (alpha = 0.03) + 900ms Throttle + 3° Dead-Band
  useEffect(() => {
    if (!isSensorActive || isFrozen) return;

    const processHeadingSample = (rawDeg: number) => {
      hasReceivedSensorEventRef.current = true;
      const screenAngle =
        typeof window !== 'undefined'
          ? (window.screen?.orientation?.angle ?? (window as any).orientation ?? 0)
          : 0;
      const compensatedDeg = (((rawDeg + screenAngle) % 360) + 360) % 360;
      const normRad = compensatedDeg * (Math.PI / 180);
      const rawSin = Math.sin(normRad);
      const rawCos = Math.cos(normRad);

      // Heavy oil-damped circular vector low-pass filter (damping = 0.03)
      const alpha = 0.03;
      sinSmoothRef.current = sinSmoothRef.current * (1 - alpha) + rawSin * alpha;
      cosSmoothRef.current = cosSmoothRef.current * (1 - alpha) + rawCos * alpha;

      if (isCapturingLock) {
        captureSamplesRef.current.push({ sin: rawSin, cos: rawCos });
      }
    };

    const handleAbsoluteOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null && !Number.isNaN(e.alpha)) {
        hasAbsoluteSensorRef.current = true;
        processHeadingSample((360 - e.alpha) % 360);
      }
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if ((e as any).webkitCompassHeading !== undefined && (e as any).webkitCompassHeading !== null) {
        hasAbsoluteSensorRef.current = true;
        processHeadingSample((e as any).webkitCompassHeading);
      } else if ((e as any).absolute === true && e.alpha !== null) {
        hasAbsoluteSensorRef.current = true;
        processHeadingSample((360 - e.alpha) % 360);
      } else if (!hasAbsoluteSensorRef.current && e.alpha !== null) {
        processHeadingSample((360 - e.alpha) % 360);
      }
    };

    window.addEventListener('deviceorientationabsolute' as any, handleAbsoluteOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    // 1100ms (1.1s) slow display throttle + 4° dead-band threshold (zero wobble)
    const uiInterval = window.setInterval(() => {
      const angleRad = Math.atan2(sinSmoothRef.current, cosSmoothRef.current);
      const nextDeg = ((Math.round((angleRad * 180) / Math.PI) % 360) + 360) % 360;
      const diff = ((nextDeg - displayedHeadingRef.current + 540) % 360) - 180;

      if (Math.abs(diff) >= 4) {
        displayedHeadingRef.current = nextDeg;
        setLiveHeading(nextDeg);
      }
    }, 1100);

    return () => {
      window.removeEventListener('deviceorientationabsolute' as any, handleAbsoluteOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.clearInterval(uiInterval);
    };
  }, [isSensorActive, isFrozen, isCapturingLock]);

  const rawActiveHeading = isFrozen
    ? frozenHeading
    : lockMode === 'quick' || useManualCompass
    ? manualHeading
    : liveHeading;

  const activeHeading = (((rawActiveHeading + calibrationOffset) % 360) + 360) % 360;

  const currentDir = get16Direction(activeHeading);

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
    setSubSectionTab('part1');
    setCurrentStep('step1-lock');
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

  const handleLockCenterAndProceed = (deg?: number) => {
    const finalDeg = deg !== undefined ? deg : activeHeading;
    setManualHeading(finalDeg);
    setFrozenHeading(finalDeg);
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
      setFrozenHeading(activeHeading);
      setIsFrozen(true);
      return;
    }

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
    floorPlanImageUrl?: string
  ) => {
    if (!isAuthenticated || !user?.id) {
      pendingReportArgsRef.current = { overrideRecords, floorPlanImageUrl };
      setGmailGateError(null);
      setIsGmailGateOpen(true);
      return;
    }

    const recordsToUse = overrideRecords || taggedRecords;
    if (overrideRecords) {
      setTaggedRecords(overrideRecords);
    }
    const report = generateComprehensiveVastuReport(recordsToUse, propertyMode, energyReadings, floorPlanImageUrl);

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
        `https://www.vedicwisdom.world/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`,
        { width: 140, margin: 1, color: { dark: '#4A0E17', light: '#FFFFFF' } }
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

  // Auto-unlock and generate pending report once user completes Gmail Sign-In
  useEffect(() => {
    if (isAuthenticated && user?.id && isGmailGateOpen) {
      setIsGmailGateOpen(false);
      const pending = pendingReportArgsRef.current;
      pendingReportArgsRef.current = null;
      if (user.name && !leadFullName) {
        setLeadFullName(user.name);
      }
      handleGenerateReport(pending?.overrideRecords, pending?.floorPlanImageUrl);
    }
  }, [isAuthenticated, user?.id, isGmailGateOpen]);

  const executePdfDownload = async () => {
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
      ? `🙏 *वैदिक विज़डम – AI वास्तु प्रो रिपोर्ट*\n👤 *नाम:* ${lead?.fullName || 'Client'}\n🆔 *रिपोर्ट ID:* ${reportResult.reportId}\n🏠 *श्रेणी:* ${label}\n📊 *वास्तु स्कोर:* ${reportResult.overallScore}/100 (${reportResult.gradeHi})\n✅ *संतुलित क्षेत्र:* ${balancedNames || 'N/A'}\n⚠️ *सुधार योग्य क्षेत्र:* ${defectNames || 'कोई गंभीर दोष नहीं'}\n\n🌐 https://www.vedicwisdom.world\n📞 विशेषज्ञ सलाह: +91 9039757766`
      : `🙏 *Vedic Wisdom – AI Vastu Pro Report*\n👤 *Client:* ${lead?.fullName || 'Client'}\n🆔 *Report ID:* ${reportResult.reportId}\n🏠 *Property:* ${label}\n📊 *Vastu Score:* ${reportResult.overallScore}/100 (${reportResult.gradeEn})\n✅ *Auspicious Zones:* ${balancedNames || 'N/A'}\n⚠️ *Needs Attention / Remedy:* ${defectNames || 'None'}\n\n🌐 https://www.vedicwisdom.world\n📞 Expert Consultation: +91 9039757766`;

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
      ? `मैंने Vedic Wisdom – AI Vastu Pro पर अपना ${label} स्कोर (${reportResult.overallScore}/100) जांचा! बिना तोड़फोड़ उपाय देखें: https://www.vedicwisdom.world`
      : `I checked my ${label} Score (${reportResult.overallScore}/100) on Vedic Wisdom – AI Vastu Pro! Check yours in 2 minutes: https://www.vedicwisdom.world`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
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
        ? 'शुभ / अनुकूल (Auspicious)'
        : 'AUSPICIOUS'
      : isNeutral
      ? isHi
        ? 'सामान्य (Neutral)'
        : 'NEUTRAL / AVERAGE'
      : isHi
      ? 'अशुभ / दोषपूर्ण (Inauspicious)'
      : 'INAUSPICIOUS';

    const remedies = isHi ? item.remediesHi : item.remediesEn;

    return (
      <div key={item.id} className={`p-4 sm:p-5 rounded-2xl border ${borderClass} space-y-3`}>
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
          <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${badgeClass}`}>{statusLabel}</span>
        </div>

        <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          {isHi ? item.diagnosticHi : item.diagnosticEn}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-white/80 dark:bg-black/25 border border-stone-200 dark:border-stone-800">
            <div className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
              {isHi ? 'पंचतत्व स्थिति' : 'Element Conflict'}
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
              {isHi ? 'धातु पट्टी उपाय' : 'Metal Strip Balancing'}
            </div>
            <div className="font-semibold text-[#4A0E17] dark:text-amber-300 mt-0.5">
              {isHi ? item.metalStripHi : item.metalStripEn}
            </div>
          </div>
        </div>

        {item.energyReading && (
          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-300/60 dark:border-amber-800/50 text-xs space-y-1">
            <div className="font-bold text-[#4A0E17] dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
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
              <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                {isHi ? 'तनाव:' : 'Stress:'} {item.energyReading.stressLevel.toUpperCase()} •{' '}
                {isHi ? 'रोशनी:' : 'Light:'} {item.energyReading.luminancePercent}%
              </span>
            </div>
            <p className="text-stone-700 dark:text-stone-300">
              {isHi ? item.energyReading.auraConflictHi : item.energyReading.auraConflictEn}{' '}
              <span className="font-semibold text-[#4A0E17] dark:text-amber-200">
                {isHi ? item.energyReading.auraRemedyHi : item.energyReading.auraRemedyEn}
              </span>
            </p>
          </div>
        )}

        {item.curatedArticleNameEn && (
          <div className="p-3.5 rounded-xl bg-[#FAF6F0] dark:bg-stone-900 border border-[#D4AF37]/50 space-y-2">
            <div className="text-xs font-extrabold text-[#4A0E17] dark:text-amber-300">
              {isHi ? 'अनुशंसित वास्तु सामग्री / मूर्ति / पेंटिंग:' : 'Recommended Vastu Article / Sculpture / Art:'}{' '}
              <span className="text-[#1E1B18] dark:text-white">
                {isHi ? item.curatedArticleNameHi : item.curatedArticleNameEn}
              </span>
            </div>
            <p className="text-xs text-stone-700 dark:text-stone-300">
              {isHi ? item.curatedArticleTipHi : item.curatedArticleTipEn}
            </p>
            <a
              href={`https://wa.me/919039757766?text=${encodeURIComponent(
                `Namaste Sandeep Sir, for Report ${reportResult?.reportId || ''}, I want to order: ${item.curatedArticleNameEn} (for ${item.nameEn} in ${item.directionCode}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#4A0E17] hover:bg-[#5f131f] text-amber-200 text-[11px] font-bold shadow-xs transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {isHi ? 'विशेषज्ञ से मँगवाएं (Order Energized Item)' : 'Order Authentic Energized Item'}
              </span>
            </a>
          </div>
        )}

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
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Polite HTTPS Notice when accessed over insecure http:// non-localhost origin */}
        {isInsecureHttpOrigin && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-amber-100/90 dark:bg-amber-950/60 border-2 border-[#D4AF37] text-[#1A1715] dark:text-[#F7F2EA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
              <span>
                {isHi
                  ? 'मोबाइल कंपास और कैमरा सेंसर के लिए सुरक्षित HTTPS आवश्यक है। कृपया आधिकारिक लिंक खोलें: '
                  : 'Mobile Compass & Camera sensors require a secure HTTPS origin. Please open the official site: '}
                <a
                  href="https://www.vedicwisdom.world/"
                  className="font-bold underline text-[#4A0E17] dark:text-[#E8C872]"
                >
                  https://www.vedicwisdom.world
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
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#4A0E17]/10 dark:bg-amber-500/15 border border-[#4A0E17]/20 dark:border-amber-500/30 text-xs font-bold text-[#4A0E17] dark:text-amber-300">
              <Compass className="w-4 h-4" />
              <span>
                {isHi
                  ? '3-मोड ज़ीरो-डिफ्लेक्शन लॉक • 12 प्रॉपर्टी श्रेणियां • 0% तोड़फोड़'
                  : '3-Mode Zero-Deflection Lock • 12 Property Types • 0% Demolition'}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#1E1B18] dark:text-white leading-tight">
              {isHi
                ? 'किसी भी प्रॉपर्टी का वास्तु जांचें — केवल 2 मिनट में'
                : 'Check Vastu for Any Property in 2 Minutes'}
            </h1>

            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-2xl mx-auto">
              {isHi
                ? 'अपनी आवश्यकता चुनें, 3 आसान तरीकों (क्विक फेसिंग, ऑयल-डैम्प्ड कंपास या फ्री सैटेलाइट मैप) से दिशा लॉक करें, और तुरंत तत्व-संतुलन व विशेषज्ञ उपचार रिपोर्ट पाएं।'
                : 'Select your property type, lock True North using 3 free zero-deflection modes (Quick Facing, 500ms Oil-Damped Compass, or Free Satellite Rooftop), and get an instant Panchtatva & Expert Advice PDF.'}
            </p>

            {/* ONLY 2 Primary Property Cards: Home Vastu & Office Vastu */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto pt-2 text-left">
              {primaryCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleStartVastuCheck(cat.id)}
                  className="group p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#1A1816] border-2 border-[#4A0E17]/20 hover:border-[#4A0E17] dark:border-amber-500/20 dark:hover:border-amber-400 shadow-lg hover:shadow-xl transition-all cursor-pointer active:scale-[0.98] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-3 rounded-2xl bg-[#4A0E17] text-amber-300">
                        {renderIcon(cat.icon, 'w-6 h-6')}
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-[#4A0E17] dark:bg-amber-900/40 dark:text-amber-200">
                        {isHi ? cat.itemCountLabelHi : cat.itemCountLabelEn}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1715] dark:text-[#F7F2EA]">
                      {isHi ? cat.nameHi : cat.nameEn}
                    </h2>
                    <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[#1A1715]/85 dark:text-[#F7F2EA]/85 mt-2">
                      {isHi ? cat.descHi : cat.descEn}
                    </p>
                  </div>
                  <div className="mt-5 min-h-[48px] inline-flex items-center text-[17px] font-extrabold text-[#4A0E17] dark:text-[#E8C872] group-hover:translate-x-1 transition-transform">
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
                className="min-h-[48px] inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-white dark:bg-[#1A1816] border-2 border-[#D4AF37]/60 dark:border-[#D4AF37]/50 text-[16px] sm:text-[17px] font-bold text-[#4A0E17] dark:text-[#E8C872] shadow-sm hover:shadow-md hover:border-[#4A0E17] transition-all cursor-pointer"
              >
                <Layers className="w-5 h-5 shrink-0" />
                <span>
                  {isHi
                    ? 'अन्य वास्तु क्षेत्र (दुकान, प्लॉट, अस्पताल, फैक्ट्री...)'
                    : 'More Vastu Sections (Shop, Plot, Hospital, Factory...)'}
                </span>
                <Lock className="w-4 h-4 text-[#B45309] dark:text-[#D4AF37] shrink-0" />
              </button>
            </div>

            {/* Daily Morning Vastu Wisdom & Auspicious Tip Engine */}
            <DailyVastuTipCard currentLang={currentLang} />
          </div>
        )}

        {/* =================================================================
            SEPARATE "MORE VASTU SECTIONS" VIEW (LOCKED FOR NEXT RELEASE)
        ================================================================== */}
        {currentStep === 'more-sections' && (
          <div className="space-y-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1715] dark:text-[#F7F2EA]">
                  {isHi ? 'अन्य वास्तु क्षेत्र (आगामी संस्करण)' : 'More Vastu Sections (Upcoming Release)'}
                </h2>
                <p className="text-[16px] sm:text-[17px] leading-[1.6] text-stone-700 dark:text-stone-300 mt-1">
                  {isHi
                    ? 'ये विशेष मॉड्यूल अगले अपडेट में अनलॉक किए जाएंगे। अभी होम वास्तु और ऑफिस वास्तु 100% सक्रिय हैं।'
                    : 'These specialized modules are locked for our upcoming release. Home Vastu and Office Vastu are 100% active right now.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLockedModuleNotice(null);
                  setCurrentStep('hero');
                }}
                className="min-h-[48px] px-5 py-2.5 rounded-xl border-2 border-[#D4AF37]/50 bg-white dark:bg-[#1A1816] text-[16px] font-bold text-[#4A0E17] dark:text-[#E8C872] cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                {isHi ? '← होम / ऑफिस पर वापस जाएं' : '← Back to Home & Office'}
              </button>
            </div>

            {/* Polite Notice Banner when a Locked Module is Clicked */}
            {lockedModuleNotice && (
              <div
                role="status"
                className="p-5 rounded-3xl bg-gradient-to-r from-[#4A0E17]/10 via-[#D4AF37]/15 to-[#4A0E17]/10 dark:from-[#2E0A11] dark:to-[#1A1816] border-2 border-[#D4AF37] shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-2xl bg-[#D4AF37]/20 text-[#B45309] dark:text-[#E8C872] shrink-0">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#1A1715] dark:text-[#F7F2EA]">
                      {isHi
                        ? `${lockedModuleNotice.nameHi} — अगले संस्करण में उपलब्ध`
                        : `${lockedModuleNotice.nameEn} — Available in Next Release`}
                    </h3>
                    <p className="text-[16px] leading-[1.55] text-[#1A1715]/85 dark:text-[#F7F2EA]/85 mt-1">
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
                    className="min-h-[48px] px-4 py-2 rounded-xl bg-[#4A0E17] text-[#F9F5EE] text-[15px] font-bold cursor-pointer hover:bg-[#5E131E]"
                  >
                    {isHi ? 'होम वास्तु जांचें' : 'Check Home Vastu'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartVastuCheck('office')}
                    className="min-h-[48px] px-4 py-2 rounded-xl border border-[#D4AF37] bg-white dark:bg-stone-900 text-[#4A0E17] dark:text-[#E8C872] text-[15px] font-bold cursor-pointer"
                  >
                    {isHi ? 'ऑफिस वास्तु' : 'Office Vastu'}
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 text-left">
              {secondaryCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setLockedModuleNotice({
                      nameEn: cat.nameEn,
                      nameHi: cat.nameHi
                    })
                  }
                  aria-label={`${isHi ? cat.nameHi : cat.nameEn} — ${isHi ? 'अगले संस्करण में उपलब्ध' : 'Available in Next Release'}`}
                  className="p-5 rounded-2xl bg-white/75 dark:bg-[#1A1816]/80 border-2 border-[#D4AF37]/30 dark:border-stone-800 hover:border-[#D4AF37] shadow-sm transition-all cursor-pointer flex flex-col justify-between opacity-90 hover:opacity-100"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="p-2.5 rounded-xl bg-[#FAF6F0] dark:bg-stone-800 text-[#8B6F21] dark:text-[#D4AF37]">
                        {renderIcon(cat.icon, 'w-5 h-5')}
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100/90 dark:bg-amber-950/70 border border-[#D4AF37]/50 text-[11px] font-bold text-[#7A5608] dark:text-[#E8C872]">
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>{isHi ? 'अगले संस्करण में' : 'Next Release'}</span>
                      </span>
                    </div>
                    <div className="font-serif text-[18px] font-bold text-[#1A1715] dark:text-[#F7F2EA]">
                      {isHi ? cat.nameHi : cat.nameEn}
                    </div>
                    <div className="text-[14px] leading-[1.5] text-stone-600 dark:text-stone-400 mt-1.5 line-clamp-2">
                      {isHi ? cat.descHi : cat.descEn}
                    </div>
                  </div>
                  <div className="mt-4 pt-2.5 border-t border-stone-200/80 dark:border-stone-800 text-[13px] font-bold text-[#8B6F21] dark:text-[#D4AF37] inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>{isHi ? 'अगले संस्करण में उपलब्ध' : 'Available in Next Release'}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================
            ACTIVE PROPERTY CATEGORY SWITCHER BAR (Steps 1, 2, 3)
        ================================================================== */}
        {currentStep !== 'hero' && currentStep !== 'more-sections' && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-white dark:bg-[#1A1816] border border-[#EAE0D2] dark:border-stone-800 shadow-xs">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-[#4A0E17] text-amber-300">
                {renderIcon(currentCatMeta.icon, 'w-4 h-4')}
              </div>
              <div>
                <div className="text-xs font-bold text-[#1E1B18] dark:text-white">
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
                className="min-h-[44px] px-3 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF6F0] dark:bg-stone-900 text-sm font-bold text-[#1A1715] dark:text-[#F7F2EA] cursor-pointer"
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
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                {isHi ? 'सभी श्रेणियां' : 'All 12'}
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            TWO PRIMARY WAYS TO CHECK VASTU (MODE A: COMPASS | MODE B: FLOOR PLAN)
        ================================================================== */}
        {(currentStep === 'step1-lock' || currentStep === 'step2-walk') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-stone-200/80 dark:bg-stone-900 border border-stone-300 dark:border-stone-800">
            <button
              type="button"
              onClick={() => setAnalysisMode('walk')}
              className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                analysisMode === 'walk'
                  ? 'bg-[#4A0E17] text-amber-300 shadow-md'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800'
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
                  ? 'bg-[#4A0E17] text-amber-300 shadow-md'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800'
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
                  <div className="w-8 h-8 rounded-full border-2 border-[#4A0E17] border-t-transparent animate-spin" />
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
            STEP 1: 3-MODE ZERO-DEFLECTION DIRECTION LOCK
        ================================================================== */}
        {currentStep === 'step1-lock' && analysisMode === 'walk' && (
          <div className="p-5 sm:p-8 rounded-3xl bg-white dark:bg-[#1A1816] border border-[#EAE0D2] dark:border-stone-800 shadow-xl space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-xs font-bold text-[#4A0E17] dark:text-amber-300">
                <span>{isHi ? 'चरण 1: सटीक दिशा लॉक करें (3 विश्वसनीय मोड)' : 'Step 1: Lock True North (3 Reliable Modes)'}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18] dark:text-white">
                {isHi ? 'अपनी दिशा तय करने का तरीका चुनें' : 'Choose Your Zero-Deflection Direction Mode'}
              </h2>
            </div>

            {/* 3 Mode Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setLockMode('quick')}
                className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  lockMode === 'quick'
                    ? 'bg-[#4A0E17] text-white shadow-md'
                    : 'text-stone-700 dark:text-stone-300'
                }`}
              >
                <Navigation className="w-4 h-4" />
                <span>{isHi ? 'क्विक फेसिंग' : 'Quick Facing'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLockMode('compass');
                  initCompassSensor();
                }}
                className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  lockMode === 'compass'
                    ? 'bg-[#4A0E17] text-white shadow-md'
                    : 'text-stone-700 dark:text-stone-300'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>{isHi ? 'लाइव कंपास' : 'Slow Compass'}</span>
              </button>

              <button
                type="button"
                onClick={() => setLockMode('satellite')}
                className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  lockMode === 'satellite'
                    ? 'bg-[#4A0E17] text-white shadow-md'
                    : 'text-stone-700 dark:text-stone-300'
                }`}
              >
                <Satellite className="w-4 h-4" />
                <span>{isHi ? 'सैटेलाइट मैप' : 'Satellite Roof'}</span>
              </button>
            </div>

            {/* MODE 1: QUICK-SELECT FACING */}
            {lockMode === 'quick' && (
              <div className="space-y-5 text-center">
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                  {isHi
                    ? 'क्या आप अपनी प्रॉपर्टी की मुख्य दिशा (Facing) जानते हैं? नीचे 1-टैप में चुनें — कोई सेंसर त्रुटि नहीं!'
                    : "Do you know your property's main facing? Tap below for instant, zero-deflection setup:"}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto">
                  {QUICK_FACING_OPTIONS.map((opt) => (
                    <button
                      key={opt.deg}
                      type="button"
                      onClick={() => setManualHeading(opt.deg)}
                      className={`p-3 rounded-2xl border-2 text-xs font-bold transition-all cursor-pointer ${
                        Math.abs(manualHeading - opt.deg) <= 10
                          ? 'bg-[#4A0E17] text-amber-300 border-[#4A0E17] shadow-md'
                          : 'bg-[#FAF6F0] dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-[#4A0E17]/50'
                      }`}
                    >
                      <div>{isHi ? opt.labelHi : opt.labelEn}</div>
                      <div className="text-[10px] opacity-75 font-mono mt-0.5">{opt.deg}°</div>
                    </button>
                  ))}
                </div>

                <div className="max-w-md mx-auto space-y-2 pt-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{isHi ? 'सटीक डिग्री समायोजन:' : 'Fine-Tune Degree:'}</span>
                    <span className="font-mono text-[#4A0E17] dark:text-amber-300">
                      {manualHeading}° ({currentDir.code})
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={manualHeading}
                    onChange={(e) => setManualHeading(Number(e.target.value))}
                    className="w-full accent-[#4A0E17] dark:accent-amber-400 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleLockCenterAndProceed(manualHeading)}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#781827] text-white font-bold text-base shadow-lg cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-5 h-5 text-amber-300" />
                  <span>{isHi ? `दिशा लॉक करें (${manualHeading}°) और आगे बढ़ें` : `Lock Facing (${manualHeading}°) & Continue`}</span>
                </button>
              </div>
            )}

            {/* MODE 2: ULTRA-STABLE SLOW COMPASS */}
            {lockMode === 'compass' && (
              <div className="space-y-5 text-center">
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto">
                  {isHi
                    ? 'प्रॉपर्टी के बीच में खड़े हों और फोन को सीधा पकड़ें। 900ms अल्ट्रा-स्लो मैग्नेटिक सेंसर बिना झटके के सटीक दिशा दिखाएगा।'
                    : 'Hold your phone upright/flat facing any wall. Our 900ms True-North absolute sensor moves slowly without jitter.'}
                </p>

                <div className="flex flex-col items-center space-y-4">
                  {/* Fixed 12-o'clock Top Lubber-Line Needle + Smoothly Rotating 1.2s Dial */}
                  <div className="relative w-48 h-48 rounded-full border-4 border-[#4A0E17] dark:border-amber-500/70 bg-[#FAF6F0] dark:bg-[#121110] flex items-center justify-center shadow-inner overflow-hidden">
                    {/* Fixed Top 12-o'clock Golden Pointer */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
                      <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[14px] border-l-transparent border-r-transparent border-t-[#D4AF37] drop-shadow" />
                      <div className="w-0.5 h-4 bg-rose-600 rounded-full" />
                    </div>

                    {/* Smoothly Rotating 360° Background Compass Dial */}
                    <div
                      className="absolute inset-2 rounded-full border border-dashed border-[#4A0E17]/30 dark:border-amber-400/30 pointer-events-none"
                      style={{
                        transform: `rotate(-${activeHeading}deg)`,
                        transition: 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)'
                      }}
                    >
                      <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] font-black text-rose-600 dark:text-amber-300">N</span>
                      <span className="absolute top-4 right-5 text-[8px] font-bold text-stone-500">NE</span>
                      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#4A0E17] dark:text-stone-300">E</span>
                      <span className="absolute bottom-4 right-5 text-[8px] font-bold text-stone-500">SE</span>
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#4A0E17] dark:text-stone-300">S</span>
                      <span className="absolute bottom-4 left-5 text-[8px] font-bold text-stone-500">SW</span>
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#4A0E17] dark:text-stone-300">W</span>
                      <span className="absolute top-4 left-5 text-[8px] font-bold text-stone-500">NW</span>
                    </div>

                    <div className="z-10 text-center bg-[#FAF6F0]/85 dark:bg-[#121110]/85 px-3 py-1.5 rounded-2xl">
                      <div className="text-3xl font-black text-[#4A0E17] dark:text-amber-300 tabular-nums">
                        {Math.round(activeHeading)}°
                      </div>
                      <div className="text-[11px] font-bold text-stone-700 dark:text-stone-300">
                        {currentDir.code} • {isHi ? currentDir.nameHi : currentDir.nameEn}
                      </div>
                    </div>
                  </div>

                  {sensorPermissionError && (
                    <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">{sensorPermissionError}</p>
                  )}

                  {/* Fine-Tune / Calibrate Offset (±180°) */}
                  <div className="w-full max-w-xs p-3 rounded-2xl bg-[#FAF6F0] dark:bg-stone-900 border border-[#EAE0D2] dark:border-stone-800 space-y-2 text-left">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#4A0E17] dark:text-amber-300">
                        {isHi ? 'फाइन-ट्यून / कैलिब्रेट (±°)' : 'Fine-Tune / Calibrate Offset (±°)'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-stone-600 dark:text-stone-300">
                          {calibrationOffset > 0 ? `+${calibrationOffset}°` : `${calibrationOffset}°`}
                        </span>
                        {calibrationOffset !== 0 && (
                          <button
                            type="button"
                            onClick={() => setCalibrationOffset(0)}
                            className="text-[10px] underline text-rose-600 dark:text-rose-400 cursor-pointer"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      value={calibrationOffset}
                      onChange={(e) => setCalibrationOffset(Number(e.target.value))}
                      className="w-full accent-[#4A0E17] dark:accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div className="w-full max-w-xs space-y-2">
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
                            ? 'मैन्युअल डायल चुनें'
                            : 'Manual Touch Dial'}
                        </span>
                      </button>
                      <span className="font-mono text-stone-500">{Math.round(activeHeading)}°</span>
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
                  onClick={() => handleLockCenterAndProceed(activeHeading)}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#781827] text-white font-bold text-base shadow-lg cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-5 h-5 text-amber-300" />
                  <span>{isHi ? 'केंद्र लॉक करें और ज़ोन चुनें' : 'Lock Center & Start Walk'}</span>
                </button>
              </div>
            )}

            {/* MODE 3: FREE SATELLITE ROOFTOP ALIGNMENT */}
            {lockMode === 'satellite' && (
              <SelfHealingBoundary
                moduleName={isHi ? 'सैटेलाइट मैप' : 'Satellite Overlay'}
                isHi={isHi}
                onAutoReset={() => setLockMode('quick')}
              >
                <Suspense
                  fallback={
                    <div className="py-16 flex flex-col items-center justify-center space-y-2">
                      <div className="w-8 h-8 rounded-full border-2 border-[#4A0E17] border-t-transparent animate-spin" />
                      <span className="text-xs text-stone-500">{isHi ? 'सैटेलाइट मैप लोड हो रहा है...' : 'Loading Free Satellite Map...'}</span>
                    </div>
                  }
                >
                  <SatelliteCompassOverlay
                    currentLang={currentLang}
                    initialAngle={manualHeading}
                    onLockTrueNorth={(deg) => handleLockCenterAndProceed(deg)}
                  />
                </Suspense>
              </SelfHealingBoundary>
            )}
          </div>
        )}

        {/* =================================================================
            STEP 2: WALK & TAP 3-COLUMN ICON GRID
        ================================================================== */}
        {currentStep === 'step2-walk' && analysisMode === 'walk' && (
          <div className="space-y-5">
            {/* Sticky Ultra-Stable Compass Bar */}
            <div className="sticky top-20 z-30 p-4 rounded-2xl bg-gradient-to-r from-[#4A0E17] via-[#5A111C] to-[#3A0A11] text-white shadow-xl border border-[#D4AF37]/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  {/* Fixed Top Pointer + Slow Rotating Mini Dial */}
                  <div className="relative w-12 h-12 rounded-full border-2 border-[#D4AF37] bg-black/40 flex items-center justify-center shrink-0 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[4px] border-r-[4px] border-t-[7px] border-l-transparent border-r-transparent border-t-amber-300" />
                    <div
                      className="absolute inset-1 rounded-full border border-dashed border-white/30 flex items-start justify-center"
                      style={{
                        transform: `rotate(-${activeHeading}deg)`,
                        transition: 'transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)'
                      }}
                    >
                      <span className="text-[8px] font-black text-rose-400 leading-none">N</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-black text-amber-300 tabular-nums">{Math.round(activeHeading)}°</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/15 text-xs font-bold">{currentDir.code}</span>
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

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentStep('step1-lock')}
                    className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                  >
                    {isHi ? 'मोड बदलें' : 'Change Mode'}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleLockDirection}
                    disabled={isCapturingLock}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all cursor-pointer shadow-md ${
                      isFrozen ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {isFrozen ? (
                      <>
                        <Unlock className="w-4 h-4" />
                        <span>{isHi ? 'अनलॉक / अगला' : 'Unlock / Next'}</span>
                      </>
                    ) : isCapturingLock ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{captureProgress}%</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>{isHi ? 'दिशा लॉक करें' : 'Lock Direction'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Direction Dial inside sticky bar */}
              <div className="flex items-center gap-3 pt-1.5 border-t border-white/15 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    if (lockMode !== 'compass') {
                      setLockMode('compass');
                      initCompassSensor();
                    } else {
                      setUseManualCompass(!useManualCompass);
                    }
                  }}
                  className="text-amber-200 hover:text-white underline font-semibold shrink-0 cursor-pointer"
                >
                  {lockMode === 'compass' && !useManualCompass
                    ? isHi
                      ? 'मैन्युअल डायल'
                      : 'Manual Dial'
                    : isHi
                    ? 'लाइव सेंसर'
                    : 'Auto Sensor'}
                </button>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={Math.round(activeHeading)}
                  onChange={(e) => {
                    setUseManualCompass(true);
                    setManualHeading(Number(e.target.value));
                    if (isFrozen) setIsFrozen(false);
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Section Title */}
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1E1B18] dark:text-white">
                  {isHi ? currentCatMeta.nameHi : currentCatMeta.nameEn}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {isHi
                    ? 'कंपास या स्लाइडर से दिशा चुनें और नीचे आइकन कार्ड पर टैप करें।'
                    : 'Set direction above and tap any icon card below to record it.'}
                </p>
              </div>
              <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#4A0E17]/10 dark:bg-amber-500/20 text-[#4A0E17] dark:text-amber-300">
                {taggedCountForMode} {isHi ? 'दर्ज' : 'Tagged'}
              </div>
            </div>

            {/* Sub-Section Tabs: Part 1, Part 2, and Live Energy & Aura Scanner */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-stone-200/80 dark:bg-stone-900 border border-stone-300 dark:border-stone-800">
              {(propertyMode === 'home' || propertyMode === 'office') ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSubSectionTab('part1')}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      subSectionTab === 'part1'
                        ? 'bg-[#4A0E17] text-amber-300 shadow-md'
                        : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800'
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
                        ? 'bg-[#4A0E17] text-amber-300 shadow-md'
                        : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800'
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
                      ? 'bg-[#4A0E17] text-amber-300 shadow-md'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800'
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
                    : 'bg-amber-50 dark:bg-amber-950/30 text-[#4A0E17] dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/50'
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
                      <div className="w-8 h-8 rounded-full border-2 border-[#4A0E17] border-t-transparent animate-spin" />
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
                className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#781827] text-white font-bold text-base shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <FileBarChart2 className="w-5 h-5 text-amber-300" />
                <span>
                  {isHi
                    ? `मेरी वास्तु रिपोर्ट बनाएं (${taggedCountForMode})`
                    : `Generate My Vastu Report (${taggedCountForMode})`}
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
                    className="w-[380px] h-[180px] shrink-0 flex items-center justify-center font-serif text-sm font-black tracking-wider text-[#8B4513] dark:text-[#D4AF37] whitespace-nowrap"
                  >
                    VEDIC WISDOM • www.vedicwisdom.world
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 space-y-6">
            {/* Score Banner + QR Code */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#4A0E17] via-[#5C121D] to-[#2B070C] text-white shadow-2xl border border-[#D4AF37]/40">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="text-center sm:text-left space-y-2">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {isHi ? currentCatMeta.nameHi : currentCatMeta.nameEn} • {reportResult.reportId}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                    {isHi ? reportResult.gradeHi : reportResult.gradeEn}
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-100/90 max-w-xl">
                    {isHi ? reportResult.summaryHi : reportResult.summaryEn}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="w-28 h-28 rounded-full border-4 border-[#D4AF37] bg-black/30 flex flex-col items-center justify-center shadow-inner">
                    <span className="text-3xl font-black text-amber-300">{reportResult.overallScore}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-100">/ 100</span>
                  </div>

                  {reportQrUrl && (
                    <div className="hidden sm:flex flex-col items-center bg-white p-1.5 rounded-xl">
                      <img src={reportQrUrl} alt="Report QR" className="w-20 h-20" />
                      <span className="text-[8px] font-bold text-[#4A0E17] mt-0.5">
                        {isHi ? 'सत्यापन हेतु स्कैन करें' : 'SCAN TO VERIFY'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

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

            {/* Annotated Floor Plan Preview (when generated from Mode B) */}
            {reportResult.floorPlanImageUrl && (
              <div className="p-4 rounded-3xl bg-white dark:bg-[#1A1816] border border-[#EAE0D2] dark:border-stone-800 shadow-lg space-y-2.5">
                <div className="text-xs sm:text-sm font-bold text-[#4A0E17] dark:text-amber-300 flex items-center gap-2">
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

            {/* Auspicious Section */}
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

            {/* ===============================================================
                FINAL MANDATORY SECTION: EXPERT ADVICE & TREATMENT SUMMARY
            ================================================================ */}
            <div className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-[#1A1816] border-2 border-[#4A0E17] dark:border-amber-500/60 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-stone-200 dark:border-stone-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-[#4A0E17] text-amber-300">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#4A0E17] dark:text-amber-300">
                      {isHi ? 'विशेषज्ञ सलाह एवं उपचार सारांश' : 'Expert Advice & Treatment Summary'}
                    </h3>
                    <p className="text-xs text-stone-500">
                      {isHi
                        ? 'हस्ताक्षर: संदीप के. त्रिपाठी — एस्ट्रो-वास्तु शोधकर्ता एवं बिज़नेस कंसल्टेंट'
                        : 'Signed by Sandeep K. Tripathi — Astro-Vastu Researcher & Business Consultant'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 1. What is Already Well-Balanced */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/50 space-y-2">
                <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  1. {isHi ? 'आपके घर/प्रॉपर्टी में क्या-क्या संतुलित है:' : 'What is Already Well-Balanced (No Changes Needed):'}
                </h4>
                {(isHi ? reportResult.expertAdvice.wellBalancedHi : reportResult.expertAdvice.wellBalancedEn).length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-stone-700 dark:text-stone-300">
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
              <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/50 space-y-2">
                <h4 className="text-sm font-bold text-rose-800 dark:text-rose-300">
                  2. {isHi ? 'कहाँ-कहाँ पर ट्रीटमेंट की ज़रूरत है:' : 'Exact Zones & Items Requiring Treatment:'}
                </h4>
                {(isHi ? reportResult.expertAdvice.treatmentNeededHi : reportResult.expertAdvice.treatmentNeededEn).length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-stone-700 dark:text-stone-300">
                    {(isHi ? reportResult.expertAdvice.treatmentNeededHi : reportResult.expertAdvice.treatmentNeededEn).map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                    {isHi ? 'बधाई! किसी बड़े उपचार की आवश्यकता नहीं है।' : 'Excellent! Zero priority defects detected in tagged zones.'}
                  </p>
                )}
              </div>

              {/* 3. Required Materials & Action Checklist */}
              <div className="p-4 rounded-2xl bg-[#FAF6F0] dark:bg-stone-900 border border-[#D4AF37]/40 space-y-2">
                <h4 className="text-sm font-bold text-[#4A0E17] dark:text-amber-300">
                  3. {isHi ? 'ट्रीटमेंट के लिए किन-किन चीज़ों की ज़रूरत है (Checklist):' : 'Required Materials & Action Checklist (Zero-Demolition Kit):'}
                </h4>
                {(isHi ? reportResult.expertAdvice.materialsChecklistHi : reportResult.expertAdvice.materialsChecklistEn).length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-stone-700 dark:text-stone-300">
                    {(isHi ? reportResult.expertAdvice.materialsChecklistHi : reportResult.expertAdvice.materialsChecklistEn).map((mat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#4A0E17] dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{mat}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-stone-500">
                    {isHi ? 'कोई अतिरिक्त सामग्री आवश्यक नहीं है।' : 'No special remedial materials required.'}
                  </p>
                )}

                <div className="pt-3 flex flex-wrap gap-2.5">
                  <a
                    href={`https://wa.me/919039757766?text=${encodeURIComponent(
                      `Namaste Sandeep Sir, I am ${capturedClientLead?.fullName || user?.name || 'a client'}. For Report ${reportResult.reportId} (Score: ${reportResult.overallScore}/100), I want to order these Authentic Energized Vastu Items:\n- ${reportResult.expertAdvice.materialsChecklistEn.join('\n- ')}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4A0E17] hover:bg-[#5e121e] text-amber-200 text-xs sm:text-sm font-bold shadow-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>
                      {isHi
                        ? 'सभी सिद्ध सामग्री विशेषज्ञ से मँगवाएं (Order Now)'
                        : 'Order Authentic Energized Items'}
                    </span>
                  </a>

                  <a
                    href={`https://wa.me/919039757766?text=${encodeURIComponent(
                      `Namaste Sandeep Sir, I am ${capturedClientLead?.fullName || user?.name || 'a client'}. I generated Report ${reportResult.reportId} (Score: ${reportResult.overallScore}/100) on Vedic Wisdom AI Vastu Pro and would like your personal Astro-Vastu guidance.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {isHi
                        ? 'संदीप के. त्रिपाठी से WhatsApp पर परामर्श लें'
                        : 'Consult Sandeep K. Tripathi on WhatsApp'}
                    </span>
                  </a>

                  <a
                    href={`mailto:ask.sandeepktripathi@gmail.com?subject=${encodeURIComponent(
                      `Vastu Report Consultation - ${reportResult.reportId} (Score ${reportResult.overallScore}/100)`
                    )}`}
                    className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#D4AF37]/60 bg-white dark:bg-stone-900 hover:bg-amber-50 dark:hover:bg-stone-800 text-[#4A0E17] dark:text-[#E8C872] text-xs sm:text-sm font-bold shadow-xs transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>ask.sandeepktripathi@gmail.com</span>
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
            <span>{isHi ? 'होम वास्तु' : 'Home'}</span>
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
            <span>{isHi ? 'ऑफिस वास्तु' : 'Office'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleGenerateReport()}
            disabled={taggedCountForMode === 0}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-40 ${
              currentStep === 'step3-report' ? 'bg-emerald-700 text-white' : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            <FileBarChart2 className="w-4 h-4 mb-0.5" />
            <span>
              {isHi ? 'रिपोर्ट' : 'Report'} ({taggedCountForMode})
            </span>
          </button>
        </div>
      </nav>

      {/* =================================================================
          MODAL 1: SECURE GMAIL (GOOGLE SIGN-IN) GATE FOR REPORT UNLOCK
      ================================================================== */}
      {isGmailGateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? 'रिपोर्ट खोलने के लिए Gmail साइन-इन' : 'Sign in with Gmail to Unlock Report'}
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FAF6F0] dark:bg-[#1A1816] border-2 border-[#D4AF37] shadow-2xl p-6 space-y-5 text-[#1A1715] dark:text-[#F7F2EA]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-[#4A0E17] text-[#E8C872]">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#4A0E17] dark:text-[#E8C872]">
                    {isHi ? 'अपनी निजी वास्तु रिपोर्ट अनलॉक करें' : 'Unlock Your Private Vastu Report'}
                  </h3>
                  <p className="text-xs font-semibold text-stone-600 dark:text-stone-400">
                    Vedic Wisdom • Protected Client Dossier
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsGmailGateOpen(false)}
                aria-label="Close"
                className="p-1.5 rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[16px] leading-[1.6]">
              {isHi
                ? 'आपकी प्रॉपर्टी की निजी वास्तु रिपोर्ट और उपाय सुरक्षित रखने के लिए कृपया अपने Gmail (Google) खाते से साइन-इन करें। इससे आपकी रिपोर्ट आपके निजी डैशबोर्ड में स्वतः सेव हो जाएगी।'
                : 'Signing in with Gmail protects your private property report and saves it securely to your personal dashboard so you can re-open it anytime.'}
            </p>

            {gmailGateError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-sm font-medium">
                {gmailGateError}
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                disabled={isSigningInWithGmail}
                onClick={async () => {
                  try {
                    setIsSigningInWithGmail(true);
                    setGmailGateError(null);
                    await loginWithFirebaseGoogle();
                  } catch (err: any) {
                    if (err?.message !== 'REDIRECT_INITIATED') {
                      setGmailGateError(
                        isHi
                          ? 'Google साइन-इन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
                          : 'Google Sign-In could not be completed. Please try again.'
                      );
                    }
                  } finally {
                    setIsSigningInWithGmail(false);
                  }
                }}
                className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#6E1B27] hover:from-[#5E131E] hover:to-[#872332] text-[#F9F5EE] font-bold text-[17px] shadow-md flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-5 h-5 text-[#E8C872]" />
                <span>
                  {isSigningInWithGmail
                    ? isHi
                      ? 'साइन-इन हो रहा है...'
                      : 'Signing in...'
                    : isHi
                    ? 'Gmail (Google) से साइन-इन करें व रिपोर्ट देखें'
                    : 'Sign in with Gmail & Open Report'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsGmailGateOpen(false)}
                className="w-full min-h-[44px] py-2 rounded-xl text-sm font-semibold text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 cursor-pointer"
              >
                {isHi ? 'वापस जाएं' : 'Go Back'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          MODAL 2: CLIENT WHATSAPP NUMBER CAPTURE BEFORE DOWNLOAD / SEND
      ================================================================== */}
      {isLeadCaptureOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? 'रिपोर्ट भेजने हेतु व्हाट्सएप विवरण' : 'WhatsApp Details to Send or Download Report'}
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleLeadCaptureSubmit}
            className="w-full max-w-md rounded-3xl bg-[#FAF6F0] dark:bg-[#1A1816] border-2 border-[#D4AF37] shadow-2xl p-6 space-y-4 text-[#1A1715] dark:text-[#F7F2EA]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-700 text-white">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#4A0E17] dark:text-[#E8C872]">
                    {isHi ? 'रिपोर्ट प्राप्त करने हेतु विवरण' : 'Enter Details to Receive Your Report'}
                  </h3>
                  <p className="text-xs font-semibold text-stone-600 dark:text-stone-400">
                    {isHi ? 'PDF डाउनलोड एवं WhatsApp सारांश के लिए' : 'For Branded PDF & WhatsApp Summary'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLeadCaptureOpen(false)}
                aria-label="Close"
                className="p-1.5 rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">
                  {isHi ? 'पूरा नाम (Full Name)' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={leadFullName}
                  onChange={(e) => setLeadFullName(e.target.value)}
                  placeholder={isHi ? 'उदा. राजेश शर्मा' : 'e.g. Rajesh Sharma'}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-[#D4AF37]/40 bg-white dark:bg-stone-900 text-[16px] focus:outline-none focus:border-[#4A0E17]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">
                  {isHi ? 'व्हाट्सएप नंबर (WhatsApp Number)' : 'WhatsApp Number'}
                </label>
                <div className="flex gap-2">
                  <select
                    value={leadCountryCode}
                    onChange={(e) => setLeadCountryCode(e.target.value)}
                    aria-label="Country Code"
                    className="min-h-[48px] px-3 py-2.5 rounded-xl border-2 border-[#D4AF37]/40 bg-white dark:bg-stone-900 text-[15px] font-bold"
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
                    className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-[#D4AF37]/40 bg-white dark:bg-stone-900 text-[16px] focus:outline-none focus:border-[#4A0E17]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={leadConsent}
                  onChange={(e) => setLeadConsent(e.target.checked)}
                  className="mt-1 w-5 h-5 accent-[#4A0E17] rounded shrink-0 cursor-pointer"
                />
                <span className="text-xs sm:text-sm leading-[1.5] text-stone-700 dark:text-stone-300">
                  {isHi
                    ? 'मैं वैदिक विज़डम को अपनी वास्तु रिपोर्ट एवं परामर्श विवरण व्हाट्सएप पर भेजने की सहमति देता/देती हूं।'
                    : 'I consent to Vedic Wisdom sending my Vastu report summary and advisory details via WhatsApp.'}
                </span>
              </label>
            </div>

            {leadError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-sm font-medium">
                {leadError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSavingLead}
              className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-r from-[#4A0E17] to-[#6E1B27] hover:from-[#5E131E] hover:to-[#872332] text-[#F9F5EE] font-bold text-[17px] shadow-md cursor-pointer disabled:opacity-60"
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
    </section>
  );
};
