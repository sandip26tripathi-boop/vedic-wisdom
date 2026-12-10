import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Crosshair,
  Flag,
  Footprints,
  Globe,
  Home,
  Layers,
  Lock,
  MapPin,
  Minus,
  Navigation,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Target,
  Trash2,
  Undo2
} from 'lucide-react';
import { Language } from '../../types';
import { get16Direction, get32EntrancePada } from '../../data/comprehensiveVastuEngine';
import {
  LatLngPoint,
  computeGeoDistanceMeters,
  computePathLengthMeters,
  computePolygonBrahmasthan,
  normalizeAngle,
  projectGeoPoint,
  shortestAngleDelta,
  simplifyGeoTrace
} from '../../utils/compassMath';

export interface SatelliteTrueNorthSyncPayload {
  trueNorthBearing: number;
  magneticOffsetDeg: number;
  brahmasthan: LatLngPoint | null;
  cornerCount: number;
  areaSqFt: number;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface SatelliteCompassOverlayProps {
  currentLang: Language;
  initialAngle?: number;
  liveRawCompassHeading?: number | null;
  isLiveCompassActive?: boolean;
  onSyncTrueNorth?: (payload: SatelliteTrueNorthSyncPayload) => void;
  onLockTrueNorth: (angle: number, payload?: SatelliteTrueNorthSyncPayload) => void;
}

const ZONES_16 = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW'
];

const MAX_GPS_ACCURACY_METERS = 15;
const MIN_WALK_STEP_METERS = 2.0;

