"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, MapPin, Loader2, Search, IndianRupee, 
  LineChart, BarChart3, HelpCircle, ArrowUpRight, Scale, Globe, Table
} from 'lucide-react';
import MarketTicker from '@/components/MarketTicker';

export default function MarketPrices() {
  const [cropName, setCropName] = useState('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState<string | null>(null);
  const [liveData, setLiveData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'prices' | 'insights'>('prices');
  const [filterQuery, setFilterQuery] = useState('');

  const fetchInsights = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim()) return;

    setIsLoading(true);
    setInsights(null);
    setLiveData([]);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/market/insights?cropName=${encodeURIComponent(cropName)}&location=${encodeURIComponent(location)}`, {
        cache: 'no-store'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch market insights');
      }
      
      const data = await response.json();
      setInsights(data.insights);
      setLiveData(data.liveData || []);
      
      // Auto switch tab to insights if no pricing records found, otherwise show live pricing table first
      if (data.liveData && data.liveData.length > 0) {
        setActiveTab('prices');
      } else {
        setActiveTab('insights');
      }
    } catch (error) {
      console.error(error);
      setInsights("An error occurred while fetching market insights. Please check if the backend is running.");
      setLiveData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getPriceBadge = (priceStr: string) => {
    const price = parseInt(priceStr);
    if (isNaN(price)) return 'bg-slate-800 text-slate-400 border-slate-700/50';
    if (price > 6000) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (price > 3500) return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  };

  const getFilteredRecords = () => {
    if (!filterQuery) return liveData;
    const query = filterQuery.toLowerCase();
    return liveData.filter(r => 
      (r.market || '').toLowerCase().includes(query) ||
      (r.district || '').toLowerCase().includes(query) ||
      (r.variety || '').toLowerCase().includes(query) ||
      (r.state || '').toLowerCase().includes(query)
    );
  };

  return (
    <div className="flex w-full min-h-screen bg-slate-950 font-sans text-slate-100 overflow-hidden selection:bg-indigo-500/30">
      
      {/* Background Glow */}
      <div className="absolute top-[0%] left-[20%] w-[40%] h-[40%] rounded-full bg-indigo-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[0%] right-[10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8 z-10 w-full relative h-full">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/60 p-6 rounded-3xl shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-blue-600/20 flex flex-shrink-0 items-center justify-center border border-indigo-500/30 shadow-[0_0_30px_-5px_rgba(99,102,241,0.2)]">
                <TrendingUp className="w-8 h-8 text-indigo-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Market Price & Trends
                </h1>
                <p className="text-slate-400 mt-2 flex items-center gap-2">
                  <LineChart className="w-4 h-4 text-blue-400" /> AI-Powered Agmarknet Mandi Engine
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* LEFT PANEL: stacked parameters form and live ticker (4 Cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Form Section */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/50 backdrop-blur-md border border-slate-800/60 p-6 rounded-3xl shadow-xl"
              >
                <form onSubmit={fetchInsights} className="space-y-5">
                  <h2 className="text-lg font-bold text-indigo-400 flex items-center gap-2">
                    <IndianRupee className="w-5 h-5" /> Query Commodity
                  </h2>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Crop / Commodity Name *</label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 transition-colors rounded-xl p-3 text-sm text-slate-200 placeholder-slate-600 outline-none shadow-inner"
                      placeholder="e.g. Onion, Wheat, Soyabean..."
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Mandi / Market Location</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <MapPin className="h-4 w-4 text-slate-500" />
                      </div>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 transition-colors rounded-xl py-3 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 outline-none shadow-inner"
                        placeholder="e.g. Nashik, Pune, Maharashtra..."
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !cropName.trim()}
                    className="w-full relative group overflow-hidden bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-xs font-black py-4 rounded-xl shadow-[0_0_40px_-10px_rgba(99,102,241,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_60px_-15px_rgba(99,102,241,0.6)]"
                  >
                    <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -translate-x-full skew-x-12" />
                    <span className="flex justify-center items-center gap-2 relative z-10 uppercase tracking-widest">
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Analyzing Mandis...
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4" />
                          Query Markets
                        </>
                      )}
                    </span>
                  </button>
                </form>
              </motion.div>

              {/* Ticker Sidebar Card */}
              <div className="bg-slate-900/40 border border-slate-800/60 p-6 rounded-3xl shadow-xl">
                <MarketTicker />
              </div>
            </div>

            {/* RIGHT PANEL: dynamic split tabs display (8 Cols) */}
            <div className="lg:col-span-8 flex flex-col">
              <AnimatePresence mode="wait">
                {insights ? (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl flex flex-col space-y-6 flex-1 min-h-[500px]"
                  >
                    {/* Tab Toggles */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setActiveTab('prices')}
                          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl border transition-all ${
                            activeTab === 'prices'
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/30'
                              : 'border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <Table className="w-3.5 h-3.5" />
                          Live Mandi Prices ({liveData.length})
                        </button>
                        <button
                          onClick={() => setActiveTab('insights')}
                          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl border transition-all ${
                            activeTab === 'insights'
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/30'
                              : 'border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <BarChart3 className="w-3.5 h-3.5" />
                          AI Market Analyst
                        </button>
                      </div>

                      {activeTab === 'prices' && liveData.length > 0 && (
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-slate-650 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={filterQuery}
                            onChange={e => setFilterQuery(e.target.value)}
                            placeholder="Filter APMC/Variety..."
                            className="bg-slate-950 border border-slate-850 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white outline-none w-44 transition-colors placeholder:text-slate-600 focus:border-indigo-500"
                          />
                        </div>
                      )}
                    </div>

                    {/* Dynamic Tab Body */}
                    <div className="flex-1 overflow-hidden">
                      {activeTab === 'prices' ? (
                        <div className="h-full flex flex-col">
                          {liveData.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                              <Globe className="w-10 h-10 text-slate-700 mb-3" />
                              <p className="text-slate-400 text-sm font-semibold">No Live Records Returned</p>
                              <p className="text-slate-600 text-xs mt-1 max-w-xs">
                                Try adjusting your query parameters. Check the AI analyst tab for broader regional price estimations.
                              </p>
                            </div>
                          ) : (
                            <div className="overflow-x-auto custom-scrollbar flex-1 max-h-[460px]">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider bg-slate-950/30">
                                    <th className="py-3 px-4">Market (APMC)</th>
                                    <th className="py-3 px-4">Variety</th>
                                    <th className="py-3 px-4 text-center">Range (Min-Max)</th>
                                    <th className="py-3 px-4 text-right">Modal Rate</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {getFilteredRecords().map((row, idx) => (
                                    <tr key={idx} className="border-b border-slate-800/40 hover:bg-slate-900/25 transition-colors">
                                      <td className="py-3.5 px-4 font-semibold text-slate-200">
                                        <div className="text-slate-200">{row.market}</div>
                                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{row.district}, {row.state}</div>
                                      </td>
                                      <td className="py-3.5 px-4 text-slate-400 font-medium">
                                        {row.variety || 'Local'}
                                      </td>
                                      <td className="py-3.5 px-4 text-center text-slate-450 font-mono">
                                        ₹{row.min_price} - ₹{row.max_price}
                                      </td>
                                      <td className="py-3.5 px-4 text-right">
                                        <span className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-black font-mono ${getPriceBadge(row.modal_price)}`}>
                                          ₹{row.modal_price}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                          <div className="mt-4 pt-3 border-t border-slate-800/40 flex items-center justify-between text-[10px] text-slate-500">
                            <span className="flex items-center gap-1"><Scale className="w-3.5 h-3.5" /> Mandi rates are shown in INR per Quintal (100 kg)</span>
                            <span>Source: Agmarknet Daily Feeds</span>
                          </div>
                        </div>
                      ) : (
                        <div className="prose prose-invert prose-indigo max-w-none flex-1 max-h-[460px] overflow-y-auto pr-2 custom-scrollbar text-slate-350 whitespace-pre-wrap leading-relaxed text-sm">
                          {insights}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-slate-900/30 border border-slate-800/40 border-dashed rounded-3xl flex-1 flex flex-col items-center justify-center p-12 text-center h-full min-h-[500px]"
                  >
                    <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6">
                      <TrendingUp className="w-10 h-10 text-slate-650" />
                    </div>
                    <h3 className="text-xl font-medium text-slate-400 mb-2">Awaiting Parameters</h3>
                    <p className="text-slate-500 max-w-sm">
                      Enter a crop and your local market to receive recent prices, market trends, and AI-driven advice on the best time to sell.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.8); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(71, 85, 105, 1); }
      `}} />
    </div>
  );
}
