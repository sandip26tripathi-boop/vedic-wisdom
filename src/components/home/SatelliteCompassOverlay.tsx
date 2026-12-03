import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Layers, Lock, RotateCw, Search } from 'lucide-react';
import { Language } from '../../types';

interface SatelliteCompassOverlayProps {
  currentLang: Language;
  initialAngle?: number;
  onLockTrueNorth: (angle: number) => void;
}

export const SatelliteCompassOverlay: React.FC<SatelliteCompassOverlayProps> = ({
  currentLang,
  initialAngle = 0,
  onLockTrueNorth
}) => {
  const isHi = currentLang === 'hi';
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const [gridRotation, setGridRotation] = useState<number>(initialAngle);
  const [mapLayerType, setMapLayerType] = useState<'satellite' | 'street'>('satellite');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Default to Bhopal / Central India coordinates
    const map = L.map(mapContainerRef.current, {
      center: [23.2599, 77.4126],
      zoom: 18,
      zoomControl: true,
      attributionControl: false
    });

    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 20 }
    ).addTo(map);

    mapInstanceRef.current = map;
    tileLayerRef.current = satLayer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  // Switch between free Esri World Imagery & OpenStreetMap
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

    tileLayerRef.current = L.tileLayer(url, { maxZoom: 20 }).addTo(map);
  }, [mapLayerType]);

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
        mapInstanceRef.current?.setView([pos.coords.latitude, pos.coords.longitude], 19);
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
        setStatusMsg(null);
      } else {
        setStatusMsg(isHi ? 'स्थान नहीं मिला, कृपया दूसरा नाम डालें।' : 'Location not found. Try a nearby landmark.');
      }
    } catch {
      setStatusMsg(isHi ? 'मैप खोज में त्रुटि।' : 'Unable to search address right now.');
    }
  };

  const zones16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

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
            className="flex-1 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#F3E3C3] text-xs text-[#4A2E16] dark:text-[#4A2E16] focus:outline-none focus:border-[#4A2E16]"
          />
          <button
            type="submit"
            className="px-3 py-2 rounded-xl bg-[#F3E3C3] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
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
            className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-emerald-500"
          >
            <Crosshair className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isHi ? 'मेरा घर (GPS)' : 'My GPS'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMapLayerType((prev) => (prev === 'satellite' ? 'street' : 'satellite'))}
            className="px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#F3E3C3] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#4A2E16] dark:text-[#4A2E16]" />
            <span>{mapLayerType === 'satellite' ? (isHi ? 'स्ट्रीट मैप' : 'Street') : isHi ? 'सैटेलाइट' : 'Satellite'}</span>
          </button>
        </div>
      </div>

      {statusMsg && <p className="text-xs text-amber-700 dark:text-[#4A2E16] font-medium">{statusMsg}</p>}

      {/* Map Viewport + Rotatable 16-Zone Vastu Overlay */}
      <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden border-2 border-[#4A2E16] dark:border-amber-500/60 shadow-inner">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Centered Non-Blocking Rotatable 16-Zone Vastu Grid */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <svg
            viewBox="0 0 240 240"
            className="w-60 h-60 sm:w-64 sm:h-64 drop-shadow-md transition-transform duration-150"
            style={{ transform: `rotate(${gridRotation}deg)` }}
          >
            <circle cx="120" cy="120" r="112" fill="rgba(74, 14, 23, 0.14)" stroke="#DEC07C" strokeWidth="2" />
            <circle cx="120" cy="120" r="65" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="120" cy="120" r="6" fill="#DEC07C" />

            {/* 16 radial lines & labels */}
            {zones16.map((z, idx) => {
              const angleDeg = idx * 22.5 - 11.25;
              const rad = ((angleDeg - 90) * Math.PI) / 180;
              const x2 = 120 + 112 * Math.cos(rad);
              const y2 = 120 + 112 * Math.sin(rad);

              const labelRad = ((idx * 22.5 - 90) * Math.PI) / 180;
              const lx = 120 + 92 * Math.cos(labelRad);
              const ly = 120 + 92 * Math.sin(labelRad);

              return (
                <g key={z}>
                  <line x1="120" y1="120" x2={x2} y2={y2} stroke="rgba(255, 255, 255, 0.55)" strokeWidth="1" />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={z === 'N' ? '#FDE047' : '#FFFFFF'}
                    fontSize={z.length === 1 ? '10' : '7.5'}
                    fontWeight="bold"
                  >
                    {z}
                  </text>
                </g>
              );
            })}

            {/* True North Red Pointer */}
            <polygon points="120,6 115,20 125,20" fill="#EF4444" />
          </svg>
        </div>
      </div>

      {/* Rotation Slider & Lock True North Button */}
      <div className="p-3.5 rounded-2xl bg-[#FDFBF5] dark:bg-[#F3E3C3] border border-[#DEC07C] dark:border-stone-800 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1.5 text-[#4A2E16] dark:text-[#4A2E16]">
            <RotateCw className="w-4 h-4" />
            <span>{isHi ? 'ग्रिड को छत की दीवारों से मिलाएं' : 'Rotate Grid to Align Rooftop Walls'}</span>
          </span>
          <span className="font-mono text-sm text-[#4A2E16] dark:text-[#4A2E16]">{gridRotation}°</span>
        </div>

        <input
          type="range"
          min="0"
          max="359"
          value={gridRotation}
          onChange={(e) => setGridRotation(Number(e.target.value))}
          className="w-full accent-[#4A2E16] dark:accent-amber-400 cursor-pointer"
        />

        <button
          type="button"
          onClick={() => onLockTrueNorth(gridRotation)}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Lock className="w-4 h-4 text-amber-300" />
          <span>{isHi ? `सही उत्तर लॉक करें (${gridRotation}°)` : `Lock True North (${gridRotation}°)`}</span>
        </button>
      </div>
    </div>
  );
};
