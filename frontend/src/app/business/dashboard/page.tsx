'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2, BarChart3, Users, Megaphone, TrendingUp, Target,
  Eye, MousePointer, IndianRupee, Plus, ChevronRight, RefreshCw,
  LogOut, MapPin, Zap, CheckCircle2, Clock, XCircle,
  ArrowUpRight, Bell, Sprout, Crown, Star, AlertCircle,
  Phone, Mail, MessageSquare, Edit3, MoreVertical, Map,
  Shield, CreditCard, Lock, Wallet, Check, Copy, Trash2,
  Terminal, ChevronDown, ChevronUp, Key, EyeOff
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const getPercent = (used: number, limit: number) => {
  if (limit === -1 || limit === 0 || !limit) return 0;
  return Math.min(100, Math.max(0, (used / limit) * 100));
};

const getBarColor = (used: number, limit: number) => {
  if (limit === -1) return 'from-purple-500 to-indigo-500';
  const pct = limit > 0 ? (used / limit) * 100 : 0;
  if (pct >= 90) return 'from-rose-500 to-red-600';
  if (pct >= 70) return 'from-amber-500 to-orange-500';
  return 'from-purple-500 to-indigo-500';
};

// ─── Sub-components ────────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, icon, color = 'purple', trend }: any) {
  const colors: any = {
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400', glow: 'shadow-purple-500/10' },
    emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', glow: 'shadow-emerald-500/10' },
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', glow: 'shadow-blue-500/10' },
    amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', glow: 'shadow-amber-500/10' },
  };
  const c = colors[color];
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${c.bg} ${c.border} border rounded-3xl p-6 shadow-xl ${c.glow} relative overflow-hidden`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5 -translate-y-6 translate-x-6">
        {icon}
      </div>
      <div className={`w-10 h-10 ${c.bg} ${c.border} border rounded-2xl flex items-center justify-center ${c.text} mb-4`}>
        {icon}
      </div>
      <p className="text-3xl font-black text-white">{value}</p>
      <p className="text-sm font-medium text-slate-400 mt-1">{label}</p>
      {sub && <p className={`text-xs font-bold ${c.text} mt-2`}>{sub}</p>}
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: any = {
    active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    draft: 'bg-slate-700/50 text-slate-400 border-slate-700',
    paused: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    ended: 'bg-slate-800 text-slate-600 border-slate-800',
    new: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    contacted: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    converted: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    lost: 'bg-slate-700/50 text-slate-500 border-slate-700',
  };
  return (
    <span className={`px-2.5 py-1 rounded-xl border text-[10px] font-bold uppercase tracking-wide ${map[status] ?? map.draft}`}>
      {status}
    </span>
  );
}

type Tab = 'overview' | 'campaigns' | 'leads' | 'intelligence' | 'billing' | 'developer';

export default function BusinessDashboard() {
  const router = useRouter();
  const [account, setAccount] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [dashboard, setDashboard] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [opportunityMap, setOpportunityMap] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    title: '', message: '', target_district: '', target_crop: '', budget: ''
  });

  // ─── SaaS Billing & Razorpay States ──────────────────────────────────────────
  const [subUsage, setSubUsage] = useState<any>(null);
  const [subPlans, setSubPlans] = useState<any[]>([]);
  const [loadingUsage, setLoadingUsage] = useState(false);
  const [razorpayLoading, setRazorpayLoading] = useState(false);
  const [buyingAddonId, setBuyingAddonId] = useState<string | null>(null);
  const [showUpsellModal, setShowUpsellModal] = useState(false);
  const [upsellReason, setUpsellReason] = useState({ resource: '', limit: 0, used: 0 });

  // ─── Developer Portal States ────────────────────────────────────────────────
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [apiStats, setApiStats] = useState<any>(null);
  const [loadingKeys, setLoadingKeys] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [showGenerateKeyModal, setShowGenerateKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [rawGeneratedKey, setRawGeneratedKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [expandedDoc, setExpandedDoc] = useState<Record<string, boolean>>({});
  const [selectedSandboxKey, setSelectedSandboxKey] = useState<string>('ks_live_xxxxxxxxxxxxxxxxxxxxxxxx');

  // ─── Razorpay / Instamojo Payment Simulator States ──────────────────────────
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlanForUpgrade, setSelectedPlanForUpgrade] = useState<any>(null);
  const [paymentStep, setPaymentStep] = useState<'checkout' | 'processing' | 'otp' | 'success'>('checkout');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [cardForm, setCardForm] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('SBI');
  const [otpValue, setOtpValue] = useState('');
  const [transactionId, setTransactionId] = useState('');

  const openUpgradeModal = (plan: any) => {
    setSelectedPlanForUpgrade(plan);
    setPaymentStep('checkout');
    setPaymentMethod('upi');
    setCardForm({ number: '', expiry: '', cvv: '', name: '' });
    setUpiId('');
    setOtpValue('');
    setTransactionId('');
    setShowPaymentModal(true);
  };

  const handlePaymentInitiate = () => {
    setPaymentStep('processing');
    const txId = `pay_sim_${Date.now()}`;
    setTransactionId(txId);
    
    // Simulate gateway delay
    setTimeout(() => {
      if (paymentMethod === 'card') {
        setPaymentStep('otp');
      } else if (paymentMethod === 'upi') {
        setPaymentStep('otp');
      } else {
        // Direct netbanking success path
        if (selectedPlanForUpgrade?.isAddon) {
          completeAddonPurchase(selectedPlanForUpgrade.addonId, txId);
        } else {
          verifyRazorpayPayment({
            razorpay_order_id: selectedPlanForUpgrade?.order_id || `order_sim_${Date.now()}`,
            razorpay_payment_id: txId,
            razorpay_signature: `sig_sim_${Date.now()}`,
          }, selectedPlanForUpgrade?.name).then(() => {
            setPaymentStep('success');
          }).catch(err => {
            alert('Verification failed: ' + err.message);
            setPaymentStep('checkout');
          });
        }
      }
    }, 2000);
  };

  const handleOtpSubmit = () => {
    if (paymentMethod === 'card' && otpValue.length < 4) {
      alert('Please enter a valid 4-digit OTP.');
      return;
    }
    setPaymentStep('processing');
    setTimeout(() => {
      if (selectedPlanForUpgrade?.isAddon) {
        completeAddonPurchase(selectedPlanForUpgrade.addonId, transactionId);
      } else {
        verifyRazorpayPayment({
          razorpay_order_id: selectedPlanForUpgrade?.order_id || `order_sim_${Date.now()}`,
          razorpay_payment_id: transactionId,
          razorpay_signature: `sig_sim_${Date.now()}`,
        }, selectedPlanForUpgrade?.name).then(() => {
          setPaymentStep('success');
        }).catch(err => {
          alert('Verification failed: ' + err.message);
          setPaymentStep('checkout');
        });
      }
    }, 1500);
  };

  // ─── Razorpay Script Inject & Production Checkout Actions ──────────────────
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const getPriceForPlanName = (name: string) => {
    const n = name.toLowerCase();
    if (n === 'starter' || n === 'basic') return '₹999';
    if (n === 'growth' || n === 'premium') return '₹2,999';
    if (n === 'enterprise') return '₹9,999';
    return '₹0';
  };

  const initiateRazorpayCheckout = async (planName: string) => {
    setRazorpayLoading(true);
    try {
      const orderRes = await fetch(`${API}/api/business/subscription/razorpay-order`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ planName }),
      });
      if (!orderRes.ok) throw new Error('Failed to generate checkout order');
      const orderData = await orderRes.json();

      const isMock = orderData.key.startsWith('rzp_test_mock') || orderData.key === 'mock' || orderData.id.startsWith('order_sim_');

      if (isMock) {
        openUpgradeModal({
          name: planName,
          price: getPriceForPlanName(planName),
          order_id: orderData.id,
          isAddon: false,
        });
      } else {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          alert('Failed to load Razorpay script. Falling back to sandbox simulator.');
          openUpgradeModal({
            name: planName,
            price: getPriceForPlanName(planName),
            order_id: orderData.id,
            isAddon: false,
          });
          return;
        }

        const options = {
          key: orderData.key,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'Krishi Sakha AI',
          description: `Subscription Upgrade to ${planName}`,
          order_id: orderData.id,
          handler: async function (response: any) {
            await verifyRazorpayPayment(response, planName);
          },
          prefill: {
            name: account.company_name,
            email: account.email,
          },
          theme: {
            color: '#a855f7',
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    } catch (err: any) {
      alert('Checkout failed: ' + err.message);
    } finally {
      setRazorpayLoading(false);
    }
  };

  const verifyRazorpayPayment = async (razorpayResponse: any, planName: string) => {
    try {
      const res = await fetch(`${API}/api/business/subscription/razorpay-verify`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          razorpay_order_id: razorpayResponse.razorpay_order_id,
          razorpay_payment_id: razorpayResponse.razorpay_payment_id,
          razorpay_signature: razorpayResponse.razorpay_signature,
          planName: planName,
        }),
      });
      if (res.ok) {
        const updated = { ...account, plan: planName.toLowerCase() };
        setAccount(updated);
        localStorage.setItem('business_account', JSON.stringify(updated));
        loadData();
      } else {
        const err = await res.json();
        throw new Error(err.message || 'Unknown error');
      }
    } catch (err: any) {
      alert('Verification request failed: ' + err.message);
      throw err;
    }
  };

  const buyAddon = async (addonId: string) => {
    setBuyingAddonId(addonId);
    try {
      const addonPrices: Record<string, number> = {
        leads_pack_500: 499,
        campaigns_pack_5: 299,
        spotlight_boost: 1999,
        api_booster_50k: 2999,
      };
      const addonNames: Record<string, string> = {
        leads_pack_500: '500 Extra Leads Pack',
        campaigns_pack_5: '5 Active Campaigns Pack',
        spotlight_boost: 'Spotlight Dealer Boost',
        api_booster_50k: '50,000 API Requests Booster',
      };

      const price = addonPrices[addonId];
      const name = addonNames[addonId];

      openUpgradeModal({
        name: name,
        price: `₹${price}`,
        isAddon: true,
        addonId: addonId,
      });
    } catch (err: any) {
      alert('Addon checkout failed: ' + err.message);
    } finally {
      setBuyingAddonId(null);
    }
  };

  const completeAddonPurchase = async (addonId: string, txRef: string) => {
    try {
      const res = await fetch(`${API}/api/business/subscription/buy-addon`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          addonId: addonId,
          razorpay_payment_id: txRef,
        }),
      });
      if (res.ok) {
        setPaymentStep('success');
        loadData();
      } else {
        const err = await res.json();
        alert('Failed to apply addon: ' + (err.message || 'Unknown error'));
      }
    } catch (e: any) {
      alert('Addon purchase completion failed: ' + e.message);
    }
  };

  useEffect(() => {
    const stored = localStorage.getItem('business_account');
    const tok = localStorage.getItem('business_token');
    if (!stored || !tok) { router.push('/business/login'); return; }
    setAccount(JSON.parse(stored));
    setToken(tok);
  }, [router]);

  const authHeaders = useCallback(() => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }), [token]);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setLoadingUsage(true);
    try {
      const [dashRes, campRes, leadsRes, analyticsRes, oppRes, usageRes, plansRes] = await Promise.allSettled([
        fetch(`${API}/api/business/dashboard`, { headers: authHeaders() }).then(r => r.json()),
        fetch(`${API}/api/business/campaigns`, { headers: authHeaders() }).then(r => r.json()),
        fetch(`${API}/api/business/leads`, { headers: authHeaders() }).then(r => r.json()),
        fetch(`${API}/api/business/analytics`, { headers: authHeaders() }).then(r => r.json()),
        fetch(`${API}/api/intelligence/opportunity-map`).then(r => r.json()),
        fetch(`${API}/api/business/subscription/usage`, { headers: authHeaders() }).then(r => r.json()),
        fetch(`${API}/api/business/subscription/plans`).then(r => r.json()),
      ]);
      if (dashRes.status === 'fulfilled') setDashboard(dashRes.value);
      if (campRes.status === 'fulfilled') setCampaigns(Array.isArray(campRes.value) ? campRes.value : []);
      if (leadsRes.status === 'fulfilled') setLeads(Array.isArray(leadsRes.value) ? leadsRes.value : []);
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value);
      if (oppRes.status === 'fulfilled') setOpportunityMap(oppRes.value?.data ?? []);
      
      if (usageRes.status === 'fulfilled' && usageRes.value && !usageRes.value.statusCode) {
        setSubUsage(usageRes.value);
        if (account && usageRes.value.plan?.name && account.plan !== usageRes.value.plan.name.toLowerCase()) {
          const updatedAccount = { ...account, plan: usageRes.value.plan.name.toLowerCase() };
          setAccount(updatedAccount);
          localStorage.setItem('business_account', JSON.stringify(updatedAccount));
        }
      }
      if (plansRes.status === 'fulfilled') setSubPlans(Array.isArray(plansRes.value) ? plansRes.value : []);
    } finally {
      setLoading(false);
      setLoadingUsage(false);
    }
  }, [token, authHeaders, account]);

  useEffect(() => { if (token) loadData(); }, [token, loadData]);

  const handleCreateCampaign = async () => {
    if (!newCampaign.title || !newCampaign.message) return;
    try {
      const res = await fetch(`${API}/api/business/campaigns`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ...newCampaign, budget: newCampaign.budget ? Number(newCampaign.budget) : undefined }),
      });
      
      if (res.status === 403) {
        const errorData = await res.json();
        if (errorData.code === 'QUOTA_EXCEEDED' || errorData.message?.includes('limit')) {
          setUpsellReason({
            resource: errorData.quota?.resource || 'campaigns',
            limit: errorData.quota?.limit || 0,
            used: errorData.quota?.used || 0,
          });
          setShowNewCampaign(false);
          setShowUpsellModal(true);
          return;
        } else {
          alert(errorData.message || 'Action forbidden due to subscription limits.');
          return;
        }
      }
      
      if (!res.ok) {
        throw new Error('Failed to create campaign');
      }

      setShowNewCampaign(false);
      setNewCampaign({ title: '', message: '', target_district: '', target_crop: '', budget: '' });
      loadData();
    } catch (e: any) {
      alert('Error creating campaign: ' + e.message);
    }
  };

  const handleCampaignStatus = async (id: number, status: string) => {
    await fetch(`${API}/api/business/campaigns/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    loadData();
  };

  const handleLeadStatus = async (id: number, status: string) => {
    await fetch(`${API}/api/business/leads/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    loadData();
  };

  const loadDeveloperData = useCallback(async () => {
    if (!token) return;
    setLoadingKeys(true);
    setLoadingStats(true);
    try {
      const [keysRes, statsRes] = await Promise.allSettled([
        fetch(`${API}/api/business/developer/keys`, { headers: authHeaders() }).then(r => {
          if (!r.ok) throw new Error();
          return r.json();
        }),
        fetch(`${API}/api/business/developer/stats`, { headers: authHeaders() }).then(r => {
          if (!r.ok) throw new Error();
          return r.json();
        }),
      ]);

      if (keysRes.status === 'fulfilled') {
        setApiKeys(keysRes.value);
      }
      if (statsRes.status === 'fulfilled') {
        setApiStats(statsRes.value);
      }
    } catch (e) {
      console.error('Error loading developer data:', e);
    } finally {
      setLoadingKeys(false);
      setLoadingStats(false);
    }
  }, [token, authHeaders]);

  const handleGenerateKey = async () => {
    if (!newKeyName.trim()) return;
    try {
      const res = await fetch(`${API}/api/business/developer/keys`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ name: newKeyName }),
      });
      if (!res.ok) throw new Error('Failed to generate key');
      const data = await res.json();
      
      setRawGeneratedKey(data.rawKey);
      setNewKeyName('');
      loadDeveloperData();
    } catch (e: any) {
      alert('Error generating API key: ' + e.message);
    }
  };

  const handleRevokeKey = async (id: number) => {
    if (!confirm('Are you sure you want to revoke this API key? Any applications using this key will immediately lose access.')) return;
    try {
      const res = await fetch(`${API}/api/business/developer/keys/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Failed to revoke key');
      
      loadDeveloperData();
    } catch (e: any) {
      alert('Error revoking API key: ' + e.message);
    }
  };

  useEffect(() => {
    if (activeTab === 'developer' && token) {
      loadDeveloperData();
    }
  }, [activeTab, token, loadDeveloperData]);

  const logout = () => {
    localStorage.removeItem('business_token');
    localStorage.removeItem('business_account');
    router.push('/business/login');
  };

  const TABS: { id: Tab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'campaigns', label: 'Campaigns', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'leads', label: 'Leads', icon: <Users className="w-4 h-4" /> },
    { id: 'intelligence', label: 'Intelligence', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'billing', label: 'Billing', icon: <IndianRupee className="w-4 h-4" /> },
    { id: 'developer', label: 'Developer', icon: <Lock className="w-4 h-4" /> },
  ];

  if (!account) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-900/10 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Top Nav */}
      <header className="relative z-20 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-purple-500/15 border border-purple-500/30 rounded-2xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">Business Portal</div>
              <h1 className="text-sm font-black text-white tracking-tight">{account.company_name}</h1>
            </div>
            {account.plan !== 'free' && (
              <span className="flex items-center gap-1 px-2.5 py-1 bg-amber-400/10 border border-amber-400/20 rounded-full text-[10px] font-black text-amber-400">
                <Crown className="w-3 h-3" /> {account.plan.toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={loadData} className="p-2 text-slate-500 hover:text-white transition-colors">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link href="/business/profile" className="p-2 text-slate-500 hover:text-purple-400 transition-colors" title="Company Profile">
              <Building2 className="w-4 h-4" />
            </Link>
            <Link href="/os" className="p-2 text-slate-500 hover:text-emerald-400 transition-colors" title="Farmer Dashboard">
              <Sprout className="w-4 h-4" />
            </Link>
            <button onClick={logout} className="p-2 text-slate-500 hover:text-rose-400 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6 flex gap-1 pb-0 overflow-x-auto no-scrollbar">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">

        {/* ── OVERVIEW TAB ─────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KpiCard
                label="Total Leads"
                value={dashboard?.kpis?.total_leads ?? '—'}
                sub={`${dashboard?.kpis?.new_leads ?? 0} new this week`}
                icon={<Users className="w-5 h-5" />}
                color="purple"
              />
              <KpiCard
                label="Active Campaigns"
                value={dashboard?.kpis?.active_campaigns ?? '—'}
                sub={`${dashboard?.kpis?.total_campaigns ?? 0} total`}
                icon={<Megaphone className="w-5 h-5" />}
                color="blue"
              />
              <KpiCard
                label="Total Impressions"
                value={dashboard?.kpis?.total_impressions?.toLocaleString() ?? '0'}
                sub={`${dashboard?.kpis?.total_clicks ?? 0} clicks`}
                icon={<Eye className="w-5 h-5" />}
                color="emerald"
              />
              <KpiCard
                label="Click-Through Rate"
                value={dashboard?.kpis?.ctr ?? '0%'}
                sub="Sponsored campaign CTR"
                icon={<MousePointer className="w-5 h-5" />}
                color="amber"
              />
            </div>

            {/* Recent Leads & Plan Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-white">Recent Leads</h3>
                  <button onClick={() => setActiveTab('leads')} className="text-xs text-purple-400 font-bold hover:text-purple-300 flex items-center gap-1">
                    View All <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {loading ? (
                  <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-12 bg-slate-800/50 rounded-xl animate-pulse" />)}</div>
                ) : (dashboard?.recent_leads ?? []).length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No leads yet. Launch a campaign to start getting farmer inquiries.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(dashboard?.recent_leads ?? []).slice(0, 5).map((lead: any, i: number) => {
                      const isLeadsOverLimit = subUsage && subUsage.plan?.leads_limit !== -1 && subUsage.usage?.leads_used >= subUsage.plan?.leads_limit;
                      return (
                        <div key={i} className="flex items-center justify-between p-3 bg-slate-800/40 rounded-xl border border-slate-800/60">
                          <div>
                            <p className="text-sm font-bold text-white">{lead.farmer_name ?? 'Anonymous Farmer'}</p>
                            <p className="text-xs text-slate-500">
                              {lead.farmer_district} • {lead.crop_interest ?? 'General inquiry'}
                              {lead.farmer_phone && (
                                <span className="block font-mono text-[10px] text-slate-400 mt-0.5">
                                  {isLeadsOverLimit ? '🔒 +91 ••••• •••••' : lead.farmer_phone}
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={lead.status} />
                            {lead.farmer_phone && !isLeadsOverLimit && (
                              <a href={`tel:${lead.farmer_phone}`} className="p-1.5 bg-slate-700 hover:bg-emerald-500/20 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors">
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                            )}
                            {lead.farmer_phone && isLeadsOverLimit && (
                              <button
                                onClick={() => {
                                  setUpsellReason({
                                    resource: 'leads',
                                    limit: subUsage.plan.leads_limit,
                                    used: subUsage.usage.leads_used,
                                  });
                                  setShowUpsellModal(true);
                                }}
                                className="p-1.5 bg-slate-800 hover:bg-rose-500/20 rounded-lg text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                                title="Unlock leads"
                              >
                                <Lock className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Plan card */}
              <div className="bg-gradient-to-br from-purple-900/40 via-slate-900/60 to-slate-900/60 border border-purple-500/20 rounded-3xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Crown className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-white">Your Plan</h3>
                </div>
                <div className="mb-4">
                  <p className="text-2xl font-black text-white capitalize">{account.plan}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {dashboard?.subscription?.end_date
                      ? `Renews ${new Date(dashboard.subscription.end_date).toLocaleDateString('en-IN')}`
                      : 'Free plan — no expiry'}
                  </p>
                </div>
                <div className="space-y-2 mb-6">
                  {[
                    account.plan === 'free' ? '20 leads/month' : 'Unlimited leads',
                    account.plan !== 'free' ? 'WhatsApp campaigns' : 'Sponsored recommendations',
                    account.plan === 'enterprise' ? 'Dedicated support' : 'Business intelligence',
                  ].map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {f}
                    </div>
                  ))}
                </div>
                {account.plan === 'free' && (
                  <button
                    onClick={() => setActiveTab('billing')}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-black py-3 rounded-xl transition-all"
                  >
                    Upgrade Now →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── CAMPAIGNS TAB ─────────────────────────────────────────────────── */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-white">Campaigns</h2>
                <p className="text-slate-400 text-sm mt-0.5">Create targeted campaigns for farmers in your districts</p>
              </div>
              <button
                onClick={() => setShowNewCampaign(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold rounded-xl transition-all"
              >
                <Plus className="w-4 h-4" /> New Campaign
              </button>
            </div>

            {/* New Campaign Modal */}
            <AnimatePresence>
              {showNewCampaign && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-slate-900/80 border border-purple-500/30 rounded-3xl p-6"
                >
                  <h3 className="font-bold text-white mb-5">Create New Campaign</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { key: 'title', label: 'Campaign Title *', placeholder: 'e.g. Pre-Kharif Fertilizer Offer' },
                      { key: 'target_district', label: 'Target District', placeholder: 'e.g. Kolhapur (blank = nationwide)' },
                      { key: 'target_crop', label: 'Target Crop', placeholder: 'e.g. Sugarcane (blank = all crops)' },
                      { key: 'budget', label: 'Budget (₹)', placeholder: 'e.g. 5000' },
                    ].map(({ key, label, placeholder }) => (
                      <div key={key} className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">{label}</label>
                        <input
                          type={key === 'budget' ? 'number' : 'text'}
                          value={(newCampaign as any)[key]}
                          onChange={e => setNewCampaign(c => ({ ...c, [key]: e.target.value }))}
                          placeholder={placeholder}
                          className="w-full bg-slate-800 border border-slate-700 focus:border-purple-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600"
                        />
                      </div>
                    ))}
                    <div className="md:col-span-2 space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Campaign Message *</label>
                      <textarea
                        value={newCampaign.message}
                        onChange={e => setNewCampaign(c => ({ ...c, message: e.target.value }))}
                        placeholder="Write your farmer-facing message here. Be specific, helpful, and honest about your product benefits..."
                        rows={3}
                        className="w-full bg-slate-800 border border-slate-700 focus:border-purple-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 resize-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={handleCreateCampaign}
                      className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold rounded-xl transition-all"
                    >
                      Create Campaign
                    </button>
                    <button
                      onClick={() => setShowNewCampaign(false)}
                      className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold rounded-xl transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-3">
                    💡 Campaigns are saved as drafts. Admin will review delivery mode (sponsored or WhatsApp broadcast).
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Campaign List */}
            {loading ? (
              <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-slate-800/50 rounded-2xl animate-pulse" />)}</div>
            ) : campaigns.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-3xl">
                <Megaphone className="w-12 h-12 mx-auto text-slate-700 mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">No campaigns yet</h3>
                <p className="text-slate-500 text-sm mb-6">Create your first campaign to start reaching farmers in your target districts.</p>
                <button onClick={() => setShowNewCampaign(true)} className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all">
                  Create First Campaign
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {campaigns.map((c: any) => (
                  <div key={c.id} className="bg-slate-900/60 border border-slate-800 hover:border-purple-500/30 rounded-2xl p-5 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-bold text-white">{c.title}</h4>
                          <StatusBadge status={c.status} />
                          {c.delivery_mode === 'whatsapp_broadcast' && (
                            <span className="text-[10px] font-bold text-green-400 bg-green-400/10 border border-green-400/20 px-2 py-0.5 rounded-full">
                              📲 WhatsApp
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-400 mb-3 line-clamp-2">{c.message}</p>
                        <div className="flex flex-wrap gap-2">
                          {c.target_district && <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded-lg">📍 {c.target_district}</span>}
                          {c.target_crop && <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded-lg">🌾 {c.target_crop}</span>}
                          {c.budget && <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded-lg">₹{Number(c.budget).toLocaleString()}</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="grid grid-cols-3 gap-2 text-center mb-3">
                          {[['Imp', c.impressions ?? 0], ['Clicks', c.clicks ?? 0], ['CTR', c.impressions > 0 ? `${((c.clicks/c.impressions)*100).toFixed(1)}%` : '0%']].map(([l, v]) => (
                            <div key={l} className="bg-slate-800/50 rounded-xl p-2">
                              <p className="text-[10px] text-slate-500">{l}</p>
                              <p className="text-xs font-black text-white">{v}</p>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-1">
                          {c.status === 'draft' && (
                            <button onClick={() => handleCampaignStatus(c.id, 'active')} className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-lg hover:bg-emerald-500/20 transition-colors">
                              Activate
                            </button>
                          )}
                          {c.status === 'active' && (
                            <button onClick={() => handleCampaignStatus(c.id, 'paused')} className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold rounded-lg hover:bg-amber-500/20 transition-colors">
                              Pause
                            </button>
                          )}
                          {c.status === 'paused' && (
                            <button onClick={() => handleCampaignStatus(c.id, 'active')} className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-lg hover:bg-emerald-500/20 transition-colors">
                              Resume
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── LEADS TAB ──────────────────────────────────────────────────────── */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-black text-white">Leads CRM</h2>
                <p className="text-slate-400 text-sm mt-0.5">Farmer inquiries routed to your business</p>
              </div>
              
              {subUsage && subUsage.plan?.leads_limit !== -1 && (
                <div className="text-xs font-bold text-slate-500 bg-slate-900 px-4 py-2 border border-slate-800 rounded-xl">
                  Remaining Leads Quota: <span className="text-purple-400 font-mono font-black">{Math.max(0, subUsage.plan.leads_limit - subUsage.usage.leads_used)}</span> / {subUsage.plan.leads_limit}
                </div>
              )}
            </div>

            {/* Quota Restricted Warning Banner */}
            {subUsage && subUsage.plan?.leads_limit !== -1 && subUsage.usage?.leads_used >= subUsage.plan?.leads_limit && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-rose-400 shrink-0" />
                  <div>
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">Leads Access Restricted</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      You have reached your Starter plan limit of {subUsage.plan.leads_limit} leads. Farmer contact details are currently locked.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setUpsellReason({
                      resource: 'leads',
                      limit: subUsage.plan.leads_limit,
                      used: subUsage.usage.leads_used,
                    });
                    setShowUpsellModal(true);
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-black rounded-xl transition-all whitespace-nowrap cursor-pointer"
                >
                  Unlock Leads Now →
                </button>
              </div>
            )}

            {loading ? (
              <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-16 bg-slate-800/50 rounded-2xl animate-pulse" />)}</div>
            ) : leads.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-3xl">
                <Users className="w-12 h-12 mx-auto text-slate-700 mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">No leads yet</h3>
                <p className="text-slate-500 text-sm">Leads appear here when farmers contact your dealers or click your sponsored recommendations.</p>
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-800 bg-slate-950/20">
                    <tr>
                      {['Farmer', 'District', 'Crop Interest', 'Source', 'Status', 'Date', 'Action'].map(h => (
                        <th key={h} className="text-left text-[10px] font-black text-slate-500 uppercase tracking-wider px-4 py-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {leads.map((lead: any) => {
                      const isLeadsOverLimit = subUsage && subUsage.plan?.leads_limit !== -1 && subUsage.usage?.leads_used >= subUsage.plan?.leads_limit;
                      return (
                        <tr key={lead.id} className="hover:bg-slate-800/20 transition-colors">
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-white text-xs">{lead.farmer_name ?? 'Anonymous'}</p>
                            {lead.farmer_phone && (
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5 flex items-center gap-1">
                                {isLeadsOverLimit ? (
                                  <>
                                    <span className="text-rose-400">🔒 +91 ••••• •••••</span>
                                    <button
                                      onClick={() => {
                                        setUpsellReason({
                                          resource: 'leads',
                                          limit: subUsage.plan.leads_limit,
                                          used: subUsage.usage.leads_used,
                                        });
                                        setShowUpsellModal(true);
                                      }}
                                      className="text-[8px] font-bold text-purple-400 hover:text-purple-300 underline uppercase tracking-wider bg-purple-500/10 px-1.5 py-0.5 rounded border border-purple-500/20"
                                    >
                                      Unlock
                                    </button>
                                  </>
                                ) : (
                                  lead.farmer_phone
                                )}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-400">{lead.farmer_district ?? '—'}</td>
                          <td className="px-4 py-3.5 text-xs text-slate-400">{lead.crop_interest ?? '—'}</td>
                          <td className="px-4 py-3.5">
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded-lg capitalize border border-slate-700/40">{lead.source ?? 'organic'}</span>
                          </td>
                          <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
                          <td className="px-4 py-3.5 text-[10px] text-slate-500">
                            {new Date(lead.created_at).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={lead.status}
                              onChange={e => handleLeadStatus(lead.id, e.target.value)}
                              className="bg-slate-800 border border-slate-700 text-[10px] text-slate-300 rounded-lg px-2 py-1 outline-none cursor-pointer"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="converted">Converted</option>
                              <option value="lost">Lost</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── INTELLIGENCE TAB ───────────────────────────────────────────────── */}
        {activeTab === 'intelligence' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-white">Market Intelligence</h2>
                <p className="text-slate-400 text-sm mt-0.5">District-level demand, opportunity gaps, and crop trends</p>
              </div>
              <Link
                href="/business/intelligence"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-purple-900/30 border border-purple-500/20 group cursor-pointer"
              >
                <Map className="w-4 h-4 group-hover:rotate-12 transition-transform text-purple-200" />
                Launch Interactive GIS Map ↗
              </Link>
            </div>

            {/* Banner CTA */}
            <div className="bg-gradient-to-r from-purple-950/45 via-indigo-950/20 to-slate-900 border border-purple-500/20 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-xl">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    Advanced GIS Analytics Available <span className="px-2 py-0.5 bg-purple-500 text-white text-[8px] font-black rounded-md tracking-normal uppercase">PRO</span>
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
                    Unlock full multi-layered regional demand visualization, crop share analytics, competitive dealer coverage gap heatmaps, and real-time farmer pest outbreak trends.
                  </p>
                </div>
              </div>
              <Link
                href="/business/intelligence"
                className="w-full md:w-auto shrink-0 flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-xl transition-all shadow-md group cursor-pointer"
              >
                Open GIS Intelligence <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>

            {/* Opportunity Map */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
              <h3 className="font-bold text-white mb-5 flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-400" /> District Opportunity Map
              </h3>
              {loading ? (
                <div className="space-y-2">{[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-slate-800/50 rounded-xl animate-pulse" />)}</div>
              ) : opportunityMap.length === 0 ? (
                <p className="text-slate-500 text-sm">Opportunity data builds up as farmers use the platform. Check back after more farmer interactions.</p>
              ) : (
                <div className="space-y-3">
                  {opportunityMap.slice(0, 10).map((district: any, i: number) => (
                    <div key={i} className="flex items-center gap-4 p-3 bg-slate-800/40 rounded-xl border border-slate-800/60">
                      <span className="text-xs font-black text-slate-600 w-5 text-right">{i + 1}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-bold text-white">{district.district}</span>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              district.coverage_gap === 'HIGH' ? 'text-rose-400 bg-rose-400/10 border-rose-400/20' :
                              district.coverage_gap === 'MEDIUM' ? 'text-amber-400 bg-amber-400/10 border-amber-400/20' :
                              'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                            }`}>
                              {district.coverage_gap} OPPORTUNITY
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-4 text-[10px] text-slate-500">
                          <span>🌾 {district.unique_crops} crops tracked</span>
                          <span>🏪 {district.dealer_count} dealers</span>
                          <span>📊 Demand: {district.crop_demand?.toFixed(0)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-purple-400">{district.opportunity_score?.toFixed(0)}</p>
                        <p className="text-[9px] text-slate-500 uppercase">Score</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Analytics Summary */}
            {analytics && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
                  <h3 className="font-bold text-white mb-4">Leads by Source</h3>
                  <div className="space-y-2">
                    {(analytics.leads_by_source ?? []).map((item: any) => (
                      <div key={item.source} className="flex items-center justify-between p-2 bg-slate-800/40 rounded-xl">
                        <span className="text-xs text-slate-300 capitalize">{item.source}</span>
                        <span className="text-xs font-black text-purple-400">{item.count}</span>
                      </div>
                    ))}
                    {(analytics.leads_by_source ?? []).length === 0 && (
                      <p className="text-xs text-slate-500">No data yet — start a campaign to generate leads.</p>
                    )}
                  </div>
                </div>
                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6">
                  <h3 className="font-bold text-white mb-4">Leads by Status</h3>
                  <div className="space-y-2">
                    {(analytics.leads_by_status ?? []).map((item: any) => (
                      <div key={item.status} className="flex items-center justify-between p-2 bg-slate-800/40 rounded-xl">
                        <span className="text-xs text-slate-300 capitalize">{item.status}</span>
                        <span className="text-xs font-black text-purple-400">{item.count}</span>
                      </div>
                    ))}
                    {(analytics.leads_by_status ?? []).length === 0 && (
                      <p className="text-xs text-slate-500">No data yet — start a campaign to generate leads.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── BILLING TAB ────────────────────────────────────────────────────── */}
        {activeTab === 'billing' && (
          <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <Crown className="w-6 h-6 text-purple-400" /> Subscription & Revenue Control
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  Manage SaaS tiers, monitor real-time quotas, purchase marketplace add-ons, and review payment logs.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-500">Auto-Renew:</span>
                <button className="relative w-11 h-6 bg-purple-600 rounded-full transition-colors p-0.5 flex items-center justify-end">
                  <span className="w-5 h-5 bg-white rounded-full shadow-md" />
                </button>
              </div>
            </div>

            {/* Quota Progress Tracking & Active Plan Status Card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Active Plan Stats */}
              <div className="bg-gradient-to-br from-purple-950/20 via-slate-900 to-slate-900 border border-purple-500/20 rounded-3xl p-6 relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/5 rounded-full blur-3xl" />
                <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-400 px-3 py-1 rounded-full font-black uppercase tracking-wider">
                  Active Subscription
                </span>
                
                <h3 className="text-3xl font-black text-white capitalize mt-4 tracking-tight flex items-center gap-2">
                  {subUsage?.plan?.name || account.plan} Plan
                  {(subUsage?.plan?.name?.toLowerCase() || account.plan) !== 'free' && (
                    <Crown className="w-5 h-5 text-amber-400 fill-amber-400/20 animate-pulse" />
                  )}
                </h3>
                
                <div className="mt-4 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Billing Cycle:</span>
                    <span className="text-slate-200 font-bold">Monthly Recurring</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Renewal Date:</span>
                    <span className="text-slate-200 font-bold">
                      {subUsage?.subscription?.end_date 
                        ? new Date(subUsage.subscription.end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                        : 'Lifetime Access'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Payment Channel:</span>
                    <span className="text-slate-200 font-mono font-bold flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-emerald-400" /> Razorpay SaaS
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Subscription Status:</span>
                    <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-full font-black text-[9px] uppercase tracking-wide">
                      {subUsage?.subscription?.status === 'active' || (subUsage?.plan?.name?.toLowerCase() || account.plan) === 'free' ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-800/85 mt-6 pt-5 flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-800 border border-slate-700/60 rounded-xl flex items-center justify-center text-purple-400 shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Your business connection is verified and highly secure. Secure signatures are fully enforced.
                    </p>
                  </div>
                </div>
              </div>

              {/* Quota Progress Bars */}
              <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider mb-5 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-purple-400" /> Monthly Quota Allocation
                  </h3>
                  
                  <div className="space-y-5">
                    {/* Leads Quota */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-end text-xs">
                        <div>
                          <span className="font-bold text-white block">Farmer Inquiries (Leads)</span>
                          <span className="text-[10px] text-slate-500">Incremental dealer dials & clicks</span>
                        </div>
                        <span className="font-mono font-black text-slate-200">
                          {subUsage?.usage?.leads_used ?? 0} / {subUsage?.plan?.leads_limit === -1 ? '∞ Unlimited' : (subUsage?.plan?.leads_limit ?? 5)}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                        <div
                          className={`h-full bg-gradient-to-r ${getBarColor(subUsage?.usage?.leads_used ?? 0, subUsage?.plan?.leads_limit ?? 5)} transition-all duration-500`}
                          style={{ width: `${getPercent(subUsage?.usage?.leads_used ?? 0, subUsage?.plan?.leads_limit ?? 5)}%` }}
                        />
                      </div>
                    </div>

                    {/* Campaigns Quota */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-end text-xs">
                        <div>
                          <span className="font-bold text-white block">Active Campaigns</span>
                          <span className="text-[10px] text-slate-500">Sponsored crop recommendations</span>
                        </div>
                        <span className="font-mono font-black text-slate-200">
                          {subUsage?.usage?.campaigns_used ?? 0} / {subUsage?.plan?.campaigns_limit === -1 ? '∞ Unlimited' : (subUsage?.plan?.campaigns_limit ?? 0)}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                        <div
                          className={`h-full bg-gradient-to-r ${getBarColor(subUsage?.usage?.campaigns_used ?? 0, subUsage?.plan?.campaigns_limit ?? 0)} transition-all duration-500`}
                          style={{ width: `${getPercent(subUsage?.usage?.campaigns_used ?? 0, subUsage?.plan?.campaigns_limit ?? 0)}%` }}
                        />
                      </div>
                    </div>

                    {/* Broadcasts Quota */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-end text-xs">
                        <div>
                          <span className="font-bold text-white block">WhatsApp Broadcasts</span>
                          <span className="text-[10px] text-slate-500">Direct crop outreach alerts</span>
                        </div>
                        <span className="font-mono font-black text-slate-200">
                          {subUsage?.usage?.broadcasts_used ?? 0} / {(subUsage?.plan?.name?.toLowerCase() || account.plan) === 'enterprise' ? '∞' : (subUsage?.plan?.name?.toLowerCase() || account.plan) === 'growth' ? '20' : '0'}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                        <div
                          className={`h-full bg-gradient-to-r ${getBarColor(subUsage?.usage?.broadcasts_used ?? 0, (subUsage?.plan?.name?.toLowerCase() || account.plan) === 'enterprise' ? -1 : (subUsage?.plan?.name?.toLowerCase() || account.plan) === 'growth' ? 20 : 0)} transition-all duration-500`}
                          style={{ width: `${getPercent(subUsage?.usage?.broadcasts_used ?? 0, (subUsage?.plan?.name?.toLowerCase() || account.plan) === 'enterprise' ? -1 : (subUsage?.plan?.name?.toLowerCase() || account.plan) === 'growth' ? 20 : 0)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quota limit warnings */}
                {subUsage && ((subUsage.usage?.leads_used >= subUsage.plan?.leads_limit && subUsage.plan?.leads_limit !== -1) ||
                  (subUsage.usage?.campaigns_used >= subUsage.plan?.campaigns_limit && subUsage.plan?.campaigns_limit !== -1)) && (
                  <div className="mt-4 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 animate-bounce" />
                    <p className="text-xs text-rose-300">
                      <strong>Limit reached:</strong> Your subscription quota is exhausted. Upgrade your plan or purchase an add-on pack below.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing Grid */}
            <div className="space-y-6">
              <h3 className="font-black text-white text-lg flex items-center gap-2">
                <Crown className="w-5 h-5 text-purple-400" /> Premium Subscription Plans
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    name: 'Starter',
                    price: '₹999',
                    cycle: '/month',
                    popular: false,
                    color: 'purple',
                    description: 'Ideal for local agri shops, advisors, and small dealers.',
                    features: [
                      '200 verified leads/month',
                      '3 Active recommendations campaigns',
                      'Sponsored crops prioritization',
                      'Standard leads tracking dashboard',
                      'Email & Chat support',
                    ],
                  },
                  {
                    name: 'Growth',
                    price: '₹2,999',
                    cycle: '/month',
                    popular: true,
                    color: 'indigo',
                    description: 'Perfect for established dealers, regional manufacturers.',
                    features: [
                      'Unlimited verified farmer leads',
                      '20 Active recommendations campaigns',
                      'Featured Dealer Maps priority boost',
                      'WhatsApp Crop-Outbreak Broadcasts',
                      'Full Market GIS Intelligence Map',
                      'Priority Support SLA (24h)',
                    ],
                  },
                  {
                    name: 'Enterprise',
                    price: '₹9,999',
                    cycle: '/month',
                    popular: false,
                    color: 'amber',
                    description: 'Best for crop corporations, brands, and large seed/fertilizer companies.',
                    features: [
                      'Unlimited everything (Leads & Campaigns)',
                      'WhatsApp Outbreak broadcasts priority',
                      'AI crop-sentiment automated engine',
                      'Custom reports and district dashboards',
                      'White-labeled options & Dedicated Support Manager',
                      'Full GIS Multi-layered heatmaps API access',
                    ],
                  },
                ].map(plan => {
                  const currentPlanLower = (subUsage?.plan?.name?.toLowerCase() || account.plan || '').toLowerCase();
                  const isCurrent = currentPlanLower === plan.name.toLowerCase() ||
                    (currentPlanLower === 'basic' && plan.name.toLowerCase() === 'starter') ||
                    (currentPlanLower === 'premium' && plan.name.toLowerCase() === 'growth');

                  return (
                    <motion.div
                      key={plan.name}
                      whileHover={{ y: -6 }}
                      className={`relative bg-slate-900/60 border rounded-3xl p-6 shadow-xl overflow-hidden flex flex-col justify-between ${
                        plan.popular 
                          ? 'border-purple-500/50 shadow-purple-900/10' 
                          : 'border-slate-800'
                      }`}
                    >
                      {plan.popular && (
                        <div className="absolute top-0 right-0 bg-purple-600 text-white text-[9px] font-black px-4 py-1.5 rounded-bl-2xl uppercase tracking-wider flex items-center gap-1 shadow-md z-10">
                          <Crown className="w-3 h-3" /> Most Popular
                        </div>
                      )}
                      
                      <div>
                        {/* Plan Header */}
                        <div className="mb-4">
                          <h4 className="font-black text-white text-lg">{plan.name} Plan</h4>
                          <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">{plan.description}</p>
                        </div>

                        {/* Pricing */}
                        <div className="flex items-end gap-1.5 mb-6 bg-slate-950/60 border border-slate-850 p-4 rounded-2xl">
                          <span className="text-3xl font-black text-white tracking-tight">{plan.price}</span>
                          <span className="text-slate-400 text-xs mb-1 font-semibold">{plan.cycle}</span>
                        </div>

                        {/* Features List */}
                        <div className="space-y-3 mb-8">
                          {plan.features.map((feature, idx) => (
                            <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Button */}
                      <button
                        onClick={() => initiateRazorpayCheckout(plan.name)}
                        disabled={isCurrent || razorpayLoading}
                        className={`w-full py-3.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          isCurrent
                            ? 'bg-slate-800 border border-slate-700/60 text-slate-400 cursor-not-allowed'
                            : plan.popular
                              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/25 border border-purple-500/20'
                              : 'bg-slate-800 hover:bg-slate-750 text-white border border-slate-700'
                        }`}
                      >
                        {razorpayLoading ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" /> Working...
                          </>
                        ) : isCurrent ? (
                          '✓ Current Active Plan'
                        ) : (
                          `Upgrade to ${plan.name} Tier →`
                        )}
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Add-on Marketplace */}
            <div className="space-y-6">
              <div className="flex flex-col">
                <h3 className="font-black text-white text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-400 animate-pulse" /> Add-on Marketplace
                </h3>
                <p className="text-slate-400 text-xs mt-1">
                  Boost your active quotas immediately without upgrading your recurring monthly plan.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    id: 'leads_pack_500',
                    name: '500 Extra Leads Pack',
                    price: '₹499',
                    description: 'Injects 500 extra farmer inquiry lead capacity immediately. Ideal to cover sudden seasonal demands.',
                    icon: <Users className="w-5 h-5 text-blue-400" />,
                    badge: 'QUOTA BOOST',
                  },
                  {
                    id: 'campaigns_pack_5',
                    name: '5 Active Campaigns Pack',
                    price: '₹299',
                    description: 'Launches up to 5 additional concurrent recommendation campaigns to advertise multiple products.',
                    icon: <Megaphone className="w-5 h-5 text-emerald-400" />,
                    badge: 'CAMPAIGNS BOOST',
                  },
                  {
                    id: 'spotlight_boost',
                    name: 'Featured Spotlight Boost',
                    price: '₹1,999',
                    description: 'Highlights your dealers in the nearest geographic mapping queries with a shining verified golden spot for 30 days.',
                    icon: <Star className="w-5 h-5 text-amber-400 animate-pulse" />,
                    badge: 'MARKETING SPOT',
                  },
                ].map(addon => (
                  <motion.div
                    key={addon.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between hover:border-purple-500/20 transition-all shadow-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 bg-slate-800 border border-slate-700/60 rounded-2xl flex items-center justify-center shrink-0">
                          {addon.icon}
                        </div>
                        <span className="text-[8px] bg-slate-800 text-slate-400 px-2 py-0.5 border border-slate-700 rounded-full font-black uppercase tracking-wider">
                          {addon.badge}
                        </span>
                      </div>
                      
                      <h4 className="font-bold text-white text-sm mb-2">{addon.name}</h4>
                      <p className="text-slate-500 text-xs leading-relaxed mb-6">{addon.description}</p>
                    </div>

                    <div className="flex items-center justify-between gap-4 mt-4 bg-slate-950/60 p-3 rounded-2xl border border-slate-850">
                      <div className="text-left">
                        <span className="text-[8px] text-slate-500 font-bold block uppercase tracking-wider">ONETIME</span>
                        <span className="text-base font-black text-white tracking-tight">{addon.price}</span>
                      </div>
                      
                      <button
                        onClick={() => buyAddon(addon.id)}
                        disabled={buyingAddonId === addon.id}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white disabled:text-slate-500 text-xs font-black rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-purple-900/10 cursor-pointer"
                      >
                        {buyingAddonId === addon.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          'Purchase Pack'
                        )}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Invoices History Table */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-purple-400" /> Invoice & Payments History
                </h3>
                <span className="text-[10px] text-slate-500 font-mono uppercase">Showing up to 10 receipts</span>
              </div>

              {loadingUsage ? (
                <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-12 bg-slate-800/40 rounded-xl animate-pulse" />)}</div>
              ) : !subUsage?.transactions || subUsage.transactions.length === 0 ? (
                <div className="text-center py-8 text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-35" />
                  <p className="text-xs">No previous SaaS payment transactions recorded yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-slate-800 text-slate-500 text-[10px] font-black uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Reference ID</th>
                        <th className="px-4 py-3">Billing Month</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {subUsage.transactions.map((tx: any) => (
                        <tr key={tx.id} className="hover:bg-slate-800/20 transition-colors text-slate-300">
                          <td className="px-4 py-3.5 font-mono text-[10px] text-slate-400">{tx.gateway_ref_id || `sim_${tx.id}`}</td>
                          <td className="px-4 py-3.5 font-semibold text-white">{tx.billing_period}</td>
                          <td className="px-4 py-3.5 font-black text-white">₹{tx.amount}</td>
                          <td className="px-4 py-3.5 capitalize text-slate-400">{tx.payment_method}</td>
                          <td className="px-4 py-3.5 text-slate-500">
                            {new Date(tx.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className={`px-2.5 py-1 rounded-xl border text-[9px] font-black uppercase tracking-wide ${
                              tx.status === 'completed'
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                                : tx.status === 'pending'
                                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/20'
                                  : 'bg-rose-500/15 text-rose-400 border-rose-500/20'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ── DEVELOPER PORTAL TAB ───────────────────────────────────────────── */}
        {activeTab === 'developer' && (() => {
          const currentPlanLower = (subUsage?.plan?.name?.toLowerCase() || account.plan || '').toLowerCase();
          const isPremiumDev = currentPlanLower === 'growth' || currentPlanLower === 'enterprise' || currentPlanLower === 'premium';

          return (
            <div className="space-y-8 animate-fade-in">
              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-black text-white flex items-center gap-2">
                    <Terminal className="w-6 h-6 text-purple-400" /> Enterprise API Access & Developer Platform
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">
                    Integrate Krishi Sakha's versioned crop intelligence, weather algorithms, and AI brain directly into your enterprise ERP/CRM systems.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/25 rounded-full text-xs font-bold text-emerald-400 shadow-sm">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" /> Gateway v1.0 Operational
                  </span>
                </div>
              </div>

              {!isPremiumDev ? (
                /* ── FREE/STARTER UPSELL SCREEN ── */
                <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-b from-purple-950/15 via-slate-900 to-slate-950 p-8 shadow-2xl">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl" />
                  <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />

                  <div className="max-w-3xl mx-auto text-center space-y-6 relative z-10 py-8">
                    <div className="inline-flex w-16 h-16 bg-purple-500/10 border border-purple-500/25 rounded-3xl items-center justify-center text-purple-400 mb-2 shadow-inner">
                      <Lock className="w-8 h-8" />
                    </div>
                    
                    <h3 className="text-3xl font-black text-white tracking-tight">Unlock Enterprise API Integrations</h3>
                    
                    <p className="text-slate-300 text-sm max-w-xl mx-auto leading-relaxed">
                      Exclusively available for <strong>Growth</strong> and <strong>Enterprise</strong> plans. Automate agronomy advisory, ingest GIS regional opportunity heatmaps, and query live weather/outbreak insights directly through our developer gateways.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left max-w-2xl mx-auto py-6">
                      {[
                        { title: 'Crop Advisory API', desc: 'Query versioned crop advisories, product matching, and district alerts.' },
                        { title: 'GIS Market Intelligence', desc: 'Ingest multi-layered farmer opportunity index, crop distributions, and coverage gaps.' },
                        { title: 'Secure Gateway Throttling', desc: 'Secure token-based auth with high-throughput 100k requests/month quota allocation.' },
                      ].map((item, idx) => (
                        <div key={idx} className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between hover:border-purple-500/10 transition-colors">
                          <h4 className="text-xs font-black text-white uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> {item.title}
                          </h4>
                          <p className="text-[10.5px] text-slate-500 leading-normal">{item.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                      <button
                        onClick={() => initiateRazorpayCheckout('Growth')}
                        className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black rounded-2xl transition-all shadow-lg shadow-purple-900/20 border border-purple-500/20 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Crown className="w-4 h-4 text-amber-300 fill-amber-300/20" /> Upgrade to Growth Plan →
                      </button>
                      <button
                        onClick={() => initiateRazorpayCheckout('Enterprise')}
                        className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-750 text-white text-xs font-black rounded-2xl transition-all border border-slate-700 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Access Enterprise Tier
                      </button>
                    </div>
                  </div>

                  {/* Mocked Faded Developer Console Behind Glass */}
                  <div className="mt-8 border border-slate-850/50 bg-slate-900/10 p-6 rounded-3xl blur-[3px] select-none pointer-events-none opacity-20">
                    <div className="h-10 bg-slate-800/40 rounded-xl mb-4 w-1/4 animate-pulse" />
                    <div className="grid grid-cols-3 gap-6 mb-6">
                      <div className="h-28 bg-slate-800/20 rounded-2xl" />
                      <div className="h-28 bg-slate-800/20 rounded-2xl" />
                      <div className="h-28 bg-slate-800/20 rounded-2xl" />
                    </div>
                    <div className="h-40 bg-slate-800/20 rounded-2xl" />
                  </div>
                </div>
              ) : (
                /* ── PREMIUM ENTERPRISE DEVELOPER PORTAL ── */
                <div className="space-y-8 animate-fade-in">
                  
                  {/* 1. Analytics & Quota Counters */}
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                    {/* Quota Usage Meter */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl" />
                      <div>
                        <span className="text-[9px] bg-purple-500/15 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                          Monthly API Quota
                        </span>
                        <p className="text-2xl font-black text-white mt-3 font-mono">
                          {apiStats?.quota?.used ?? 0} <span className="text-slate-500 text-xs font-normal">/ {apiStats?.quota?.limit ?? 100000}</span>
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                          Resets on next renewal cycle
                        </p>
                      </div>

                      <div className="mt-4 space-y-2">
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.round(((apiStats?.quota?.used ?? 0) / (apiStats?.quota?.limit ?? 100000)) * 100))}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[9px] text-slate-500 font-mono font-bold">
                          <span>{Math.min(100, Math.round(((apiStats?.quota?.used ?? 0) / (apiStats?.quota?.limit ?? 100000)) * 100))}% Used</span>
                          <span>{apiStats?.quota?.limit ? apiStats.quota.limit - apiStats.quota.used : 100000} left</span>
                        </div>
                      </div>
                    </div>

                    {/* Avg Latency */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] bg-blue-500/15 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                          Average Latency
                        </span>
                        <p className="text-2xl font-black text-white mt-3 font-mono flex items-baseline gap-1">
                          {apiStats?.analytics?.avgLatency ?? 142} <span className="text-slate-500 text-xs font-semibold uppercase font-sans">ms</span>
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Highly optimized direct edge routing
                        </p>
                      </div>
                      <div className="text-[9px] font-bold text-slate-400 flex items-center gap-1 mt-4">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Sub-200ms target SLA active
                      </div>
                    </div>

                    {/* Success Rate */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                          Response Success
                        </span>
                        <p className="text-2xl font-black text-white mt-3 font-mono">
                          {apiStats?.analytics?.successRate ?? 100}%
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1">
                          {apiStats?.analytics?.errors ?? 0} errors logged in past 30 days
                        </p>
                      </div>
                      <div className="text-[9px] font-bold text-slate-400 flex items-center gap-1 mt-4">
                        <Shield className="w-3.5 h-3.5 text-emerald-400" /> Auto-failover protection active
                      </div>
                    </div>

                    {/* Request Booster Pack CTA */}
                    <div className="bg-gradient-to-br from-purple-950/20 to-slate-900 border border-purple-500/25 rounded-3xl p-5 shadow-xl flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl animate-pulse" />
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[8px] bg-amber-400/10 border border-amber-400/25 text-amber-400 px-2 py-0.5 rounded-full font-black uppercase tracking-wider animate-pulse">
                            Addon Marketplace
                          </span>
                          <Zap className="w-4 h-4 text-purple-400" />
                        </div>
                        <h4 className="text-xs font-black text-white mt-2 flex items-center gap-1">
                          Request Booster Pack
                        </h4>
                        <p className="text-[9px] text-slate-400 leading-normal mt-0.5">
                          Add 50,000 extra API requests instantly without changing your monthly SaaS cycle.
                        </p>
                      </div>

                      <button
                        onClick={() => buyAddon('api_booster_50k')}
                        disabled={buyingAddonId === 'api_booster_50k'}
                        className="w-full mt-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white disabled:text-slate-500 text-[10px] font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {buyingAddonId === 'api_booster_50k' ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          'Get 50k Booster • ₹2,999'
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 2. API Key lifecycle grid */}
                  <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-white text-base flex items-center gap-2">
                          <Key className="w-4 h-4 text-purple-400" /> Developer Access API Keys
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Generate and manage your secret credentials. Always authenticate requests by passing the key in the headers.
                        </p>
                      </div>

                      <button
                        onClick={() => setShowGenerateKeyModal(true)}
                        className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-purple-900/10 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> Create Key
                      </button>
                    </div>

                    {/* Raw token prompt alert */}
                    {rawGeneratedKey && (
                      <div className="bg-gradient-to-r from-amber-500/10 via-purple-500/5 to-slate-900 border border-amber-500/30 rounded-2xl p-5 space-y-3 relative overflow-hidden animate-fade-in shadow-xl">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                        <div className="flex gap-3">
                          <div className="w-8 h-8 bg-amber-500/15 border border-amber-500/20 rounded-lg flex items-center justify-center shrink-0 text-amber-400">
                            <AlertCircle className="w-4 h-4" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider animate-pulse">Secret Token Created Successfully!</h4>
                            <p className="text-[10.5px] text-slate-400 leading-relaxed max-w-2xl">
                              Copy this token immediately. For secure operation, we hash your credentials with SHA-256 in the database. Consequently, <strong>we cannot show this plaintext token again</strong>.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-850 max-w-lg">
                          <code className="text-xs text-white font-mono flex-1 select-all break-all">{rawGeneratedKey}</code>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(rawGeneratedKey);
                              setCopiedKey(true);
                              setTimeout(() => setCopiedKey(false), 2000);
                            }}
                            className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-[10px] font-bold border border-slate-800 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            {copiedKey ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Copy Key
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Active keys table */}
                    {loadingKeys ? (
                      <div className="space-y-2">{[1, 2].map(i => <div key={i} className="h-12 bg-slate-800/40 rounded-xl animate-pulse" />)}</div>
                    ) : apiKeys.length === 0 ? (
                      <div className="text-center py-8 text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                        <Key className="w-8 h-8 mx-auto mb-2 opacity-35" />
                        <p className="text-xs">No active credentials configured yet. Click "Create Key" to get started.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="border-b border-slate-800 text-slate-500 text-[10px] font-black uppercase tracking-wider">
                            <tr>
                              <th className="px-4 py-3">Key Name</th>
                              <th className="px-4 py-3">Token Mask</th>
                              <th className="px-4 py-3">Auth Tier</th>
                              <th className="px-4 py-3">Created</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/50">
                            {apiKeys.map((k: any) => (
                              <tr key={k.id} className="hover:bg-slate-800/20 transition-colors text-slate-300">
                                <td className="px-4 py-3.5 font-bold text-white">{k.key_name}</td>
                                <td className="px-4 py-3.5 font-mono text-[10.5px] text-slate-400">{k.masked_key}</td>
                                <td className="px-4 py-3.5">
                                  <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-md font-bold uppercase">
                                    {k.plan}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-slate-500">
                                  {new Date(k.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-wider ${
                                    k.status === 'active'
                                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                                      : 'bg-slate-800 text-slate-500 border-slate-800'
                                  }`}>
                                    {k.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                  {k.status === 'active' && (
                                    <button
                                      onClick={() => handleRevokeKey(k.id)}
                                      className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                                      title="Revoke Key"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* 3. API Sandbox & Docs */}
                  <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                    <div>
                      <h3 className="font-bold text-white text-base flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-purple-400" /> Versioned API Documentation & Playground
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Interact with and test live API endpoints using the integrated sandbox helper. Ensure you select the appropriate authentication credential below.
                      </p>
                    </div>

                    {/* Sandbox Credential Selector */}
                    <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Selected Authentication Token</label>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Select one of your keys to dynamically populate curl commands and live sandboxes.
                        </p>
                      </div>

                      <div className="shrink-0 w-full md:w-72">
                        <select
                          value={selectedSandboxKey}
                          onChange={(e) => setSelectedSandboxKey(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none cursor-pointer"
                        >
                          <option value="ks_live_xxxxxxxxxxxxxxxxxxxxxxxx">Select a key...</option>
                          {apiKeys.filter(k => k.status === 'active').map(k => (
                            <option key={k.id} value={k.masked_key}>{k.key_name} ({k.masked_key})</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Playground Collapsible Items */}
                    <div className="space-y-4">
                      {[
                        {
                          id: 'advisory',
                          method: 'GET',
                          route: '/api/v1/advisory',
                          desc: 'Request crop advisory and product suggestions matching a targeted district and soil configuration.',
                          params: 'district=Kolhapur&crop=Sugarcane&soil=Black Cotton Soil&language=English',
                          response: {
                            success: true,
                            advisory: "Apply primary NPK dosage (ratio 12:32:16) immediately before sowing. Avoid excessive watering due to wet soil index.",
                            recommendations: [
                              { id: 24, name: "NPK Growth Booster", category: "fertilizer", price: 499, brand: "Mahadhan", buy_link: "#" }
                            ],
                            alerts: "Clear sky forecasted. Favorable sowing window active for 7 days."
                          }
                        },
                        {
                          id: 'weather',
                          method: 'GET',
                          route: '/api/v1/weather',
                          desc: 'Ingest weather intelligence, rainfall trends, and scientific agronomy alarms.',
                          params: 'district=Kolhapur&crop=Sugarcane',
                          response: {
                            success: true,
                            weather: { temp: 28.4, humidity: 72, wind_speed: 12.5, rain_chance: 15 },
                            advice: "No rainfall expected in 48h. Continue overhead sprinkler irrigation.",
                            timestamp: "2026-05-22T14:57:25Z"
                          }
                        },
                        {
                          id: 'crops',
                          method: 'GET',
                          route: '/api/v1/crops',
                          desc: 'Fetch current season sowing targets, planting guidelines, and soil affinity scores.',
                          params: 'district=Kolhapur&crop=Sugarcane',
                          response: {
                            success: true,
                            district: "Kolhapur",
                            season: "Kharif",
                            crops: [
                              { id: 4, name: "Sugarcane", season: "Kharif", soil_type: "Black Cotton Soil", planting_guide: "Sow seeds at 4-6cm depth with 30-40cm row spacing." }
                            ]
                          }
                        },
                        {
                          id: 'intelligence',
                          method: 'GET',
                          route: '/api/v1/intelligence',
                          desc: 'Access predictive GIS intelligence outlining regional opportunity metrics and disease outbreak warnings.',
                          params: 'district=Kolhapur',
                          response: {
                            success: true,
                            district: "Kolhapur",
                            crop_trends: "Sugarcane demand is rising, showing high district priority coverage gaps.",
                            disease_signals: [
                              { disease: "Rust Fungus Outbreak", risk_score: 87, last_reported: "2026-05-20" }
                            ],
                            fertilizer_demand: ["Urea 46%", "NPK 19:19:19"]
                          }
                        },
                        {
                          id: 'dealers',
                          method: 'GET',
                          route: '/api/v1/dealers',
                          desc: 'Retrieve nearby registered dealers sorted by geographic coordinates or district query filters.',
                          params: 'district=Kolhapur&lat=16.705&lng=74.243&radius=15',
                          response: {
                            success: true,
                            dealers: [
                              { id: 2, name: "Kolhapur Agri Seed Store", address: "Market Yard Road, Kolhapur", is_premium: true, featured_until: "2026-06-20" }
                            ]
                          }
                        },
                        {
                          id: 'chat',
                          method: 'POST',
                          route: '/api/v1/chat',
                          desc: 'Leverage the dedicated Gemini API consultation pipelines directly by passing custom text queries.',
                          params: 'JSON Body: { "message": "Why are my sugar leaves showing yellow stripes?", "district": "Kolhapur", "crop": "Sugarcane" }',
                          isPost: true,
                          response: {
                            success: true,
                            response: "Yellow stripes on sugarcane leaves are a classic signal of Iron Chlorosis or Nitrogen deficiency. Verify soil pH. If pH exceeds 7.5, apply Ferrous Sulphate (10g/L water) as a foliar spray.",
                            estimated_tokens: 184
                        }
                        },
                        {
                          id: 'status',
                          method: 'GET',
                          route: '/api/v1/status',
                          desc: 'Gateway diagnostic ping checks to verify system operations and ping health.',
                          params: '',
                          response: {
                            success: true,
                            status: "operational",
                            gateway: "secure_shield_v1",
                            uptime: 8432.5,
                            timestamp: "2026-05-22T14:57:25Z"
                          }
                        }
                      ].map((apiDoc) => {
                        const isExpanded = !!expandedDoc[apiDoc.id];
                        return (
                          <div
                            key={apiDoc.id}
                            className="bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden hover:border-slate-800 transition-colors"
                          >
                            {/* Card Header toggle click */}
                            <div
                              onClick={() => setExpandedDoc(prev => ({ ...prev, [apiDoc.id]: !prev[apiDoc.id] }))}
                              className="p-4 flex items-center justify-between cursor-pointer select-none hover:bg-slate-900/40 transition-colors"
                            >
                              <div className="flex items-center gap-3.5">
                                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider font-mono ${
                                  apiDoc.method === 'GET'
                                    ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                                    : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                                }`}>
                                  {apiDoc.method}
                                </span>
                                <div>
                                  <span className="font-bold text-white font-mono text-[12.5px]">{apiDoc.route}</span>
                                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">{apiDoc.desc}</p>
                                </div>
                              </div>
                              
                              <div className="text-slate-500">
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </div>
                            </div>

                            {/* Card details body */}
                            {isExpanded && (
                              <div className="border-t border-slate-850 p-5 bg-slate-900/15 space-y-4 animate-slide-down">
                                
                                {/* Request URL details */}
                                <div className="space-y-1.5">
                                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Developer Request Target</span>
                                  <div className="bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-850 font-mono text-[11px] text-slate-300 select-all break-all">
                                    {API}{apiDoc.route}{!apiDoc.isPost && apiDoc.params && `?${apiDoc.params}`}
                                  </div>
                                </div>

                                {/* Curl template */}
                                <div className="space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Curl Shell Sample</span>
                                    <button
                                      onClick={() => {
                                        const curlStr = `curl -X ${apiDoc.method} "${API}${apiDoc.route}${!apiDoc.isPost && apiDoc.params ? `?${apiDoc.params}` : ''}" \\\n  -H "x-api-key: ${selectedSandboxKey}"${apiDoc.isPost ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '{ "message": "Why are my sugar leaves showing yellow stripes?", "district": "Kolhapur", "crop": "Sugarcane" }'` : ''}`;
                                        navigator.clipboard.writeText(curlStr);
                                        alert('Curl command copied to clipboard!');
                                      }}
                                      className="text-[10px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
                                    >
                                      <Copy className="w-3 h-3" /> Copy Command
                                    </button>
                                  </div>

                                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 font-mono text-[10.5px] text-purple-200 overflow-x-auto whitespace-pre leading-relaxed select-all">
                                    <span className="text-slate-500">curl -X {apiDoc.method} </span>
                                    <span className="text-emerald-400">"{API}{apiDoc.route}{!apiDoc.isPost && apiDoc.params ? `?${apiDoc.params}` : ''}"</span>
                                    <span> \</span><br />
                                    <span>  -H </span>
                                    <span className="text-indigo-400">"x-api-key: {selectedSandboxKey}"</span>
                                    {apiDoc.isPost && (
                                      <>
                                        <span> \</span><br />
                                        <span>  -H </span>
                                        <span className="text-indigo-400">"Content-Type: application/json"</span>
                                        <span> \</span><br />
                                        <span>  -d </span>
                                        <span className="text-emerald-400">'{`{ "message": "Why are my sugar leaves showing yellow stripes?", "district": "Kolhapur", "crop": "Sugarcane" }`}'</span>
                                      </>
                                    )}
                                  </div>
                                </div>

                                {/* Target response */}
                                <div className="space-y-1.5">
                                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Response Payload (JSON 200)</span>
                                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 font-mono text-[10.5px] text-slate-300 overflow-x-auto whitespace-pre leading-relaxed">
                                    {JSON.stringify(apiDoc.response, null, 2)}
                                  </div>
                                </div>

                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })()}

      </main>

      {/* ── GENERATE KEY MODAL ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {showGenerateKeyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative text-slate-100"
            >
              {/* Header */}
              <div className="bg-purple-950/35 border-b border-slate-800 p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center">
                    <Key className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white tracking-wide">Create New API Key</h3>
                    <p className="text-[10px] text-slate-500 uppercase">Secure Auth Credential</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowGenerateKeyModal(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Key Name / Description</label>
                  <input
                    type="text"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="e.g. ERP Sync Gateway"
                    className="w-full bg-slate-850 border border-slate-700 focus:border-purple-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-650"
                  />
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Give this API key a friendly name to identify which system or integration is using it.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={async () => {
                      await handleGenerateKey();
                      setShowGenerateKeyModal(false);
                    }}
                    disabled={!newKeyName.trim()}
                    className="flex-1 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white disabled:text-slate-500 font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-purple-900/10 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Generate API Key
                  </button>
                  <button
                    onClick={() => {
                      setShowGenerateKeyModal(false);
                      setNewKeyName('');
                    }}
                    className="px-5 py-3 bg-slate-850 hover:bg-slate-800 text-slate-300 font-bold rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── UPSELL MODAL ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showUpsellModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative text-slate-100"
            >
              {/* Header */}
              <div className="bg-purple-950/35 border-b border-slate-800 p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white tracking-wide">Limit Reached!</h3>
                    <p className="text-[10px] text-slate-500 uppercase">QUOTA EXCEEDED</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowUpsellModal(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                <div className="text-center space-y-2">
                  <p className="text-xs text-slate-300">
                    You've reached your maximum limit of <strong className="text-white">{upsellReason.limit}</strong> {upsellReason.resource} on your current plan.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Upgrade your plan or buy a one-time booster pack to continue growing your business.
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Option 1: Upgrade to Growth */}
                  <div className="bg-gradient-to-r from-purple-950/45 via-indigo-950/20 to-slate-900 border border-purple-500/30 rounded-2xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-purple-600 text-white text-[8px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                      Best Value
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-amber-400" /> Growth Plan
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Get unlimited verified leads, 20 active campaigns, WhatsApp broadcasts, GIS map, and priority support.
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black text-white">₹2,999<span className="text-[10px] text-slate-500 font-normal">/month</span></span>
                      <button
                        onClick={() => {
                          setShowUpsellModal(false);
                          initiateRazorpayCheckout('Growth');
                        }}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Upgrade Plan
                      </button>
                    </div>
                  </div>

                  {/* Option 2: Booster Pack */}
                  <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-blue-400" /> Buy a Booster Pack
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {upsellReason.resource === 'leads' 
                          ? "Get 500 extra verified leads instantly without changing your monthly cycle."
                          : "Launch 5 extra concurrent active campaigns to reach more farmers."}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black text-white">
                        {upsellReason.resource === 'leads' ? '₹499' : '₹299'}
                        <span className="text-[10px] text-slate-500 font-normal"> one-time</span>
                      </span>
                      <button
                        onClick={() => {
                          setShowUpsellModal(false);
                          buyAddon(upsellReason.resource === 'leads' ? 'leads_pack_500' : 'campaigns_pack_5');
                        }}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-white text-[10px] font-bold rounded-xl transition-all border border-slate-700 cursor-pointer"
                      >
                        Buy Add-on
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowUpsellModal(false)}
                  className="w-full py-3 bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl transition-all border border-slate-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── INSTAMOJO CHECKOUT MODAL SIMULATOR ───────────────────────────────── */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative text-slate-100"
            >
              {/* Header */}
              <div className="bg-purple-950/35 border-b border-slate-800 p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center">
                    <Lock className="w-4 h-4 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white tracking-wide">Instamojo Secure Checkout</h3>
                    <p className="text-[10px] text-slate-500 font-mono">SECURE 256-BIT SSL ENCRYPTION</p>
                  </div>
                </div>
                {paymentStep !== 'success' && paymentStep !== 'processing' && (
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Body */}
              <div className="p-6">
                
                {/* ── STEP 1: CHECKOUT INFO & METHOD SELECTION ── */}
                {paymentStep === 'checkout' && (
                  <div className="space-y-6">
                    {/* Invoice detail */}
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl flex items-center justify-between">
                      <div>
                        <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">UPGRADE SUBSCRIPTION</span>
                        <h4 className="text-sm font-black text-white">{selectedPlanForUpgrade?.name} Plan</h4>
                        <p className="text-[10px] text-slate-400">{account.company_name} ({account.email})</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] text-slate-500 font-bold uppercase block">TOTAL AMOUNT</span>
                        <span className="text-xl font-black text-white">{selectedPlanForUpgrade?.price}</span>
                        <span className="text-[10px] text-slate-400 block">/ monthly</span>
                      </div>
                    </div>

                    {/* Method Selector Tabs */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Select Payment Method</label>
                      <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 border border-slate-850 rounded-xl">
                        {(['upi', 'card', 'netbanking'] as const).map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex flex-col items-center gap-1 cursor-pointer ${
                              paymentMethod === method
                                ? 'bg-purple-600 text-white'
                                : 'text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {method === 'upi' && <Zap className="w-3.5 h-3.5" />}
                            {method === 'card' && <CreditCard className="w-3.5 h-3.5" />}
                            {method === 'netbanking' && <Wallet className="w-3.5 h-3.5" />}
                            <span className="mt-0.5">{method}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Method details forms */}
                    <div className="min-h-[140px] bg-slate-950 border border-slate-850 p-4 rounded-2xl">
                      {paymentMethod === 'upi' && (
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Enter UPI ID</label>
                            <input
                              type="text"
                              value={upiId}
                              onChange={(e) => setUpiId(e.target.value)}
                              placeholder="e.g. compname@okhdfcbank"
                              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors placeholder:text-slate-600"
                            />
                          </div>
                          
                          {/* Mock QR Code Display */}
                          <div className="flex items-center gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800/40">
                            <div className="w-14 h-14 bg-white p-1 rounded-lg shrink-0 flex items-center justify-center select-none opacity-95">
                              {/* Simple CSS-based Mock QR Code Grid */}
                              <div className="w-full h-full bg-[linear-gradient(45deg,#000_25%,transparent_25%),linear-gradient(-45deg,#000_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#000_75%),linear-gradient(-45deg,transparent_75%,#000_75%)] bg-[size:10px_10px] bg-slate-950 opacity-90" />
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-white">Scan QR to pay instantly</p>
                              <p className="text-[9px] text-slate-500 leading-normal mt-0.5">Scan this secure QR code with any UPI app (GPay, PhonePe, Paytm) to complete payment.</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'card' && (
                        <div className="space-y-3.5">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2 space-y-1">
                              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Card Number</label>
                              <input
                                type="text"
                                maxLength={19}
                                value={cardForm.number}
                                onChange={(e) => {
                                  // Format card number with spaces every 4 digits
                                  const val = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                                  setCardForm({ ...cardForm, number: val });
                                }}
                                placeholder="4321 8765 2468 1357"
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-2 text-xs text-white outline-none transition-colors placeholder:text-slate-600"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Expiry Date</label>
                              <input
                                type="text"
                                maxLength={5}
                                value={cardForm.expiry}
                                onChange={(e) => {
                                  // Format expiry as MM/YY
                                  const val = e.target.value.replace(/\D/g, '').replace(/(\d{2})/g, '$1/').replace(/\/$/, '');
                                  setCardForm({ ...cardForm, expiry: val });
                                }}
                                placeholder="MM/YY"
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-2 text-xs text-white outline-none transition-colors placeholder:text-slate-600"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">CVV / CVC</label>
                              <input
                                type="password"
                                maxLength={3}
                                value={cardForm.cvv}
                                onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value.replace(/\D/g, '') })}
                                placeholder="•••"
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-2 text-xs text-white outline-none transition-colors placeholder:text-slate-600"
                              />
                            </div>
                            <div className="col-span-2 space-y-1">
                              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Cardholder Name</label>
                              <input
                                type="text"
                                value={cardForm.name}
                                onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                                placeholder="e.g. John Doe"
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-2 text-xs text-white outline-none transition-colors placeholder:text-slate-600"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'netbanking' && (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Select Your Bank</label>
                            <select
                              value={selectedBank}
                              onChange={(e) => setSelectedBank(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
                            >
                              <option value="SBI">State Bank of India (SBI)</option>
                              <option value="HDFC">HDFC Bank</option>
                              <option value="ICICI">ICICI Bank</option>
                              <option value="AXIS">Axis Bank</option>
                              <option value="KOTAK">Kotak Mahindra Bank</option>
                            </select>
                          </div>
                          <p className="text-[9px] text-slate-500 leading-normal">
                            You will be redirected to the secure portal of your selected bank. After authorizing the billing, you will be automatically returned here.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Pay Button */}
                    <button
                      onClick={handlePaymentInitiate}
                      disabled={paymentMethod === 'upi' && !upiId.includes('@')}
                      className={`w-full font-bold py-3.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
                        paymentMethod === 'upi' && !upiId.includes('@')
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-850 shadow-none'
                          : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/20'
                      }`}
                    >
                      <Shield className="w-4 h-4 text-purple-200" />
                      Securely Pay {selectedPlanForUpgrade?.price}
                    </button>
                    
                    <div className="flex items-center justify-center gap-1 text-[9px] text-slate-500">
                      <Lock className="w-3 h-3 text-slate-600" /> PCI-DSS Compliant • 3D Secure Verification
                    </div>
                  </div>
                )}

                {/* ── STEP 2: PROCESSING SIMULATOR ── */}
                {paymentStep === 'processing' && (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <RefreshCw className="w-10 h-10 text-purple-500 animate-spin" />
                    <div>
                      <h4 className="text-sm font-bold text-white">Contacting Payment Gateway...</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Verifying billing credentials and tokenizing card hash</p>
                    </div>
                    <div className="w-40 h-1 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                      <motion.div
                        className="h-full bg-purple-500 rounded-full"
                        animate={{ x: [-100, 100] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                        style={{ width: '60px' }}
                      />
                    </div>
                  </div>
                )}

                {/* ── STEP 3: MOCK OTP / SIGN OFF SCREEN ── */}
                {paymentStep === 'otp' && (
                  <div className="space-y-6">
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl text-center">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Sandbox Gateway Verification</h4>
                      <p className="text-[10px] text-slate-400">
                        {paymentMethod === 'card' 
                          ? `We sent a mock SMS OTP code to the phone linked to your card.`
                          : `Simulating secure merchant callbacks from BHIM / GPay UPI.`}
                      </p>
                    </div>

                    <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl flex flex-col items-center space-y-4">
                      {paymentMethod === 'card' ? (
                        <>
                          <div className="space-y-1.5 w-full text-center">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Enter OTP Code</label>
                            <input
                              type="text"
                              maxLength={4}
                              value={otpValue}
                              onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
                              placeholder="1234"
                              className="bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-4 py-3 text-center text-lg font-black tracking-widest text-white outline-none transition-all w-36 mx-auto placeholder:text-slate-750"
                            />
                            <p className="text-[9px] text-slate-500 mt-1">Any 4-digit code will pass in simulator mode</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-center py-4 space-y-3">
                            <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
                              <Zap className="w-5 h-5 text-purple-400" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-white">Waiting for UPI App Approval</p>
                              <p className="text-[9px] text-slate-500 mt-1">Open your UPI app on your phone and approve the request for ₹{selectedPlanForUpgrade?.price?.replace('₹', '')}</p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleOtpSubmit}
                        className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        {paymentMethod === 'card' ? 'Verify OTP & Complete' : 'Simulate UPI Success Callback'}
                      </button>
                      <button
                        onClick={() => setPaymentStep('checkout')}
                        className="px-4 py-3 bg-slate-850 hover:bg-slate-800 text-slate-400 font-bold rounded-xl text-xs transition-all border border-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* ── STEP 4: SUCCESS CONFIRMATION ── */}
                {paymentStep === 'success' && (
                  <div className="py-6 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
                      <Check className="w-8 h-8" />
                    </div>
                    
                    <div>
                      <span className="text-[10px] bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 font-black px-3 py-1 rounded-full uppercase tracking-wider">PAYMENT CAPTURED</span>
                      <h4 className="text-lg font-black text-white mt-3">Plan Upgraded Successfully!</h4>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                        Subscription to the <span className="text-purple-400 font-black">{selectedPlanForUpgrade?.name} Plan</span> is active.<br />
                        Your business features have been unlocked.
                      </p>
                    </div>

                    {/* Receipt Details */}
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl w-full text-left space-y-2 text-xs font-mono">
                      <div className="flex justify-between text-slate-500"><span className="font-bold">Transaction Ref</span> <span className="text-slate-300">{transactionId}</span></div>
                      <div className="flex justify-between text-slate-500"><span className="font-bold">Gateway Partner</span> <span className="text-slate-300">Instamojo Secure API</span></div>
                      <div className="flex justify-between text-slate-500"><span className="font-bold">Upgrade Cost</span> <span className="text-slate-300">{selectedPlanForUpgrade?.price} / month</span></div>
                      <div className="flex justify-between text-slate-500"><span className="font-bold">Plan Tier</span> <span className="text-amber-400 font-black uppercase">{selectedPlanForUpgrade?.name}</span></div>
                    </div>

                    <button
                      onClick={() => {
                        setShowPaymentModal(false);
                        setActiveTab('overview');
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl text-xs transition-all shadow-lg cursor-pointer"
                    >
                      Return to Dashboard Overview
                    </button>
                  </div>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }` }} />
    </div>
  );
}
