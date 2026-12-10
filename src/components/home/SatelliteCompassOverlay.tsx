import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  Crosshair,
  Layers,
  Lock,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trash2,
  Undo2
} from 'lucide-react';
import { Language } from '../../types';
import { get16Direction, get32EntrancePada } from '../../data/comprehensiveVastuEngine';
import {
  LatLngPoint,
  computePolygonBrahmasthan,
  normalizeAngle,
  projectGeoPoint,
  shortestAngleDelta
} from '../../utils/compassMath';

export interface SatelliteTrueNorthSyncPayload {
  trueNorthBearing: number;
  magneticOffsetDeg: number;
  brahmasthan: LatLngPoint | null;
  cornerCount: number;
  areaSqFt: number;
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
  const polygonLayerRef = useRef<L.LayerGroup | null>(null);
  const gridLayerRef = useRef<L.LayerGroup | null>(null);
  const gpsLayerRef = useRef<L.LayerGroup | null>(null);

  const [corners, setCorners] = useState<LatLngPoint[]>([]);
  const [isCornerPickMode, setIsCornerPickMode] = useState<boolean>(true);
  const isCornerPickModeRef = useRef<boolean>(true);

  const [targetBearing, setTargetBearing] = useState<number>(Math.round(normalizeAngle(initialAngle)));
  const [show16Zones, setShow16Zones] = useState<boolean>(true);
  const [show32Padas, setShow32Padas] = useState<boolean>(true);
  const [mapLayerType, setMapLayerType] = useState<'satellite' | 'street'>('satellite');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [syncConfirmedMsg, setSyncConfirmedMsg] = useState<string | null>(null);

  useEffect(() => {
    isCornerPickModeRef.current = isCornerPickMode;
  }, [isCornerPickMode]);

  const metrics = useMemo(() => computePolygonBrahmasthan(corners), [corners]);
  const hasBrahmasthan = corners.length >= 3 && metrics.isValidPolygon;

  const targetDir = useMemo(() => get16Direction(targetBearing), [targetBearing]);
  const targetPada = useMemo(() => get32EntrancePada(targetBearing), [targetBearing]);

  // Initialize Leaflet Satellite Map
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

    const polyGroup = L.layerGroup().addTo(map);
    const gridGroup = L.layerGroup().addTo(map);
    const gpsGroup = L.layerGroup().addTo(map);

    map.on('click', (ev: L.LeafletMouseEvent) => {
      if (!isCornerPickModeRef.current) return;
      const { lat, lng } = ev.latlng;
      setCorners((prev) => [...prev, { lat, lng }]);
      setSyncConfirmedMsg(null);
    });

    mapInstanceRef.current = map;
    tileLayerRef.current = satLayer;
    polygonLayerRef.current = polyGroup;
    gridLayerRef.current = gridGroup;
    gpsLayerRef.current = gpsGroup;

