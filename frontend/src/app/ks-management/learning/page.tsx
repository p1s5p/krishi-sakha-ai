"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, TrendingUp, MousePointer2, Target, Activity, Lightbulb, ChevronRight, BarChart3, Clock, ArrowUpRight, Zap } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';

export default function BehavioralIntelligence() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/learning/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setAnalytics(await res.json());
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">
      <AdminSidebar />
      
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 shadow-2xl shadow-emerald-500/10">
              <Brain className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight underline decoration-emerald-500/30 underline-offset-8">Behavioral Engine</h1>
              <p className="text-slate-400 mt-2 flex items-center gap-2 text-sm font-medium">
                <Activity className="w-4 h-4 text-emerald-400" /> Continuous Learning & Ranking Intelligence
              </p>
            </div>
          </div>
          
          <div className="bg-slate-900 px-6 py-4 rounded-2xl border border-slate-800 flex items-center gap-4">
             <div className="text-right">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Model Status</p>
                <p className="text-sm font-bold text-emerald-400 uppercase tracking-tighter">Self-Improving</p>
             </div>
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
           <StatCard icon={<Zap className="text-amber-400" />} label="24h Contextual Queries" value={analytics?.recentInteractions || '0'} growth="+12%" />
           <StatCard icon={<MousePointer2 className="text-blue-400" />} label="Avg. Click-Through Rate" value="14.2%" growth="+2.5%" />
           <StatCard icon={<Target className="text-rose-400" />} label="Conversion Efficiency" value="6.8%" growth="+0.4%" />
        </div>

        {/* Intelligence Insights */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
           
           {/* Top Performing Ranked Products */}
           <div className="xl:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                 <h2 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-400" /> Top Neural-Ranked Products
                 </h2>
                 <button className="text-[10px] font-black text-slate-500 hover:text-white transition-colors uppercase tracking-widest">View Detailed Log</button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden">
                 <table className="w-full text-left border-collapse">
                    <thead>
                       <tr className="bg-slate-950/50 border-b border-slate-800">
                          <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Product Intelligence</th>
                          <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Category</th>
                          <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Behavior Score</th>
                          <th className="p-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Trend</th>
                       </tr>
                    </thead>
                    <tbody>
                       {analytics?.topProducts.map((p: any, idx: number) => (
                          <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                             <td className="p-6">
                                <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-emerald-400 font-bold">
                                      {idx + 1}
                                   </div>
                                   <div>
                                      <p className="text-sm font-bold text-white">{p.name}</p>
                                      <p className="text-[10px] text-slate-500 font-bold uppercase">{p.brand}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="p-6 text-center">
                                <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">{p.category}</span>
                             </td>
                             <td className="p-6 text-center">
                                <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full font-black text-sm border border-emerald-500/20">
                                   <Zap className="w-3 h-3" /> {p.behavior_score.toFixed(2)}
                                </div>
                             </td>
                             <td className="p-6 text-right">
                                <ArrowUpRight className="w-4 h-4 text-emerald-500 ml-auto" />
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </div>

           {/* Learning Recommendations */}
           <div className="space-y-6">
              <h2 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
                 <Lightbulb className="w-5 h-5 text-amber-400" /> Platform Insights
              </h2>
              <div className="space-y-4">
                 <InsightItem title="Market Sensitivity" detail="Farmers in Maharashtra show 40% higher engagement with Cotton fertilizers during evening interactions." />
                 <InsightItem title="Intent Drift" detail="Rising interest discovered in 'Organic Pesticides' across Satara district. Consider increasing inventory RAG weight." />
                 <InsightItem title="Conversion Leak" detail="3 products have high view counts but zero leads. Review dosages or pricing metadata." />
              </div>

              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2.5rem] shadow-2xl shadow-blue-600/20 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-full opacity-10 group-hover:scale-110 transition-transform duration-700 pointer-events-none">
                     <Activity className="w-64 h-64 -translate-x-10 -translate-y-10" />
                  </div>
                  <h3 className="text-lg font-black text-white mb-2 relative z-10">Neural Recalculation</h3>
                  <p className="text-blue-100 text-xs font-medium leading-relaxed mb-6 relative z-10">Your engine is scheduled to update scores in 4h 12m based on 1,402 new events.</p>
                  <button className="bg-white text-blue-600 font-black px-6 py-3 rounded-2xl text-xs uppercase tracking-widest shadow-xl relative z-10 hover:bg-slate-100 transition-all active:scale-95">
                     Trigger Manual Update
                  </button>
              </div>
           </div>

        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, growth }: any) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden group">
       <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-125 transition-transform duration-500 pointer-events-none">
          {icon}
       </div>
       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{label}</p>
       <div className="flex items-end gap-3">
          <h4 className="text-3xl font-black text-white leading-none">{value}</h4>
          <span className="text-xs font-bold text-emerald-400 mb-1">{growth}</span>
       </div>
    </div>
  );
}

function InsightItem({ title, detail }: any) {
  return (
    <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-3xl hover:border-slate-700 transition-colors">
       <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <h4 className="text-sm font-bold text-white uppercase tracking-tighter">{title}</h4>
       </div>
       <p className="text-xs text-slate-500 leading-relaxed">{detail}</p>
    </div>
  );
}
