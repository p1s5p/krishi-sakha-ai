'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2, Mail, Lock, Phone, Globe, Briefcase,
  MapPin, ChevronRight, Sprout, Eye, EyeOff, CheckCircle2,
  Zap, TrendingUp, Users, Target, BarChart3
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const CATEGORIES = [
  { value: 'fertilizer_brand', label: '🌿 Fertilizer Brand' },
  { value: 'seed_company', label: '🌱 Seed Company' },
  { value: 'pesticide', label: '🛡️ Pesticide / Agrochemical' },
  { value: 'dealer', label: '🏪 Dealer / Distributor' },
  { value: 'advisor', label: '👨‍🌾 Agronomist / Advisor' },
  { value: 'manufacturer', label: '🏭 Manufacturer' },
  { value: 'agri_startup', label: '🚀 Agri-tech Startup' },
];

const STATES = ['Maharashtra', 'Gujarat', 'Madhya Pradesh', 'Karnataka', 'Andhra Pradesh', 'Punjab', 'Haryana'];

const BENEFITS = [
  { icon: <Target className="w-5 h-5" />, title: 'Hyperlocal Targeting', desc: 'Target farmers by district and crop type', color: 'purple' },
  { icon: <Users className="w-5 h-5" />, title: 'Qualified Leads', desc: 'Get farmer inquiries directly in your dashboard', color: 'blue' },
  { icon: <TrendingUp className="w-5 h-5" />, title: 'Market Intelligence', desc: 'Regional crop trends, disease spikes, demand maps', color: 'emerald' },
  { icon: <BarChart3 className="w-5 h-5" />, title: 'Campaign Analytics', desc: 'Real-time impressions, clicks, and conversion data', color: 'amber' },
];

export default function BusinessRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    company_name: '',
    email: '',
    password: '',
    phone: '',
    category: '',
    district: '',
    state: 'Maharashtra',
    website: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<1 | 2>(1);

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company_name || !form.email || !form.password || !form.category) {
      setError('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/api/business/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');

      localStorage.setItem('business_token', data.access_token);
      localStorage.setItem('business_account', JSON.stringify(data.business));
      router.push('/business/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex">
      {/* Left — Benefits Panel */}
      <div className="hidden lg:flex w-[480px] shrink-0 flex-col justify-between bg-gradient-to-br from-slate-900 via-purple-950/30 to-slate-900 border-r border-slate-800 p-12">
        <div>
          <Link href="/os" className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center justify-center">
              <Sprout className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Krishi Sakha</div>
              <div className="text-white font-black text-lg leading-tight">Agri Intelligence OS</div>
            </div>
          </Link>

          <div className="mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-full mb-6">
              <Zap className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-xs font-bold text-purple-300">FOR AGRIBUSINESS</span>
            </div>
            <h1 className="text-4xl font-black text-white leading-tight mb-4">
              Reach Millions of<br />
              <span className="text-purple-400">Indian Farmers</span>
            </h1>
            <p className="text-slate-400 leading-relaxed">
              Join the agriculture intelligence network trusted by fertilizer brands, seed companies, dealers, and agri-startups across Maharashtra and beyond.
            </p>
          </div>

          <div className="space-y-4">
            {BENEFITS.map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex items-start gap-4 p-4 bg-${b.color}-500/5 border border-${b.color}-500/15 rounded-2xl`}
              >
                <div className={`w-9 h-9 bg-${b.color}-500/15 border border-${b.color}-500/20 rounded-xl flex items-center justify-center text-${b.color}-400 shrink-0`}>
                  {b.icon}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{b.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{b.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800">
          <p className="text-xs text-slate-500">
            Already have an account?{' '}
            <Link href="/business/login" className="text-purple-400 font-bold hover:text-purple-300">
              Sign in here →
            </Link>
          </p>
        </div>
      </div>

      {/* Right — Registration Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-16 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          {/* Mobile header */}
          <div className="lg:hidden mb-8 text-center">
            <div className="w-14 h-14 bg-purple-500/15 border border-purple-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-7 h-7 text-purple-400" />
            </div>
            <h1 className="text-2xl font-black text-white">Create Business Account</h1>
          </div>

          <div className="hidden lg:block mb-8">
            <h2 className="text-2xl font-black text-white">Create your account</h2>
            <p className="text-slate-400 text-sm mt-1">Start reaching farmers in your target districts today.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-sm text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Company Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Company Name *</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={form.company_name}
                  onChange={e => update('company_name', e.target.value)}
                  placeholder="Krishi Fertilizers Pvt. Ltd."
                  className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Business Category *</label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 z-10" />
                <select
                  value={form.category}
                  onChange={e => update('category', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white outline-none transition-colors appearance-none"
                >
                  <option value="">Select your category...</option>
                  {CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* District */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">District</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={form.district}
                    onChange={e => update('district', e.target.value)}
                    placeholder="Kolhapur"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
                  />
                </div>
              </div>
              {/* State */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">State</label>
                <select
                  value={form.state}
                  onChange={e => update('state', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-sm text-white outline-none transition-colors"
                >
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Business Email *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  placeholder="contact@yourcompany.com"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => update('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
                  />
                </div>
              </div>
              {/* Website */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Website</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="url"
                    value={form.website}
                    onChange={e => update('website', e.target.value)}
                    placeholder="www.yoursite.com"
                    className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Password *</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-2xl pl-11 pr-12 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Free plan notice */}
            <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-400 leading-relaxed">
                <span className="font-bold text-white">Start free — no credit card required.</span> Free plan includes basic dashboard and up to 20 leads/month. Upgrade anytime for unlimited campaigns.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-3"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Business Account <ChevronRight className="w-5 h-5" /></>
              )}
            </button>

            <p className="text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link href="/business/login" className="text-purple-400 font-bold hover:text-purple-300">
                Sign in →
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