    // Ensure Leaflet recalculates dimensions smoothly inside conditional wizard containers
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      polygonLayerRef.current = null;
      gridLayerRef.current = null;
      gpsLayerRef.current = null;
    };
  }, []);

  // Toggle between Satellite (Esri World Imagery) & Street Map (OSM)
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

  // Render Rooftop Polygon, Draggable Corner Markers, and Automatic Brahmasthan Centroid Pin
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

    // Draggable numbered corner markers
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

    // Render Automatic Brahmasthan Centroid Pin (Strictly geometric polygon centroid)
    if (hasBrahmasthan) {
      const bIcon = L.divIcon({
        className: 'vastu-brahmasthan-pin',
        html: `<div style="display:flex;flex-direction:column;align-items:center;pointer-events:none;">
          <div style="width:16px;height:16px;border-radius:9999px;background:#DC2626;border:3px solid #FAF0D7;box-shadow:0 0 0 3px rgba(212,162,62,0.85),0 2px 8px rgba(0,0,0,0.6);"></div>
          <div style="margin-top:3px;padding:1px 6px;border-radius:9999px;background:rgba(74,46,22,0.92);color:#FAF0D7;border:1px solid #E5B95C;font-size:9px;font-weight:800;white-space:nowrap;letter-spacing:0.03em;">
            ${isHi ? 'ब्रह्मस्थान' : 'BRAHMASTHAN'}
          </div>
        </div>`,
        iconSize: [90, 36],
        iconAnchor: [45, 8]
      });

      L.marker([metrics.centroid.lat, metrics.centroid.lng], {
        icon: bIcon,
        interactive: false
      }).addTo(polyGroup);
    }
  }, [corners, hasBrahmasthan, metrics.centroid.lat, metrics.centroid.lng, isHi]);

  // Render True-North 16 Vedic Zones & 32-Pada Grid Anchored Strictly on Brahmasthan Centroid
  useEffect(() => {
    const gridGroup = gridLayerRef.current;
    if (!gridGroup) return;
    gridGroup.clearLayers();

    if (!hasBrahmasthan) return;

    const origin = metrics.centroid;
    const outerR = metrics.radiusMeters;
    const innerR = outerR * 0.25;
    const midR = outerR * 0.78;

    // Outer & inner concentric mandala circles (True North geographic rings)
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
            color: zoneCode === 'N' || zoneCode === 'E' || zoneCode === 'S' || zoneCode === 'W'
              ? 'rgba(254, 240, 138, 0.85)'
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
            color: 'rgba(229, 185, 92, 0.7)',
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
            isBeneficial ? 'rgba(16,185,129,0.9)' : 'rgba(59,36,16,0.78)'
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

    // True North Arrow (Fixed 0° Geographic North reference ray)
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

    // Target Entrance / Reference Wall Bearing Ray (user-adjustable / wall-aligned)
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

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setStatusMsg(isHi ? 'GPS लोकेशन समर्थित नहीं है।' : 'Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setStatusMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        mapInstanceRef.current?.setView([lat, lng], 19);

        // Plot subtle blue GPS reference marker (distinct from Brahmasthan centroid!)
        const gpsGroup = gpsLayerRef.current;
        if (gpsGroup) {
          gpsGroup.clearLayers();
          L.circleMarker([lat, lng], {
            radius: 6,
            color: '#FFFFFF',
            weight: 2,
            fillColor: '#2563EB',
            fillOpacity: 0.9,
            interactive: false
          }).addTo(gpsGroup);
        }
        setStatusMsg(
          isHi
            ? 'GPS से क्षेत्र मिला। अब सटीक ब्रह्मस्थान के लिए अपनी छत के बाहरी कोनों पर टैप करें।'
            : 'Located area via GPS. Now tap your rooftop outer corners to compute the exact Brahmasthan.'
        );
      },
      () => {
        setIsLocating(false);
        setStatusMsg(
          isHi
            ? 'GPS अनुमति नहीं मिली। कृपया नीचे शहर/पता खोजें।'
            : 'Location permission denied. Search your address/city below.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSearchAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    try {
      setStatusMsg(isHi ? 'खोज रहे हैं...' : 'Searching location...');
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        mapInstanceRef.current?.setView([lat, lon], 19);
        setStatusMsg(
          isHi
            ? 'स्थान मिल गया! अब छत के 3+ कोनों पर टैप करके ब्रह्मस्थान निकालें।'
            : 'Location found! Tap 3+ rooftop corners on the map to compute your Brahmasthan.'
        );
      } else {
        setStatusMsg(isHi ? 'स्थान नहीं मिला, कृपया दूसरा नाम डालें।' : 'Location not found. Try a nearby landmark.');
      }
    } catch {
      setStatusMsg(isHi ? 'मैप खोज में त्रुटि।' : 'Unable to search address right now.');
    }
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
      map.setView([metrics.centroid.lat, metrics.centroid.lng], 19);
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

  return (
    <div className="space-y-4 text-left">
      {/* Search & GPS Controls */}
      <div className="flex flex-col sm:flex-row gap-2">
        <form onSubmit={handleSearchAddress} className="flex-1 flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isHi ? 'अपना शहर, कॉलोनी या पता लिखें...' : 'Search city, colony or address...'}
            className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-[#DEC07C] bg-[#FFFDF8] text-xs font-medium text-[#4A2E16] focus:outline-none focus:border-[#B88628]"
          />
          <button
            type="submit"
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-xs font-extrabold flex items-center gap-1 cursor-pointer shadow-xs"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{isHi ? 'खोजें' : 'Find'}</span>
          </button>
        </form>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-emerald-500 shadow-xs"
          >
            <Crosshair className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isHi ? 'मेरा क्षेत्र (GPS)' : 'Locate Area'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMapLayerType((prev) => (prev === 'satellite' ? 'street' : 'satellite'))}
            className="min-h-[42px] px-3 py-2 rounded-xl border border-[#DEC07C] bg-[#FFFDF8] text-[#4A2E16] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#FAF0D7]"
          >
            <Layers className="w-3.5 h-3.5 text-[#B88628]" />
            <span>{mapLayerType === 'satellite' ? (isHi ? 'स्ट्रीट मैप' : 'Street') : isHi ? 'सैटेलाइट' : 'Satellite'}</span>
          </button>
        </div>
      </div>

      {/* Tap-to-Mark Roof Corners Toolbar */}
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

      {statusMsg && (
        <p className="text-xs text-[#4A2E16] bg-[#FAF0D7] border border-[#DEC07C] px-3 py-2 rounded-xl font-semibold">
          {statusMsg}
        </p>
      )}

      {/* Map Viewport with Automatic Geometric Centroid (Brahmasthan) Overlay */}
      <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border-2 border-[#B88628] shadow-inner bg-[#EFE0C2]">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Top-Left True North Indicator Badge */}
        <div className="pointer-events-none absolute top-2.5 left-12 z-[400] px-2.5 py-1 rounded-full bg-[#4A2E16]/90 text-[#FAF0D7] border border-[#E5B95C] text-[10px] font-extrabold flex items-center gap-1.5 shadow-md">
          <span className="inline-block w-2 h-2 rounded-full bg-red-500" />
          <span>{isHi ? 'सैटेलाइट ट्रू नॉर्थ (0° ऊपर)' : 'True North Locked (0° Up)'}</span>
        </div>

        {/* Instructional Pill until 3+ Rooftop Corners are Tapped */}
        {!hasBrahmasthan && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-[400] w-[92%] max-w-md px-3.5 py-2 rounded-xl bg-[#4A2E16]/92 text-[#FAF0D7] border border-[#E5B95C] text-[11px] font-bold text-center shadow-lg">
            {corners.length === 0
              ? isHi
                ? 'अपनी छत / प्लॉट के 3 या अधिक बाहरी कोनों पर टैप करें — ब्रह्मस्थान (केंद्र), 16 ज़ोन व 32 पद स्वतः बन जाएंगे।'
                : 'Tap 3+ outer corners of your rooftop/plot — Brahmasthan centroid, 16 Vedic Zones & 32 Padas auto-align strictly on your roof.'
              : isHi
              ? `${corners.length} कोने चिह्नित। ब्रह्मस्थान गणना के लिए ${Math.max(0, 3 - corners.length)} और कोने टैप करें (कोनों को खींचकर समायोजित भी कर सकते हैं)।`
              : `${corners.length} corner(s) marked. Tap ${Math.max(0, 3 - corners.length)} more corner(s) to compute exact Brahmasthan centroid.`}
          </div>
        )}
      </div>

      {/* Automatic Brahmasthan Summary Card */}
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

      {/* True North Bearing Controls + Fine-Tune (-1° / +1°) + Indoor Sync + Lock */}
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
