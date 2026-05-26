'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Droplet, Compass, Activity, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';

interface SoilProfile {
  soil_type: string;
  ph_level: number;
  nutrient_score: number;
  fertility: string;
  texture: string;
  drainage: string;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
}

interface SoilCardProps {
  soil: SoilProfile;
}

export default function SoilCard({ soil }: SoilCardProps) {
  // Determine pH description
  const getPhStatus = (ph: number) => {
    if (ph < 6.0) return { label: 'Highly Acidic', color: 'text-red-400 bg-red-500/10 border-red-500/30' };
    if (ph < 6.5) return { label: 'Slightly Acidic', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
    if (ph <= 7.5) return { label: 'Neutral / Ideal', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
    if (ph <= 8.2) return { label: 'Slightly Alkaline', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' };
    return { label: 'Alkaline', color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' };
  };

  const phStatus = getPhStatus(soil.ph_level);

  // Helper for NPK badges
  const getNutrientBadge = (val: string) => {
    switch (val.toLowerCase()) {
      case 'high':
        return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      case 'moderate':
      case 'medium':
        return 'text-amber-400 bg-amber-500/10 border border-amber-500/20';
      case 'low':
      default:
        return 'text-rose-400 bg-rose-500/10 border border-rose-500/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 p-6 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full group hover:border-slate-700/80 transition-all duration-300"
    >
      {/* Decorative Glow */}
      <div className="absolute -top-12 -right-12 w-24 h-24 rounded-full bg-emerald-500/10 blur-xl pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-500" />

      {/* Title Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2.5">
          <span className="w-9 h-9 bg-emerald-500/15 border border-emerald-500/35 rounded-xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
          </span>
          Soil Intelligence
        </h3>
        <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-1 rounded bg-slate-850 border border-slate-800 text-slate-400">
          GIS Dynamic Profile
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Soil Type */}
        <div className="col-span-2 bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Soil Classification</span>
          <h4 className="text-lg font-extrabold text-white mt-1">{soil.soil_type}</h4>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[11px] text-slate-400">Texture: <span className="text-slate-200 font-medium">{soil.texture}</span></span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            <span className="text-[11px] text-slate-400">Drainage: <span className="text-slate-200 font-medium">{soil.drainage}</span></span>
          </div>
        </div>

        {/* PH level */}
        <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">pH Level</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-white">{soil.ph_level.toFixed(1)}</span>
              <span className="text-xs text-slate-400">pH scale</span>
            </div>
          </div>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border text-center mt-3 ${phStatus.color}`}>
            {phStatus.label}
          </span>
        </div>

        {/* Nutrient Score */}
        <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">Nutrient Score</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-emerald-400">{soil.nutrient_score}%</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${soil.nutrient_score}%` }} 
              />
            </div>
            <div className="flex justify-between items-center text-[9px] text-slate-500 mt-1 font-mono">
              <span>FERTILITY</span>
              <span className="text-slate-300 font-bold">{soil.fertility}</span>
            </div>
          </div>
        </div>
      </div>

      {/* NPK Breakdown */}
      <div className="bg-slate-950/50 border border-slate-800/60 p-4.5 rounded-2xl flex-1 flex flex-col justify-between">
        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono mb-3 block">Chemical N-P-K Breakdown</span>
        <div className="grid grid-cols-3 gap-2 flex-1 items-center">
          {/* N */}
          <div className="bg-slate-900/60 border border-slate-800/40 p-2.5 rounded-xl text-center flex flex-col items-center">
            <span className="text-xs font-black text-slate-500 font-mono">N</span>
            <span className="text-[10px] text-slate-400 mt-0.5 font-semibold">Nitrogen</span>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full mt-2 ${getNutrientBadge(soil.nitrogen)}`}>
              {soil.nitrogen}
            </span>
          </div>

          {/* P */}
          <div className="bg-slate-900/60 border border-slate-800/40 p-2.5 rounded-xl text-center flex flex-col items-center">
            <span className="text-xs font-black text-slate-500 font-mono">P</span>
            <span className="text-[10px] text-slate-400 mt-0.5 font-semibold">Phosphorus</span>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full mt-2 ${getNutrientBadge(soil.phosphorus)}`}>
              {soil.phosphorus}
            </span>
          </div>

          {/* K */}
          <div className="bg-slate-900/60 border border-slate-800/40 p-2.5 rounded-xl text-center flex flex-col items-center">
            <span className="text-xs font-black text-slate-500 font-mono">K</span>
            <span className="text-[10px] text-slate-400 mt-0.5 font-semibold">Potassium</span>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full mt-2 ${getNutrientBadge(soil.potassium)}`}>
              {soil.potassium}
            </span>
          </div>
        </div>

        {/* Warning or Tip overlay based on pH or nutrient score */}
        <div className="mt-3.5 pt-3 border-t border-slate-850 flex items-start gap-2 text-[10px] text-slate-400 leading-normal">
          <Droplet className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
          <span>
            {soil.ph_level > 7.5 
              ? 'Soil is slightly alkaline. Consider applying organic compost or sulphur to lower pH for optimum micro-nutrient uptake.'
              : soil.ph_level < 6.5 
              ? 'Soil is slightly acidic. Applying lime (calcium carbonate) can help neutralize pH levels.'
              : 'Soil is in the ideal neutral range! Great for N-P-K nutrient uptake and root development.'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