export const SatelliteCompassOverlay: React.FC<SatelliteCompassOverlayProps> = ({
  currentLang,
  initialAngle = 0,
  liveRawCompassHeading = null,
  isLiveCompassActive = false,
  onSyncTrueNorth,
  onLockTrueNorth
}) => {
  const isHi = currentLang === 'hi';
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const buildingPinLayerRef = useRef<L.LayerGroup | null>(null);
  const polygonLayerRef = useRef<L.LayerGroup | null>(null);
  const gridLayerRef = useRef<L.LayerGroup | null>(null);
  const walkLayerRef = useRef<L.LayerGroup | null>(null);

  // Boundary Capture Mode: 'tap' (Tap/Drag Roof Corners on Satellite) | 'walk' (Walk Plot Boundary GPS Trace)
  const [captureMode, setCaptureMode] = useState<'tap' | 'walk'>('tap');
  const [isCornerPickMode, setIsCornerPickMode] = useState<boolean>(true);
  const isCornerPickModeRef = useRef<boolean>(true);
  const captureModeRef = useRef<'tap' | 'walk'>('tap');

  // Global Geocoding & Draggable Building Pinpoint State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [buildingPin, setBuildingPin] = useState<LatLngPoint | null>(null);
  const [buildingLabel, setBuildingLabel] = useState<string>('');
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Closed Boundary Polygon Corners (populated either by Tap-to-Mark or Walk-the-Perimeter finish)
  const [corners, setCorners] = useState<LatLngPoint[]>([]);

  // Walk-the-Perimeter GPS Trace State
  const [isWalkingBoundary, setIsWalkingBoundary] = useState<boolean>(false);
  const [walkTracePoints, setWalkTracePoints] = useState<LatLngPoint[]>([]);
  const [walkPinnedCorners, setWalkPinnedCorners] = useState<LatLngPoint[]>([]);
  const [liveGpsPos, setLiveGpsPos] = useState<LatLngPoint | null>(null);
  const [liveGpsAccuracyM, setLiveGpsAccuracyM] = useState<number | null>(null);
  const [filteredJumpCount, setFilteredJumpCount] = useState<number>(0);
  const [walkErrorMsg, setWalkErrorMsg] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const lastAcceptedWalkPtRef = useRef<{ point: LatLngPoint; timestamp: number } | null>(null);
  const latestValidGpsRef = useRef<{ point: LatLngPoint; accuracy: number } | null>(null);

  // True North Grid & Bearing Controls
  const [targetBearing, setTargetBearing] = useState<number>(Math.round(normalizeAngle(initialAngle)));
  const [show16Zones, setShow16Zones] = useState<boolean>(true);
  const [show32Padas, setShow32Padas] = useState<boolean>(true);
  const [mapLayerType, setMapLayerType] = useState<'satellite' | 'street'>('satellite');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [syncConfirmedMsg, setSyncConfirmedMsg] = useState<string | null>(null);

  useEffect(() => {
    isCornerPickModeRef.current = isCornerPickMode;
  }, [isCornerPickMode]);

  useEffect(() => {
    captureModeRef.current = captureMode;
  }, [captureMode]);

  const stopGpsWatch = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsWalkingBoundary(false);
  }, []);

  // Ensure GPS watchPosition is always cleaned up on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  const metrics = useMemo(() => computePolygonBrahmasthan(corners), [corners]);
  const hasBrahmasthan = corners.length >= 3 && metrics.isValidPolygon;

  const walkedPerimeterMeters = useMemo(() => {
    const pts = walkTracePoints.length >= 2 ? walkTracePoints : walkPinnedCorners;
    return computePathLengthMeters(pts, false);
  }, [walkTracePoints, walkPinnedCorners]);

  const targetDir = useMemo(() => get16Direction(targetBearing), [targetBearing]);
  const targetPada = useMemo(() => get32EntrancePada(targetBearing), [targetBearing]);

  // Initialize Leaflet Worldwide Satellite Map (Esri World Imagery + OSM Fallback)
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [23.2599, 77.4126],
      zoom: 19,
      maxZoom: 21,
      zoomControl: true,
      attributionControl: false
    });

    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 21, maxNativeZoom: 19 }
    ).addTo(map);

    const walkGroup = L.layerGroup().addTo(map);
    const polyGroup = L.layerGroup().addTo(map);
    const gridGroup = L.layerGroup().addTo(map);
    const pinGroup = L.layerGroup().addTo(map);

    map.on('click', (ev: L.LeafletMouseEvent) => {
      if (captureModeRef.current !== 'tap' || !isCornerPickModeRef.current) return;
      const { lat, lng } = ev.latlng;
      setCorners((prev) => [...prev, { lat, lng }]);
      setSyncConfirmedMsg(null);
    });

    mapInstanceRef.current = map;
    tileLayerRef.current = satLayer;
    walkLayerRef.current = walkGroup;
    polygonLayerRef.current = polyGroup;
    gridLayerRef.current = gridGroup;
    buildingPinLayerRef.current = pinGroup;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      walkLayerRef.current = null;
      polygonLayerRef.current = null;
      gridLayerRef.current = null;
      buildingPinLayerRef.current = null;
    };
  }, []);

  // Switch between Esri World Imagery (Satellite) & OpenStreetMap (Street)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const url =
      mapLayerType === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    tileLayerRef.current = L.tileLayer(url, {
      maxZoom: 21,
      maxNativeZoom: 19
    }).addTo(map);
  }, [mapLayerType]);

  // Render Draggable Building Pinpoint Marker (Worldwide Roof Lock)
  useEffect(() => {
    const pinGroup = buildingPinLayerRef.current;
    if (!pinGroup) return;
    pinGroup.clearLayers();

    if (!buildingPin) return;

    const pinIcon = L.divIcon({
      className: 'vastu-building-pinpoint',
      html: `<div style="display:flex;flex-direction:column;align-items:center;cursor:grab;">
        <div style="padding:2px 7px;border-radius:9999px;background:#4A2E16;color:#FAF0D7;border:1.5px solid #E5B95C;font-size:9px;font-weight:800;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.45);margin-bottom:2px;">
          ${isHi ? 'भवन पिन (खींचें)' : 'Building Pin (Drag)'}
        </div>
        <div style="width:20px;height:20px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:linear-gradient(135deg,#E5B95C,#B88628);border:2px solid #4A2E16;box-shadow:0 3px 8px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;">
          <div style="width:6px;height:6px;border-radius:9999px;background:#4A2E16;transform:rotate(45deg);"></div>
        </div>
      </div>`,
      iconSize: [110, 44],
      iconAnchor: [55, 42]
    });

    const marker = L.marker([buildingPin.lat, buildingPin.lng], {
      icon: pinIcon,
      draggable: true,
      zIndexOffset: 500
    }).addTo(pinGroup);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      setBuildingPin({ lat: pos.lat, lng: pos.lng });
      setStatusMsg(
        isHi
          ? `भवन पिन छत पर लॉक हुआ (${pos.lat.toFixed(5)}°, ${pos.lng.toFixed(5)}°)। अब बाहरी 4+ कोनों पर टैप करें।`
          : `Building pinpoint locked on roof (${pos.lat.toFixed(5)}°, ${pos.lng.toFixed(5)}°). Tap 4+ outer roof corners around it.`
      );
    });
  }, [buildingPin, isHi]);

  // Render Live Walk-the-Perimeter GPS Trace Polyline, Pinned Walk Corners, & Accuracy Halo
  useEffect(() => {
    const walkGroup = walkLayerRef.current;
    if (!walkGroup) return;
    walkGroup.clearLayers();

    // Live walked path polyline
    if (walkTracePoints.length >= 2) {
      L.polyline(
        walkTracePoints.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#10B981',
          weight: 4,
          opacity: 0.95
        }
      ).addTo(walkGroup);

      // Dashed closing preview line back to start
      if (walkTracePoints.length >= 3) {
        const first = walkTracePoints[0];
        const last = walkTracePoints[walkTracePoints.length - 1];
        L.polyline(
          [
            [last.lat, last.lng],
            [first.lat, first.lng]
          ],
          {
            color: '#E5B95C',
            weight: 2.5,
            dashArray: '6 5',
            opacity: 0.9
          }
        ).addTo(walkGroup);
      }
    }

    // Manually pinned corner vertices during GPS walk
    if (walkPinnedCorners.length >= 2) {
      L.polyline(
        walkPinnedCorners.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#D4A23E',
          weight: 2.5,
          dashArray: '4 4'
        }
      ).addTo(walkGroup);
    }

    walkPinnedCorners.forEach((pt, idx) => {
      const wIcon = L.divIcon({
        className: 'vastu-walk-corner-pin',
        html: `<div style="width:22px;height:22px;border-radius:9999px;background:#059669;color:#FFFFFF;border:2px solid #ECFDF5;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.45);">W${idx + 1}</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      L.marker([pt.lat, pt.lng], { icon: wIcon, interactive: false }).addTo(walkGroup);
    });

    // Live GPS dot + accuracy circle
    if (liveGpsPos) {
      if (liveGpsAccuracyM !== null && liveGpsAccuracyM > 0) {
        const isGood = liveGpsAccuracyM <= MAX_GPS_ACCURACY_METERS;
        L.circle([liveGpsPos.lat, liveGpsPos.lng], {
          radius: Math.min(liveGpsAccuracyM, 60),
          color: isGood ? '#10B981' : '#EF4444',
          weight: 1.5,
          fillColor: isGood ? '#10B981' : '#EF4444',
          fillOpacity: 0.14,
          interactive: false
        }).addTo(walkGroup);
      }

      L.circleMarker([liveGpsPos.lat, liveGpsPos.lng], {
        radius: 6.5,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: isWalkingBoundary ? '#10B981' : '#2563EB',
        fillOpacity: 1,
        interactive: false
      }).addTo(walkGroup);
    }
  }, [walkTracePoints, walkPinnedCorners, liveGpsPos, liveGpsAccuracyM, isWalkingBoundary]);

  // Render Closed Rooftop Polygon, Draggable Corner Markers, and Automatic Brahmasthan Centroid Pin
  useEffect(() => {
    const polyGroup = polygonLayerRef.current;
    if (!polyGroup) return;
    polyGroup.clearLayers();

    if (corners.length === 0) return;

    const latLngs: [number, number][] = corners.map((c) => [c.lat, c.lng]);

    if (corners.length >= 3) {
      L.polygon(latLngs, {
        color: '#D4A23E',
        weight: 2.5,
        fillColor: '#E5B95C',
        fillOpacity: 0.22
      }).addTo(polyGroup);
    } else if (corners.length === 2) {
      L.polyline(latLngs, {
        color: '#D4A23E',
        weight: 2.5,
        dashArray: '5 4'
      }).addTo(polyGroup);
    }

    // Highlight front edge C1 -> C2
    if (corners.length >= 2) {
      L.polyline(
        [
          [corners[0].lat, corners[0].lng],
          [corners[1].lat, corners[1].lng]
        ],
        {
          color: '#DC2626',
          weight: 3.5,
          opacity: 0.9
        }
      ).addTo(polyGroup);
    }

    // Draggable numbered corner markers (C1, C2, C3, C4...)
    corners.forEach((corner, index) => {
      const icon = L.divIcon({
        className: 'vastu-corner-pin',
        html: `<div style="width:22px;height:22px;border-radius:9999px;background:#4A2E16;color:#FAF0D7;border:2px solid #E5B95C;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.45);cursor:grab;">C${index + 1}</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });

      const marker = L.marker([corner.lat, corner.lng], {
        icon,
        draggable: true
      }).addTo(polyGroup);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setCorners((prev) =>
          prev.map((item, idx) => (idx === index ? { lat: pos.lat, lng: pos.lng } : item))
        );
      });
    });

    // Automatic Geometric Brahmasthan Centroid Pin
    if (hasBrahmasthan) {
      const bIcon = L.divIcon({
        className: 'vastu-brahmasthan-pin',
        html: `<div style="display:flex;flex-direction:column;align-items:center;pointer-events:none;">
          <div style="width:16px;height:16px;border-radius:9999px;background:#DC2626;border:3px solid #FAF0D7;box-shadow:0 0 0 3px rgba(212,162,62,0.88),0 2px 8px rgba(0,0,0,0.6);"></div>
          <div style="margin-top:3px;padding:1px 6px;border-radius:9999px;background:rgba(74,46,22,0.94);color:#FAF0D7;border:1px solid #E5B95C;font-size:9px;font-weight:800;white-space:nowrap;letter-spacing:0.03em;">
            ${isHi ? 'ब्रह्मस्थान (केंद्र)' : 'BRAHMASTHAN'}
          </div>
        </div>`,
        iconSize: [96, 36],
        iconAnchor: [48, 8]
      });

      L.marker([metrics.centroid.lat, metrics.centroid.lng], {
        icon: bIcon,
        interactive: false
      }).addTo(polyGroup);
    }
  }, [corners, hasBrahmasthan, metrics.centroid.lat, metrics.centroid.lng, isHi]);

  // Render True-North 16 Vedic Zones & 32-Pada Vastu Mandala Grid Anchored Strictly on Brahmasthan Centroid
  useEffect(() => {
    const gridGroup = gridLayerRef.current;
    if (!gridGroup) return;
    gridGroup.clearLayers();

    if (!hasBrahmasthan) return;

    const origin = metrics.centroid;
    const outerR = metrics.radiusMeters;
    const innerR = outerR * 0.25;
    const midR = outerR * 0.78;

    L.circle([origin.lat, origin.lng], {
      radius: outerR,
      color: '#E5B95C',
      weight: 2,
      fillColor: '#4A2E16',
      fillOpacity: 0.08,
      interactive: false
    }).addTo(gridGroup);

    L.circle([origin.lat, origin.lng], {
      radius: midR,
      color: 'rgba(250, 240, 215, 0.75)',
      weight: 1,
      dashArray: '4 4',
      fill: false,
      interactive: false
    }).addTo(gridGroup);

    L.circle([origin.lat, origin.lng], {
      radius: innerR,
      color: '#E5B95C',
      weight: 1.5,
      fillColor: '#E5B95C',
      fillOpacity: 0.16,
      interactive: false
    }).addTo(gridGroup);

    // 16 Vedic Zones (Strictly True North: 0° = N)
    if (show16Zones) {
      ZONES_16.forEach((zoneCode, idx) => {
        const boundaryDeg = normalizeAngle(idx * 22.5 - 11.25);
        const endPt = projectGeoPoint(origin, boundaryDeg, outerR);
        L.polyline(
          [
            [origin.lat, origin.lng],
            [endPt.lat, endPt.lng]
          ],
          {
            color:
              zoneCode === 'N' || zoneCode === 'E' || zoneCode === 'S' || zoneCode === 'W'
                ? 'rgba(254, 240, 138, 0.88)'
                : 'rgba(255, 255, 255, 0.55)',
            weight: zoneCode.length === 1 ? 1.4 : 0.9,
            interactive: false
          }
        ).addTo(gridGroup);

        const labelPt = projectGeoPoint(origin, idx * 22.5, outerR * 0.62);
        const isNorth = zoneCode === 'N';
        const isCardinal = zoneCode.length === 1;
        const zoneIcon = L.divIcon({
          className: 'vastu-zone16-label',
          html: `<div style="padding:1px 4px;border-radius:6px;background:${
            isNorth ? 'rgba(220,38,38,0.92)' : 'rgba(74,46,22,0.82)'
          };color:${isNorth ? '#FFFFFF' : isCardinal ? '#FDE047' : '#FAF0D7'};font-size:${
            isCardinal ? '10px' : '8px'
          };font-weight:800;border:1px solid rgba(229,185,92,0.65);line-height:1.1;text-align:center;pointer-events:none;white-space:nowrap;">${zoneCode}</div>`,
          iconSize: [28, 16],
          iconAnchor: [14, 8]
        });
        L.marker([labelPt.lat, labelPt.lng], {
          icon: zoneIcon,
          interactive: false
        }).addTo(gridGroup);
      });
    }

    // 32-Pada Main Entrance Outer Ring (11.25° steps from 0° True North)
    if (show32Padas) {
      for (let i = 0; i < 32; i++) {
        const sepDeg = i * 11.25;
        const pInner = projectGeoPoint(origin, sepDeg, midR);
        const pOuter = projectGeoPoint(origin, sepDeg, outerR);
        L.polyline(
          [
            [pInner.lat, pInner.lng],
            [pOuter.lat, pOuter.lng]
          ],
          {
            color: 'rgba(229, 185, 92, 0.72)',
            weight: 0.9,
            interactive: false
          }
        ).addTo(gridGroup);

        const midDeg = sepDeg + 5.625;
        const pada = get32EntrancePada(midDeg);
        const pLabel = projectGeoPoint(origin, midDeg, outerR * 0.9);
        const isBeneficial = pada.isBeneficial;
        const padaIcon = L.divIcon({
          className: 'vastu-pada32-label',
          html: `<div style="padding:0px 3px;border-radius:4px;background:${
            isBeneficial ? 'rgba(16,185,129,0.92)' : 'rgba(59,36,16,0.78)'
          };color:${isBeneficial ? '#FFFFFF' : '#FDE68A'};font-size:7.5px;font-weight:800;line-height:1.2;text-align:center;pointer-events:none;white-space:nowrap;">${pada.code}</div>`,
          iconSize: [20, 12],
          iconAnchor: [10, 6]
        });
        L.marker([pLabel.lat, pLabel.lng], {
          icon: padaIcon,
          interactive: false
        }).addTo(gridGroup);
      }
    }

    // True North Reference Ray (Fixed 0° Geographic North)
    const northTip = projectGeoPoint(origin, 0, outerR * 1.12);
    L.polyline(
      [
        [origin.lat, origin.lng],
        [northTip.lat, northTip.lng]
      ],
      {
        color: '#EF4444',
        weight: 2.2,
        dashArray: '4 3',
        interactive: false
      }
    ).addTo(gridGroup);

    // Target Entrance / Reference Wall True North Bearing Ray
    const bearingTip = projectGeoPoint(origin, targetBearing, outerR * 1.08);
    L.polyline(
      [
        [origin.lat, origin.lng],
        [bearingTip.lat, bearingTip.lng]
      ],
      {
        color: '#10B981',
        weight: 3.5,
        opacity: 0.95,
        interactive: false
      }
    ).addTo(gridGroup);

    const bearingBadge = L.divIcon({
      className: 'vastu-bearing-tip',
      html: `<div style="padding:2px 6px;border-radius:9999px;background:#059669;color:#FFFFFF;border:1.5px solid #ECFDF5;font-size:9px;font-weight:800;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.45);pointer-events:none;">${Math.round(targetBearing)}° ${targetDir.code}</div>`,
      iconSize: [58, 18],
      iconAnchor: [29, 9]
    });
    L.marker([bearingTip.lat, bearingTip.lng], {
      icon: bearingBadge,
      interactive: false
    }).addTo(gridGroup);
  }, [hasBrahmasthan, metrics.centroid, metrics.radiusMeters, show16Zones, show32Padas, targetBearing, targetDir.code]);

  // Select a global Nominatim search match -> High-zoom rooftop view + draggable building pinpoint
  const handleSelectSearchResult = (item: NominatimResult) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    setBuildingPin({ lat, lng });
    setBuildingLabel(item.display_name);
    setSearchResults([]);
    setSearchQuery(item.display_name);
    mapInstanceRef.current?.setView([lat, lng], 20, { animate: true });
    setStatusMsg(
      isHi
        ? 'सैटेलाइट व्यू ज़ूम हो गया! भवन पिन को अपनी exact छत पर खींचें, फिर 4+ बाहरी कोनों पर टैप करें।'
        : 'Zoomed to satellite rooftop! Drag the Building Pin onto your exact roof, then tap 4+ outer corners.'
    );
  };

  // Global Worldwide Address / Place Search via Nominatim OpenStreetMap (Free, No Paid Key)
  const handleSearchAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    try {
      setIsSearching(true);
      setStatusMsg(isHi ? 'विश्वव्यापी पता खोजा जा रहा है...' : 'Searching worldwide address...');
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`
      );
      const data: NominatimResult[] = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        if (data.length === 1) {
          handleSelectSearchResult(data[0]);
        } else {
          setSearchResults(data);
          // Fly immediately to top match while offering dropdown to refine
          const topLat = parseFloat(data[0].lat);
          const topLng = parseFloat(data[0].lon);
          if (Number.isFinite(topLat) && Number.isFinite(topLng)) {
            setBuildingPin({ lat: topLat, lng: topLng });
            setBuildingLabel(data[0].display_name);
            mapInstanceRef.current?.setView([topLat, topLng], 19, { animate: true });
          }
          setStatusMsg(
            isHi
              ? `${data.length} स्थान मिले — नीचे से सटीक पता चुनें या भवन पिन को अपनी छत पर खींचें।`
              : `Found ${data.length} matches — select your exact address below or drag the Building Pin onto your roof.`
          );
        }
      } else {
        setSearchResults([]);
        setStatusMsg(
          isHi
            ? 'स्थान नहीं मिला। कृपया शहर, पोस्टल कोड या नजदीकी लैंडमार्क डालें।'
            : 'Location not found. Try street, city, postal code, or a nearby landmark.'
        );
      }
    } catch {
      setStatusMsg(isHi ? 'मैप खोज में नेटवर्क त्रुटि।' : 'Unable to reach global geocoder right now.');
    } finally {
      setIsSearching(false);
    }
  };

  // Use My Exact GPS Location -> High-Zoom Rooftop Lock + Draggable Pinpoint
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setStatusMsg(isHi ? 'GPS लोकेशन समर्थित नहीं है।' : 'Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setStatusMsg(isHi ? 'सटीक GPS लोकेशन प्राप्त की जा रही है...' : 'Acquiring high-accuracy GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const pt: LatLngPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const acc = pos.coords.accuracy;
        setLiveGpsPos(pt);
        setLiveGpsAccuracyM(acc);
        setBuildingPin(pt);
        setBuildingLabel(
          isHi
            ? `मेरा सटीक GPS (±${Math.round(acc)}m)`
            : `My Exact GPS Location (±${Math.round(acc)}m)`
        );
        mapInstanceRef.current?.setView([pt.lat, pt.lng], 20, { animate: true });
        setStatusMsg(
          isHi
            ? `सटीक GPS मिला (±${Math.round(acc)}m)! अब भवन पिन को छत के ऊपर रखें और 4+ बाहरी कोनों पर टैप करें — या "प्लॉट सीमा पैदल ट्रेस करें" चुनें।`
            : `Exact GPS acquired (±${Math.round(acc)}m)! Fine-tune the Building Pin on your roof, then tap 4+ roof corners — or switch to Walk Plot Boundary.`
        );
      },
      () => {
        setIsLocating(false);
        setStatusMsg(
          isHi
            ? 'GPS अनुमति नहीं मिली। कृपया ऊपर अपना वैश्विक पता/शहर खोजें।'
            : 'GPS permission denied. Please search your worldwide address or postal code above.'
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  // Optional 1-Tap Helper: Place a 4-Corner Draggable Starter Box Around the Building Pinpoint
  const handleDropStarterRoofBox = () => {
    const center = buildingPin || (mapInstanceRef.current ? {
      lat: mapInstanceRef.current.getCenter().lat,
      lng: mapInstanceRef.current.getCenter().lng
    } : null);
    if (!center) return;

    const halfSize = 7; // ~14m x 14m starter footprint (easy to drag corners to exact roof edges)
    const c1 = projectGeoPoint(projectGeoPoint(center, 0, halfSize), 270, halfSize); // NW
    const c2 = projectGeoPoint(projectGeoPoint(center, 0, halfSize), 90, halfSize); // NE
    const c3 = projectGeoPoint(projectGeoPoint(center, 180, halfSize), 90, halfSize); // SE
    const c4 = projectGeoPoint(projectGeoPoint(center, 180, halfSize), 270, halfSize); // SW
    setCorners([c1, c2, c3, c4]);
    setSyncConfirmedMsg(null);
    mapInstanceRef.current?.setView([center.lat, center.lng], 20, { animate: true });
    setStatusMsg(
      isHi
        ? '4 कोने (C1–C4) छत पर रख दिए गए हैं — उन्हें खींचकर अपनी दीवारों के ठीक कोनों पर सेट करें।'
        : '4 draggable roof corners (C1–C4) placed around your Building Pin — drag each corner onto your exact rooftop edges.'
    );
  };

  // =========================================================================
  // WALK-THE-PERIMETER GPS BOUNDARY CAPTURE (watchPosition + >15m Noise Filter)
  // =========================================================================
  const handleStartWalkBoundary = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setWalkErrorMsg(
        isHi
          ? 'इस डिवाइस/ब्राउज़र में लाइव GPS ट्रैकिंग उपलब्ध नहीं है।'
          : 'Live GPS tracking is not supported on this device or browser.'
      );
      return;
    }

    stopGpsWatch();
    setCaptureMode('walk');
    setWalkErrorMsg(null);
    setSyncConfirmedMsg(null);
    setWalkTracePoints([]);
    setWalkPinnedCorners([]);
    setFilteredJumpCount(0);
    lastAcceptedWalkPtRef.current = null;
    latestValidGpsRef.current = null;
    setIsWalkingBoundary(true);

    setStatusMsg(
      isHi
        ? 'सीमा ट्रेसिंग शुरू! अपने प्लॉट/घर की बाहरी सीमा के चारों ओर धीरे-धीरे चलें। हर कोने पर "कोना पिन करें" दबाएं या सीधे चारों ओर चलकर समाप्त करें।'
        : 'Boundary trace started! Walk slowly around the outer perimeter of your plot/house. Tap "Add Corner Point" at corners or walk the full perimeter and finish.'
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const pt: LatLngPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const accuracy = pos.coords.accuracy;
        const now = pos.timestamp || Date.now();

        setLiveGpsPos(pt);
        setLiveGpsAccuracyM(accuracy);

        // Strict Noise Filter: discard noisy GPS fixes with > 15m inaccuracy
        if (!Number.isFinite(accuracy) || accuracy > MAX_GPS_ACCURACY_METERS) {
          setFilteredJumpCount((c) => c + 1);
          return;
        }

        latestValidGpsRef.current = { point: pt, accuracy };
        setWalkErrorMsg(null);

        const prevRecord = lastAcceptedWalkPtRef.current;
        if (!prevRecord) {
          lastAcceptedWalkPtRef.current = { point: pt, timestamp: now };
          setWalkTracePoints([pt]);
          mapInstanceRef.current?.setView([pt.lat, pt.lng], 20, { animate: true });
          return;
        }

        const distM = computeGeoDistanceMeters(prevRecord.point, pt);
        const dtSec = Math.max(0.2, (now - prevRecord.timestamp) / 1000);

        // Reject impossible multipath GPS teleport spikes (> 35m in < 2s or > 18 m/s sprint)
        if (distM > 35 && dtSec < 2.5) {
          setFilteredJumpCount((c) => c + 1);
          return;
        }

        if (distM >= MIN_WALK_STEP_METERS) {
          lastAcceptedWalkPtRef.current = { point: pt, timestamp: now };
          setWalkTracePoints((prev) => [...prev, pt]);
          mapInstanceRef.current?.panTo([pt.lat, pt.lng], { animate: true });
        }
      },
      (err) => {
        setWalkErrorMsg(
          err.code === 1
            ? isHi
              ? 'GPS अनुमति अस्वीकृत हुई। कृपया लोकेशन एक्सेस चालू करें।'
              : 'GPS permission denied. Please enable High-Accuracy Location access.'
            : isHi
            ? 'GPS सिग्नल कमजोर है — कृपया खुले आसमान के नीचे खड़े हों और पुनः प्रयास करें।'
            : 'Weak GPS signal — step outdoors with a clear sky view for accurate boundary tracing.'
        );
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000
      }
    );
  };

  const handleAddManualWalkCorner = () => {
    setWalkErrorMsg(null);

    const valid = latestValidGpsRef.current;
    if (valid && valid.accuracy <= MAX_GPS_ACCURACY_METERS) {
      setWalkPinnedCorners((prev) => [...prev, valid.point]);
      setWalkTracePoints((prev) => {
        if (prev.length === 0) return [valid.point];
        const last = prev[prev.length - 1];
        return computeGeoDistanceMeters(last, valid.point) >= 0.8 ? [...prev, valid.point] : prev;
      });
      mapInstanceRef.current?.panTo([valid.point.lat, valid.point.lng], { animate: true });
      return;
    }

    // Fallback: request a fresh single high-accuracy fix right now
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setWalkErrorMsg(isHi ? 'GPS समर्थित नहीं है।' : 'GPS is not supported.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt: LatLngPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const acc = pos.coords.accuracy;
        setLiveGpsPos(pt);
        setLiveGpsAccuracyM(acc);

        if (acc > MAX_GPS_ACCURACY_METERS) {
          setFilteredJumpCount((c) => c + 1);
          setWalkErrorMsg(
            isHi
              ? `वर्तमान GPS त्रुटि ±${Math.round(acc)}m है (>15m सीमा)। कुछ सेकंड रुककर सटीक सिग्नल आने पर पुनः दबाएं।`
              : `Current GPS inaccuracy is ±${Math.round(acc)}m (>15m filter). Pause 3 seconds outdoors and tap Add Corner Point again.`
          );
          return;
        }

        latestValidGpsRef.current = { point: pt, accuracy: acc };
        setWalkPinnedCorners((prev) => [...prev, pt]);
        setWalkTracePoints((prev) => [...prev, pt]);
        mapInstanceRef.current?.panTo([pt.lat, pt.lng], { animate: true });
      },
      () => {
        setWalkErrorMsg(
          isHi
            ? 'कोना रिकॉर्ड करने के लिए GPS सिग्नल नहीं मिला।'
            : 'Unable to capture GPS corner fix right now.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleFinishWalkAndCalculateBrahmasthan = () => {
    stopGpsWatch();

    let finalPolygon: LatLngPoint[] = [];
    if (walkPinnedCorners.length >= 3) {
      finalPolygon = [...walkPinnedCorners];
    } else if (walkTracePoints.length >= 3) {
      finalPolygon = simplifyGeoTrace(walkTracePoints, 1.5);
    } else if (walkPinnedCorners.length + walkTracePoints.length >= 3) {
      const merged = [...walkPinnedCorners, ...walkTracePoints];
      finalPolygon = simplifyGeoTrace(merged, 1.2);
    }

    if (finalPolygon.length < 3) {
      setWalkErrorMsg(
        isHi
          ? 'कम से कम 3 सटीक कोने (≤15m त्रुटि) आवश्यक हैं। कृपया प्लॉट के चारों ओर थोड़ा और चलें या "कोना पिन करें" दबाएं।'
          : 'At least 3 valid boundary points (≤15m accuracy) are needed to close the polygon and compute the Brahmasthan.'
      );
      return;
    }

    const computed = computePolygonBrahmasthan(finalPolygon);
    if (!computed.isValidPolygon) {
      setWalkErrorMsg(
        isHi
          ? 'रिकॉर्ड किए गए बिंदु एक सीधी रेखा में हैं। कृपया प्लॉट के चारों कोनों को कवर करें।'
          : 'Recorded points form a narrow line. Please walk around at least 3 distinct corners of the property.'
      );
      return;
    }

    setCorners(finalPolygon);
    setBuildingPin(computed.centroid);
    setWalkTracePoints([]);
    setWalkPinnedCorners([]);
    setWalkErrorMsg(null);
    setSyncConfirmedMsg(null);
    setTargetBearing(Math.round(normalizeAngle(computed.frontOutwardBearingDeg)));

    const map = mapInstanceRef.current;
    if (map) {
      const bounds = L.latLngBounds(finalPolygon.map((c) => [c.lat, c.lng] as [number, number]));
      map.fitBounds(bounds.pad(0.45), { maxZoom: 20 });
    }

    setStatusMsg(
      isHi
        ? `बाउंड्री पॉलीगॉन बंद हुआ (${finalPolygon.length} कोने, ~${Math.round(computed.areaSqFt).toLocaleString()} sq.ft)! ज्यामितीय ब्रह्मस्थान, 16 ज़ोन और 32 पद स्वतः केंद्रित हो गए हैं।`
        : `Walked boundary closed (${finalPolygon.length} corners, ~${Math.round(computed.areaSqFt).toLocaleString()} sq.ft)! Exact Brahmasthan, 16 Vedic Zones & 32-Pada Mandala centered automatically.`
    );
  };

  const handleAlignToFrontWall = () => {
    if (!hasBrahmasthan) return;
    const wallFacing = Math.round(normalizeAngle(metrics.frontOutwardBearingDeg));
    setTargetBearing(wallFacing);
    setSyncConfirmedMsg(null);
  };

  const handleCenterOnBrahmasthan = () => {
    const map = mapInstanceRef.current;
    if (!map || corners.length === 0) return;
    if (corners.length >= 3) {
      const bounds = L.latLngBounds(corners.map((c) => [c.lat, c.lng] as [number, number]));
      map.fitBounds(bounds.pad(0.45), { maxZoom: 20 });
    } else {
      map.setView([metrics.centroid.lat, metrics.centroid.lng], 20);
    }
  };

  const nudgeBearing = (delta: number) => {
    setTargetBearing((prev) => Math.round(normalizeAngle(prev + delta)));
    setSyncConfirmedMsg(null);
  };

  const buildSyncPayload = (): SatelliteTrueNorthSyncPayload => {
    const computedOffset =
      isLiveCompassActive && typeof liveRawCompassHeading === 'number'
        ? Math.round(shortestAngleDelta(liveRawCompassHeading, targetBearing))
        : 0;
    return {
      trueNorthBearing: targetBearing,
      magneticOffsetDeg: computedOffset,
      brahmasthan: hasBrahmasthan ? metrics.centroid : null,
      cornerCount: corners.length,
      areaSqFt: Math.round(metrics.areaSqFt)
    };
  };

  const handleSyncIndoorCompass = () => {
    const payload = buildSyncPayload();
    onSyncTrueNorth?.(payload);
    if (isLiveCompassActive && typeof liveRawCompassHeading === 'number') {
      const sign = payload.magneticOffsetDeg >= 0 ? '+' : '';
      setSyncConfirmedMsg(
        isHi
          ? `इनडोर कंपास ट्रू नॉर्थ (${targetBearing}°) से सिंक हो गया! चुंबकीय विचलन सुधार: ${sign}${payload.magneticOffsetDeg}° लागू।`
          : `Indoor compass synced to Satellite True North (${targetBearing}°)! Magnetic deflection offset ${sign}${payload.magneticOffsetDeg}° applied.`
      );
    } else {
      setSyncConfirmedMsg(
        isHi
          ? `सैटेलाइट ट्रू नॉर्थ बेयरिंग (${targetBearing}° • ${targetDir.code}) सिंक हो गया है।`
          : `Satellite True North bearing (${targetBearing}° • ${targetDir.code}) synced to compass.`
      );
    }
  };

  const accuracyBadgeClass =
    liveGpsAccuracyM === null
      ? 'bg-[#FAF0D7] border-[#DEC07C] text-[#4A2E16]'
      : liveGpsAccuracyM <= 8
      ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
      : liveGpsAccuracyM <= MAX_GPS_ACCURACY_METERS
      ? 'bg-amber-100 border-amber-400 text-amber-900'
      : 'bg-rose-100 border-rose-400 text-rose-900';

  return (
    <div className="space-y-4 text-left">
      {/* 1. GLOBAL SATELLITE GEO-MAPPING SEARCH BAR + EXACT GPS BUTTON */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <form onSubmit={handleSearchAddress} className="flex-1 flex gap-2 relative">
            <div className="relative flex-1">
              <Globe className="w-4 h-4 text-[#B88628] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isHi
                    ? 'विश्व का कोई भी पता, शहर, पिनकोड या कॉलोनी खोजें...'
                    : 'Search any address, street, ZIP/PIN, or city worldwide...'
                }
                className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl border-2 border-[#DEC07C] bg-[#FFFDF8] text-xs sm:text-sm font-medium text-[#4A2E16] focus:outline-none focus:border-[#B88628]"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
            >
              <Search className={`w-3.5 h-3.5 ${isSearching ? 'animate-pulse' : ''}`} />
              <span>{isHi ? 'खोजें' : 'Search'}</span>
            </button>
          </form>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              className="flex-1 sm:flex-initial min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isHi ? 'मेरा सटीक GPS लोकेशन' : 'Use My Exact GPS Location'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMapLayerType((prev) => (prev === 'satellite' ? 'street' : 'satellite'))}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-[#DEC07C] bg-[#FFFDF8] text-[#4A2E16] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#FAF0D7]"
            >
              <Layers className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{mapLayerType === 'satellite' ? (isHi ? 'स्ट्रीट' : 'Street') : isHi ? 'सैटेलाइट' : 'Satellite'}</span>
            </button>
          </div>
        </div>

        {/* Global Nominatim Search Dropdown Suggestions */}
        {searchResults.length > 0 && (
          <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-lg overflow-hidden divide-y divide-[#DEC07C]/40">
            {searchResults.map((res) => (
              <button
                key={res.place_id}
                type="button"
                onClick={() => handleSelectSearchResult(res)}
                className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-[#FAF0D7] transition-colors flex items-start gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#B88628] shrink-0 mt-0.5" />
                <span className="text-[#4A2E16] font-semibold line-clamp-2">{res.display_name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Active Draggable Building Pinpoint Status Bar */}
        {buildingPin && (
          <div className="p-2.5 px-3.5 rounded-xl bg-[#FAF0D7]/90 border border-[#DEC07C] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <Home className="w-4 h-4 text-[#B88628] shrink-0" />
              <div className="truncate">
                <span className="font-extrabold text-[#4A2E16]">
                  {isHi ? 'भवन पिन लॉक:' : 'Building Pinpoint:'}
                </span>{' '}
                <span className="font-mono text-[#3B2410]">
                  {buildingPin.lat.toFixed(5)}°, {buildingPin.lng.toFixed(5)}°
                </span>
                {buildingLabel && (
                  <span className="hidden sm:inline text-[#3B2410]/75 ml-1.5">• {buildingLabel.slice(0, 48)}</span>
                )}
              </div>
            </div>
            {captureMode === 'tap' && corners.length === 0 && (
              <button
                type="button"
                onClick={handleDropStarterRoofBox}
                className="px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#B88628] text-[#4A2E16] font-extrabold hover:bg-[#F3E3C3] cursor-pointer shrink-0"
              >
                {isHi ? 'पिन पर 4 कोने रखें' : 'Drop 4-Corner Box on Roof'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* 2. BOUNDARY CAPTURE MODE SWITCHER: TAP ROOF CORNERS vs WALK PLOT BOUNDARY (GPS TRACE) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F3E3C3]/85 border border-[#DEC07C]">
        <button
          type="button"
          onClick={() => {
            if (isWalkingBoundary) stopGpsWatch();
            setCaptureMode('tap');
            setIsCornerPickMode(true);
          }}
          className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            captureMode === 'tap'
              ? 'bg-[#4A2E16] text-[#FAF0D7] shadow-sm'
              : 'text-[#4A2E16] hover:bg-[#FFFDF8]/75'
          }`}
        >
          <MapPin className="w-4 h-4 text-[#E5B95C] shrink-0" />
          <span>{isHi ? 'छत के कोने टैप / खींचें (Satellite)' : 'Tap / Drag Roof Corners (Satellite)'}</span>
        </button>

        <button
          type="button"
          onClick={() => setCaptureMode('walk')}
          className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            captureMode === 'walk'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-[#4A2E16] hover:bg-[#FFFDF8]/75'
          }`}
        >
          <Footprints className="w-4 h-4 shrink-0" />
          <span>{isHi ? 'प्लॉट सीमा पैदल ट्रेस करें (GPS Trace)' : 'Walk Plot Boundary (GPS Trace)'}</span>
        </button>
      </div>

      {/* MODE A TOOLBAR: TAP / DRAG ROOF CORNERS */}
      {captureMode === 'tap' && (
        <div className="p-3 rounded-2xl bg-[#FAF0D7]/90 border border-[#DEC07C] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsCornerPickMode((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl font-extrabold border flex items-center gap-1.5 cursor-pointer transition-all ${
                isCornerPickMode
                  ? 'bg-[#4A2E16] text-[#FAF0D7] border-[#4A2E16] shadow-xs'
                  : 'bg-[#FFFDF8] text-[#4A2E16] border-[#DEC07C]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-[#E5B95C]" />
              <span>
                {isCornerPickMode
                  ? isHi
                    ? `कोने टैप करें (${corners.length})`
                    : `Tap Roof Corners (${corners.length})`
                  : isHi
                  ? 'मैप पैन मोड'
                  : 'Pan / Drag Map'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCorners((prev) => prev.slice(0, -1))}
              disabled={corners.length === 0}
              className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
              title={isHi ? 'अंतिम कोना हटाएं' : 'Undo Last Corner'}
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>{isHi ? 'अंडू' : 'Undo'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCorners([]);
                setSyncConfirmedMsg(null);
              }}
              disabled={corners.length === 0}
              className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] border border-rose-300 text-rose-700 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
              title={isHi ? 'सभी कोने साफ करें' : 'Clear Corners'}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isHi ? 'साफ करें' : 'Clear'}</span>
            </button>

            {hasBrahmasthan && (
              <button
                type="button"
                onClick={handleCenterOnBrahmasthan}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#B88628] text-[#4A2E16] font-bold flex items-center gap-1 cursor-pointer hover:bg-[#F3E3C3]"
              >
                <Target className="w-3.5 h-3.5 text-[#B88628]" />
                <span>{isHi ? 'ब्रह्मस्थान फोकस' : 'Focus Center'}</span>
              </button>
            )}
          </div>

          {/* Layer Visibility Toggles */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShow16Zones((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-bold border text-[11px] cursor-pointer ${
                show16Zones
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-[#FFFDF8] text-[#4A2E16] border-[#DEC07C]'
              }`}
            >
              {isHi ? '16 ज़ोन' : '16 Zones'}
            </button>
            <button
              type="button"
              onClick={() => setShow32Padas((v) => !v)}
              className={`px-2.5 py-1 rounded-lg font-bold border text-[11px] cursor-pointer ${
                show32Padas
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-[#FFFDF8] text-[#4A2E16] border-[#DEC07C]'
              }`}
            >
              {isHi ? '32 पद' : '32 Padas'}
            </button>
          </div>
        </div>
      )}

      {/* MODE B TOOLBAR: WALK-THE-PERIMETER GPS BOUNDARY CAPTURE */}
      {captureMode === 'walk' && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF0D7] border-2 border-emerald-500/70 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-[#4A2E16] flex items-center gap-1.5">
                <Footprints className="w-4 h-4 text-emerald-700" />
                <span>
                  {isHi
                    ? 'वॉक-द-पेरिमीटर GPS बाउंड्री कैप्चर (ऑटो ब्रह्मस्थान)'
                    : 'Walk-the-Perimeter GPS Boundary Capture (Auto Brahmasthan)'}
                </span>
              </div>
              <p className="text-[11px] text-[#3B2410]/85 mt-0.5">
                {isHi
                  ? 'अपनी प्रॉपर्टी की बाहरी सीमा पर चलें — >15m अशुद्ध GPS जंप स्वतः फ़िल्टर होंगे।'
                  : 'Walk around your property perimeter — noisy GPS jumps (>15m inaccuracy) are automatically filtered out.'}
              </p>
            </div>

            {/* Live GPS Accuracy & Recorded Corners Counters */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
              <span className={`px-2.5 py-1 rounded-full border ${accuracyBadgeClass}`}>
                {liveGpsAccuracyM !== null
                  ? `GPS ±${liveGpsAccuracyM.toFixed(1)}m${liveGpsAccuracyM > MAX_GPS_ACCURACY_METERS ? (isHi ? ' (अशुद्ध)' : ' (Filtered)') : ''}`
                  : isHi
                  ? 'GPS प्रतीक्षारत'
                  : 'GPS Standby'}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16]">
                {isHi ? `कोने: ${walkPinnedCorners.length}` : `Corners: ${walkPinnedCorners.length}`}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16]">
                {isHi
                  ? `पथ: ${walkTracePoints.length} (${Math.round(walkedPerimeterMeters)}m)`
                  : `Trace: ${walkTracePoints.length} pts (${Math.round(walkedPerimeterMeters)}m)`}
              </span>
            </div>
          </div>

          {/* Primary Walk Controls: Start Walk | Add Corner Point (Manual Pin) | Finish & Calculate Brahmasthan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {!isWalkingBoundary ? (
              <button
                type="button"
                onClick={handleStartWalkBoundary}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Play className="w-4 h-4" />
                <span>{isHi ? 'वॉक शुरू करें (Start Walk)' : 'Start Walk'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopGpsWatch}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Square className="w-4 h-4" />
                <span>{isHi ? 'वॉक रोकें (Pause)' : 'Pause Walk'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleAddManualWalkCorner}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F3E3C3] border-2 border-[#B88628] text-[#4A2E16] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Navigation className="w-4 h-4 text-[#B88628]" />
              <span>{isHi ? 'कोना जोड़ें (Manual Pin)' : 'Add Corner Point (Manual Pin)'}</span>
            </button>

            <button
              type="button"
              onClick={handleFinishWalkAndCalculateBrahmasthan}
              disabled={walkPinnedCorners.length < 3 && walkTracePoints.length < 3}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] hover:opacity-95 border border-[#B88628] text-[#38210D] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Flag className="w-4 h-4 text-[#4A2E16]" />
              <span>
                {isHi ? 'समाप्त करें और ब्रह्मस्थान निकालें' : 'Finish & Calculate Brahmasthan'}
              </span>
            </button>
          </div>

          {filteredJumpCount > 0 && (
            <div className="text-[11px] font-bold text-[#8B4513] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                {isHi
                  ? `${filteredJumpCount} अशुद्ध GPS जंप (>15m) स्वतः फ़िल्टर किए गए ताकि सीमा सटीक रहे।`
                  : `Auto-filtered ${filteredJumpCount} noisy GPS jump(s) (>15m inaccuracy) to keep your boundary clean.`}
              </span>
            </div>
          )}

          {walkErrorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{walkErrorMsg}</span>
            </div>
          )}
        </div>
      )}

      {statusMsg && (
        <p className="text-xs text-[#4A2E16] bg-[#FAF0D7] border border-[#DEC07C] px-3 py-2 rounded-xl font-semibold">
          {statusMsg}
        </p>
      )}

      {/* 3. HIGH-ZOOM SATELLITE MAP VIEWPORT + BRAHMASTHAN + 16-ZONE / 32-PADA MANDALA */}
      <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border-2 border-[#B88628] shadow-inner bg-[#EFE0C2]">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Top-Left True North Indicator Badge */}
        <div className="pointer-events-none absolute top-2.5 left-12 z-[400] px-2.5 py-1 rounded-full bg-[#4A2E16]/90 text-[#FAF0D7] border border-[#E5B95C] text-[10px] font-extrabold flex items-center gap-1.5 shadow-md">
          <span className="inline-block w-2 h-2 rounded-full bg-red-500" />
          <span>{isHi ? 'सैटेलाइट ट्रू नॉर्थ (0° ऊपर)' : 'True North Locked (0° Up)'}</span>
        </div>

        {/* Live Walking Pulse Badge */}
        {isWalkingBoundary && (
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-[400] px-2.5 py-1 rounded-full bg-emerald-700/95 text-white border border-emerald-300 text-[10px] font-extrabold flex items-center gap-1.5 shadow-md">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
            <span>
              {isHi ? 'लाइव सीमा ट्रेसिंग चालू' : 'LIVE GPS TRACE'}
              {liveGpsAccuracyM !== null ? ` • ±${Math.round(liveGpsAccuracyM)}m` : ''}
            </span>
          </div>
        )}

        {/* Instructional Pill until Brahmasthan Polygon is Formed */}
        {!hasBrahmasthan && !isWalkingBoundary && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-[400] w-[92%] max-w-md px-3.5 py-2 rounded-xl bg-[#4A2E16]/92 text-[#FAF0D7] border border-[#E5B95C] text-[11px] font-bold text-center shadow-lg">
            {captureMode === 'walk'
              ? isHi
                ? '"वॉक शुरू करें" दबाएं और अपने प्लॉट की बाहरी सीमा पर चलें — समाप्त करने पर ब्रह्मस्थान स्वतः केंद्रित होगा।'
                : 'Tap "Start Walk" and walk around your outer plot boundary — finish to auto-center the Brahmasthan & 16-Zone Mandala.'
              : corners.length === 0
              ? isHi
                ? 'पता खोजें या GPS दबाएं, फिर छत के 4+ बाहरी कोनों पर टैप करें — ब्रह्मस्थान, 16 ज़ोन व 32 पद स्वतः बन जाएंगे।'
                : 'Search any address or use GPS, then tap 4+ outer rooftop corners — Brahmasthan centroid, 16 Zones & 32 Padas auto-align strictly on your roof.'
              : isHi
              ? `${corners.length} कोने चिह्नित। ब्रह्मस्थान गणना के लिए ${Math.max(0, 3 - corners.length)} और कोने टैप करें (कोनों को खींच भी सकते हैं)।`
              : `${corners.length} corner(s) marked. Tap ${Math.max(0, 3 - corners.length)} more corner(s) to compute exact Brahmasthan centroid.`}
          </div>
        )}
      </div>

      {/* 4. AUTOMATIC BRAHMASTHAN CENTROID SUMMARY CARD */}
      {hasBrahmasthan && (
        <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-400/70 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="space-y-0.5">
            <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {isHi
                  ? 'ज्यामितीय ब्रह्मस्थान (Polygon Centroid) स्वतः सत्यापित'
                  : 'Geometric Brahmasthan (Polygon Centroid) Computed'}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-emerald-900/85 font-mono">
              {metrics.centroid.lat.toFixed(6)}°N, {metrics.centroid.lng.toFixed(6)}°E •{' '}
              {Math.round(metrics.areaSqFt).toLocaleString()} sq.ft ({Math.round(metrics.areaSqM)} m²) •{' '}
              {corners.length} {isHi ? 'कोने' : 'corners'}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAlignToFrontWall}
            className="px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-emerald-500 text-emerald-900 font-extrabold text-[11px] hover:bg-emerald-100 cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <Compass className="w-3.5 h-3.5 text-emerald-700" />
            <span>
              {isHi
                ? `फ्रंट वॉल (C1–C2) दिशा लें (${Math.round(metrics.frontOutwardBearingDeg)}°)`
                : `Align to Front Wall C1–C2 (${Math.round(metrics.frontOutwardBearingDeg)}°)`}
            </span>
          </button>
        </div>
      )}

      {/* 5. TRUE NORTH BEARING CONTROLS + FINE-TUNE (-1° / +1°) + INDOOR SYNC + LOCK */}
      <div className="p-4 rounded-2xl bg-[#FDFBF5] border border-[#DEC07C] space-y-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold text-[#4A2E16] flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#B88628]" />
              <span>
                {isHi
                  ? 'मुख्य द्वार / संदर्भ दीवार ट्रू नॉर्थ बेयरिंग'
                  : 'Reference Wall / Entrance True North Bearing'}
              </span>
            </span>
            <p className="text-[11px] text-[#3B2410]/80 mt-0.5">
              {targetDir.code} ({isHi ? targetDir.nameHi : targetDir.nameEn}) •{' '}
              {isHi ? 'पद:' : 'Pada:'} {targetPada.code} ({isHi ? targetPada.devtaNameHi : targetPada.devtaName})
            </p>
          </div>

          {/* -1° / Degree Readout / +1° Fine-Tune Stepper */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => nudgeBearing(-1)}
              className="w-9 h-9 rounded-xl bg-[#FAF0D7] hover:bg-[#F3E3C3] border border-[#DEC07C] text-[#4A2E16] font-black flex items-center justify-center cursor-pointer"
              aria-label="Decrease bearing by 1 degree"
              title="-1°"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="min-w-[66px] text-center px-2 py-1 rounded-xl bg-[#FFFDF8] border border-[#B88628] font-mono text-base font-black text-[#4A2E16] tabular-nums">
              {Math.round(targetBearing)}°
            </div>
            <button
              type="button"
              onClick={() => nudgeBearing(1)}
              className="w-9 h-9 rounded-xl bg-[#FAF0D7] hover:bg-[#F3E3C3] border border-[#DEC07C] text-[#4A2E16] font-black flex items-center justify-center cursor-pointer"
              aria-label="Increase bearing by 1 degree"
              title="+1°"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <input
          type="range"
          min="0"
          max="359"
          value={Math.round(targetBearing)}
          onChange={(e) => {
            setTargetBearing(Number(e.target.value));
            setSyncConfirmedMsg(null);
          }}
          aria-label="Satellite True North Bearing"
          className="w-full accent-[#B88628] cursor-pointer"
        />

        {syncConfirmedMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-900 text-xs font-bold">
            {syncConfirmedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {onSyncTrueNorth && (
            <button
              type="button"
              onClick={handleSyncIndoorCompass}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FFFDF8] hover:bg-[#FAF0D7] border-2 border-[#B88628] text-[#4A2E16] font-extrabold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs"
            >
              <RefreshCw className="w-4 h-4 text-[#B88628] shrink-0" />
              <span>
                {isHi
                  ? `इनडोर कंपास सिंक करें (${Math.round(targetBearing)}°)`
                  : `Sync Indoor Compass (${Math.round(targetBearing)}°)`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const payload = buildSyncPayload();
              onLockTrueNorth(targetBearing, payload);
            }}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] hover:opacity-95 border border-[#B88628] text-[#38210D] font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4 text-[#4A2E16] shrink-0" />
            <span>
              {isHi
                ? `ट्रू नॉर्थ लॉक करें (${Math.round(targetBearing)}°)`
                : `Lock True North (${Math.round(targetBearing)}°)`}
            </span>
          </button>
        </div>

        <p className="text-[11px] text-[#3B2410]/80 leading-relaxed flex items-start gap-1.5">
          <RotateCcw className="w-3.5 h-3.5 text-[#B88628] shrink-0 mt-0.5" />
          <span>
            {isHi
              ? 'इनडोर लोहे/सरिया या बिजली के तारों से होने वाले चुंबकीय विचलन को हटाने के लिए सैटेलाइट ट्रू नॉर्थ से सिंक करें — सभी 16 ज़ोन और 32 पद सटीक रहेंगे।'
              : 'Syncing with the satellite True North bearing removes indoor iron, RCC rebar, and electrical interference so all 16-zone and 32-pada angles stay exact.'}
          </span>
        </p>
      </div>
    </div>
  );
};
