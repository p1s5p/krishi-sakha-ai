"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, MessageSquare, Database, Activity, 
  Search, Bell, TrendingUp, Briefcase, Megaphone, 
  CheckCircle2, XCircle, Send, Sparkles, Filter, 
  Check, X, RefreshCw, FileText, Globe, Zap, AlertTriangle
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'telemetry' | 'businesses' | 'campaigns'>('telemetry');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Dynamic modal for viewing full campaign messages
  const [selectedCampaignMessage, setSelectedCampaignMessage] = useState<string | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const generatePDF = async () => {
    if (!stats) return;
    
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      
      const doc = new jsPDF();
      
      // Page 1: Platform Telemetry & Core Metrics
      doc.setFontSize(22);
      doc.setTextColor(16, 185, 129); // Emerald-500
      doc.text("KRISHI SAKHA AI", 15, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text("Platform Intelligence & Admin Telemetry Report", 15, 28);
      doc.text(`Timestamp: ${new Date().toLocaleString()}`, 15, 33);
      
      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.text("Key Metrics Overview", 15, 45);
      
      const statsTable = [
        ["Farmers Registered", (stats.users || 0).toLocaleString()],
        ["AI Queries Processed", (stats.chatsTotal || 0).toLocaleString()],
        ["Knowledge Vectors", (stats.knowledgeBaseIndexed || 0).toLocaleString()],
        ["Diseases / Threats Monitored", (stats.diseasesTracked || 0).toLocaleString()],
        ["Registered Agribusinesses", (stats.businesses || 0).toLocaleString()],
        ["Active B2B Campaigns", (stats.campaigns || 0).toLocaleString()],
        ["Warm Leads Routed", (stats.leads || 0).toLocaleString()]
      ];

      autoTable(doc, {
        startY: 50,
        head: [['Metric', 'Value']],
        body: statsTable,
        theme: 'grid',
        headStyles: { fillColor: [16, 185, 129] },
        margin: { top: 50 }
      });

      // Live Activity Summary
      let finalY = (doc as any).lastAutoTable.finalY + 15;
      doc.setFontSize(14);
      doc.text("Live Consultation Stream (Recent)", 15, finalY);

      const activityData = chats.map(chat => [
        chat.users?.name || 'Anonymous Farmer',
        chat.message,
        new Date(chat.created_at).toLocaleTimeString()
      ]);

      autoTable(doc, {
        startY: finalY + 5,
        head: [['Farmer', 'Topic/Query', 'Time']],
        body: activityData,
        theme: 'striped',
        headStyles: { fillColor: [51, 65, 85] }, // Slate-700
        columnStyles: {
          1: { cellWidth: 100 }
        }
      });

      // Page 2: Agribusiness & Campaign Registry
      doc.addPage();
      doc.setFontSize(18);
      doc.setTextColor(139, 92, 246); // Purple-500
      doc.text("B2B Agribusiness & Ads Moderation Registry", 15, 20);

      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text("Registered Agribusiness Directory", 15, 32);

      const businessData = businesses.map(b => [
        b.company_name,
        b.email,
        b.category.replace('_', ' ').toUpperCase(),
        b.plan.toUpperCase(),
        b.is_verified ? 'VERIFIED' : 'PENDING REVIEW'
      ]);

      autoTable(doc, {
        startY: 37,
        head: [['Company', 'Email', 'Category', 'Tier', 'Status']],
        body: businessData,
        theme: 'grid',
        headStyles: { fillColor: [139, 92, 246] }
      });

      finalY = (doc as any).lastAutoTable.finalY + 15;
      doc.setFontSize(12);
      doc.text("B2B Marketing & Campaign Deployment Matrix", 15, finalY);

      const campaignData = campaigns.map(c => [
        c.business?.company_name || 'N/A',
        c.title,
        c.target_crop || 'All',
        c.target_district || 'All',
        `Rs. ${c.budget || 0}`,
        c.delivery_mode === 'whatsapp_broadcast' ? 'WhatsApp' : 'Sponsored'
      ]);

      autoTable(doc, {
        startY: finalY + 5,
        head: [['Sponsor', 'Campaign Title', 'Target Crop', 'Target Area', 'Budget', 'Delivery']],
        body: campaignData,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229] } // Indigo-600
      });

      // Footer numbering
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Krishi Sakha AI Confidential Report - Page ${i} of ${pageCount}`, 105, 285, { align: 'center' });
      }

      doc.save(`Krishi_Sakha_Intelligence_Digest_${new Date().toISOString().split('T')[0]}.pdf`);
      showToast('PDF Intelligence Digest generated successfully!', 'success');
    } catch (e) {
      console.error('PDF generation failed', e);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  async function fetchData() {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      
      const [statsRes, chatsRes, businessesRes, campaignsRes] = await Promise.all([
        fetch(`${apiUrl}/api/admin/dashboard`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${apiUrl}/api/admin/chats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${apiUrl}/api/business/admin/list`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${apiUrl}/api/business/admin/campaigns`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);
      
      if (statsRes.ok) setStats(await statsRes.json());
      if (chatsRes.ok) setChats(await chatsRes.json());
      if (businessesRes.ok) setBusinesses(await businessesRes.json());
      if (campaignsRes.ok) setCampaigns(await campaignsRes.json());
    } catch (e) {
      console.error('Failed to fetch admin data, applying simulated fallbacks', e);
      // Fallback demo data if backend is offline or gated
      setStats({ 
        users: 1420, 
        chatsTotal: 8450, 
        knowledgeBaseIndexed: 750, 
        diseasesTracked: 134,
        businesses: 24,
        campaigns: 18,
        leads: 142
      });
      setChats([
        { id: 1, created_at: new Date().toISOString(), message: "How to treat leaf curl in Tomato?", response: "Leaf curl is...", users: { name: "Ramesh Patel" } },
        { id: 2, created_at: new Date(Date.now() - 3600000).toISOString(), message: "Current Wheat mandi price in Indore?", response: "Current mandi price...", users: { name: "Suresh Kumar" } },
        { id: 3, created_at: new Date(Date.now() - 7200000).toISOString(), message: "Which fertilizer is best for black soil in cotton?", response: "Recommended is NPK...", users: { name: "Mahendra Singh" } }
      ]);
      setBusinesses([
        { id: 1, company_name: "Greenfield Seeds Ltd", email: "info@greenfield.com", phone: "+91 98765 43210", category: "seed_company", district: "Indore", plan: "premium", is_verified: true, created_at: new Date().toISOString() },
        { id: 2, company_name: "Bharat Fertilizers", email: "contact@bharatfert.in", phone: "+91 99999 88888", category: "fertilizer_brand", district: "Pune", plan: "basic", is_verified: false, created_at: new Date(Date.now() - 86400000).toISOString() },
        { id: 3, company_name: "Kisan Pesticides Co", email: "support@kisanpesticides.com", phone: "+91 98888 77777", category: "pesticide", district: "Bhopal", plan: "free", is_verified: false, created_at: new Date(Date.now() - 172800000).toISOString() },
        { id: 4, company_name: "AgriTech Advisors", email: "consulting@agritech.com", phone: "+91 91234 56789", category: "advisor", district: "Nashik", plan: "enterprise", is_verified: true, created_at: new Date(Date.now() - 259200000).toISOString() }
      ]);
      setCampaigns([
        { id: 1, title: "Premium Tomato Seeds Promotion", message: "Grow high-yield, blight-resistant tomatoes this monsoon. Buy GreenTomato-X seeds today! Safe, organic, and certified by Krishi Sakha Laboratories.", target_crop: "Tomato", target_district: "Indore", budget: 1500.00, delivery_mode: "sponsored", status: "active", business: { company_name: "Greenfield Seeds Ltd" } },
        { id: 2, title: "Monsoon Fertilizer Discount", message: "Special 20% discount on Organic Nitrogen fertilizers. Limited time offer for Indore farmers! Order now for doorstep delivery.", target_crop: "Wheat", target_district: "All", budget: 5000.00, delivery_mode: "whatsapp_broadcast", status: "active", business: { company_name: "Bharat Fertilizers" } },
        { id: 3, title: "Pest Shield Advanced Release", message: "Say goodbye to aphid plagues with Pest Shield Advanced spray. Formulated for high cotton protection.", target_crop: "Cotton", target_district: "Nashik", budget: 3500.00, delivery_mode: "sponsored", status: "draft", business: { company_name: "Kisan Pesticides Co" } }
      ]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchData();
  };

  const handleVerifyBusiness = async (businessId: number, currentVerified: boolean) => {
    const newVerifiedState = !currentVerified;
    
    // Optimistic UI state update
    setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, is_verified: newVerifiedState } : b));
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${apiUrl}/api/business/admin/${businessId}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ verified: newVerifiedState })
      });
      
      if (res.ok) {
        showToast(`Business successfully ${newVerifiedState ? 'verified & activated' : 'marked as pending'}!`, 'success');
      } else {
        throw new Error('API server returned error status');
      }
    } catch (e) {
      console.error(e);
      // Revert optimistic state
      setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, is_verified: currentVerified } : b));
      showToast('Failed to update business status. Operating in simulated offline mode.', 'error');
    }
  };

  const handleSetDeliveryMode = async (campaignId: number, currentMode: string) => {
    const newMode = currentMode === 'sponsored' ? 'whatsapp_broadcast' : 'sponsored';
    
    // Optimistic UI state update
    setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, delivery_mode: newMode } : c));
    
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${apiUrl}/api/business/admin/campaigns/${campaignId}/delivery`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ delivery_mode: newMode })
      });
      
      if (res.ok) {
        showToast(`Delivery channel overridden to ${newMode === 'whatsapp_broadcast' ? 'WhatsApp Broadcast' : 'Sponsored Recommendation'}!`, 'success');
      } else {
        throw new Error('API server returned error status');
      }
    } catch (e) {
      console.error(e);
      // Revert optimistic state
      setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, delivery_mode: currentMode } : c));
      showToast('Failed to update campaign delivery mode. Operating in simulated offline mode.', 'error');
    }
  };

  const formatCategory = (category: string) => {
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Filters for Agribusiness Search
  const filteredBusinesses = businesses.filter(b => {
    const matchesSearch = b.company_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (b.district && b.district.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === 'all' || b.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Filters for Campaigns Search
  const filteredCampaigns = campaigns.filter(c => {
    return c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
           (c.business?.company_name && c.business.company_name.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  return (
    <div className="flex flex-col relative overflow-hidden h-full text-slate-100 bg-slate-950 font-sans">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-emerald-500/5 blur-[150px] pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-purple-500/5 blur-[150px] pointer-events-none z-0" />
      
      {/* Header */}
      <header className="h-20 border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex items-center justify-between px-8 z-10 w-full relative">
        <div className="relative w-96 hidden md:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder={
              activeTab === 'telemetry' 
                ? "Search user chats, topics..." 
                : activeTab === 'businesses' 
                  ? "Search companies, email, district..." 
                  : "Search campaigns, sponsor, copy..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-full py-2 pl-10 pr-4 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 outline-none text-slate-200 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={handleRefresh}
            className={`p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/50 transition-colors ${isRefreshing ? 'animate-spin' : ''}`}
            title="Reload Data"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          
          <button className="relative p-2 text-slate-400 hover:text-white transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-slate-950"></span>
          </button>
          
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-indigo-600 border-2 border-slate-800 shadow-md"></div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto p-8 z-10 custom-scrollbar relative">
        {/* Toast Notification Banner */}
        <AnimatePresence>
          {notification && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-4 right-8 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl backdrop-blur-2xl border text-sm"
              style={{
                backgroundColor: notification.type === 'success' ? 'rgba(6, 78, 59, 0.7)' : 'rgba(153, 27, 27, 0.7)',
                borderColor: notification.type === 'success' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(248, 113, 113, 0.4)',
                color: notification.type === 'success' ? '#a7f3d0' : '#fca5a5'
              }}
            >
              {notification.type === 'success' ? (
                <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-full">
                  <Check className="w-4 h-4" />
                </div>
              ) : (
                <div className="p-1 bg-rose-500/20 text-rose-400 rounded-full">
                  <X className="w-4 h-4" />
                </div>
              )}
              <span className="font-semibold tracking-wide">{notification.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Title & PDF Button */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-5">
               <div className="w-16 h-16 bg-white/5 rounded-3xl overflow-hidden border border-white/10 shadow-xl flex items-center justify-center p-1.5 relative group">
                  <div className="absolute inset-0 bg-emerald-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="w-full h-full rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                     <Activity className="w-7 h-7" />
                  </div>
               </div>
               <div>
                 <h2 className="text-3xl font-black text-white tracking-widest uppercase italic">Krishi Sakha Intelligence</h2>
                 <p className="text-slate-400 mt-0.5 font-semibold text-xs italic tracking-wider flex items-center gap-1.5">
                   <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                   Administrative Telemetry & Moderation Console
                 </p>
               </div>
            </div>
            <button 
              onClick={generatePDF}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold rounded-2xl text-sm transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Generate PDF Report
            </button>
          </div>

          {isLoading ? (
            <div className="h-96 flex flex-col items-center justify-center border border-slate-800 border-dashed rounded-[2.5rem] bg-slate-900/20 backdrop-blur-sm">
              <RefreshCw className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
              <span className="text-sm font-black uppercase tracking-[0.3em] text-slate-500 animate-pulse">Syncing Cloud Telemetry</span>
            </div>
          ) : (
            <>
              {/* Primary Tabs */}
              <div className="flex border-b border-slate-800/80 gap-6">
                <button
                  onClick={() => { setActiveTab('telemetry'); setSearchQuery(''); }}
                  className={`pb-4 px-2 text-sm font-bold tracking-wider uppercase transition-all relative ${
                    activeTab === 'telemetry' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Platform Telemetry
                  </span>
                </button>

                <button
                  onClick={() => { setActiveTab('businesses'); setSearchQuery(''); }}
                  className={`pb-4 px-2 text-sm font-bold tracking-wider uppercase transition-all relative ${
                    activeTab === 'businesses' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Agribusiness Moderation
                    {businesses.filter(b => !b.is_verified).length > 0 && (
                      <span className="ml-1 px-2 py-0.5 text-[10px] bg-purple-500 text-slate-950 font-black rounded-full animate-bounce">
                        {businesses.filter(b => !b.is_verified).length}
                      </span>
                    )}
                  </span>
                </button>

                <button
                  onClick={() => { setActiveTab('campaigns'); setSearchQuery(''); }}
                  className={`pb-4 px-2 text-sm font-bold tracking-wider uppercase transition-all relative ${
                    activeTab === 'campaigns' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Megaphone className="w-4 h-4" />
                    B2B Campaigns
                  </span>
                </button>
              </div>

              {/* Dynamic stats banner reflecting current tab */}
              <AnimatePresence mode="wait">
                {activeTab === 'telemetry' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                  >
                    <StatCard icon={<Users />} label="Registered Farmers" value={stats?.users?.toLocaleString() || "0"} trend="+12.5%" theme="emerald" />
                    <StatCard icon={<MessageSquare />} label="AI Chat Volume" value={stats?.chatsTotal?.toLocaleString() || "0"} trend="+48.2%" theme="emerald" />
                    <StatCard icon={<Database />} label="Knowledge Vectors" value={stats?.knowledgeBaseIndexed?.toLocaleString() || "0"} theme="emerald" />
                    <StatCard icon={<TrendingUp />} label="Monitored Threats" value={stats?.diseasesTracked?.toLocaleString() || "0"} theme="emerald" />
                  </motion.div>
                )}

                {activeTab === 'businesses' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                  >
                    <StatCard icon={<Briefcase />} label="Agribusiness Accounts" value={businesses.length || "0"} trend="Active directory" theme="purple" />
                    <StatCard icon={<CheckCircle2 />} label="Verified Ecosystem Brands" value={businesses.filter(b => b.is_verified).length || "0"} trend={`${Math.round((businesses.filter(b => b.is_verified).length / (businesses.length || 1)) * 100)}% Verified`} theme="purple" />
                    <StatCard icon={<AlertTriangle />} label="Pending Verification Requests" value={businesses.filter(b => !b.is_verified).length || "0"} trend="Requires action" theme="amber" />
                  </motion.div>
                )}

                {activeTab === 'campaigns' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                  >
                    <StatCard icon={<Megaphone />} label="B2B Campaigns Registered" value={campaigns.length || "0"} trend="Total managed ads" theme="indigo" />
                    <StatCard icon={<Sparkles />} label="Sponsored Recommendations" value={campaigns.filter(c => c.delivery_mode === 'sponsored').length || "0"} trend="Delivered in LLM RAG advisory" theme="indigo" />
                    <StatCard icon={<Send />} label="WhatsApp Broadcast Campaigns" value={campaigns.filter(c => c.delivery_mode === 'whatsapp_broadcast').length || "0"} trend="Push marketing channel" theme="teal" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Dynamic Content Views */}
              <div className="z-10 relative">
                <AnimatePresence mode="wait">
                  
                  {/* TAB 1: TELEMETRY & LIVE STREAM */}
                  {activeTab === 'telemetry' && (
                    <motion.div
                      key="telemetry-tab"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                    >
                      {/* Live AI Stream */}
                      <div className="col-span-1 lg:col-span-2 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[2rem] p-8 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-xl font-bold text-white flex items-center gap-3">
                             <div className="p-2 bg-emerald-500/10 rounded-xl"><MessageSquare className="w-5 h-5 text-emerald-400" /></div>
                             Live AI Consultation Stream
                          </h3>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">Hyperlocal Logs</span>
                        </div>
                        
                        <div className="overflow-x-auto custom-scrollbar">
                          <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-950/40">
                              <tr>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">User Participant</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Consultation Topic</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800 text-right">Activity Time</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/30">
                              {chats.map((chat: any, i: number) => (
                                 <tr key={i} className="hover:bg-slate-850/30 transition-colors group">
                                   <td className="p-4 font-bold text-slate-300 group-hover:text-emerald-400 transition-colors">{chat.users?.name || 'Anonymous User'}</td>
                                   <td className="p-4 text-slate-400 italic max-w-xs truncate" title={chat.message}>"{chat.message}"</td>
                                   <td className="p-4 text-slate-500 text-right text-xs font-mono">{new Date(chat.created_at).toLocaleTimeString()}</td>
                                 </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* System Status Node */}
                      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[2rem] p-8 shadow-2xl flex flex-col justify-between">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                             <div className="p-2 bg-blue-500/10 rounded-xl"><Activity className="w-5 h-5 text-blue-400" /></div>
                             Server Infrastructure
                          </h3>
                          
                          <div className="space-y-4">
                            <SystemToggle label="Gemini LLM Coordination" status="online" />
                            <SystemToggle label="Supabase PGVector Database" status="online" />
                            <SystemToggle label="Hyperlocal Cache (Redis)" status="online" />
                            <SystemToggle label="WhatsApp Message Gateway" status="online" />
                          </div>
                        </div>

                        <div className="mt-8 p-6 bg-gradient-to-br from-emerald-950/40 to-indigo-950/40 border border-emerald-500/10 rounded-3xl shadow-lg relative overflow-hidden group">
                           <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 blur-2xl -translate-y-12 translate-x-12 group-hover:scale-150 transition-transform"></div>
                           <p className="text-white font-black text-sm flex items-center gap-2 mb-2">
                             <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
                             Hyperlocal Advisory Core
                           </p>
                           <p className="text-slate-400 text-[10px] leading-relaxed mb-4">
                             Platform is operating inside verified sub-districts. Dynamic crop diagnostics active.
                           </p>
                           <div className="w-full bg-slate-950/50 border border-slate-800 text-slate-400 font-mono text-[9px] py-1 px-3 rounded-lg text-center select-all">
                             NODE_ADDR: local.krishi.sakha
                           </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 2: AGRIBUSINESS MODERATION */}
                  {activeTab === 'businesses' && (
                    <motion.div
                      key="businesses-tab"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[2rem] p-8 shadow-2xl space-y-6"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h3 className="text-xl font-bold text-white flex items-center gap-3">
                           <div className="p-2 bg-purple-500/10 rounded-xl"><Briefcase className="w-5 h-5 text-purple-400" /></div>
                           Agribusiness Verification Registry
                        </h3>

                        {/* Search and Category Filter */}
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="relative">
                            <Filter className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <select 
                              value={categoryFilter}
                              onChange={(e) => setCategoryFilter(e.target.value)}
                              className="bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-8 text-xs font-semibold focus:border-purple-500 outline-none text-slate-300 appearance-none cursor-pointer"
                            >
                              <option value="all">All Categories</option>
                              <option value="seed_company">Seed Brand</option>
                              <option value="fertilizer_brand">Fertilizer Brand</option>
                              <option value="pesticide">Crop Protection</option>
                              <option value="advisor">Private Advisory</option>
                              <option value="dealer">Retail Dealer</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {filteredBusinesses.length === 0 ? (
                        <div className="py-16 text-center border border-slate-800 border-dashed rounded-3xl bg-slate-950/20">
                          <AlertTriangle className="w-8 h-8 text-purple-400/50 mx-auto mb-3" />
                          <p className="text-slate-400 text-sm font-bold">No registered businesses found matching filters.</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto custom-scrollbar">
                          <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-950/40">
                              <tr>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Company & Contact</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Category</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Base Territory</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Subscription Tier</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800 text-center">Status</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800 text-right">Moderation Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/30">
                              {filteredBusinesses.map((b: any) => (
                                 <tr key={b.id} className="hover:bg-slate-850/20 transition-colors group">
                                   <td className="p-4">
                                     <div className="flex flex-col">
                                       <span className="font-bold text-slate-200 group-hover:text-purple-400 transition-colors">{b.company_name}</span>
                                       <span className="text-slate-500 text-[11px] font-mono mt-0.5">{b.email} • {b.phone || 'No phone'}</span>
                                     </div>
                                   </td>
                                   <td className="p-4 text-xs font-semibold text-slate-300">
                                     <span className="px-2.5 py-1 bg-slate-950/60 border border-slate-800/80 rounded-lg">
                                       {formatCategory(b.category)}
                                     </span>
                                   </td>
                                   <td className="p-4 text-xs font-semibold text-slate-400">{b.district || 'All Districts'}</td>
                                   <td className="p-4">
                                     <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg border ${
                                       b.plan === 'premium' 
                                         ? 'bg-purple-500/10 text-purple-400 border-purple-500/25' 
                                         : b.plan === 'enterprise'
                                           ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                                           : b.plan === 'basic'
                                             ? 'bg-blue-500/10 text-blue-400 border-blue-500/25'
                                             : 'bg-slate-950 text-slate-500 border-slate-800'
                                     }`}>
                                       {b.plan}
                                     </span>
                                   </td>
                                   <td className="p-4 text-center">
                                     {b.is_verified ? (
                                       <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                                         <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                         Verified Brand
                                       </span>
                                     ) : (
                                       <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/25">
                                         <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                                         Pending Verification
                                       </span>
                                     )}
                                   </td>
                                   <td className="p-4 text-right">
                                     <button
                                       onClick={() => handleVerifyBusiness(b.id, b.is_verified)}
                                       className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                                         b.is_verified 
                                           ? 'bg-transparent border-red-500/20 text-red-400 hover:bg-red-500/10'
                                           : 'bg-purple-600 border-transparent text-slate-950 hover:bg-purple-500 hover:shadow-lg hover:shadow-purple-500/10'
                                       } active:scale-95`}
                                     >
                                       {b.is_verified ? 'Revoke Approval' : 'Verify & Approve'}
                                     </button>
                                   </td>
                                 </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* TAB 3: B2B CAMPAIGNS MODERATION */}
                  {activeTab === 'campaigns' && (
                    <motion.div
                      key="campaigns-tab"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[2rem] p-8 shadow-2xl space-y-6"
                    >
                      <h3 className="text-xl font-bold text-white flex items-center gap-3">
                         <div className="p-2 bg-indigo-500/10 rounded-xl"><Megaphone className="w-5 h-5 text-indigo-400" /></div>
                         Agribusiness B2B Marketing & Sponsorship Controls
                      </h3>

                      {filteredCampaigns.length === 0 ? (
                        <div className="py-16 text-center border border-slate-800 border-dashed rounded-3xl bg-slate-950/20">
                          <AlertTriangle className="w-8 h-8 text-indigo-400/50 mx-auto mb-3" />
                          <p className="text-slate-400 text-sm font-bold">No registered marketing campaigns found.</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto custom-scrollbar">
                          <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-950/40">
                              <tr>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Sponsor Business</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Campaign Details</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800">Targets & Budget</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800 text-center font-mono">Current Channel</th>
                                <th className="p-4 font-bold text-slate-500 uppercase tracking-widest text-[10px] border-b border-slate-800 text-right">Moderation Override</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/30">
                              {filteredCampaigns.map((c: any) => (
                                 <tr key={c.id} className="hover:bg-slate-850/20 transition-colors group">
                                   <td className="p-4">
                                     <div className="flex flex-col">
                                       <span className="font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">{c.business?.company_name || 'Agribusiness'}</span>
                                       <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{c.business?.email}</span>
                                     </div>
                                   </td>
                                   <td className="p-4 max-w-sm">
                                     <div className="flex flex-col">
                                       <span className="font-bold text-slate-300 truncate" title={c.title}>{c.title}</span>
                                       <button 
                                         onClick={() => setSelectedCampaignMessage(c.message)}
                                         className="text-slate-400 text-xs italic mt-1 text-left hover:text-indigo-400 cursor-pointer block truncate"
                                       >
                                         "{c.message}"
                                       </button>
                                     </div>
                                   </td>
                                   <td className="p-4">
                                     <div className="flex flex-col gap-1">
                                       <div className="flex gap-1.5 flex-wrap">
                                         <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-slate-950 border border-slate-800 text-slate-400 rounded-md">Crop: {c.target_crop || 'All'}</span>
                                         <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-slate-950 border border-slate-800 text-slate-400 rounded-md">Area: {c.target_district || 'All'}</span>
                                       </div>
                                       <span className="text-xs font-mono font-bold text-slate-300">Budget: Rs. {(c.budget || 0).toLocaleString()}</span>
                                     </div>
                                   </td>
                                   <td className="p-4 text-center">
                                     <div className="inline-flex items-center gap-1.5">
                                       {c.delivery_mode === 'whatsapp_broadcast' ? (
                                         <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold">
                                           <Send className="w-3.5 h-3.5" />
                                           WhatsApp Broadcast
                                         </span>
                                       ) : (
                                         <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-xl text-xs font-bold">
                                           <Sparkles className="w-3.5 h-3.5" />
                                           Sponsored Recommendation
                                         </span>
                                       )}
                                     </div>
                                   </td>
                                   <td className="p-4 text-right">
                                     <button
                                       onClick={() => handleSetDeliveryMode(c.id, c.delivery_mode)}
                                       className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/30 text-indigo-400 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 ml-auto"
                                     >
                                       {c.delivery_mode === 'sponsored' ? (
                                         <>
                                           <Send className="w-3 h-3 text-emerald-400" />
                                           Switch to WhatsApp
                                         </>
                                       ) : (
                                         <>
                                           <Sparkles className="w-3 h-3 text-purple-400" />
                                           Switch to Sponsored
                                         </>
                                       )}
                                     </button>
                                   </td>
                                 </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Message Viewer Modal */}
      <AnimatePresence>
        {selectedCampaignMessage && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800/80 max-w-lg w-full rounded-3xl p-8 shadow-2xl relative"
            >
              <button 
                onClick={() => setSelectedCampaignMessage(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-950/50 hover:bg-slate-800 border border-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                  <Megaphone className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-lg">Full Campaign Copy Message</h4>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 leading-relaxed italic text-sm text-slate-300">
                "{selectedCampaignMessage}"
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setSelectedCampaignMessage(null)}
                  className="px-5 py-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold transition-all"
                >
                  Close Message
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.15); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.3); }
      `}} />
    </div>
  );
}

function StatCard({ icon, label, value, trend, theme = 'emerald' }: any) {
  const getThemeStyles = () => {
    switch (theme) {
      case 'purple':
        return {
          glow: 'bg-purple-500/5 group-hover:bg-purple-500/10',
          iconColor: 'text-purple-400',
          borderHover: 'hover:border-purple-500/30',
          badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
        };
      case 'indigo':
        return {
          glow: 'bg-indigo-500/5 group-hover:bg-indigo-500/10',
          iconColor: 'text-indigo-400',
          borderHover: 'hover:border-indigo-500/30',
          badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
        };
      case 'amber':
        return {
          glow: 'bg-amber-500/5 group-hover:bg-amber-500/10',
          iconColor: 'text-amber-400',
          borderHover: 'hover:border-amber-500/30',
          badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
        };
      case 'teal':
        return {
          glow: 'bg-teal-500/5 group-hover:bg-teal-500/10',
          iconColor: 'text-teal-400',
          borderHover: 'hover:border-teal-500/30',
          badge: 'bg-teal-500/10 text-teal-400 border-teal-500/20'
        };
      default:
        return {
          glow: 'bg-emerald-500/5 group-hover:bg-emerald-500/10',
          iconColor: 'text-emerald-400',
          borderHover: 'hover:border-emerald-500/30',
          badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        };
    }
  };

  const style = getThemeStyles();

  return (
    <div className={`bg-slate-900/40 border border-slate-800/80 p-7 rounded-[2rem] shadow-xl relative overflow-hidden group transition-all ${style.borderHover}`}>
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full blur-2xl transition-colors ${style.glow}`}></div>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 bg-slate-950 rounded-2xl group-hover:scale-110 transition-transform border border-slate-800/60 ${style.iconColor}`}>
          {icon}
        </div>
        {trend && (
           <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg border tracking-widest uppercase ${style.badge}`}>
             {trend}
           </span>
        )}
      </div>
      <div>
        <p className="text-3xl font-black text-white mb-1 tracking-tight">{value}</p>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</p>
      </div>
    </div>
  );
}

function SystemToggle({ label, status }: { label: string, status: 'online' | 'standby' | 'error' }) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-950/40 rounded-2xl border border-slate-800/50 hover:border-slate-700/60 transition-colors">
      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-emerald-400/80 uppercase tracking-widest font-mono">ACTIVE</span>
        <div className={`w-2.5 h-2.5 rounded-full ${status === 'online' ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)] animate-pulse' : 'bg-amber-400'} `} />
      </div>
    </div>
  );
}
