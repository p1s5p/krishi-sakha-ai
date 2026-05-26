"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, TestTube, Loader2, Search, LeafyGreen, ShieldCheck, Droplets } from 'lucide-react';

export default function FertilizerManagement() {
  const [cropName, setCropName] = useState('');
  const [soilType, setSoilType] = useState('');
  const [phase, setPhase] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<string | null>(null);

  const handleRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim()) return;

    setIsLoading(true);
    setRecommendation(null);

    try {
      const response = await fetch(`http://localhost:3000/api/fertilizer/recommend?cropName=${encodeURIComponent(cropName)}&soilType=${encodeURIComponent(soilType)}&phase=${encodeURIComponent(phase)}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch recommendation');
      }
      
      const data = await response.json();
      setRecommendation(data.recommendation);
    } catch (error) {
      console.error(error);
      setRecommendation("An error occurred. Please ensure the backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-slate-950 font-sans text-slate-100 overflow-hidden selection:bg-emerald-500/30">
      
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-yellow-600/10 blur-[150px] pointer-events-none" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8 z-10 w-full relative h-full">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/60 p-6 rounded-3xl shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400/20 to-emerald-600/20 flex flex-shrink-0 items-center justify-center border border-yellow-500/30 shadow-[0_0_30px_-5px_rgba(234,179,8,0.2)]">
                <LeafyGreen className="w-8 h-8 text-yellow-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Fertilizer & Nutrient Guide
                </h1>
                <p className="text-slate-400 mt-2 flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-emerald-400" /> Optimized NPK Balancing
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900/50 backdrop-blur-md border border-slate-800/60 p-6 md:p-8 rounded-3xl shadow-xl flex flex-col justify-between"
            >
              <form onSubmit={handleRecommend} className="space-y-6">
                <h2 className="text-xl font-semibold text-yellow-400 flex items-center gap-2 mb-4">
                  <TestTube className="w-5 h-5" /> Farm Profile
                </h2>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Crop Name *</label>
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500 transition-colors rounded-xl p-3 text-slate-200 placeholder-slate-500 outline-none shadow-inner"
                    placeholder="e.g. Sugarcane, Cotton..."
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Soil Type (Optional)</label>
                  <select
                    className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500 transition-colors rounded-xl p-3 text-slate-200 placeholder-slate-500 outline-none shadow-inner appearance-none"
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                  >
                    <option value="">Select Soil Type...</option>
                    <option value="Alluvial">Alluvial</option>
                    <option value="Black">Black (Regur)</option>
                    <option value="Red">Red & Yellow</option>
                    <option value="Laterite">Laterite</option>
                    <option value="Sandy">Sandy</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Growth Phase (Optional)</label>
                  <select
                    className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500 transition-colors rounded-xl p-3 text-slate-200 placeholder-slate-500 outline-none shadow-inner appearance-none"
                    value={phase}
                    onChange={(e) => setPhase(e.target.value)}
                  >
                    <option value="">Select Phase...</option>
                    <option value="Pre-sowing">Pre-sowing Base</option>
                    <option value="Seedling">Seedling / Early Veg</option>
                    <option value="Flowering">Flowering</option>
                    <option value="Fruiting">Fruiting / Grain filling</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !cropName.trim()}
                  className="w-full relative group overflow-hidden bg-gradient-to-r from-yellow-500 to-emerald-600 text-white font-semibold py-4 rounded-xl shadow-[0_0_40px_-10px_rgba(234,179,8,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_60px_-15px_rgba(234,179,8,0.6)]"
                >
                  <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -translate-x-full skew-x-12" />
                  <span className="flex justify-center items-center gap-2 relative z-10">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating Plan...
                      </>
                    ) : (
                      <>
                        <Search className="w-5 h-5" />
                        Get Recommendation
                      </>
                    )}
                  </span>
                </button>
              </form>
            </motion.div>

            {/* Results Section */}
            <div className="flex flex-col h-full">
              <AnimatePresence mode="wait">
                {recommendation ? (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-6 md:p-8 rounded-3xl shadow-2xl h-full flex flex-col"
                  >
                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-emerald-400 flex items-center gap-3 mb-6">
                      <ShieldCheck className="w-6 h-6 text-yellow-400" />
                      Advice Plan
                    </h3>
                    <div className="prose prose-invert prose-emerald max-w-none flex-1 overflow-y-auto pr-2 custom-scrollbar text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {recommendation}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-slate-900/30 border border-slate-800/40 border-dashed rounded-3xl flex-1 flex flex-col items-center justify-center p-12 text-center h-full min-h-[400px]"
                  >
                    <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6">
                      <TestTube className="w-10 h-10 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-medium text-slate-400 mb-2">Awaiting Crop Details</h3>
                    <p className="text-slate-500 max-w-sm">
                      Provide your crop, soil type, and growth phase for a tailored nutrient profile and fertilizer recommendations.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.8); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(71, 85, 105, 1); }
      `}} />
    </div>
  );
}
