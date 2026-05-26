'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CloudRain, Sun, Droplets, ShieldAlert, ThermometerSnowflake, Wind } from 'lucide-react';

interface ClimateProfile {
  climate_zone: string;
  rainfall: number;
  avg_temperature: number;
  humidity: number;
  heat_stress_risk: string;
  rainfall_pattern: string;
}

interface ClimateCardProps {
  climate: ClimateProfile;
}

export default function ClimateCard({ climate }: ClimateCardProps) {
  // Determine heat stress badge styling
  const getHeatStressStyle = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'high':
        return 'text-red-400 bg-red-500/10 border border-red-500/25';
      case 'moderate':
      case 'moderate to high':
        return 'text-amber-400 bg-amber-500/10 border border-amber-500/25';
      case 'low':
      case 'low to moderate':
      default:
        return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/25';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="relative bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 p-6 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full group hover:border-slate-700/80 transition-all duration-300"
    >
      {/* Decorative Glow */}
      <div className="absolute -top-12 -right-12 w-24 h-24 rounded-full bg-blue-500/10 blur-xl pointer-events-none group-hover:bg-blue-500/20 transition-all duration-500" />

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2.5">
          <span className="w-9 h-9 bg-blue-500/15 border border-blue-500/35 rounded-xl flex items-center justify-center shadow-lg">
            <Sun className="w-4.5 h-4.5 text-blue-400" />
          </span>
          Climate Intelligence
        </h3>
        <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-1 rounded bg-slate-850 border border-slate-800 text-slate-400">
          Meteorological Sensors
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Climate Zone */}
        <div className="col-span-2 bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Micro-Climate Zone</span>
          <h4 className="text-lg font-extrabold text-white mt-1">{climate.climate_zone}</h4>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            Pattern: <span className="text-slate-200 font-medium">{climate.rainfall_pattern}</span>
          </p>
        </div>

        {/* Avg Temperature */}
        <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Avg Temperature</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-white">{climate.avg_temperature.toFixed(1)}</span>
              <span className="text-xs text-slate-400">°C</span>
            </div>
          </div>
          <span className="text-[10.5px] text-slate-400 mt-3 flex items-center gap-1.5">
            <ThermometerSnowflake className="w-3.5 h-3.5 text-blue-400 shrink-0" /> 
            Seasonal Range Optimal
          </span>
        </div>

        {/* Annual Rainfall */}
        <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Annual Rainfall</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-extrabold text-blue-400">{climate.rainfall}</span>
              <span className="text-xs text-slate-400">mm</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${Math.min(100, (climate.rainfall / 1600) * 100)}%` }} 
              />
            </div>
            <div className="flex justify-between items-center text-[9px] text-slate-500 mt-1 font-mono">
              <span>WATER INDEX</span>
              <span className="text-slate-300 font-bold">
                {climate.rainfall > 1000 ? 'Wet' : climate.rainfall > 700 ? 'Moderate' : 'Dry'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Humidity & Heat Stress */}
      <div className="bg-slate-950/50 border border-slate-800/60 p-4.5 rounded-2xl flex-1 flex flex-col justify-between">
        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono mb-3 block">Environmental Aggregates</span>
        
        <div className="grid grid-cols-2 gap-4 flex-1 items-center">
          {/* Relative Humidity */}
          <div className="bg-slate-900/60 border border-slate-800/40 p-3.5 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20">
              <Droplets className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Humidity</span>
              <span className="text-lg font-black text-white">{climate.humidity}%</span>
            </div>
          </div>

          {/* Heat Stress Risk */}
          <div className="bg-slate-900/60 border border-slate-800/40 p-3.5 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/20">
              <CloudRain className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Heat Risk</span>
              <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 ${getHeatStressStyle(climate.heat_stress_risk)}`}>
                {climate.heat_stress_risk}
              </span>
            </div>
          </div>
        </div>

        {/* Regional Alert / Smart Advisory insight */}
        <div className="mt-3.5 pt-3 border-t border-slate-850 flex items-start gap-2 text-[10px] text-slate-400 leading-normal">
          <ShieldAlert className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5 animate-pulse" />
          <span>
            {climate.heat_stress_risk.toLowerCase().includes('high')
              ? 'High heat stress detected. Ensure proper crop canopy management and schedule early morning micro-irrigation to mitigate evapotranspiration.'
              : climate.rainfall < 600
              ? 'Low historical rainfall zone. Prioritize drip irrigation setups and select highly drought-resilient crops like sorghum or millet.'
              : 'Climate parameters are highly stable. Ideal meteorological conditions for active seedling germination and early vegetative stages.'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
