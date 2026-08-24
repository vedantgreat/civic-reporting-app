import React, { useState } from 'react';
import { MapPin, Navigation, Compass, Layers, ZoomIn, ZoomOut, Crosshair } from 'lucide-react';

const PRESET_HOTSPOTS = [
  { name: 'Cyber Underpass, Sec 29', lat: 28.4595, lng: 77.0266, x: 280, y: 190 },
  { name: 'Hospital Emergency Gate, Ring Rd', lat: 28.4721, lng: 77.0398, x: 420, y: 130 },
  { name: 'Skyway Flyover Exit Ramp 3', lat: 28.4410, lng: 77.0125, x: 180, y: 290 },
  { name: 'IT Tech Hub Square', lat: 28.4890, lng: 77.0890, x: 560, y: 110 },
  { name: 'Outer Ring Road Km 18.4', lat: 28.4230, lng: 77.0450, x: 380, y: 340 },
  { name: 'Green Avenue Blvd, Sec 15', lat: 28.4610, lng: 77.0620, x: 510, y: 220 }
];

export default function InteractiveMapPicker({
  selectedLocation,
  onLocationSelect,
  isInteractive = true,
  existingMarkers = [],
  onMarkerClick = null,
  heightClass = 'h-72',
  showPresets = true
}) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDetecting, setIsDetecting] = useState(false);
  const [activeLayer, setActiveLayer] = useState('standard'); // 'standard', 'traffic', 'satellite'

  // Map dimensions reference
  const mapWidth = 700;
  const mapHeight = 420;

  // Convert lat/lng to SVG x,y approx or default
  const getMarkerPosition = (coords) => {
    if (!coords) return { x: 350, y: 210 };
    // Base center: 28.455, 77.045
    const deltaLat = coords.lat - 28.420;
    const deltaLng = coords.lng - 77.010;
    const x = Math.min(Math.max(50, (deltaLng / 0.08) * mapWidth), mapWidth - 50);
    const y = Math.min(Math.max(40, mapHeight - (deltaLat / 0.07) * mapHeight), mapHeight - 40);
    return { x, y };
  };

  const handleMapClick = (e) => {
    if (!isInteractive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Normalize to internal coordinate system
    const normalizedX = (clickX / rect.width) * mapWidth;
    const normalizedY = (clickY / rect.height) * mapHeight;

    // Calculate simulated lat/long from normalized coords
    const calculatedLat = Number((28.420 + ((mapHeight - normalizedY) / mapHeight) * 0.07).toFixed(4));
    const calculatedLng = Number((77.010 + (normalizedX / mapWidth) * 0.08).toFixed(4));

    // Find nearest landmark or street
    const streetNames = [
      'Grand Trunk Highway / NH-48',
      'Central Ring Road, Arterial Way',
      'Cyber Boulevard East',
      'Metro Sky Corridor, Sector 18',
      'Greenfield Link Road',
      'Tech Zone Expressway'
    ];
    const street = streetNames[Math.floor(Math.random() * streetNames.length)];

    onLocationSelect({
      address: `${street}, Ward ${Math.floor(Math.random() * 12) + 1}`,
      landmark: `Near Junction Marker [${calculatedLat}, ${calculatedLng}]`,
      coordinates: { lat: calculatedLat, lng: calculatedLng },
      zone: calculatedLat > 28.455 ? 'North District' : 'South Corridor'
    });
  };

  const handleDetectGPS = () => {
    setIsDetecting(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsDetecting(false);
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lng = Number(pos.coords.longitude.toFixed(4));
          onLocationSelect({
            address: `Live GPS Location, Arterial City Corridor`,
            landmark: `Accurate within ±${Math.round(pos.coords.accuracy || 12)}m`,
            coordinates: { lat, lng },
            zone: 'Central District'
          });
        },
        (err) => {
          setIsDetecting(false);
          // Fallback to simulated high-accuracy city center
          const fallback = PRESET_HOTSPOTS[0];
          onLocationSelect({
            address: fallback.name,
            landmark: 'Auto-detected nearby intersection',
            coordinates: { lat: fallback.lat, lng: fallback.lng },
            zone: 'North District'
          });
        },
        { timeout: 5000 }
      );
    } else {
      setIsDetecting(false);
      const fallback = PRESET_HOTSPOTS[0];
      onLocationSelect({
        address: fallback.name,
        landmark: 'Auto-detected junction pin',
        coordinates: { lat: fallback.lat, lng: fallback.lng },
        zone: 'North District'
      });
    }
  };

  const activePos = selectedLocation?.coordinates 
    ? getMarkerPosition(selectedLocation.coordinates) 
    : { x: 350, y: 210 };

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-xl relative flex flex-col">
      {/* Top Map Action Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-3.5 py-2.5 flex items-center justify-between z-10 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="text-slate-400">Interactive City Grid:</span>
          <span className="text-civic-400 font-mono">
            {selectedLocation?.coordinates 
              ? `${selectedLocation.coordinates.lat}° N, ${selectedLocation.coordinates.lng}° E` 
              : 'Click map to place pin'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Layer switch */}
          <button
            type="button"
            onClick={() => setActiveLayer(activeLayer === 'traffic' ? 'standard' : 'traffic')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              activeLayer === 'traffic' 
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
            title="Toggle Live Traffic Layer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Traffic</span>
          </button>

          {isInteractive && (
            <button
              type="button"
              onClick={handleDetectGPS}
              disabled={isDetecting}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-civic-600 hover:bg-civic-500 text-white flex items-center gap-1.5 transition shadow-sm"
              title="Detect GPS Location"
            >
              <Crosshair className={`w-3.5 h-3.5 ${isDetecting ? 'animate-spin' : ''}`} />
              <span>{isDetecting ? 'Detecting...' : 'Detect GPS'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Map Graphic Canvas / SVG */}
      <div 
        onClick={handleMapClick}
        className={`relative ${heightClass} w-full overflow-hidden select-none ${isInteractive ? 'cursor-crosshair' : 'cursor-default'} bg-[#0d1527]`}
      >
        <svg 
          viewBox={`0 0 ${mapWidth} ${mapHeight}`} 
          className="w-full h-full object-cover transition-transform duration-300"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <defs>
            <pattern id="grid-pattern" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1e293b" strokeWidth="0.8" opacity="0.6" />
            </pattern>
            <linearGradient id="river-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0369a1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Grid Background */}
          <rect width="100%" height="100%" fill="#090f1d" />
          <rect width="100%" height="100%" fill="url(#grid-pattern)" />

          {/* City Green Parks */}
          <rect x="60" y="40" width="110" height="90" rx="12" fill="#064e3b" opacity="0.25" />
          <text x="75" y="70" fill="#10b981" fontSize="10" fontWeight="600" opacity="0.6">ECO RESERVE PARK</text>

          <rect x="480" y="270" width="160" height="100" rx="14" fill="#064e3b" opacity="0.2" />
          <text x="505" y="300" fill="#10b981" fontSize="10" fontWeight="600" opacity="0.6">BOTANICAL GARDENS</text>

          {/* River Stream */}
          <path 
            d="M -10,340 C 180,310 240,240 360,250 C 490,260 560,190 710,170" 
            fill="none" 
            stroke="url(#river-grad)" 
            strokeWidth="32" 
            strokeLinecap="round" 
          />
          <text x="210" y="295" fill="#38bdf8" fontSize="9" letterSpacing="2" opacity="0.5">METRO CANAL / RIVER</text>

          {/* Minor Road Grid */}
          <g stroke="#1e293b" strokeWidth="3" opacity="0.9">
            <line x1="80" y1="0" x2="80" y2="420" />
            <line x1="190" y1="0" x2="190" y2="420" />
            <line x1="310" y1="0" x2="310" y2="420" />
            <line x1="440" y1="0" x2="440" y2="420" />
            <line x1="570" y1="0" x2="570" y2="420" />
            <line x1="0" y1="80" x2="700" y2="80" />
            <line x1="0" y1="180" x2="700" y2="180" />
            <line x1="0" y1="280" x2="700" y2="280" />
            <line x1="0" y1="360" x2="700" y2="360" />
          </g>

          {/* Major Expressways & Highways */}
          {/* Main Ring Road Arterial */}
          <path 
            d="M 20,400 Q 200,380 340,220 T 680,60" 
            fill="none" 
            stroke="#334155" 
            strokeWidth="12" 
            strokeLinecap="round"
          />
          <path 
            d="M 20,400 Q 200,380 340,220 T 680,60" 
            fill="none" 
            stroke="#475569" 
            strokeWidth="8" 
            strokeDasharray="12 8" 
          />

          {/* East-West Highway NH-48 */}
          <line x1="0" y1="140" x2="700" y2="140" stroke="#334155" strokeWidth="14" />
          <line x1="0" y1="140" x2="700" y2="140" stroke="#f59e0b" strokeWidth="2" strokeDasharray="10 10" />

          {/* Metro Elevated Line */}
          <line x1="140" y1="0" x2="140" y2="420" stroke="#a855f7" strokeWidth="4" strokeDasharray="6 4" opacity="0.7" />
          <text x="148" y="30" fill="#c084fc" fontSize="8" fontWeight="600" opacity="0.8">METRO LINE 2</text>

          {/* Live Traffic Overlay (if active) */}
          {activeLayer === 'traffic' && (
            <g>
              {/* Heavy traffic zone near Cyber Underpass */}
              <line x1="220" y1="140" x2="360" y2="140" stroke="#ef4444" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
              {/* Moderate traffic */}
              <line x1="360" y1="140" x2="520" y2="140" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
              {/* Ring road congestion */}
              <path d="M 270,280 Q 340,220 420,170" fill="none" stroke="#ef4444" strokeWidth="7" strokeLinecap="round" opacity="0.8" />
            </g>
          )}

          {/* Key City Landmark Labels */}
          <g fill="#94a3b8" fontSize="9" fontWeight="600" fontFamily="sans-serif">
            <text x="30" y="132" fill="#cbd5e1">NH-48 EXPRESSWAY</text>
            <text x="445" y="132" fill="#cbd5e1">TECH CORRIDOR</text>
            <text x="350" y="240" fill="#38bdf8">CENTRAL FLYOVER</text>
            <text x="400" y="330" fill="#cbd5e1">SOUTH ARTERIAL</text>
          </g>

          {/* Existing Markers if provided (e.g. for live city overview map) */}
          {existingMarkers.map((inc) => {
            const pos = getMarkerPosition(inc.location?.coordinates);
            const isCritical = inc.urgency === 'Critical/Accident';
            const isResolved = inc.status === 'Resolved';
            return (
              <g 
                key={inc.id} 
                className="cursor-pointer transition-transform hover:scale-125"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onMarkerClick) onMarkerClick(inc);
                }}
              >
                {isCritical && !isResolved && (
                  <circle cx={pos.x} cy={pos.y} r="14" fill="#ef4444" opacity="0.4" className="animate-ping" />
                )}
                <circle 
                  cx={pos.x} 
                  cy={pos.y} 
                  r="9" 
                  fill={isResolved ? '#10b981' : isCritical ? '#ef4444' : '#f59e0b'} 
                  stroke="#ffffff" 
                  strokeWidth="2" 
                />
                <text x={pos.x + 12} y={pos.y + 3} fill="#ffffff" fontSize="9" fontWeight="700" className="drop-shadow">
                  {inc.id}
                </text>
              </g>
            );
          })}

          {/* Primary Selected Pin (interactive or active incident) */}
          {selectedLocation && (
            <g className="transition-all duration-300">
              {/* Radar pulse */}
              <circle cx={activePos.x} cy={activePos.y} r="16" fill="#0284c7" opacity="0.35" className="animate-ping" />
              <circle cx={activePos.x} cy={activePos.y} r="6" fill="#38bdf8" />
              {/* Pin shape */}
              <path 
                d={`M ${activePos.x} ${activePos.y} C ${activePos.x - 12} ${activePos.y - 20} ${activePos.x - 12} ${activePos.y - 32} ${activePos.x} ${activePos.y - 32} C ${activePos.x + 12} ${activePos.y - 32} ${activePos.x + 12} ${activePos.y - 20} Z`} 
                fill="#0284c7" 
                stroke="#ffffff" 
                strokeWidth="1.8" 
              />
              <circle cx={activePos.x} cy={activePos.y - 22} r="4" fill="#ffffff" />
            </g>
          )}
        </svg>

        {/* Zoom Controls Overlay */}
        <div className="absolute right-3 bottom-3 flex flex-col gap-1 z-10">
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); setZoomLevel(prev => Math.min(prev + 0.2, 1.8)); }}
            className="w-7 h-7 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded flex items-center justify-center backdrop-blur-sm transition"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); setZoomLevel(prev => Math.max(prev - 0.2, 0.9)); }}
            className="w-7 h-7 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded flex items-center justify-center backdrop-blur-sm transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interaction Hint Banner */}
        {isInteractive && (
          <div className="absolute left-3 bottom-3 bg-slate-900/85 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 flex items-center gap-1.5 pointer-events-none">
            <Navigation className="w-3 h-3 text-civic-400" />
            <span>Click any location to pin coordinate</span>
          </div>
        )}
      </div>

      {/* Quick Location Preset Badges */}
      {showPresets && isInteractive && (
        <div className="bg-slate-900/90 border-t border-slate-800/80 px-3 py-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-1">Hotspots:</span>
          {PRESET_HOTSPOTS.map((spot, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onLocationSelect({
                address: spot.name,
                landmark: 'Verified city intersection node',
                coordinates: { lat: spot.lat, lng: spot.lng },
                zone: spot.lat > 28.455 ? 'North District' : 'South Corridor'
              })}
              className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 hover:bg-civic-900/60 hover:text-civic-300 border border-slate-700/60 text-slate-300 transition"
            >
              {spot.name.split(',')[0]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
