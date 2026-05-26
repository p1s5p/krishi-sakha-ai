'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Building2, Target, Users, TrendingUp, BarChart3, Megaphone,
  MapPin, CheckCircle2, ArrowRight, Zap, Crown, Shield,
  Sprout, Star, Globe, Phone, MessageSquare
} from 'lucide-react';

const STATS = [
  { label: 'Districts Covered', value: '6+', color: 'emerald' },
  { label: 'Farmer Sessions', value: '10K+', color: 'blue' },
  { label: 'AI Queries/Day', value: '500+', color: 'purple' },
  { label: 'Crop Types Tracked', value: '25+', color: 'amber' },
];

const FEATURES = [
  {
    icon: <Target className="w-6 h-6" />,
    title: 'Hyperlocal Campaign Targeting',
    desc: 'Reach farmers by district, crop type, and season. Your message reaches the right farmer at the right time.',
    color: 'purple',
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Qualified Lead Generation',
    desc: 'Farmer inquiries, dealer contact requests, and product clicks automatically convert to leads in your CRM.',
    color: 'blue',
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: 'Agriculture Intelligence Reports',
    desc: 'District demand maps, disease outbreak alerts, crop trend analysis, and competitor coverage gaps.',
    color: 'emerald',
  },
  {
    icon: <Megaphone className="w-6 h-6" />,
    title: 'WhatsApp Broadcast Campaigns',
    desc: 'Admin-approved campaigns can broadcast directly to farmers via WhatsApp — where they already are.',
    color: 'green',
  },
  {
    icon: <MapPin className="w-6 h-6" />,
    title: 'Premium Dealer Placement',
    desc: 'Your dealers appear first in nearby results for farmers asking about products in your category.',
    color: 'orange',
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: 'Real-Time Analytics Dashboard',
    desc: 'Track impressions, click-through rates, lead conversion funnel, and ROI in a sleek SaaS dashboard.',
    color: 'amber',
  },
];

const PLANS = [
  { name: 'Free', price: '₹0', best: false, highlight: 'Get started', features: ['20 leads/month', 'Basic dashboard', 'Sponsored listing'] },
  { name: 'Premium', price: '₹2,999/mo', best: true, highlight: 'Most Popular', features: ['Unlimited leads', 'WhatsApp campaigns', 'Full intelligence', 'Priority support'] },
  { name: 'Enterprise', price: '₹9,999/mo', best: false, highlight: 'For large businesses', features: ['API access', 'Dedicated manager', 'Custom reports', 'White-label'] },
];

export default function BusinessLandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-x-hidden">
      {/* Gradient Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-20 border-b border-slate-900/50 bg-slate-950/70 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/os" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-center justify-center">
              <Sprout className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <span className="font-black text-white text-sm">Krishi Sakha</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/business/login" className="text-xs font-bold text-slate-400 hover:text-white transition-colors">Sign In</Link>
            <Link href="/business/register" className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition-all">
              Get Started Free <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full mb-8">
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-xs font-bold text-purple-300">AGRICULTURE INTELLIGENCE PLATFORM</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
            Grow Your<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
              Agri Business
            </span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Connect with millions of Indian farmers through India's most advanced Agriculture Intelligence OS. Hyperlocal targeting, qualified leads, and real-time market intelligence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/business/register"
              className="flex items-center justify-center gap-3 px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-2xl transition-all shadow-2xl shadow-purple-600/30 text-lg"
            >
              Start Free — No Card Required <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/business/login"
              className="flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-black rounded-2xl transition-all text-lg"
            >
              <Building2 className="w-5 h-5" /> Sign In
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 text-center"
            >
              <p className="text-3xl font-black text-white mb-1">{s.value}</p>
              <p className="text-xs text-slate-400 font-medium">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-white mb-3">Everything your agri-business needs</h2>
          <p className="text-slate-400 max-w-xl mx-auto">One platform to target, engage, and convert Indian farmers into customers.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-slate-900/60 border border-slate-800 hover:border-purple-500/30 rounded-3xl p-6 transition-colors group"
            >
              <div className={`w-12 h-12 bg-${f.color}-500/10 border border-${f.color}-500/20 rounded-2xl flex items-center justify-center text-${f.color}-400 mb-4 group-hover:scale-110 transition-transform`}>
                {f.icon}
              </div>
              <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-white mb-3">Simple, transparent pricing</h2>
          <p className="text-slate-400">Start free. Upgrade when you're ready to scale.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {PLANS.map((p, i) => (
            <div
              key={i}
              className={`relative bg-slate-900/60 border rounded-3xl p-6 text-center ${p.best ? 'border-purple-500/40' : 'border-slate-800'}`}
            >
              {p.best && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-[10px] font-black px-4 py-1 rounded-full">
                  {p.highlight}
                </div>
              )}
              <h3 className="font-black text-white text-lg mb-1">{p.name}</h3>
              <p className="text-2xl font-black text-white mb-6">{p.price}</p>
              <div className="space-y-2 mb-8">
                {p.features.map((f, j) => (
                  <div key={j} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {f}
                  </div>
                ))}
              </div>
              <Link
                href="/business/register"
                className={`block w-full font-bold py-3 rounded-xl text-sm transition-all ${p.best ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20' : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'}`}
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Footer */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="bg-gradient-to-r from-purple-900/50 via-slate-900/70 to-blue-900/50 border border-purple-500/20 rounded-3xl p-12 text-center">
          <Shield className="w-10 h-10 text-purple-400 mx-auto mb-4" />
          <h2 className="text-3xl font-black text-white mb-3">Join India's Agriculture Intelligence Network</h2>
          <p className="text-slate-400 mb-8 max-w-lg mx-auto">Be among the first agribusinesses to reach farmers through the most advanced AI-powered agricultural platform in India.</p>
          <Link
            href="/business/register"
            className="inline-flex items-center gap-3 px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-2xl transition-all shadow-2xl shadow-purple-600/30 text-lg"
          >
            Register Your Business <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-xs text-slate-500 mt-4">Free to start · No credit card required · Cancel anytime</p>
        </div>
      </section>
    </div>
  );
}
