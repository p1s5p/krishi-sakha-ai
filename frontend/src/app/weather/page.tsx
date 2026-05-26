"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudRain, Wind, Thermometer, Droplets, MapPin, Loader2, Search, Zap, Leaf } from 'lucide-react';

export default function WeatherIntelligence() {
  const [location, setLocation] = useState('');
  const [cropName, setCropName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  const fetchWeather = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;

    setIsLoading(true);
    setReport(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/weather/insights?location=${encodeURIComponent(location)}&cropName=${encodeURIComponent(cropName)}`, {
        cache: 'no-store'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch weather insights');
      }
      
      const data = await response.json();
      setReport(data);
    } catch (error) {
      console.error(error);
      setReport({ error: "An error occurred while fetching weather data. Please check the backend connection." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-slate-950 font-sans text-slate-100 overflow-hidden selection:bg-cyan-500/30">
      
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[10%] w-[60%] h-[60%] rounded-full bg-cyan-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8 z-10 w-full relative h-full">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/60 p-6 rounded-3xl shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-blue-600/20 flex flex-shrink-0 items-center justify-center border border-cyan-500/30 shadow-[0_0_30px_-5px_rgba(6,182,212,0.2)]">
                <CloudRain className="w-8 h-8 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Weather Intelligence
                </h1>
                <p className="text-slate-400 mt-2 flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-cyan-400" /> Real-time Irrigation & Climate Advisory
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Form Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900/50 backdrop-blur-md border border-slate-800/60 p-6 md:p-8 rounded-3xl shadow-xl flex flex-col h-full"
            >
              <form onSubmit={fetchWeather} className="space-y-6 flex-1 flex flex-col">
                <h2 className="text-xl font-semibold text-cyan-400 flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5" /> Farm Coordinates
                </h2>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Village, City, or District *</label>
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 transition-colors rounded-xl p-4 text-slate-200 placeholder-slate-500 outline-none shadow-inner"
                    placeholder="e.g. Nashik, Maharashtra"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Current Primary Crop (Optional)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Leaf className="h-5 w-5 text-slate-500" />
                    </div>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 transition-colors rounded-xl py-4 pl-12 pr-4 text-slate-200 placeholder-slate-500 outline-none shadow-inner"
                      placeholder="e.g. Grape, Onion, Wheat..."
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex-1" />

                <button
                  type="submit"
                  disabled={isLoading || !location.trim()}
                  className="w-full relative group overflow-hidden bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold py-4 rounded-xl shadow-[0_0_40px_-10px_rgba(6,182,212,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_60px_-15px_rgba(6,182,212,0.6)] mt-4"
                >
                  <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -translate-x-full skew-x-12" />
                  <span className="flex justify-center items-center gap-2 relative z-10">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Fetching Meteorology...
                      </>
                    ) : (
                      <>
                        <Search className="w-5 h-5" />
                        Get Weather Advisory
                      </>
                    )}
                  </span>
                </button>
              </form>
            </motion.div>

            {/* Results Section */}
            <div className="flex flex-col h-full">
              <AnimatePresence mode="wait">
                {report && !report.error ? (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col gap-6 h-full"
                  >
                    {/* Live Data Widgets */}
                    {report.weather && (
                      <div className="grid grid-cols-3 gap-4">
                        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg">
                          <Thermometer className="w-6 h-6 text-red-400 mb-2" />
                          <span className="text-2xl font-bold text-white">{report.weather.temperature}°C</span>
                          <span className="text-xs text-slate-400">Temperature</span>
                        </div>
                        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg">
                          <Droplets className="w-6 h-6 text-blue-400 mb-2" />
                          <span className="text-2xl font-bold text-white">{report.weather.humidity}%</span>
                          <span className="text-xs text-slate-400">Humidity</span>
                        </div>
                        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg">
                          <Wind className="w-6 h-6 text-slate-300 mb-2" />
                          <span className="text-2xl font-bold text-white">{report.weather.wind} <span className="text-sm">km/h</span></span>
                          <span className="text-xs text-slate-400">Wind</span>
                        </div>
                      </div>
                    )}

                    {/* AI Insights Card */}
                    <div className="bg-slate-800/80 backdrop-blur-xl border border-cyan-900/50 p-6 md:p-8 rounded-3xl shadow-2xl flex-1 flex flex-col">
                      <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 flex items-center gap-3 mb-4">
                        <Zap className="w-5 h-5 text-cyan-400" />
                        AI Agronomy Advisory
                      </h3>
                      <div className="prose prose-invert prose-cyan max-w-none flex-1 overflow-y-auto pr-2 custom-scrollbar text-slate-300 whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                        {report.advice}
                      </div>
                    </div>
                  </motion.div>
                ) : report && report.error ? (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-red-900/20 border border-red-800/40 rounded-3xl flex-1 flex flex-col items-center justify-center p-8 text-center"
                  >
                    <p className="text-red-400">{report.error}</p>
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
                      <CloudRain className="w-10 h-10 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-medium text-slate-400 mb-2">Weather & Irrigation</h3>
                    <p className="text-slate-500 max-w-sm text-sm">
                      Enter your village/city to fetch real-time climate telemetry and localized AI-irrigation schedules.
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
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(6, 182, 212, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(6, 182, 212, 0.8); }
      `}} />
    </div>
  );
}
