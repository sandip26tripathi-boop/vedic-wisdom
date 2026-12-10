import React, { useRef, useState } from 'react';
import {
  Check,
  Compass,
  FileBarChart2,
  Lock,
  Move,
  RotateCw,
  Trash2,
  Unlock,
  Upload,
  X
} from 'lucide-react';
import { Language } from '../../types';
import {
  evaluateTagItem,
  get16Direction,
  get32EntrancePada,
  HOME_PART2_IDS,
  OFFICE_PART2_IDS,
  TagItemId,
  TagItemMeta,
  VastuPropertyMode
} from '../../data/comprehensiveVastuEngine';

export interface FloorPlanPin {
  itemId: TagItemId;
  xPct: number; // 0-100
  yPct: number; // 0-100
  degrees: number;
  directionCode: string;
  status: 'balanced' | 'needs_attention' | 'defect';
}

interface FloorPlanVastuAnalyzerProps {
  currentLang: Language;
  propertyMode: VastuPropertyMode;
  modeItems: TagItemMeta[];
  onGenerateFloorPlanReport: (
    taggedRecords: Partial<Record<TagItemId, number>>,
    annotatedImageUrl: string
  ) => void;
}

const ZONES_16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

export const FloorPlanVastuAnalyzer: React.FC<FloorPlanVastuAnalyzerProps> = ({
  currentLang,
  propertyMode,
  modeItems,
  onGenerateFloorPlanReport
}) => {
  const isHi = currentLang === 'hi';

  const [mapImageUrl, setMapImageUrl] = useState<string | null>(null);
  const [imageAspect, setImageAspect] = useState<number>(4 / 3);
  const [isLoadingFile, setIsLoadingFile] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Draggable Brahmasthan Center (%)
  const [centerPct, setCenterPct] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isDraggingCenter, setIsDraggingCenter] = useState<boolean>(false);

  // North Rotation & Lock
  const [northAngle, setNorthAngle] = useState<number>(0);
  const [isDirectionLocked, setIsDirectionLocked] = useState<boolean>(false);

  // Active Item Selection for Pinning
  const [partTab, setPartTab] = useState<'part1' | 'part2'>('part1');
  const [selectedItemId, setSelectedItemId] = useState<string>(modeItems[0]?.id || '');

  // Pinned Zones on Floor Plan
  const [pins, setPins] = useState<Record<string, FloorPlanPin>>({});
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const mapBoxRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredItems = modeItems.filter((item) => {
    if (propertyMode === 'home') {
      return partTab === 'part2' ? HOME_PART2_IDS.has(item.id) : !HOME_PART2_IDS.has(item.id);
    }
    if (propertyMode === 'office') {
      return partTab === 'part2' ? OFFICE_PART2_IDS.has(item.id) : !OFFICE_PART2_IDS.has(item.id);
    }
    return true;
  });

  const handleFileUpload = async (file: File) => {
    setUploadError(null);
    setIsLoadingFile(true);
    try {
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/build/pdf.worker.min.mjs',
          import.meta.url
        ).toString();

        const buffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 2 });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');

        await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
        setImageAspect(viewport.width / viewport.height);
        setMapImageUrl(canvas.toDataURL('image/jpeg', 0.92));
      } else if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result as string;
          const img = new Image();
          img.onload = () => {
            if (img.width && img.height) {
              setImageAspect(img.width / img.height);
            }
            setMapImageUrl(dataUrl);
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      } else {
        setUploadError(
          isHi
            ? 'कृपया केवल JPG, PNG या PDF फ्लोर प्लान अपलोड करें।'
            : 'Please upload a valid JPG, PNG, or PDF floor plan.'
        );
      }
      setPins({});
      setCenterPct({ x: 50, y: 50 });
      setIsDirectionLocked(false);
    } catch (err) {
      console.error('Floor plan upload error:', err);
      setUploadError(
        isHi
          ? 'फाइल लोड करने में समस्या हुई। कृपया स्पष्ट JPG/PNG या PDF अपलोड करें।'
          : 'Could not render this file. Please try a clear JPG, PNG, or standard PDF.'
      );
    } finally {
      setIsLoadingFile(false);
    }
  };

  // Dragging Brahmasthan Center
  const updateCenterFromPointer = (clientX: number, clientY: number) => {
    if (!mapBoxRef.current) return;
    const rect = mapBoxRef.current.getBoundingClientRect();
    const xPct = Math.min(92, Math.max(8, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(92, Math.max(8, ((clientY - rect.top) / rect.height) * 100));
    setCenterPct({ x: xPct, y: yPct });
  };

  const handleMapTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDirectionLocked || isDraggingCenter || !mapBoxRef.current || !selectedItemId) return;

    const rect = mapBoxRef.current.getBoundingClientRect();
    const tapXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const tapYPct = ((e.clientY - rect.top) / rect.height) * 100;

    // Calculate compass degrees relative to Brahmasthan center & North angle
    const dx = (tapXPct - centerPct.x) * rect.width;
    const dy = (tapYPct - centerPct.y) * rect.height;
    const screenDeg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const vastuDeg = ((Math.round(screenDeg - northAngle) % 360) + 360) % 360;

    const evalRes = evaluateTagItem(selectedItemId, vastuDeg);
    setPins((prev) => ({
      ...prev,
      [selectedItemId]: {
        itemId: selectedItemId,
        xPct: tapXPct,
        yPct: tapYPct,
        degrees: vastuDeg,
        directionCode: evalRes.directionCode,
        status: evalRes.status
      }
    }));
  };

  const handleRemovePin = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPins((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  // Compose Annotated Floor Plan + 16-Zone Chakra + Pins onto an offscreen canvas for Report & PDF
  const handleGenerateReport = async () => {
    if (!mapImageUrl) return;
    setIsExporting(true);
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = mapImageUrl;
      });

      const canvas = document.createElement('canvas');
      const targetW = 1000;
      const targetH = Math.round(targetW / (img.width / img.height || imageAspect));
      canvas.width = targetW;
      canvas.height = targetH;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      // 1. Base Floor Plan
      ctx.drawImage(img, 0, 0, targetW, targetH);

      // 2. Draw 16-Zone Vastu Chakra centered on Brahmasthan
      const cx = (centerPct.x / 100) * targetW;
      const cy = (centerPct.y / 100) * targetH;
      const radius = Math.min(targetW, targetH) * 0.44;

      ctx.save();
      ctx.strokeStyle = 'rgba(74, 14, 23, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#DEC07C';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 16; i++) {
        const lineDeg = i * 22.5 - 11.25 + northAngle;
        const rad = ((lineDeg - 90) * Math.PI) / 180;
        ctx.strokeStyle = 'rgba(74, 14, 23, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + radius * Math.cos(rad), cy + radius * Math.sin(rad));
        ctx.stroke();

        const labelDeg = i * 22.5 + northAngle;
        const lRad = ((labelDeg - 90) * Math.PI) / 180;
        const lx = cx + radius * 0.86 * Math.cos(lRad);
        const ly = cy + radius * 0.86 * Math.sin(lRad);

        ctx.fillStyle = ZONES_16[i] === 'N' ? '#DC2626' : '#4A2E16';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ZONES_16[i], lx, ly);
      }
      ctx.restore();

      // 3. Draw Color-Coded Pins
      Object.values(pins).forEach((pin) => {
        const px = (pin.xPct / 100) * targetW;
        const py = (pin.yPct / 100) * targetH;
        const pinColor =
          pin.status === 'balanced' ? '#059669' : pin.status === 'needs_attention' ? '#D97706' : '#DC2626';

        ctx.fillStyle = pinColor;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const meta = modeItems.find((m) => m.id === pin.itemId);
        const label = `${meta ? (isHi ? meta.nameHi : meta.nameEn) : pin.itemId} (${pin.directionCode})`;
        ctx.font = 'bold 12px sans-serif';
        const textW = ctx.measureText(label).width + 12;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillRect(px - textW / 2, py + 13, textW, 18);
        ctx.strokeStyle = pinColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(px - textW / 2, py + 13, textW, 18);

        ctx.fillStyle = '#4A2E16';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, px, py + 22);
      });

      const annotatedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const taggedMap: Partial<Record<TagItemId, number>> = {};
      Object.values(pins).forEach((p) => {
        taggedMap[p.itemId] = p.degrees;
      });
      onGenerateFloorPlanReport(taggedMap, annotatedDataUrl);
    } finally {
      setIsExporting(false);
    }
  };

  const pinCount = Object.keys(pins).length;

  return (
    <div className="space-y-5">
      {/* STEP 1: UPLOAD MAP (JPG / PNG / PDF) */}
      {!mapImageUrl ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleFileUpload(file);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="p-8 sm:p-12 rounded-3xl border-2 border-dashed border-[#4A2E16]/40 dark:border-amber-500/40 bg-[#FFFDF8] dark:bg-[#FAF0D7] text-center space-y-4 cursor-pointer hover:border-[#4A2E16] transition-all shadow-md"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
          />

          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F3E3C3] text-[#4A2E16] flex items-center justify-center shadow-lg">
            <Upload className="w-8 h-8" />
          </div>

          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#4A2E16] dark:text-[#4A2E16]">
            {isLoadingFile
              ? isHi
                ? 'फ्लोर प्लान लोड हो रहा है...'
                : 'Rendering Floor Plan...'
              : isHi
              ? 'अपना फ्लोर प्लान / नक्शा अपलोड करें (JPG, PNG, PDF)'
              : 'Upload Your Floor Plan (JPG, PNG, or PDF)'}
          </h3>

          <p className="text-xs sm:text-sm text-stone-600 dark:text-[#3B2410] max-w-md mx-auto">
            {isHi
              ? 'नक्शा अपलोड करें, ब्रह्मस्थान (केंद्र) व उत्तर दिशा सेट करें, और कमरे/सामान पर टैप करके तुरंत वास्तु ग्रिड रिपोर्ट पाएं।'
              : 'Upload any 2D floor plan image or PDF. Adjust Brahmasthan center, rotate North, and tap rooms directly on the 16-Zone grid.'}
          </p>

          <button
            type="button"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-xs sm:text-sm font-bold shadow-md"
          >
            {isHi ? 'फाइल चुनें (JPG / PNG / PDF)' : 'Choose File (JPG / PNG / PDF)'}
          </button>

          {uploadError && <p className="text-xs text-rose-600 font-bold pt-2">{uploadError}</p>}
        </div>
      ) : (
        <div className="space-y-5">
          {/* STEP 2 CONTROLS: BRAHMASTHAN & NORTH LOCK */}
          <div className="p-4 rounded-2xl bg-[#FFFDF8] dark:bg-[#FAF0D7] border border-[#DEC07C] dark:border-stone-800 shadow-md space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#4A2E16] dark:text-[#4A2E16]">
                <Compass className="w-4 h-4" />
                <span>
                  {isDirectionLocked
                    ? isHi
                      ? '✓ नक्शे की दिशा लॉक्ड — अब नक्शे पर कमरों पर टैप करें'
                      : '✓ Map North Locked — Tap directly on rooms below to pin'
                    : isHi
                    ? 'चरण 2: सुनहरे केंद्र (ब्रह्मस्थान) को खींचें और उत्तर दिशा घुमाएं'
                    : 'Step 2: Drag Golden Center (Brahmasthan) & Rotate North'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsDirectionLocked(!isDirectionLocked)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs ${
                    isDirectionLocked
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D]'
                  }`}
                >
                  {isDirectionLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>
                    {isDirectionLocked
                      ? isHi
                        ? 'दिशा बदलें'
                        : 'Unlock Map'
                      : isHi
                      ? 'नक्शा दिशा लॉक करें'
                      : 'Lock Map Direction'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMapImageUrl(null);
                    setPins({});
                  }}
                  className="p-2 rounded-xl border border-stone-300 dark:border-stone-700 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title={isHi ? 'नया नक्शा चुनें' : 'Upload New Map'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* North Rotation Slider */}
            {!isDirectionLocked && (
              <div className="p-3 rounded-xl bg-[#FDFBF5] dark:bg-[#F3E3C3] border border-[#DEC07C] dark:border-stone-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="flex items-center gap-1.5">
                    <RotateCw className="w-3.5 h-3.5 text-[#4A2E16] dark:text-[#4A2E16]" />
                    <span>{isHi ? 'उत्तर दिशा घुमाएं (0°–360°):' : 'North Rotation (0°–360°):'}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[0, 90, 180, 270].map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => setNorthAngle(deg)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                          northAngle === deg
                            ? 'bg-[#F3E3C3] text-white'
                            : 'bg-white dark:bg-[#FAF0D7] border border-stone-300 dark:border-stone-700'
                        }`}
                      >
                        {deg}°
                      </button>
                    ))}
                    <span className="font-mono text-[#4A2E16] dark:text-[#4A2E16] ml-1">{northAngle}°</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={northAngle}
                  onChange={(e) => setNorthAngle(Number(e.target.value))}
                  className="w-full accent-[#4A2E16] dark:accent-amber-400 cursor-pointer"
                />
              </div>
            )}

            {/* STEP 3 ITEM SELECTOR WHEN LOCKED */}
            {isDirectionLocked && (
              <div className="p-3 rounded-xl bg-[#FDFBF5] dark:bg-[#F3E3C3] border border-[#DEC07C]/40 space-y-2.5">
                {(propertyMode === 'home' || propertyMode === 'office') && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPartTab('part1');
                        const first = modeItems.find((i) =>
                          propertyMode === 'home' ? !HOME_PART2_IDS.has(i.id) : !OFFICE_PART2_IDS.has(i.id)
                        );
                        if (first) setSelectedItemId(first.id);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        partTab === 'part1'
                          ? 'bg-[#F3E3C3] text-[#4A2E16]'
                          : 'bg-white dark:bg-[#FAF0D7] text-stone-600 dark:text-[#3B2410]'
                      }`}
                    >
                      {propertyMode === 'home'
                        ? isHi
                          ? 'भाग 1 — कमरे व बनावट'
                          : 'Part 1 — Rooms & Structure'
                        : isHi
                        ? 'भाग 1 — केबिन व विभाग'
                        : 'Part 1 — Cabins & Depts'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPartTab('part2');
                        const first = modeItems.find((i) =>
                          propertyMode === 'home' ? HOME_PART2_IDS.has(i.id) : OFFICE_PART2_IDS.has(i.id)
                        );
                        if (first) setSelectedItemId(first.id);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        partTab === 'part2'
                          ? 'bg-[#F3E3C3] text-[#4A2E16]'
                          : 'bg-white dark:bg-[#FAF0D7] text-stone-600 dark:text-[#3B2410]'
                      }`}
                    >
                      {propertyMode === 'home'
                        ? isHi
                          ? 'भाग 2 — वस्तुएं व उपकरण'
                          : 'Part 2 — Objects & Appliances'
                        : isHi
                        ? 'भाग 2 — ऑफिस उपकरण'
                        : 'Part 2 — Office Equipment'}
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {filteredItems.map((item) => {
                    const isPinned = Boolean(pins[item.id]);
                    const isSelected = selectedItemId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedItemId(item.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer border transition-all ${
                          isSelected
                            ? 'bg-[#F3E3C3] text-[#4A2E16] border-[#4A2E16] shadow-sm'
                            : isPinned
                            ? 'bg-emerald-50 dark:bg-[#FAF0D7] text-emerald-800 dark:text-[#1B6B50] border-emerald-400'
                            : 'bg-white dark:bg-[#FAF0D7] text-stone-700 dark:text-[#3B2410] border-stone-200 dark:border-stone-700'
                        }`}
                      >
                        {isPinned && <Check className="w-3 h-3 text-emerald-600" />}
                        <span>{isHi ? item.nameHi : item.nameEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* INTERACTIVE FLOOR PLAN CANVAS + 16-ZONE SVG CHAKRA + COLOR-CODED PINS */}
          <div
            ref={mapBoxRef}
            onClick={handleMapTap}
            onPointerMove={(e) => {
              if (isDraggingCenter) {
                updateCenterFromPointer(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setIsDraggingCenter(false)}
            onPointerLeave={() => setIsDraggingCenter(false)}
            className={`relative w-full rounded-2xl overflow-hidden border-2 border-[#4A2E16] dark:border-amber-500/60 bg-white shadow-xl select-none touch-none ${
              isDirectionLocked ? 'cursor-crosshair' : 'cursor-default'
            }`}
            style={{ aspectRatio: `${imageAspect}` }}
          >
            <img
              src={mapImageUrl}
              alt="Uploaded Property Floor Plan"
              className="w-full h-full object-contain pointer-events-none"
            />

            {/* 16-Zone Vastu Chakra & 32-Pada Ring Centered at Brahmasthan */}
            <div
              className="pointer-events-none absolute"
              style={{
                left: `${centerPct.x}%`,
                top: `${centerPct.y}%`,
                width: '88%',
                height: '88%',
                transform: `translate(-50%, -50%) rotate(${northAngle}deg)`
              }}
            >
              <svg viewBox="0 0 240 240" className="w-full h-full">
                <circle cx="120" cy="120" r="114" fill="rgba(250, 246, 240, 0.14)" stroke="#4A2E16" strokeWidth="1.8" />
                <circle cx="120" cy="120" r="102" fill="none" stroke="rgba(212, 175, 55, 0.6)" strokeWidth="1" strokeDasharray="2 2" />
                <circle cx="120" cy="120" r="56" fill="none" stroke="rgba(74, 14, 23, 0.35)" strokeWidth="1" strokeDasharray="3 3" />

                {/* 32 Entrance Pada Ticks */}
                {Array.from({ length: 32 }).map((_, i) => {
                  const rad = ((i * 11.25 - 90) * Math.PI) / 180;
                  return (
                    <line
                      key={`pada-${i}`}
                      x1={120 + 102 * Math.cos(rad)}
                      y1={120 + 102 * Math.sin(rad)}
                      x2={120 + 114 * Math.cos(rad)}
                      y2={120 + 114 * Math.sin(rad)}
                      stroke="rgba(74, 14, 23, 0.45)"
                      strokeWidth="0.8"
                    />
                  );
                })}

                {/* 16 Zone Sectors & Labels */}
                {ZONES_16.map((z, idx) => {
                  const angleDeg = idx * 22.5 - 11.25;
                  const rad = ((angleDeg - 90) * Math.PI) / 180;
                  const labelRad = ((idx * 22.5 - 90) * Math.PI) / 180;

                  return (
                    <g key={z}>
                      <line
                        x1="120"
                        y1="120"
                        x2={120 + 114 * Math.cos(rad)}
                        y2={120 + 114 * Math.sin(rad)}
                        stroke="rgba(74, 14, 23, 0.45)"
                        strokeWidth="1"
                      />
                      <text
                        x={120 + 88 * Math.cos(labelRad)}
                        y={120 + 88 * Math.sin(labelRad)}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={z === 'N' ? '#DC2626' : '#4A2E16'}
                        fontSize={z.length === 1 ? '9' : '6.5'}
                        fontWeight="bold"
                      >
                        {z}
                      </text>
                    </g>
                  );
                })}

                <polygon points="120,2 115,14 125,14" fill="#DC2626" />
              </svg>
            </div>

            {/* Draggable Brahmasthan Handle */}
            {!isDirectionLocked && (
              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setIsDraggingCenter(true);
                }}
                style={{ left: `${centerPct.x}%`, top: `${centerPct.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#F3E3C3] border-2 border-[#DEC07C] text-[#4A2E16] flex items-center justify-center shadow-lg cursor-grab active:cursor-grabbing"
                title={isHi ? 'ब्रह्मस्थान (केंद्र) खींचें' : 'Drag Brahmasthan Center'}
              >
                <Move className="w-4 h-4" />
              </div>
            )}

            {/* Color-Coded Pinned Rooms & Objects */}
            {Object.values(pins).map((pin) => {
              const meta = modeItems.find((m) => m.id === pin.itemId);
              const isEntrance = Boolean((meta as any)?.isEntrance || pin.itemId === 'entrance' || pin.itemId === 'office_entrance');
              const pada = isEntrance ? get32EntrancePada(pin.degrees) : null;
              const badgeColor =
                pin.status === 'balanced'
                  ? 'bg-emerald-600 border-emerald-200'
                  : pin.status === 'needs_attention'
                  ? 'bg-amber-600 border-amber-200'
                  : 'bg-rose-600 border-rose-200';

              return (
                <div
                  key={pin.itemId}
                  style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center"
                >
                  <div
                    className={`px-2 py-0.5 rounded-full border text-white text-[10px] font-bold shadow-md flex items-center gap-1 whitespace-nowrap ${badgeColor}`}
                  >
                    <span>
                      {meta ? (isHi ? meta.nameHi : meta.nameEn) : pin.itemId} • {pin.directionCode}
                      {pada ? ` (${pada.code})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleRemovePin(pin.itemId, e)}
                      className="hover:opacity-75 cursor-pointer"
                      aria-label="Remove pin"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Generate Floor Plan Vastu Report CTA */}
          <button
            type="button"
            onClick={handleGenerateReport}
            disabled={pinCount === 0 || isExporting}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] font-bold text-base shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <FileBarChart2 className="w-5 h-5 text-[#4A2E16]" />
            <span>
              {isExporting
                ? isHi
                  ? 'फ्लोर प्लान रिपोर्ट बन रही है...'
                  : 'Preparing Annotated Report...'
                : isHi
                ? `फ्लोर प्लान वास्तु रिपोर्ट बनाएं (${pinCount} पिन)`
                : `Generate Floor Plan Vastu Report (${pinCount} Pinned)`}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
