'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ChevronDown, ChevronUp, Sparkles, BrainCircuit, Info, Thermometer, CloudRain, Calendar, Layers, Loader2 } from 'lucide-react';

export interface CropSuitabilityResult {
  cropId: number;
  cropName: string;
  score: number;
  soilMatch: number;
  climateMatch: number;
  rainfallMatch: number;
  seasonMatch: number;
  soilStatus: string;
  climateStatus: string;
  rainfallStatus: string;
  seasonStatus: string;
}

interface CropSuitabilityPanelProps {
  suitability: CropSuitabilityResult[];
  onQueryAdvisory: (cropName: string) => void;
  isLoadingAdvisory: boolean;
  activeCrop?: string;
  setActiveCrop?: (cropName: string) => void;
}

export default function CropSuitabilityPanel({
  suitability,
  onQueryAdvisory,
  isLoadingAdvisory,
  activeCrop,
  setActiveCrop,
}: CropSuitabilityPanelProps) {
  const [expandedCrop, setExpandedCrop] = useState<string | null>(null);

  if (!suitability || suitability.length === 0) {
    return (
      <div className="bg-slate-900/40 border border-slate-800/80 p-8 rounded-3xl text-center flex flex-col items-center justify-center h-full border-dashed">
        <Info className="w-10 h-10 text-slate-600 mb-3" />
        <h4 className="text-slate-400 font-semibold">No Compatibility Scores</h4>
        <p className="text-slate-500 text-xs mt-1 max-w-xs">
          Select or lock in a farm district/location to compute regional crop suitability indexes.
        </p>
      </div>
    );
  }

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 60) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  const getScoreProgressBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const handleCropClick = (cropName: string) => {
    if (expandedCrop === cropName) {
      setExpandedCrop(null);
    } else {
      setExpandedCrop(cropName);
      if (setActiveCrop) {
        setActiveCrop(cropName);
      }
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 p-6 rounded-3xl shadow-2xl flex flex-col h-full group hover:border-slate-700/80 transition-all duration-300">
      {/* Decorative Glow */}
      <div className="absolute -bottom-12 -left-12 w-24 h-24 rounded-full bg-purple-500/10 blur-xl pointer-events-none group-hover:bg-purple-500/20 transition-all duration-500" />

      {/* Header */}
      <div className="flex items-center justify-between mb-5 shrink-0">
        <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2.5">
          <span className="w-9 h-9 bg-purple-500/15 border border-purple-500/35 rounded-xl flex items-center justify-center shadow-lg">
            <CheckCircle2 className="w-4.5 h-4.5 text-purple-400" />
          </span>
          Crop Compatibility Scoring
        </h3>
        <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-1 rounded bg-slate-850 border border-slate-800 text-slate-400">
          Ranked Analysis
        </span>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar max-h-[480px]">
        {suitability.map((item, idx) => {
          const isExpanded = expandedCrop === item.cropName;
          const scoreClass = getScoreColor(item.score);
          const barColor = getScoreProgressBg(item.score);

          return (
            <motion.div
              key={item.cropId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`bg-slate-950/40 border rounded-2xl overflow-hidden transition-all duration-300 ${
                isExpanded 
                  ? 'border-purple-500/40 bg-slate-950/70 shadow-[0_0_20px_-5px_rgba(139,92,246,0.15)]' 
                  : 'border-slate-800/60 hover:border-slate-700/60'
              }`}
            >
              {/* Header block (clickable) */}
              <div
                onClick={() => handleCropClick(item.cropName)}
                className="flex items-center justify-between p-4 cursor-pointer select-none hover:bg-slate-900/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {/* Rank circle */}
                  <span className="w-6 h-6 rounded-full bg-slate-850 border border-slate-800 text-[10px] text-slate-400 font-mono font-bold flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-wide capitalize">
                      {item.cropName}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Compatibility Ratio
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Suitability score badge */}
                  <span className={`text-xs font-black px-2.5 py-1 rounded-full border ${scoreClass}`}>
                    {item.score}%
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </div>
              </div>

              {/* Collapsible Details Area */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden border-t border-slate-900/60"
                  >
                    <div className="p-4 bg-slate-950/30 space-y-4">
                      {/* Metric Breakdowns Grid */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {/* Soil */}
                        <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-xl">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                            <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Soil Match</span>
                            <span className="font-bold text-emerald-400">{item.soilMatch}%</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mb-1">
                            <div className="bg-emerald-500 h-full" style={{ width: `${item.soilMatch}%` }} />
                          </div>
                          <span className="text-[9px] text-slate-500 block truncate">{item.soilStatus}</span>
                        </div>

                        {/* Climate */}
                        <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-xl">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                            <span className="flex items-center gap-1.5"><Thermometer className="w-3.5 h-3.5 text-blue-400 shrink-0" /> Climate</span>
                            <span className="font-bold text-blue-400">{item.climateMatch}%</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mb-1">
                            <div className="bg-blue-500 h-full" style={{ width: `${item.climateMatch}%` }} />
                          </div>
                          <span className="text-[9px] text-slate-500 block truncate">{item.climateStatus}</span>
                        </div>

                        {/* Rainfall */}
                        <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-xl">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                            <span className="flex items-center gap-1.5"><CloudRain className="w-3.5 h-3.5 text-cyan-400 shrink-0" /> Water needs</span>
                            <span className="font-bold text-cyan-400">{item.rainfallMatch}%</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mb-1">
                            <div className="bg-cyan-500 h-full" style={{ width: `${item.rainfallMatch}%` }} />
                          </div>
                          <span className="text-[9px] text-slate-500 block truncate">{item.rainfallStatus}</span>
                        </div>

                        {/* Season */}
                        <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-xl">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" /> Planting</span>
                            <span className="font-bold text-purple-400">{item.seasonMatch}%</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mb-1">
                            <div className="bg-purple-500 h-full" style={{ width: `${item.seasonMatch}%` }} />
                          </div>
                          <span className="text-[9px] text-slate-500 block truncate">{item.seasonStatus}</span>
                        </div>
                      </div>

                      {/* AI Advisor Button */}
                      <button
                        onClick={() => onQueryAdvisory(item.cropName)}
                        disabled={isLoadingAdvisory}
                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-3 px-4 rounded-xl shadow-[0_0_20px_-5px_rgba(139,92,246,0.4)] hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.6)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50 disabled:cursor-not-allowed group/btn"
                      >
                        {isLoadingAdvisory ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Synthesizing Soil & Climate Matrix...
                          </>
                        ) : (
                          <>
                            <BrainCircuit className="w-4 h-4 text-purple-200 group-hover/btn:rotate-12 transition-transform" />
                            Query Hyperlocal Gemini AI Advisory
                            <Sparkles className="w-3.5 h-3.5 text-purple-200 animate-pulse ml-0.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.4); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.4); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.7); }
      `}} />
    </div>
  );
}
