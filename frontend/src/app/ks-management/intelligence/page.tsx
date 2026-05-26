"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, Map, TrendingUp, AlertTriangle, ShoppingCart, Globe, FileText, Download, Filter, Search, BarChart3, ShieldCheck } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';

export default function HyperlocalIntelligence() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchIntelligence();
  }, []);

  const fetchIntelligence = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/intelligence/business`);
      if (res.ok) setData(await res.json());
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  const exportToCSV = () => {
    if (!data) return;

    const reportRows: any[] = [];
    reportRows.push(['Type', 'Region', 'Item', 'Value', 'Timestamp']);

    data.diseaseOutbreaks.forEach((spike: any) => {
      reportRows.push(['Disease Outbreak', spike.region, spike.metric_key, `${spike.value}x`, spike.timestamp]);
    });

    data.cropTrends.forEach((trend: any) => {
      reportRows.push([
        'Crop Trend', 
        trend.region, 
        trend.metric_key, 
        trend.value, 
        trend.timestamp
      ]);
    });

    const csvString = reportRows.map(row => 
      row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `krishi_intel_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">
      <AdminSidebar />
      
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-2xl shadow-indigo-500/10">
              <Network className="w-7 h-7 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight underline decoration-indigo-500/30 underline-offset-8">Regional Intel</h1>
              <p className="text-slate-400 mt-2 flex items-center gap-2 text-sm font-medium">
                <Globe className="w-4 h-4 text-emerald-400" /> Aggregated Agronomic Geospatial Engine
              </p>
            </div>
          </div>
          
          <div className="flex gap-4">
             <button className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 transition-all">
                <Filter className="w-4 h-4" /> Filter
             </button>
             <button 
                onClick={exportToCSV}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-600/20"
              >
                <Download className="w-4 h-4" /> Export Report (CSV)
             </button>
          </div>
        </div>

        {/* Global Overview Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
           <OverviewCard label="Active Regions" value={data?.topRegions?.length || '0'} sub="Live Tracking" color="indigo" />
           <OverviewCard label="Monitored Crops" value="12" sub="Trend Detection" color="emerald" />
           <OverviewCard label="Active Spikes" value={data?.diseaseOutbreaks?.length || '0'} sub="Disease Alerts" color="rose" />
           <OverviewCard label="Monetization Status" value="PREMIUM" sub="B2B Intelligence" color="blue" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
           
           {/* Disease Outbreak Heatmap List */}
           <div className="space-y-6">
              <div className="flex items-center justify-between">
                 <h2 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-500" /> Early Warning Outbreaks
                 </h2>
                 <span className="text-[10px] font-black text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full animate-pulse">CRITICAL SPIKES</span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden">
                 <div className="p-8 border-b border-slate-800 bg-slate-950/30">
                    <p className="text-xs text-slate-400 font-medium">The following regions show anomalies in disease-related queries over the last 7 days.</p>
                 </div>
                 {data?.diseaseOutbreaks.map((spike: any, idx: number) => (
                    <div key={idx} className="p-8 border-b border-slate-800/50 flex items-center justify-between hover:bg-slate-800/20 transition-colors">
                       <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400 border border-rose-500/20">
                             <Map className="w-6 h-6" />
                          </div>
                          <div>
                             <h4 className="text-lg font-bold text-white uppercase tracking-tight">{spike.region}</h4>
                             <p className="text-xs text-slate-500 font-medium">Spike detected in: <span className="text-rose-400 uppercase font-black">{spike.metric_key}</span></p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-xl font-black text-white">{spike.value}x</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-right">Above Baseline</p>
                       </div>
                    </div>
                 ))}
                 {data?.diseaseOutbreaks.length === 0 && (
                    <div className="p-20 text-center text-slate-500 text-sm font-medium italic">No critical outbreaks detected currently.</div>
                 )}
              </div>
           </div>

           {/* Crop Popularity Trends */}
           <div className="space-y-6">
              <h2 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
                 <TrendingUp className="w-5 h-5 text-emerald-400" /> Agronomic Demand Insights
              </h2>
              <div className="grid grid-cols-1 gap-4">
                 {data?.cropTrends.map((trend: any, idx: number) => (
                    <motion.div 
                       initial={{ opacity: 0, x: 20 }}
                       animate={{ opacity: 1, x: 0 }}
                       transition={{ delay: idx * 0.1 }}
                       key={idx}
                       className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] flex items-center justify-between group hover:border-emerald-500/30 transition-all"
                    >
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform font-black">
                             {idx + 1}
                          </div>
                          <div>
                             <h4 className="text-md font-bold text-white capitalize">{trend.metric_key} <span className="text-slate-500 text-[10px] uppercase ml-2">in {trend.region}</span></h4>
                             <div className="w-48 h-1.5 bg-slate-950 rounded-full mt-2 relative overflow-hidden">
                                <motion.div 
                                   initial={{ width: 0 }}
                                   animate={{ width: `${(trend.value / 10) * 100}%` }}
                                   className="h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                                />
                             </div>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-sm font-black text-white">Demand Score: {trend.value.toFixed(1)}</p>
                          <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mt-1">Increasing</p>
                       </div>
                    </motion.div>
                 ))}
              </div>
           </div>

        </div>

        {/* Business Premium CTA */}
        <div className="mt-12 bg-gradient-to-r from-slate-900 to-indigo-900/50 border border-indigo-500/20 p-12 rounded-[3rem] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 group">
           <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none group-hover:scale-125 transition-transform duration-1000">
              <Globe className="w-96 h-96 -translate-x-20 -translate-y-10" />
           </div>
           
           <div className="max-w-2xl relative z-10 text-center md:text-left">
              <div className="flex items-center gap-2 mb-4 justify-center md:justify-start">
                 <ShieldCheck className="w-5 h-5 text-indigo-400" />
                 <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Enterprise Access</span>
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight mb-4 uppercase italic">Strategic Hyperlocal Intelligence Output</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-6 font-medium">Unlock deep-level anonymized farmer behavior maps, purchase likelihood scoring per district, and raw dataset exports for your supply chain optimization. Only for verified agri-business partners.</p>
           </div>
           
           <button className="bg-white text-indigo-950 px-10 py-5 rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-2xl hover:bg-slate-100 transition-all active:scale-95 whitespace-nowrap relative z-10">
              Request Full Data API Access
           </button>
        </div>
      </main>
    </div>
  );
}

function OverviewCard({ label, value, sub, color }: any) {
  const colorMap: any = {
    indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
  }
  return (
    <div className={`p-8 rounded-[2.5rem] border ${colorMap[color]} shadow-xl group hover:scale-[1.02] transition-transform`}>
       <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60">{label}</p>
       <h3 className="text-4xl font-black tracking-tighter mb-1">{value}</h3>
       <p className="text-xs font-bold uppercase tracking-tighter opacity-70 group-hover:translate-x-1 transition-transform">{sub}</p>
    </div>
  );
}
