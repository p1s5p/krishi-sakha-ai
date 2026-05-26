"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bug, Search, Loader2, Leaf, ShieldAlert, Sparkles, Activity } from 'lucide-react';

export default function DiseasePestManagement() {
  const [cropName, setCropName] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<string | null>(null);

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim() || !symptoms.trim()) return;

    setIsLoading(true);
    setDiagnosis(null);

    // Call the newly created NestJS Disease & Pest endpoint
    try {
      const response = await fetch(`http://localhost:3000/api/disease-pest/diagnose?cropName=${encodeURIComponent(cropName)}&symptoms=${encodeURIComponent(symptoms)}`);
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      const data = await response.json();
      setDiagnosis(data.diagnosis);
    } catch (error) {
      console.error(error);
      setDiagnosis("An error occurred while fetching the diagnosis. Please make sure the backend is running and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-slate-950 font-sans text-slate-100 overflow-hidden selection:bg-emerald-500/30">
      
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-red-600/10 blur-[120px] pointer-events-none" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8 z-10 w-full relative h-full">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/60 p-6 rounded-3xl shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-600/20 flex flex-shrink-0 items-center justify-center border border-red-500/30 shadow-[0_0_30px_-5px_rgba(239,68,68,0.3)]">
                <Bug className="w-8 h-8 text-red-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Disease & Pest Management
                </h1>
                <p className="text-slate-400 mt-2 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> AI-Powered Crop Diagnosis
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
              <form onSubmit={handleDiagnose} className="space-y-6">
                <h2 className="text-xl font-semibold text-emerald-400 flex items-center gap-2 mb-4">
                  <Activity className="w-5 h-5" /> Describe the Problem
                </h2>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Crop Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Leaf className="h-5 w-5 text-slate-500" />
                    </div>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 transition-colors rounded-xl py-3 pl-12 pr-4 text-slate-200 placeholder-slate-500 outline-none shadow-inner"
                      placeholder="e.g. Tomato, Wheat, Cotton..."
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Symptoms</label>
                  <textarea
                    rows={5}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 transition-colors rounded-xl p-4 text-slate-200 placeholder-slate-500 outline-none shadow-inner resize-none"
                    placeholder="Describe what you see... (e.g. yellow spots on leaves, wilting stems, white powder)"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !cropName.trim() || !symptoms.trim()}
                  className="w-full relative group overflow-hidden bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold py-4 rounded-xl shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_60px_-15px_rgba(16,185,129,0.7)]"
                >
                  <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -translate-x-full skew-x-12" />
                  <span className="flex justify-center items-center gap-2 relative z-10">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Search className="w-5 h-5" />
                        Diagnose Now
                      </>
                    )}
                  </span>
                </button>
              </form>
            </motion.div>

            {/* Results Section */}
            <div className="flex flex-col h-full">
              <AnimatePresence mode="wait">
                {diagnosis ? (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-6 md:p-8 rounded-3xl shadow-2xl h-full flex flex-col"
                  >
                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300 flex items-center gap-3 mb-6">
                      <Sparkles className="w-6 h-6 text-emerald-400" />
                      AI Diagnosis Report
                    </h3>
                    <div className="prose prose-invert prose-emerald max-w-none flex-1 overflow-y-auto pr-2 custom-scrollbar text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {diagnosis}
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
                      <Bug className="w-10 h-10 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-medium text-slate-400 mb-2">Awaiting Symptoms</h3>
                    <p className="text-slate-500 max-w-sm">
                      Enter the crop name and describe the symptoms you are observing to receive a detailed AI-powered diagnosis.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* Global styles for scrollbar needed in this component locally */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(51, 65, 85, 0.8);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(71, 85, 105, 1);
        }
      `}} />
    </div>
  );
}
