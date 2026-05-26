"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sprout, Building2, Brain, MapPin, 
  ChevronRight, ArrowRight, Shield, 
  Users, Target, Zap, Globe, MessageSquare, 
  Lock, TrendingUp, Sparkles, AlertTriangle, ArrowUpRight
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AgriOSLanding() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeSegment, setActiveSegment] = useState<'all' | 'farmer' | 'business'>('all');

  useEffect(() => {
    // Role-aware auto-redirects
    const farmerUser = localStorage.getItem('krishi_user');
    const farmerToken = localStorage.getItem('krishi_token');
    const businessAccount = localStorage.getItem('business_account');
    const businessToken = localStorage.getItem('business_token');

    if (businessAccount && businessToken) {
      router.push('/business/dashboard');
    } else if (farmerUser && farmerToken) {
      router.push('/os');
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans text-slate-200">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/10 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center space-y-6">
          <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-purple-600 rounded-3xl p-[1px] animate-spin shadow-2xl">
            <div className="w-full h-full bg-slate-950 rounded-3xl flex items-center justify-center">
              <Sprout className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
          <div className="text-center">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Agri Intelligence OS</h2>
            <p className="text-xs text-slate-600 mt-1">Configuring secure intelligence networks...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden selection:bg-purple-500/30 selection:text-purple-200">
      
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDuration: '12s' }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/40 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Header / Navbar */}
      <header className="relative z-30 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500/20 to-purple-500/20 border border-slate-800 rounded-2xl flex items-center justify-center shadow-lg">
              <Brain className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tight uppercase">Krishi Sakha AI</h1>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">Agriculture Intelligence OS</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/auth" className="text-xs font-bold text-slate-400 hover:text-white transition-colors">
              Farmer Sign In
            </Link>
            <Link href="/business/login" className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-black text-white rounded-xl transition-all shadow-md">
              Agribusiness Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-12 lg:py-20 relative z-20">
        
        {/* Intro Section */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-emerald-500/10 to-purple-500/10 border border-slate-800 rounded-full text-xs font-bold tracking-wide"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="text-slate-300">Next-Generation Agriculture Operating System</span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl lg:text-6xl font-black text-white tracking-tight leading-none"
          >
            Empowering Farmers.<br />
            Scaling Agribusinesses.
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-sm lg:text-base leading-relaxed max-w-2xl mx-auto font-medium"
          >
            A unified, multi-tenant digital agriculture intelligence ecosystem combining localized soil-climate advisory, voice-assisted chat, eNAM mandi indexes, and robust lead analytics for agribusinesses.
          </motion.p>

          {/* Segment Filter Toggles */}
          <div className="flex items-center justify-center p-1 bg-slate-900/60 border border-slate-800 rounded-2xl w-fit mx-auto mt-6">
            {(['all', 'farmer', 'business'] as const).map((segment) => (
              <button
                key={segment}
                onClick={() => setActiveSegment(segment)}
                className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  activeSegment === segment 
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {segment === 'all' ? 'Unified Ecosystem' : segment === 'farmer' ? 'Farmers' : 'Agribusiness'}
              </button>
            ))}
          </div>
        </div>

        {/* Split Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch max-w-6xl mx-auto">
          
          {/* ── LEFT CARD: FARMER OS ── */}
          <AnimatePresence mode="popLayout">
            {(activeSegment === 'all' || activeSegment === 'farmer') && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, x: activeSegment === 'farmer' ? 0 : -20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-br from-emerald-950/25 via-slate-900/60 to-slate-900/60 border border-emerald-500/20 hover:border-emerald-500/40 rounded-[2.5rem] p-8 lg:p-12 flex flex-col justify-between shadow-2xl relative group overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:scale-125 transition-transform" />
                
                <div className="space-y-8">
                  {/* Top Identifier */}
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 rounded-[1.75rem] flex items-center justify-center shadow-lg">
                      <Sprout className="w-7 h-7 text-emerald-400" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 rounded-full">
                      FREE FARMER ACCESS
                    </span>
                  </div>

                  {/* Copy */}
                  <div className="space-y-3">
                    <h3 className="text-2xl lg:text-3xl font-black text-white">Farmer Operating System</h3>
                    <p className="text-slate-400 text-xs lg:text-sm leading-relaxed font-medium">
                      Navigate crop diseases, climate shifts, and local market fluctuations with voice-guided artificial intelligence tailored directly to your soil.
                    </p>
                  </div>

                  {/* Bullet Points */}
                  <div className="space-y-3">
                    {[
                      { icon: <MessageSquare className="w-4 h-4 text-emerald-400" />, title: "Voice Assistant AI", desc: "Speak naturally in Hindi, Marathi, or English. Audio responses instantly spoken back." },
                      { icon: <MapPin className="w-4 h-4 text-emerald-400" />, title: "GIS Soil & Suitability Maps", desc: "Interactive regional demand heatmaps and composite crop metrics based on district-level GPS." },
                      { icon: <Zap className="w-4 h-4 text-emerald-400" />, title: "eNAM Mandi Prices Ticker", desc: "Real-time market arrival data directly from data.gov.in APIs, updated live." },
                      { icon: <Shield className="w-4 h-4 text-emerald-400" />, title: "Crop Health & Diagnoses", desc: "Visual uploads for instant pest identification and recommended biological treatments." }
                    ].map((feat, idx) => (
                      <div key={idx} className="flex gap-4 p-3 bg-slate-950/40 rounded-2xl border border-slate-900 hover:border-slate-850/60 transition-colors">
                        <div className="w-8 h-8 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center shrink-0">
                          {feat.icon}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white">{feat.title}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">{feat.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTAs */}
                <div className="mt-10 flex flex-col sm:flex-row gap-3">
                  <Link 
                    href="/os"
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs py-4 rounded-2xl transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    Enter OS Dashboard
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link 
                    href="/chat"
                    className="flex-1 bg-slate-950 hover:bg-slate-900 border border-emerald-500/20 hover:border-emerald-500/40 text-slate-300 font-bold text-xs py-4 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Launch Voice Chat
                    <ArrowUpRight className="w-4 h-4 text-emerald-500/80" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── RIGHT CARD: AGRIBUSINESS PORTAL ── */}
          <AnimatePresence mode="popLayout">
            {(activeSegment === 'all' || activeSegment === 'business') && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, x: activeSegment === 'business' ? 0 : 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-br from-purple-950/25 via-slate-900/60 to-slate-900/60 border border-purple-500/20 hover:border-purple-500/40 rounded-[2.5rem] p-8 lg:p-12 flex flex-col justify-between shadow-2xl relative group overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none group-hover:scale-125 transition-transform" />
                
                <div className="space-y-8">
                  {/* Top Identifier */}
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 bg-purple-500/15 border border-purple-500/30 rounded-[1.75rem] flex items-center justify-center shadow-lg">
                      <Building2 className="w-7 h-7 text-purple-400" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3.5 py-1.5 rounded-full">
                      ENTERPRISE SAAS
                    </span>
                  </div>

                  {/* Copy */}
                  <div className="space-y-3">
                    <h3 className="text-2xl lg:text-3xl font-black text-white">Agribusiness Intelligence</h3>
                    <p className="text-slate-400 text-xs lg:text-sm leading-relaxed font-medium">
                      Scale local dealer networks, deliver precision WhatsApp alerts to hyper-targeted crop farmers, and capture warm leads directly from chatbot inquiries.
                    </p>
                  </div>

                  {/* Bullet Points */}
                  <div className="space-y-3">
                    {[
                      { icon: <Users className="w-4 h-4 text-purple-400" />, title: "Lead Generation CRM", desc: "Warm farmer inquiries instantly captured and routed via click-through leads to local dealers." },
                      { icon: <Target className="w-4 h-4 text-purple-400" />, title: "Precision Sponsored Campaigns", desc: "Promote bio-organic supplies or modern tractors based on district location and active crop demands." },
                      { icon: <TrendingUp className="w-4 h-4 text-purple-400" />, title: "Opportunity Heatmaps", desc: "District opportunity gap map visualizing dealer coverage density versus real-time farmer search trends." },
                      { icon: <Lock className="w-4 h-4 text-purple-400" />, title: "Secure Instamojo Checkout", desc: "Instant billing tiers (Basic, Premium, Enterprise) with complete payment simulated sandboxes." }
                    ].map((feat, idx) => (
                      <div key={idx} className="flex gap-4 p-3 bg-slate-950/40 rounded-2xl border border-slate-900 hover:border-slate-850/60 transition-colors">
                        <div className="w-8 h-8 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center shrink-0">
                          {feat.icon}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white">{feat.title}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">{feat.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTAs */}
                <div className="mt-10 flex flex-col sm:flex-row gap-3">
                  <Link 
                    href="/business/login"
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs py-4 rounded-2xl transition-all shadow-lg shadow-purple-950/50 flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    Access Business Portal
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link 
                    href="/business/register"
                    className="flex-1 bg-slate-950 hover:bg-slate-900 border border-purple-500/20 hover:border-purple-500/40 text-slate-300 font-bold text-xs py-4 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Self-Register Business
                    <ArrowUpRight className="w-4 h-4 text-purple-500/80" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Feature Network Map Banner */}
        <div className="mt-20 max-w-6xl mx-auto bg-slate-900/30 border border-slate-900 rounded-[2.5rem] p-8 lg:p-12 relative overflow-hidden flex flex-col lg:flex-row items-center gap-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-4 max-w-xl text-center lg:text-left">
            <div className="flex items-center gap-2 justify-center lg:justify-start">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">National Market Grid</span>
            </div>
            <h3 className="text-xl lg:text-2xl font-black text-white">Composite GIS and eNAM API Layer</h3>
            <p className="text-slate-400 text-xs leading-relaxed font-medium">
              We sync with data.gov.in Mandi price logs and combine regional geographic statistics with modern satellite insights. This offers high-precision intelligence maps that enable crop safety, optimized dealer inventories, and accurate business projections.
            </p>
          </div>
          
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-3 w-full">
            {[
              { label: "eNAM Sync", value: "Real-time" },
              { label: "GIS Layers", value: "District-level" },
              { label: "Language RAG", value: "Marathi/Hindi/En" },
              { label: "Lead CRM", value: "Click-Attributed" },
              { label: "WhatsApp Broadcast", value: "Precision-targeting" },
              { label: "Payment SDK", value: "Instamojo secure" }
            ].map((stat, idx) => (
              <div key={idx} className="bg-slate-950/60 border border-slate-900 p-4 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-colors">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{stat.label}</span>
                <span className="text-xs font-black text-white mt-1.5">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 text-center text-[10px] text-slate-600 font-medium">
        <p>© 2026 Krishi Sakha AI Corporation. All Rights Reserved. Indian Agricultural Intelligence Operating System.</p>
      </footer>
    </div>
  );
}
