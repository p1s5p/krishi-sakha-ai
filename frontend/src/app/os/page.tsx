'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  BrainCircuit, MapPin, Cloud, TrendingUp, Bell, Sprout,
  MessageSquare, Users, ChevronRight, RefreshCw, Activity,
  Thermometer, Droplets, Wind, AlertCircle, CheckCircle2,
  ShoppingBag, Phone, Zap, Star, ArrowRight, LogOut, User,
  Calendar, BarChart3, Wheat
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ─── Tile Wrapper ─────────────────────────────────────────────────────────────
function Tile({ children, className = '', gradient = false }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative bg-slate-900/60 backdrop-blur border border-slate-800/80 rounded-3xl overflow-hidden shadow-xl ${className}`}
    >
      {gradient && (
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
      )}
      {children}
    </motion.div>
  );
}

// ─── Stat Badge ───────────────────────────────────────────────────────────────
function StatBadge({ label, value, color = 'emerald' }: any) {
  const colors: any = {
    emerald: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    blue: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    amber: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    rose: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
  };
  return (
    <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${colors[color]}`}>
      <span className="opacity-60 font-normal mr-1">{label}</span>{value}
    </div>
  );
}

export default function FarmerOSHome() {
  const [mounted, setMounted] = useState(false);
  const [authUser, setAuthUser] = useState<any>(null);
  const [feed, setFeed] = useState<{ advisory: string[]; alerts: string[]; market_tips: string[] } | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [dealers, setDealers] = useState<any[]>([]);
  const [suitability, setSuitability] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [district, setDistrict] = useState('Kolhapur');
  const [greeting, setGreeting] = useState('Good Morning');

  useEffect(() => {
    setMounted(true);
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening');

    const stored = localStorage.getItem('krishi_user');
    if (stored) {
      try { setAuthUser(JSON.parse(stored)); } catch {}
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [feedRes, weatherRes, dealersRes, suitRes, notifRes] = await Promise.allSettled([
        fetch(`${API}/api/intelligence/feed/1`).then(r => r.ok ? r.json() : null),
        fetch(`${API}/api/weather/insights?district=${district}`).then(r => r.ok ? r.json() : null),
        fetch(`${API}/api/dealers/nearby?district=${district}&limit=3`).then(r => r.ok ? r.json() : null),
        fetch(`${API}/api/crop-suitability?district=${district}`).then(r => r.ok ? r.json() : null),
        fetch(`${API}/api/notifications/alerts?district=${district}`).then(r => r.ok ? r.json() : null),
      ]);

      if (feedRes.status === 'fulfilled' && feedRes.value?.data) setFeed(feedRes.value.data);
      if (weatherRes.status === 'fulfilled' && weatherRes.value) setWeather(weatherRes.value);
      if (dealersRes.status === 'fulfilled' && dealersRes.value?.data) setDealers(dealersRes.value.data?.slice(0, 3) ?? []);
      if (suitRes.status === 'fulfilled' && suitRes.value?.data?.suitability) {
        setSuitability(suitRes.value.data.suitability.slice(0, 3));
      }
      if (notifRes.status === 'fulfilled' && notifRes.value?.data) setNotifications(notifRes.value.data?.slice(0, 3) ?? []);
    } finally {
      setLoading(false);
    }
  }, [district]);

  useEffect(() => { if (mounted) loadDashboard(); }, [mounted, loadDashboard]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Background Gradient */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Top Nav */}
      <header className="relative z-20 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center justify-center">
              <Wheat className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                Krishi Sakha OS
              </div>
              <h1 className="text-lg font-black text-white tracking-tight">Farm Dashboard</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={district}
              onChange={e => setDistrict(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 rounded-xl px-3 py-2 outline-none focus:border-emerald-500 transition-colors"
            >
              {['Kolhapur', 'Sangli', 'Pune', 'Nagpur', 'Nashik', 'Satara'].map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <button
              onClick={loadDashboard}
              disabled={loading}
              className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link href="/" className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-emerald-400 transition-colors">
              <MessageSquare className="w-4 h-4" />
            </Link>
            {authUser && (
              <button
                onClick={() => { localStorage.removeItem('krishi_user'); localStorage.removeItem('krishi_token'); setAuthUser(null); }}
                className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 hover:text-rose-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Greeting Hero */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
        >
          <div>
            <p className="text-slate-400 text-sm font-medium">{greeting},</p>
            <h2 className="text-3xl font-black text-white mt-0.5">
              {authUser?.name || 'Farmer'}
              <span className="text-emerald-400"> 🌾</span>
            </h2>
            <p className="text-slate-500 text-xs mt-1 flex items-center gap-1.5">
              <MapPin className="w-3 h-3" />
              {district} Region, Maharashtra •{' '}
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/business"
              className="flex items-center gap-2 px-4 py-2 bg-purple-600/10 border border-purple-600/30 text-purple-300 hover:text-white text-xs font-bold rounded-xl transition-all hover:bg-purple-600/20"
            >
              <BarChart3 className="w-3.5 h-3.5" /> For Agribusiness
            </Link>
            <Link
              href="/soil-climate"
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600/10 border border-emerald-600/30 text-emerald-300 hover:text-white text-xs font-bold rounded-xl transition-all hover:bg-emerald-600/20"
            >
              <MapPin className="w-3.5 h-3.5" /> GIS Map
            </Link>
          </div>
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {/* ── Tile 1: AI Advisory Feed ─────────────────────────────────── */}
          <Tile className="md:col-span-2" gradient>
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-purple-500/15 border border-purple-500/25 rounded-xl flex items-center justify-center">
                    <BrainCircuit className="w-4.5 h-4.5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Today's Advisory Feed</h3>
                    <p className="text-[10px] text-slate-500">AI-generated · {district} specific</p>
                  </div>
                </div>
                <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-300 px-2.5 py-1 rounded-full font-bold">
                  AI POWERED
                </span>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-10 bg-slate-800/50 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Advisory */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Agricultural Advisory</p>
                    {(feed?.advisory ?? ['🌾 Seasonal farming advisory will appear here once regional data is collected.']).map((tip, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-slate-800/40 rounded-xl border border-slate-800/60">
                        <span className="text-xs leading-relaxed text-slate-300">{tip}</span>
                      </div>
                    ))}
                  </div>

                  {/* Market Tips */}
                  {feed?.market_tips && feed.market_tips.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Mandi Prices</p>
                      <div className="flex flex-wrap gap-2">
                        {feed.market_tips.map((tip, i) => (
                          <span key={i} className="text-[11px] px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-300 rounded-xl">
                            {tip}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <Link
                href="/"
                className="mt-5 flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Ask the AI Assistant <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </Tile>

          {/* ── Tile 2: Weather ───────────────────────────────────────────── */}
          <Tile>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-blue-500/15 border border-blue-500/25 rounded-xl flex items-center justify-center">
                  <Cloud className="w-4.5 h-4.5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Live Weather</h3>
                  <p className="text-[10px] text-slate-500">{district} region</p>
                </div>
              </div>

              {loading ? (
                <div className="space-y-3">
                  <div className="h-16 bg-slate-800/50 rounded-xl animate-pulse" />
                  <div className="h-8 bg-slate-800/50 rounded-xl animate-pulse" />
                </div>
              ) : weather ? (
                <div className="space-y-4">
                  <div className="flex items-end gap-3">
                    <span className="text-5xl font-black text-white">{weather.temperature ?? '28'}°</span>
                    <span className="text-slate-400 text-sm mb-1.5 font-medium">{weather.condition ?? 'Partly Cloudy'}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-800/50 rounded-xl p-2.5 text-center">
                      <Droplets className="w-3.5 h-3.5 text-blue-400 mx-auto mb-1" />
                      <p className="text-[10px] text-slate-500">Humidity</p>
                      <p className="text-xs font-bold text-white">{weather.humidity ?? '68'}%</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-2.5 text-center">
                      <Wind className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-1" />
                      <p className="text-[10px] text-slate-500">Wind</p>
                      <p className="text-xs font-bold text-white">{weather.wind_speed ?? '12'} km/h</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-2.5 text-center">
                      <Droplets className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
                      <p className="text-[10px] text-slate-500">Rain</p>
                      <p className="text-xs font-bold text-white">{weather.rainfall_today ?? '0'} mm</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-end gap-3">
                    <span className="text-5xl font-black text-white">28°</span>
                    <span className="text-slate-400 text-sm mb-1.5">Partly Cloudy</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[['Humidity', '68%', 'blue'], ['Wind', '12 km/h', 'cyan'], ['Rain', '0 mm', 'emerald']].map(([l, v, c]) => (
                      <div key={l} className="bg-slate-800/50 rounded-xl p-2.5 text-center">
                        <p className="text-[10px] text-slate-500">{l}</p>
                        <p className="text-xs font-bold text-white">{v}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Link href="/weather" className="mt-4 flex items-center gap-1 text-[11px] font-bold text-blue-400 hover:text-blue-300 transition-colors">
                Full Forecast <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Tile>

          {/* ── Tile 3: Active Alerts ─────────────────────────────────────── */}
          <Tile>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-amber-500/15 border border-amber-500/25 rounded-xl flex items-center justify-center">
                  <Bell className="w-4.5 h-4.5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Active Alerts</h3>
                  <p className="text-[10px] text-slate-500">District pest & disease watch</p>
                </div>
              </div>

              {loading ? (
                <div className="space-y-2">
                  {[1, 2].map(i => <div key={i} className="h-12 bg-slate-800/50 rounded-xl animate-pulse" />)}
                </div>
              ) : feed?.alerts && feed.alerts.length > 0 ? (
                <div className="space-y-2">
                  {feed.alerts.map((alert, i) => (
                    <div key={i} className={`p-3 rounded-xl border text-xs leading-relaxed ${
                      alert.startsWith('✅')
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                    }`}>
                      {alert}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300">
                  ✅ No major alerts in {district} this week.
                </div>
              )}

              <Link href="/notifications" className="mt-4 flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors">
                All Alerts <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Tile>

          {/* ── Tile 4: Crop Suitability ──────────────────────────────────── */}
          <Tile>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-green-500/15 border border-green-500/25 rounded-xl flex items-center justify-center">
                  <Sprout className="w-4.5 h-4.5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Crop Suitability</h3>
                  <p className="text-[10px] text-slate-500">Top matches for {district}</p>
                </div>
              </div>

              {loading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => <div key={i} className="h-10 bg-slate-800/50 rounded-xl animate-pulse" />)}
                </div>
              ) : suitability.length > 0 ? (
                <div className="space-y-2">
                  {suitability.map((crop, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-800/40 rounded-xl border border-slate-800/60">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-black text-slate-600">#{i + 1}</span>
                        <span className="text-xs font-bold text-white">{crop.cropName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full"
                            style={{ width: `${crop.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-black text-emerald-400">{crop.score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {[['Sugarcane', 92], ['Cotton', 78], ['Wheat', 65]].map(([name, score]) => (
                    <div key={name} className="flex items-center justify-between p-3 bg-slate-800/40 rounded-xl border border-slate-800/60">
                      <span className="text-xs font-bold text-white">{name}</span>
                      <span className="text-xs font-black text-emerald-400">{score}%</span>
                    </div>
                  ))}
                </div>
              )}

              <Link href="/soil-climate" className="mt-4 flex items-center gap-1 text-[11px] font-bold text-green-400 hover:text-green-300 transition-colors">
                Open GIS Map <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Tile>

          {/* ── Tile 5: Nearby Dealers ────────────────────────────────────── */}
          <Tile>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-orange-500/15 border border-orange-500/25 rounded-xl flex items-center justify-center">
                  <ShoppingBag className="w-4.5 h-4.5 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Nearby Dealers</h3>
                  <p className="text-[10px] text-slate-500">Input suppliers near {district}</p>
                </div>
              </div>

              {loading ? (
                <div className="space-y-2">
                  {[1, 2].map(i => <div key={i} className="h-14 bg-slate-800/50 rounded-xl animate-pulse" />)}
                </div>
              ) : dealers.length > 0 ? (
                <div className="space-y-2">
                  {dealers.map((dealer, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-800/40 rounded-xl border border-slate-800/60 group hover:border-orange-500/30 transition-colors">
                      <div>
                        {dealer.is_premium && (
                          <span className="text-[9px] font-black text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded-full mr-1">★ FEATURED</span>
                        )}
                        <p className="text-xs font-bold text-white">{dealer.shop_name}</p>
                        <p className="text-[10px] text-slate-500">{dealer.district}</p>
                      </div>
                      {dealer.phone && (
                        <button
                          onClick={async () => {
                            try {
                              await fetch(`${API}/api/dealers/${dealer.id}/contact`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  farmer_name: authUser?.name || 'Farmer',
                                  farmer_phone: authUser?.phone_number || '',
                                  farmer_district: district,
                                  crop_interest: 'General Inquiry'
                                })
                              });
                            } catch (e) {
                              console.error('Failed to log lead:', e);
                            }
                            window.location.href = `tel:${dealer.phone}`;
                          }}
                          className="p-2 bg-slate-800 hover:bg-orange-500/20 rounded-xl text-slate-400 hover:text-orange-400 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">No dealer data available for {district} yet.</p>
              )}
            </div>
          </Tile>

          {/* ── Tile 6: Quick Actions ─────────────────────────────────────── */}
          <Tile className="xl:col-span-3">
            <div className="p-6">
              <h3 className="text-sm font-bold text-white mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {[
                  { href: '/', icon: <MessageSquare className="w-5 h-5" />, label: 'AI Chat', color: 'emerald' },
                  { href: '/soil-climate', icon: <MapPin className="w-5 h-5" />, label: 'GIS Map', color: 'purple' },
                  { href: '/weather', icon: <Cloud className="w-5 h-5" />, label: 'Weather', color: 'blue' },
                  { href: '/market', icon: <TrendingUp className="w-5 h-5" />, label: 'Mandi Prices', color: 'amber' },
                  { href: '/disease-pest', icon: <Activity className="w-5 h-5" />, label: 'Disease Check', color: 'rose' },
                  { href: '/advisory', icon: <BrainCircuit className="w-5 h-5" />, label: 'Advisory', color: 'cyan' },
                ].map(({ href, icon, label, color }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border transition-all hover:scale-105 active:scale-95
                      bg-${color}-500/5 border-${color}-500/20 hover:bg-${color}-500/10 text-${color}-400`}
                  >
                    {icon}
                    <span className="text-[11px] font-bold text-center">{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </Tile>

        </div>

        {/* Business CTA Banner */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="relative bg-gradient-to-r from-purple-900/40 via-slate-900/60 to-blue-900/40 border border-purple-500/20 rounded-3xl p-6 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-500/15 border border-purple-500/30 rounded-2xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="font-black text-white text-lg">Are you an Agribusiness?</h3>
                <p className="text-slate-400 text-sm mt-0.5">
                  Reach farmers directly. Launch campaigns, capture leads, get business intelligence.
                </p>
              </div>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link
                href="/business/register"
                className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-purple-600/20"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/business"
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-sm font-bold rounded-xl transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </motion.div>

      </main>

      {/* Floating Chat Button */}
      <Link
        href="/"
        className="fixed bottom-8 right-8 w-14 h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-2xl shadow-emerald-600/40 transition-all hover:scale-110 active:scale-95 z-50"
        title="Open AI Chat"
      >
        <MessageSquare className="w-6 h-6" />
      </Link>
    </div>
  );
}
