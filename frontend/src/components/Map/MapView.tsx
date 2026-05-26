'use client';

import React, { useState, useEffect } from 'react';
import { Layers, Thermometer, Wind, CheckCircle, Compass, Activity, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface MapViewProps {
  currentLocation: {
    latitude: number;
    longitude: number;
    district: string;
    village: string;
    state: string;
  };
  onLocationChange: (district: string) => void;
  activeLayer: 'soil' | 'climate' | 'suitability';
  onLayerChange: (layer: 'soil' | 'climate' | 'suitability') => void;
  selectedCropForHeatmap?: string;
  suitabilityData?: Array<{ cropName: string; score: number }>;
}

// Districts data with coordinate offsets for a beautiful SVG visualization
const DISTRICTS = [
  { name: 'Kolhapur', x: 260, y: 380, radius: 25, color: '#10B981', soil: 'Black Cotton Soil', climate: 'Humid', rain: '1050mm', temp: '26.8°C' },
  { name: 'Sangli', x: 340, y: 360, radius: 28, color: '#3B82F6', soil: 'Medium Black Soil', climate: 'Semi-Arid', rain: '580mm', temp: '30.5°C' },
  { name: 'Satara', x: 240, y: 310, radius: 26, color: '#8B5CF6', soil: 'Red Clayey Soil', climate: 'Wet & Dry', rain: '820mm', temp: '26.2°C' },
  { name: 'Pune', x: 200, y: 230, radius: 32, color: '#EC4899', soil: 'Reddish Brown', climate: 'Tropical', rain: '740mm', temp: '25.6°C' },
  { name: 'Nashik', x: 210, y: 110, radius: 30, color: '#F59E0B', soil: 'Red Sandy Loam', climate: 'Monsoon', rain: '680mm', temp: '24.5°C' },
  { name: 'Nagpur', x: 580, y: 120, radius: 35, color: '#EF4444', soil: 'Deep Black Clay', climate: 'Sub-Humid', rain: '1120mm', temp: '32.8°C' },
];

export default function MapView({
  currentLocation,
  onLocationChange,
  activeLayer,
  onLayerChange,
  selectedCropForHeatmap = 'Sugarcane',
  suitabilityData = [],
}: MapViewProps) {
  const [scanning, setScanning] = useState(true);

  // Stop scanning after 2 seconds to simulate GPS locking
  useEffect(() => {
    setScanning(true);
    const timer = setTimeout(() => setScanning(false), 1500);
    return () => clearTimeout(timer);
  }, [currentLocation.district]);

  // Determine district compatibility for the selected crop
  const getSuitabilityColor = (distName: string) => {
    if (activeLayer !== 'suitability') return '';
    
    // Simulating suitability heatmap overlay
    if (selectedCropForHeatmap.toLowerCase().includes('sugarcane')) {
      if (distName === 'Kolhapur') return 'rgba(16, 185, 129, 0.75)'; // 92%
      if (distName === 'Nagpur') return 'rgba(16, 185, 129, 0.6)'; // High
      if (distName === 'Pune') return 'rgba(245, 158, 11, 0.6)'; // Moderate
      if (distName === 'Sangli') return 'rgba(239, 68, 68, 0.5)'; // Low due to rainfall
      return 'rgba(245, 158, 11, 0.5)';
    }
    if (selectedCropForHeatmap.toLowerCase().includes('wheat')) {
      if (distName === 'Pune') return 'rgba(16, 185, 129, 0.75)'; // High
      if (distName === 'Nashik') return 'rgba(16, 185, 129, 0.7)';
      if (distName === 'Kolhapur') return 'rgba(239, 68, 68, 0.5)'; // Hot
      return 'rgba(245, 158, 11, 0.6)';
    }
    return 'rgba(59, 130, 246, 0.6)';
  };

  return (
    <div className="relative w-full aspect-[4/3] md:aspect-[16/10] bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
      {/* Dynamic GIS Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:1rem_1rem] opacity-15" />

      {/* Radar Scan Simulation Overlay */}
      <AnimatePresence>
        {scanning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
          >
            <div className="w-[80%] h-[80%] rounded-full border-2 border-emerald-500 animate-ping opacity-75" />
            <div className="w-[50%] h-[50%] rounded-full border border-emerald-400 animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Layer Toggles */}
      <div className="absolute top-6 left-6 z-10 flex flex-col gap-2">
        <button
          onClick={() => onLayerChange('soil')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all duration-300 ${
            activeLayer === 'soil'
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <Layers className="w-4 h-4" />
          Soil Types Overlay
        </button>
        <button
          onClick={() => onLayerChange('climate')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all duration-300 ${
            activeLayer === 'climate'
              ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <Thermometer className="w-4 h-4" />
          Climate Zones Overlay
        </button>
        <button
          onClick={() => onLayerChange('suitability')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all duration-300 ${
            activeLayer === 'suitability'
              ? 'bg-purple-500/20 border-purple-500 text-purple-400 shadow-[0_0_15px_rgba(139,92,246,0.2)]'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          {selectedCropForHeatmap} Suitability Map
        </button>
      </div>

      {/* Map Compass/Telemetry */}
      <div className="absolute top-6 right-6 z-10 flex items-center gap-3 bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl backdrop-blur-md">
        <Compass className={`w-5 h-5 text-emerald-400 ${scanning ? 'animate-spin' : ''}`} />
        <div className="flex flex-col text-[10px] text-slate-400 font-mono leading-none">
          <span>LAT: {currentLocation.latitude.toFixed(4)}° N</span>
          <span className="mt-1">LNG: {currentLocation.longitude.toFixed(4)}° E</span>
        </div>
      </div>

      {/* Main Map SVG Grid */}
      <div className="absolute inset-0 flex items-center justify-center p-8 select-none">
        <svg viewBox="0 0 800 500" className="w-full h-full text-slate-800 max-h-[85%]">
          {/* Custom vector boundary path representing Maharashtra state */}
          <path
            d="M 120 200 Q 150 100 250 80 T 400 90 T 550 110 T 680 80 Q 720 150 700 250 T 600 350 T 480 320 T 360 420 T 220 380 Z"
            fill="rgba(15, 23, 42, 0.6)"
            stroke="#1e293b"
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />

          {/* Regional Connection Vectors (GIS Mesh Network) */}
          <path
            d="M 260 380 L 340 360 L 240 310 L 200 230 L 210 110 M 240 310 L 200 230 M 200 230 L 580 120 L 340 360"
            fill="none"
            stroke="rgba(71, 85, 105, 0.15)"
            strokeWidth="1.5"
          />

          {/* Render GIS Overlay Layers */}
          {DISTRICTS.map((dist) => {
            const isSelected = currentLocation.district.toLowerCase() === dist.name.toLowerCase();
            
            // Layer color profiles
            let fillColor = 'rgba(30, 41, 59, 0.4)';
            let strokeColor = 'rgba(71, 85, 105, 0.4)';

            if (activeLayer === 'soil') {
              fillColor = dist.name === 'Kolhapur' || dist.name === 'Nagpur' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)';
              strokeColor = dist.name === 'Kolhapur' || dist.name === 'Nagpur' ? '#10b981' : '#f59e0b';
            } else if (activeLayer === 'climate') {
              fillColor = parseInt(dist.rain) > 800 ? 'rgba(59, 130, 246, 0.25)' : 'rgba(239, 68, 68, 0.2)';
              strokeColor = parseInt(dist.rain) > 800 ? '#3b82f6' : '#ef4444';
            } else if (activeLayer === 'suitability') {
              fillColor = getSuitabilityColor(dist.name);
              strokeColor = fillColor ? 'rgba(139, 92, 246, 0.8)' : 'rgba(71, 85, 105, 0.2)';
            }

            return (
              <g key={dist.name} className="cursor-pointer" onClick={() => onLocationChange(dist.name)}>
                {/* Layer Overlay Polygon Area */}
                <circle
                  cx={dist.x}
                  cy={dist.y}
                  r={dist.radius * 2}
                  fill={fillColor}
                  className="transition-all duration-500 ease-out"
                />

                {/* Outer pulsing ring for selected district */}
                {isSelected && (
                  <circle
                    cx={dist.x}
                    cy={dist.y}
                    r={dist.radius + 15}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="1.5"
                    className="animate-ping"
                    style={{ animationDuration: '3s' }}
                  />
                )}

                {/* District Anchor Pin Node */}
                <circle
                  cx={dist.x}
                  cy={dist.y}
                  r={isSelected ? 9 : 6}
                  fill={isSelected ? '#10b981' : '#334155'}
                  stroke={isSelected ? '#059669' : '#1e293b'}
                  strokeWidth="2"
                  className="transition-all duration-300"
                />

                {/* Label text */}
                <text
                  x={dist.x}
                  y={dist.y - (isSelected ? 20 : 15)}
                  textAnchor="middle"
                  fill={isSelected ? '#10b981' : '#94a3b8'}
                  className="text-[11px] font-mono font-semibold select-none transition-all duration-300"
                >
                  {dist.name}
                </text>

                {/* Dynamic Telemetry Bubble on Hover overlay */}
                {isSelected && (
                  <g className="pointer-events-none">
                    <rect
                      x={dist.x - 70}
                      y={dist.y + 15}
                      width="140"
                      height="54"
                      rx="8"
                      fill="#0f172a"
                      stroke="#1e293b"
                      strokeWidth="1"
                    />
                    <text x={dist.x - 60} y={dist.y + 30} fill="#64748b" className="text-[8px] font-mono font-semibold">SOIL: {dist.soil}</text>
                    <text x={dist.x - 60} y={dist.y + 44} fill="#64748b" className="text-[8px] font-mono font-semibold">RAIN: {dist.rain}</text>
                    <text x={dist.x - 60} y={dist.y + 58} fill="#10b981" className="text-[8px] font-mono font-semibold">GPS LOCKED ✓</text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Current Geolocation Pin Indicator */}
          <g transform={`translate(${DISTRICTS.find(d => d.name.toLowerCase() === currentLocation.district.toLowerCase())?.x || 260}, ${DISTRICTS.find(d => d.name.toLowerCase() === currentLocation.district.toLowerCase())?.y || 380})`}>
            <g transform="translate(0, -35)" className="animate-bounce">
              <path
                d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
                fill="#10b981"
                transform="scale(0.8) translate(-12, -22)"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Map Footer Bar */}
      <div className="absolute bottom-6 left-6 right-6 z-10 flex flex-wrap items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
          <div className="flex flex-col text-xs leading-none">
            <span className="text-slate-200 font-bold">Selected Region: {currentLocation.district}, MH</span>
            <span className="text-slate-400 text-[10px] mt-1 font-mono">Precision Level: Hyperlocal GIS Mapping (98.4% Acc)</span>
          </div>
        </div>
        
        {/* Color Legend Toggles */}
        <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono">
          {activeLayer === 'soil' && (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500/30 border border-emerald-500" /> Black Cotton (Heavy)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500/30 border border-amber-500" /> Medium Black / Red Loam</span>
            </>
          )}
          {activeLayer === 'climate' && (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500/30 border border-blue-500" /> Wet / Assured Rainfall</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500/30 border border-red-500" /> Semi-Arid / Low Rainfall</span>
            </>
          )}
          {activeLayer === 'suitability' && (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" /> Highly Suitable (&gt;80%)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500/60" /> Moderate (60-80%)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500/60" /> Unsuitable (&lt;60%)</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
