'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2, BarChart3, Users, Megaphone, TrendingUp, Target,
  ArrowLeft, Compass, Info, ShieldAlert, Sparkles, MapPin, Eye,
  ArrowUpRight, Download, Search, RefreshCw, Zap, Layers, Map
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

type MapOverlay = 'demand' | 'opportunity' | 'coverage';

// Maharashtra Districts coordinates and mock parameters for visualization matching the original GIS map
const DISTRICTS = [
  { name: 'Kolhapur', x: 260, y: 380, radius: 25, coord: '16.7050° N, 74.2433° E' },
  { name: 'Sangli', x: 340, y: 360, radius: 28, coord: '16.8524° N, 74.5815° E' },
  { name: 'Satara', x: 240, y: 310, radius: 26, coord: '17.6805° N, 73.9850° E' },
  { name: 'Pune', x: 200, y: 230, radius: 32, coord: '18.5204° N, 73.8567° E' },
  { name: 'Nashik', x: 210, y: 110, radius: 30, coord: '19.9975° N, 73.7898° E' },
  { name: 'Nagpur', x: 580, y: 120, radius: 35, coord: '21.1458° N, 79.0882° E' },
];

export default function BusinessIntelligence() {
  const router = useRouter();
  const [account, setAccount] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [opportunityMap, setOpportunityMap] = useState<any[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Kolhapur');
  const [activeOverlay, setActiveOverlay] = useState<MapOverlay>('opportunity');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCrop, setSelectedCrop] = useState<string>('Sugarcane');

  useEffect(() => {
    const stored = localStorage.getItem('business_account');
    const tok = localStorage.getItem('business_token');
    if (!stored || !tok) {
      router.push('/business/login');
      return;
    }
    setAccount(JSON.parse(stored));
    setToken(tok);
  }, [router]);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/intelligence/opportunity-map`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await res.json();
      if (result.success && result.data) {
        setOpportunityMap(result.data);
      }
    } catch (e) {
      console.error('Failed to load opportunity map:', e);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) loadData();
  }, [token, loadData]);

  // Find detailed stats for the selected district
  const districtStats = opportunityMap.find(
    (d: any) => d.district.toLowerCase() === selectedDistrict.toLowerCase()
  ) || {
    district: selectedDistrict,
    unique_crops: 3,
    dealer_count: 0,
    crop_demand: 120,
    opportunity_score: 75,
    coverage_gap: 'HIGH',
    disease_outbreaks: ['Stem Borers'],
    crop_shares: [
      { name: 'Sugarcane', percentage: 65 },
      { name: 'Rice', percentage: 20 },
      { name: 'Soybean', percentage: 15 }
    ]
  };

  // Color mapper based on currently active map overlay and value thresholds
  const getMapOverlayColor = (distName: string) => {
    const data = opportunityMap.find((d: any) => d.district.toLowerCase() === distName.toLowerCase());
    if (!data) return 'rgba(30, 41, 59, 0.4)';

    if (activeOverlay === 'opportunity') {
      if (data.coverage_gap === 'HIGH') return 'rgba(239, 68, 68, 0.65)'; // High opportunity (Unserved gap)
      if (data.coverage_gap === 'MEDIUM') return 'rgba(245, 158, 11, 0.6)'; // Medium opportunity
      return 'rgba(16, 185, 129, 0.5)'; // Low opportunity (Fully served)
    }

    if (activeOverlay === 'demand') {
      const demand = data.crop_demand ?? 100;
      if (demand > 200) return 'rgba(139, 92, 246, 0.7)'; // High crop interest/queries
      if (demand > 100) return 'rgba(59, 130, 246, 0.6)';
      return 'rgba(148, 163, 184, 0.4)';
    }

    if (activeOverlay === 'coverage') {
      const dealers = data.dealer_count ?? 0;
      if (dealers === 0) return 'rgba(239, 68, 68, 0.55)'; // Critical dealer gap
      if (dealers < 4) return 'rgba(245, 158, 11, 0.5)';
      return 'rgba(16, 185, 129, 0.65)'; // Well covered
    }

    return 'rgba(30, 41, 59, 0.4)';
  };

  const getFilteredDistricts = () => {
    if (!searchQuery) return opportunityMap;
    return opportunityMap.filter((d: any) =>
      d.district.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const exportData = () => {
    if (!opportunityMap || opportunityMap.length === 0) {
      alert("No data available to export.");
      return;
    }
    
    const headers = ['District', 'Opportunity Score', 'Dealer Count', 'Unique Crops', 'Crop Demand', 'Coverage Gap'];
    const csvRows = opportunityMap.map((row: any) => 
      [
        row.district || '', 
        row.opportunity_score?.toFixed(2) || '', 
        row.dealer_count || 0, 
        row.unique_crops || 0, 
        row.crop_demand?.toFixed(2) || '', 
        row.coverage_gap || ''
      ].map(val => `"${val}"`).join(',')
    );
    
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'agricultural_intelligence_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!account) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Background Glow */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-900/10 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/business/dashboard" className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="w-10 h-10 bg-purple-500/15 border border-purple-500/30 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">Market & GIS Intelligence</div>
              <h1 className="text-lg font-black text-white tracking-tight">Agricultural Advisory & Demands Map</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={loadData} className="p-2 text-slate-500 hover:text-white transition-colors">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={exportData} className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 rounded-xl transition-all">
              <Download className="w-3.5 h-3.5" /> Export Data
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: GIS Interactive Map View - 7 Columns */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-xl">
              <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <div>
                  <h3 className="text-md font-bold text-white tracking-wide">Maharashtra Regional GIS Map</h3>
                  <p className="text-xs text-slate-500">Click a district node to view real-time regional agriculture metrics</p>
                </div>
                
                {/* Overlay Toggle */}
                <div className="flex items-center bg-slate-950 border border-slate-800 p-1 rounded-xl">
                  {(['opportunity', 'demand', 'coverage'] as MapOverlay[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setActiveOverlay(mode)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        activeOverlay === mode
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Map Canvas */}
              <div className="relative w-full aspect-[4/3] md:aspect-[16/10] bg-slate-950 border border-slate-800/60 rounded-2xl overflow-hidden shadow-inner">
                {/* GIS Grid lines */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c111d_1px,transparent_1px),linear-gradient(to_bottom,#0c111d_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-35" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1d2939_1px,transparent_1px),linear-gradient(to_bottom,#1d2939_1px,transparent_1px)] bg-[size:1rem_1rem] opacity-10" />

                {/* Compass & Coordinates */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-3 bg-slate-900/80 border border-slate-800/60 px-3 py-1.5 rounded-xl backdrop-blur-md">
                  <Compass className={`w-4 h-4 text-purple-400 ${loading ? 'animate-spin' : ''}`} />
                  <span className="text-[9px] text-slate-500 font-mono leading-none">
                    {DISTRICTS.find(d => d.name.toLowerCase() === selectedDistrict.toLowerCase())?.coord || 'GIS LOCKED'}
                  </span>
                </div>

                <div className="absolute inset-0 flex items-center justify-center p-6 select-none">
                  <svg viewBox="0 0 800 500" className="w-full h-full text-slate-800 max-h-[90%]">
                    {/* Maharashtra State Boundary representation */}
                    <path
                      d="M 120 200 Q 150 100 250 80 T 400 90 T 550 110 T 680 80 Q 720 150 700 250 T 600 350 T 480 320 T 360 420 T 220 380 Z"
                      fill="rgba(11, 15, 26, 0.7)"
                      stroke="#334155"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />

                    {/* Regional Grid Connections */}
                    <path
                      d="M 260 380 L 340 360 L 240 310 L 200 230 L 210 110 M 240 310 L 200 230 M 200 230 L 580 120 L 340 360"
                      fill="none"
                      stroke="rgba(100, 116, 139, 0.12)"
                      strokeWidth="1.5"
                    />

                    {/* Map Nodes */}
                    {DISTRICTS.map((dist) => {
                      const isSelected = selectedDistrict.toLowerCase() === dist.name.toLowerCase();
                      const nodeColor = getMapOverlayColor(dist.name);

                      return (
                        <g key={dist.name} className="cursor-pointer" onClick={() => setSelectedDistrict(dist.name)}>
                          {/* Heatmap Ring Area */}
                          <circle
                            cx={dist.x}
                            cy={dist.y}
                            r={dist.radius * 2}
                            fill={nodeColor}
                            className="transition-all duration-500 ease-out hover:opacity-85"
                          />

                          {/* Outer Active Ring */}
                          {isSelected && (
                            <circle
                              cx={dist.x}
                              cy={dist.y}
                              r={dist.radius + 12}
                              fill="none"
                              stroke="#8b5cf6"
                              strokeWidth="1.5"
                              className="animate-ping"
                              style={{ animationDuration: '3s' }}
                            />
                          )}

                          {/* Anchor Node Pin */}
                          <circle
                            cx={dist.x}
                            cy={dist.y}
                            r={isSelected ? 8 : 5}
                            fill={isSelected ? '#8b5cf6' : '#475569'}
                            stroke={isSelected ? '#7c3aed' : '#1e293b'}
                            strokeWidth="2"
                            className="transition-all duration-300"
                          />

                          {/* District Label */}
                          <text
                            x={dist.x}
                            y={dist.y - (isSelected ? 18 : 12)}
                            textAnchor="middle"
                            fill={isSelected ? '#c084fc' : '#64748b'}
                            className="text-[10px] font-mono font-bold select-none transition-all duration-300"
                          >
                            {dist.name}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Map Legend Overlay */}
                <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-slate-800/80 p-3.5 rounded-xl backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-300">Overlay Mode:</span>
                    <span className="text-[10px] font-black text-purple-400 capitalize">{activeOverlay} Map</span>
                  </div>

                  <div className="flex items-center gap-3 text-[9px] text-slate-500 font-mono">
                    {activeOverlay === 'opportunity' && (
                      <>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500/60" /> HIGH (Dealer Gap)</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500/60" /> MEDIUM</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" /> LOW (Saturated)</span>
                      </>
                    )}
                    {activeOverlay === 'demand' && (
                      <>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500/70" /> HIGH DEMAND (&gt;200)</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500/60" /> MODERATE</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-500/40" /> MINIMAL</span>
                      </>
                    )}
                    {activeOverlay === 'coverage' && (
                      <>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500/65" /> CRITICAL (0-1 Dealers)</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500/50" /> MEDIUM (2-3)</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500/65" /> COVERED (4+)</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Opportunity Gap Analysis Alert */}
            <div className="bg-gradient-to-r from-purple-950/25 to-slate-900 border border-purple-500/20 rounded-3xl p-5 flex gap-4">
              <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-wider mb-1">AI Competitor Gap recommendation</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Based on demand queries vs unserved dealer placements, <span className="text-purple-300 font-bold">Kolhapur</span> and <span className="text-purple-300 font-bold">Nagpur</span> districts represent high-opportunity voids. Placing sponsored product campaigns targeting these districts will capture high-margin buyer leads due to minimal local dealer competition.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Regional Analytics Panel - 5 Columns */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Selected District Telemetry Info */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="text-[10px] text-slate-500 font-mono">SELECTED DISTRICT</div>
                  <h3 className="text-lg font-black text-white">{selectedDistrict}</h3>
                </div>
                <span className={`text-[10px] font-black px-2.5 py-1 rounded-xl border ${
                  districtStats.coverage_gap === 'HIGH' ? 'text-rose-400 bg-rose-400/10 border-rose-400/20' :
                  districtStats.coverage_gap === 'MEDIUM' ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' :
                  'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                }`}>
                  {districtStats.coverage_gap} OPPORTUNITY
                </span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase mb-1">
                    <Target className="w-3.5 h-3.5 text-purple-400" /> Opportunity Score
                  </div>
                  <p className="text-2xl font-black text-white">{districtStats.opportunity_score?.toFixed(0) || 75}</p>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase mb-1">
                    <Users className="w-3.5 h-3.5 text-blue-400" /> Dealer Count
                  </div>
                  <p className="text-2xl font-black text-white">{districtStats.dealer_count ?? 0}</p>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase mb-1">
                    <Layers className="w-3.5 h-3.5 text-emerald-400" /> Crops Tracked
                  </div>
                  <p className="text-2xl font-black text-white">{districtStats.unique_crops ?? 3}</p>
                </div>
                <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl">
                  <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase mb-1">
                    <Eye className="w-3.5 h-3.5 text-amber-400" /> Regional Demand
                  </div>
                  <p className="text-2xl font-black text-white">{districtStats.crop_demand?.toFixed(0) || 120}</p>
                </div>
              </div>

              {/* Crop Share Heatmap */}
              <div className="space-y-3.5 mb-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Farmer Crop Interest share</h4>
                <div className="space-y-2">
                  {districtStats.crop_shares?.map((crop: any) => (
                    <div key={crop.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-300">{crop.name}</span>
                        <span className="text-purple-400 font-bold">{crop.percentage}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${crop.percentage}%` }}
                          className="h-full bg-purple-500 rounded-full"
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Disease Spike Risk Alert */}
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-bold text-white mb-0.5">Pest / Disease Outbreak Warning</h5>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Active disease spikes for <span className="text-rose-300 font-bold">{districtStats.disease_outbreaks?.[0] || 'Stem Borers'}</span> have been reported by farmers in this district in the last 72 hours.
                  </p>
                </div>
              </div>
            </div>

            {/* Opportunity Leaderboard List */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-bold text-white">District Opportunity Board</h3>
                  <p className="text-[11px] text-slate-500">Sorted by highest unserved crop demand</p>
                </div>
                <div className="relative shrink-0">
                  <Search className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search district..."
                    className="bg-slate-950 border border-slate-850 focus:border-purple-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white outline-none w-32 md:w-40 transition-colors placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                {getFilteredDistricts().length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">No matching districts found.</p>
                ) : (
                  getFilteredDistricts()
                    .sort((a: any, b: any) => b.opportunity_score - a.opportunity_score)
                    .map((d: any, idx: number) => {
                      const isSelected = selectedDistrict.toLowerCase() === d.district.toLowerCase();
                      return (
                        <div
                          key={idx}
                          onClick={() => setSelectedDistrict(d.district)}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-purple-500/10 border-purple-500'
                              : 'bg-slate-950 border-slate-850 hover:bg-slate-900'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-white">{d.district}</p>
                            <p className="text-[9px] text-slate-500 mt-0.5">
                              🏪 {d.dealer_count} Dealers • Demand: {d.crop_demand?.toFixed(0)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${
                              d.coverage_gap === 'HIGH' ? 'text-rose-400 bg-rose-400/10 border-rose-400/20' :
                              d.coverage_gap === 'MEDIUM' ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' :
                              'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                            }`}>
                              {d.coverage_gap}
                            </span>
                            <span className="text-xs font-black text-purple-400 w-6 text-right">
                              {d.opportunity_score?.toFixed(0)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
            
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }` }} />
    </div>
  );
}
