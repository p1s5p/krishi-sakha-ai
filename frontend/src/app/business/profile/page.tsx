'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2, Shield, Crown, Upload, Edit3, Globe, Phone, Mail,
  MapPin, CheckCircle2, Sprout, Plus, Trash2, Search, Settings,
  AlertTriangle, Check, FileText, XCircle, FileSpreadsheet,
  ChevronRight, ArrowLeft, RefreshCw, BarChart3, Users,
  Megaphone, TrendingUp, HelpCircle, Eye, MousePointer,
  Bell, MessageSquare, Zap, X, Clock, Target
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// --- Static Maharashtra Database for Coverage ---
const MAHARASHTRA_GEO = [
  {
    district: 'Kolhapur',
    talukas: ['Karveer', 'Shirol', 'Panhala', 'Hatkanangle', 'Kagal', 'Gadhinglaj', 'Radhanagari', 'Shahuwadi'],
  },
  {
    district: 'Sangli',
    talukas: ['Miraj', 'Tasgaon', 'Walwa', 'Shirala', 'Palus', 'Jat', 'Khanapur', 'Atpadi'],
  },
  {
    district: 'Satara',
    talukas: ['Satara', 'Karad', 'Wai', 'Phaltan', 'Koregaon', 'Mahabaleshwar', 'Patan', 'Khandala'],
  },
  {
    district: 'Pune',
    talukas: ['Haveli', 'Khed', 'Baramati', 'Junnar', 'Indapur', 'Shirur', 'Bhor', 'Maval'],
  },
  {
    district: 'Nashik',
    talukas: ['Nashik', 'Niphad', 'Sinnar', 'Igatpuri', 'Dindori', 'Malegaon', 'Yeola', 'Chandwad'],
  },
  {
    district: 'Nagpur',
    talukas: ['Nagpur', 'Kamptee', 'Hingna', 'Katol', 'Savner', 'Ramtek', 'Umred', 'Mauda'],
  },
];

const CROPS = ['Sugarcane', 'Rice (Paddy)', 'Wheat', 'Cotton', 'Maize (Corn)', 'Potato', 'Soybean', 'Turmeric'];
const CATEGORIES = ['Fertilizer', 'Seeds', 'Pesticides', 'Equipment', 'Advisory', 'Dealer'];
const SERVICES = ['Retail', 'Wholesale', 'Consulting', 'Manufacturing'];

export default function AgribusinessProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  // --- Auth & Profile States ---
  const [account, setAccount] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // --- Performance & Leads States ---
  const [analytics, setAnalytics] = useState<any>(null);
  const [leads, setLeads] = useState<any[]>([]);
  const [leadFilter, setLeadFilter] = useState({ district: '', crop: '', status: '' });
  const [leadSearch, setLeadSearch] = useState('');

  // --- Campaign States ---
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    title: '', message: '', target_district: '', target_crop: '', budget: ''
  });

  // --- Active Sub-panel tab ---
  const [activeSubTab, setActiveSubTab] = useState<'info' | 'coverage' | 'products' | 'targeting' | 'leads' | 'campaigns' | 'billing'>('info');

  // --- Forms & Edit states ---
  const [companyInfo, setCompanyInfo] = useState({
    company_name: '',
    business_type: 'Agribusiness',
    description: '',
    logo_url: '',
    phone: '',
    email: '',
    website: '',
    gst_number: '',
  });

  // --- Location & Coverage Selection ---
  const [tempState, setTempState] = useState('Maharashtra');
  const [selectedDistrict, setSelectedDistrict] = useState(MAHARASHTRA_GEO[0].district);
  const [selectedTaluka, setSelectedTaluka] = useState(MAHARASHTRA_GEO[0].talukas[0]);
  const [coverages, setCoverages] = useState<{ district: string; taluka?: string }[]>([]);

  // --- Category & Services Selection ---
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // --- Farmer Target Selection ---
  const [targetCrops, setTargetCrops] = useState<string[]>([]);
  const [targetDistricts, setTargetDistricts] = useState<string[]>([]);
  const [seasonalFocus, setSeasonalFocus] = useState('Kharif Focus');

  // --- Product Catalog Management ---
  const [products, setProducts] = useState<any[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({
    product_name: '',
    category: 'Fertilizer',
    description: '',
    crops: '',
    price: '',
    image_url: '',
  });

  // --- Notifications settings ---
  const [notifications, setNotifications] = useState({
    email_alerts: true,
    whatsapp_alerts: true,
    lead_alerts: true,
    renewal_reminders: true,
  });

  // --- Auth Check ---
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

  const authHeaders = useCallback(() => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }), [token]);

  // --- Fetch All Data ---
  const loadProfileData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      // 1. Base profile
      const profRes = await fetch(`${API}/api/business/profile`, { headers: authHeaders() });
      if (!profRes.ok) throw new Error('Failed to load profile');
      const profData = await profRes.json();
      setProfile(profData);

      // Populate forms
      setCompanyInfo({
        company_name: profData.company_name || '',
        business_type: profData.business_type || 'Agribusiness',
        description: profData.description || '',
        logo_url: profData.logo_url || '',
        phone: profData.phone || '',
        email: profData.email || '',
        website: profData.website || '',
        gst_number: profData.gst_number || '',
      });

      // Coverages
      if (profData.coverage) {
        setCoverages(profData.coverage);
      }

      // Targeting
      if (profData.targeting) {
        setTargetCrops(profData.targeting.crops || []);
        setTargetDistricts(profData.targeting.districts || []);
        setSeasonalFocus(profData.targeting.seasonal_focus || 'Kharif Focus');
      }

      // Categories and services parsed from custom metadata or database fields
      if (profData.product_data) {
        setSelectedCategories(profData.product_data.categories || []);
        setSelectedServices(profData.product_data.services || []);
      } else {
        setSelectedCategories([profData.business_account?.category || 'Fertilizer']);
        setSelectedServices(['Retail']);
      }

      // 2. Custom Products
      const prodRes = await fetch(`${API}/api/business/products`, { headers: authHeaders() });
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
      }

      // 3. Analytics
      const analyticsRes = await fetch(`${API}/api/business/profile/analytics`, { headers: authHeaders() });
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setAnalytics(analyticsData.performance);
      }

      // 4. Leads & Campaigns
      const leadsRes = await fetch(`${API}/api/business/leads`, { headers: authHeaders() });
      if (leadsRes.ok) {
        const leadsData = await leadsRes.json();
        setLeads(leadsData);
      }

      const campaignsRes = await fetch(`${API}/api/business/campaigns`, { headers: authHeaders() });
      if (campaignsRes.ok) {
        const campaignsData = await campaignsRes.json();
        setCampaigns(campaignsData);
      }

    } catch (err: any) {
      showToast('Error loading profile: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, authHeaders]);

  useEffect(() => {
    if (token) loadProfileData();
  }, [token, loadProfileData]);

  // --- Show Toast Helper ---
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- Form Updates ---
  const handleUpdateProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!companyInfo.company_name) {
      showToast('Company name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...companyInfo,
        targeting: {
          crops: targetCrops,
          districts: targetDistricts,
          seasonal_focus: seasonalFocus,
        },
        product_data: {
          categories: selectedCategories,
          services: selectedServices,
        }
      };

      const res = await fetch(`${API}/api/business/profile`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to update profile');
      const updated = await res.json();
      setProfile(updated);

      // Also update local storage account name
      const stored = localStorage.getItem('business_account');
      if (stored) {
        const obj = JSON.parse(stored);
        obj.company_name = companyInfo.company_name;
        localStorage.setItem('business_account', JSON.stringify(obj));
        setAccount(obj);
      }

      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // --- Coverage Management ---
  const addCoverage = async () => {
    const exists = coverages.some(
      c => c.district === selectedDistrict && c.taluka === selectedTaluka
    );
    if (exists) {
      showToast('Coverage already targeted', 'error');
      return;
    }

    const updated = [...coverages, { district: selectedDistrict, taluka: selectedTaluka }];
    setCoverages(updated);

    try {
      const res = await fetch(`${API}/api/business/profile/coverage`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ coverages: updated }),
      });
      if (!res.ok) throw new Error('Failed to save coverage');
      showToast(`Added ${selectedDistrict} - ${selectedTaluka} targeting area`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const removeCoverage = async (index: number) => {
    const updated = coverages.filter((_, i) => i !== index);
    setCoverages(updated);

    try {
      const res = await fetch(`${API}/api/business/profile/coverage`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ coverages: updated }),
      });
      if (!res.ok) throw new Error('Failed to save coverage');
      showToast('Coverage removed successfully', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // --- Product Catalog Management ---
  const openProductModal = (prod: any = null) => {
    if (prod) {
      setEditingProduct(prod);
      setProductForm({
        product_name: prod.product_name,
        category: prod.category,
        description: prod.description || '',
        crops: prod.crops || '',
        price: prod.price || '',
        image_url: prod.image_url || '',
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        product_name: '',
        category: 'Fertilizer',
        description: '',
        crops: '',
        price: '',
        image_url: '',
      });
    }
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.product_name) {
      showToast('Product name is required', 'error');
      return;
    }

    try {
      const url = editingProduct
        ? `${API}/api/business/products/${editingProduct.id}`
        : `${API}/api/business/products`;
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(productForm),
      });

      if (!res.ok) throw new Error('Failed to save product');

      setShowProductModal(false);
      showToast(editingProduct ? 'Product edited successfully' : 'Product created successfully', 'success');
      loadProfileData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`${API}/api/business/products/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error('Failed to delete product');
      showToast('Product deleted from catalog', 'success');
      loadProfileData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // --- Logo Upload Simulation ---
  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate file upload with FileReader to base64
    const reader = new FileReader();
    reader.onload = async (event: any) => {
      const mockUrl = event.target.result;
      setCompanyInfo(prev => ({ ...prev, logo_url: mockUrl }));

      // Instantly trigger profile update
      try {
        await fetch(`${API}/api/business/profile`, {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify({ ...companyInfo, logo_url: mockUrl }),
        });
        showToast('Company logo updated successfully!', 'success');
      } catch {
        showToast('Logo upload failed', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  // --- Bulk CSV Upload Simulation ---
  const handleCSVSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event: any) => {
      const text = event.target.result;
      // Simple mock CSV parser
      const lines = text.split('\n');
      const productsList: any[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const columns = line.split(',');
        if (columns.length >= 2) {
          productsList.push({
            product_name: columns[0].replace(/"/g, ''),
            category: columns[1].replace(/"/g, '') || 'Fertilizer',
            description: columns[2]?.replace(/"/g, '') || 'Imported via bulk CSV',
            crops: columns[3]?.replace(/"/g, '') || 'All crops',
            price: columns[4] ? Number(columns[4]) : null,
            image_url: columns[5]?.replace(/"/g, '') || '',
          });
        }
      }

      if (productsList.length === 0) {
        showToast('No products detected in CSV file.', 'error');
        return;
      }

      try {
        const res = await fetch(`${API}/api/business/products/bulk`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ products: productsList }),
        });
        if (!res.ok) throw new Error('Bulk upload request failed.');
        showToast(`Successfully bulk uploaded ${productsList.length} products!`, 'success');
        loadProfileData();
      } catch (err: any) {
        showToast(err.message, 'error');
      }
    };
    reader.readAsText(file);
  };

  // --- Simulated Admin Verification bypass ---
  const toggleVerificationBypass = async (status: 'verified' | 'pending' | 'rejected') => {
    try {
      const res = await fetch(`${API}/api/business/profile/verify-admin`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Bypass failed');
      const updated = await res.json();
      setProfile(updated);
      showToast(`Verification status updated to ${status}!`, 'success');
      loadProfileData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // --- Lead Filtering & Export to CSV ---
  const filteredLeads = leads.filter(lead => {
    const matchesSearch =
      (lead.farmer_name || '').toLowerCase().includes(leadSearch.toLowerCase()) ||
      (lead.farmer_phone || '').toLowerCase().includes(leadSearch.toLowerCase());
    const matchesDistrict = leadFilter.district ? lead.farmer_district === leadFilter.district : true;
    const matchesCrop = leadFilter.crop ? lead.crop_interest === leadFilter.crop : true;
    const matchesStatus = leadFilter.status ? lead.status === leadFilter.status : true;
    return matchesSearch && matchesDistrict && matchesCrop && matchesStatus;
  });

  const exportLeadsCSV = () => {
    if (filteredLeads.length === 0) return;
    const headers = ['Farmer Name', 'Phone', 'District', 'Crop Interest', 'Status', 'Date Received'];
    const rows = filteredLeads.map(l => [
      l.farmer_name || 'Anonymous Farmer',
      l.farmer_phone || '🔒 Locked',
      l.farmer_district || 'Maharashtra',
      l.crop_interest || 'General',
      l.status,
      new Date(l.created_at).toLocaleDateString('en-IN'),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `leads_${account.company_name.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CRM leads exported as CSV successfully!', 'success');
  };

  // --- Campaign Manager Actions ---
  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaign.title || !newCampaign.message) return;
    try {
      const res = await fetch(`${API}/api/business/campaigns`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          ...newCampaign,
          budget: newCampaign.budget ? Number(newCampaign.budget) : undefined
        }),
      });

      if (!res.ok) throw new Error('Failed to schedule campaign');

      setShowNewCampaign(false);
      setNewCampaign({ title: '', message: '', target_district: '', target_crop: '', budget: '' });
      showToast('Business marketing campaign scheduled successfully!', 'success');
      loadProfileData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // --- Category & Service Toggles ---
  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const toggleService = (srv: string) => {
    setSelectedServices(prev =>
      prev.includes(srv) ? prev.filter(s => s !== srv) : [...prev, srv]
    );
  };

  // --- Target Toggles ---
  const toggleTargetCrop = (crop: string) => {
    setTargetCrops(prev =>
      prev.includes(crop) ? prev.filter(c => c !== crop) : [...prev, crop]
    );
  };

  const toggleTargetDistrict = (dist: string) => {
    setTargetDistricts(prev =>
      prev.includes(dist) ? prev.filter(d => d !== dist) : [...prev, dist]
    );
  };

  if (!account) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-900/10 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Navigation Top Bar */}
      <header className="relative z-20 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/business/dashboard" className="p-2 text-slate-500 hover:text-white transition-colors bg-slate-900/50 rounded-xl border border-slate-800/80">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="w-10 h-10 bg-purple-500/15 border border-purple-500/30 rounded-2xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">Agribusiness Profile</div>
              <h1 className="text-sm font-black text-white tracking-tight">{account.company_name}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={loadProfileData} className="p-2.5 text-slate-500 hover:text-white transition-colors bg-slate-900/30 border border-slate-900 rounded-xl">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link href="/business/dashboard" className="flex items-center gap-2 px-4 py-2 bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/20 text-purple-400 text-xs font-bold rounded-xl transition-all">
              Go to Dashboard <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl border shadow-2xl ${
              toast.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span className="text-xs font-bold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-purple-500/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Loading Agribusiness Profile...</p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* 1. COMPANY HEADER BLOCK */}
            <div className="bg-gradient-to-r from-purple-950/20 via-slate-900/50 to-slate-900/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -translate-y-12 translate-x-12" />
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                  {/* Logo block */}
                  <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-24 h-24 bg-slate-800 border border-slate-700/80 rounded-2xl overflow-hidden flex items-center justify-center relative group-hover:border-purple-500/50 transition-colors">
                      {companyInfo.logo_url ? (
                        <img src={companyInfo.logo_url} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <Building2 className="w-10 h-10 text-slate-500 group-hover:text-purple-400 transition-colors" />
                      )}
                      <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Upload className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleLogoSelect}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-1.5">
                      <h2 className="text-2xl font-black text-white tracking-tight">{profile?.company_name}</h2>
                      
                      {/* Verification Status Badge */}
                      {profile?.verification_status === 'verified' ? (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 bg-blue-500/10 border border-blue-500/30 rounded-full text-[10px] font-black text-blue-400 uppercase tracking-wider animate-pulse shadow-lg shadow-blue-500/10">
                          <Shield className="w-3 h-3 fill-blue-400" /> Verified
                        </span>
                      ) : profile?.verification_status === 'rejected' ? (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 bg-rose-500/10 border border-rose-500/30 rounded-full text-[10px] font-black text-rose-400 uppercase tracking-wider">
                          <XCircle className="w-3 h-3" /> Verification Rejected
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 bg-amber-400/10 border border-amber-400/30 rounded-full text-[10px] font-black text-amber-400 uppercase tracking-wider">
                          <Clock className="w-3 h-3" /> Verification Pending
                        </span>
                      )}
                    </div>
                    
                    <p className="text-xs text-slate-400 font-bold flex items-center justify-center md:justify-start gap-4">
                      <span>Type: <strong className="text-purple-400 font-extrabold">{profile?.business_type}</strong></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                      <span>Category: <strong className="text-purple-400 font-extrabold">{profile?.business_account?.category}</strong></span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                  {/* Plan Badge */}
                  <div className="px-5 py-3.5 bg-slate-900 border border-slate-850 rounded-2xl flex items-center gap-3.5 w-full sm:w-auto">
                    <Crown className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Plan</div>
                      <div className="text-sm font-black text-white capitalize">{profile?.business_account?.plan || 'Free'} Plan</div>
                    </div>
                  </div>

                  <button
                    onClick={handleUpdateProfile}
                    className="flex items-center justify-center gap-2.5 px-6 py-3.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-2xl transition-all shadow-xl shadow-purple-600/20 w-full sm:w-auto shrink-0"
                  >
                    <Edit3 className="w-4 h-4" /> Save Profile Details
                  </button>
                </div>
              </div>

              {/* Demo Admin Verification Bypass Control Panel */}
              <div className="mt-6 pt-5 border-t border-slate-900 flex flex-wrap items-center justify-between gap-4">
                <span className="text-slate-500 text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-purple-400" /> Demo Control Room (Bypass Verification Approval Flow):
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleVerificationBypass('verified')}
                    className="px-3.5 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 text-[10px] font-black rounded-xl transition-all"
                  >
                    Bypass to Verified
                  </button>
                  <button
                    onClick={() => toggleVerificationBypass('pending')}
                    className="px-3.5 py-1.5 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-amber-400 text-[10px] font-black rounded-xl transition-all"
                  >
                    Reset to Pending
                  </button>
                  <button
                    onClick={() => toggleVerificationBypass('rejected')}
                    className="px-3.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-[10px] font-black rounded-xl transition-all"
                  >
                    Simulate Reject
                  </button>
                </div>
              </div>
            </div>

            {/* 2. PERFORMANCE INSIGHTS PANEL (KPI GRID) */}
            {analytics && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'Profile Views', value: analytics.profile_views, sub: 'Visits this month', icon: <Eye className="w-4.5 h-4.5" />, color: 'purple' },
                  { label: 'Qualified Leads', value: analytics.leads_generated, sub: 'CRM Entries', icon: <Users className="w-4.5 h-4.5" />, color: 'blue' },
                  { label: 'Product Clicks', value: analytics.product_clicks, sub: 'Catalog CTR hits', icon: <MousePointer className="w-4.5 h-4.5" />, color: 'emerald' },
                  { label: 'Campaign Reach', value: analytics.campaign_reach, sub: 'Farmers targeted', icon: <Megaphone className="w-4.5 h-4.5" />, color: 'amber' },
                  { label: 'Visibility Score', value: analytics.recommendation_visibility, sub: 'AI Recommended count', icon: <Zap className="w-4.5 h-4.5" />, color: 'purple' },
                ].map((kpi, i) => {
                  const colors: any = {
                    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/10 shadow-purple-500/5',
                    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/10 shadow-blue-500/5',
                    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10 shadow-emerald-500/5',
                    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/10 shadow-amber-500/5',
                  };
                  return (
                    <div key={i} className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 shadow-xl relative overflow-hidden group">
                      <div className="flex justify-between items-start mb-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colors[kpi.color]}`}>
                          {kpi.icon}
                        </div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Metrics</span>
                      </div>
                      <p className="text-2xl font-black text-white tracking-tight">{kpi.value.toLocaleString()}</p>
                      <p className="text-xs font-bold text-slate-300 mt-1">{kpi.label}</p>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5">{kpi.sub}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Profile Panel Content grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Profile sub-menu */}
              <div className="lg:col-span-1 space-y-2.5">
                <div className="bg-slate-900/60 border border-slate-900 rounded-3xl p-5 space-y-1">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3.5 mb-3.5">Target Sections</div>
                  {[
                    { id: 'info', label: 'Company Information', icon: <Building2 className="w-4 h-4" /> },
                    { id: 'coverage', label: 'Coverage & Location', icon: <MapPin className="w-4 h-4" /> },
                    { id: 'products', label: 'Product Catalog', icon: <Sprout className="w-4 h-4" /> },
                    { id: 'targeting', label: 'Farmer Targeting', icon: <Target className="w-4 h-4" /> },
                    { id: 'leads', label: 'CRM & Lead Manager', icon: <Users className="w-4 h-4" /> },
                    { id: 'campaigns', label: 'Marketing Campaigns', icon: <Megaphone className="w-4 h-4" /> },
                    { id: 'billing', label: 'Billing & Settings', icon: <Settings className="w-4 h-4" /> },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveSubTab(tab.id as any)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-black rounded-2xl transition-all border ${
                        activeSubTab === tab.id
                          ? 'bg-purple-600/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-600/5'
                          : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                      }`}
                    >
                      {tab.icon} {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Panel Details Area */}
              <div className="lg:col-span-3">
                <AnimatePresence mode="wait">
                  
                  {/* --- TAB 1: COMPANY INFORMATION --- */}
                  {activeSubTab === 'info' && (
                    <motion.div
                      key="info"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 space-y-6"
                    >
                      <div>
                        <h3 className="text-lg font-black text-white">Company Information</h3>
                        <p className="text-xs text-slate-500">Provide official details about your agribusiness identity</p>
                      </div>

                      <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business Name *</label>
                          <input
                            type="text"
                            required
                            value={companyInfo.company_name}
                            onChange={e => setCompanyInfo(p => ({ ...p, company_name: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business Type</label>
                          <select
                            value={companyInfo.business_type}
                            onChange={e => setCompanyInfo(p => ({ ...p, business_type: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors"
                          >
                            {['Dealer', 'Agribusiness', 'Manufacturer', 'Advisor', 'Distributor'].map(t => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Company Description</label>
                          <textarea
                            value={companyInfo.description}
                            onChange={e => setCompanyInfo(p => ({ ...p, description: e.target.value }))}
                            placeholder="Introduce your brand, products, history, and advisory services..."
                            rows={3}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors resize-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Owner / Contact Person</label>
                          <input
                            type="text"
                            placeholder="Full name of contact person"
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mobile Number *</label>
                          <input
                            type="tel"
                            required
                            value={companyInfo.phone}
                            onChange={e => setCompanyInfo(p => ({ ...p, phone: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors font-mono"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business Email *</label>
                          <input
                            type="email"
                            required
                            value={companyInfo.email}
                            onChange={e => setCompanyInfo(p => ({ ...p, email: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Website URL</label>
                          <input
                            type="url"
                            value={companyInfo.website}
                            onChange={e => setCompanyInfo(p => ({ ...p, website: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors font-mono"
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">GST IN (Optional)</label>
                          <input
                            type="text"
                            placeholder="e.g. 27AAAAA1111A1Z1"
                            value={companyInfo.gst_number}
                            onChange={e => setCompanyInfo(p => ({ ...p, gst_number: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors font-mono uppercase"
                          />
                        </div>
                      </form>

                      {/* Business Categories and Services Selection */}
                      <div className="pt-6 border-t border-slate-900 space-y-6">
                        <div className="space-y-2">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Product Categories Available</h4>
                          <p className="text-[10px] text-slate-500">Farmers find you under these category tags during AI query routing</p>
                          <div className="flex flex-wrap gap-2 pt-2">
                            {CATEGORIES.map(cat => {
                              const active = selectedCategories.includes(cat);
                              return (
                                <button
                                  key={cat}
                                  onClick={() => toggleCategory(cat)}
                                  className={`px-4 py-2 text-xs font-bold rounded-full border transition-all ${
                                    active
                                      ? 'bg-purple-600/10 border-purple-500/40 text-purple-400'
                                      : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-700'
                                  }`}
                                >
                                  {cat}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Operations & Services Offered</h4>
                          <p className="text-[10px] text-slate-500">Specify your business scope in the agricultural marketplace</p>
                          <div className="flex flex-wrap gap-2 pt-2">
                            {SERVICES.map(srv => {
                              const active = selectedServices.includes(srv);
                              return (
                                <button
                                  key={srv}
                                  onClick={() => toggleService(srv)}
                                  className={`px-4 py-2 text-xs font-bold rounded-full border transition-all ${
                                    active
                                      ? 'bg-purple-600/10 border-purple-500/40 text-purple-400'
                                      : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-700'
                                  }`}
                                >
                                  {srv}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* --- TAB 2: GEOGRAPHIC TARGETING AND LOCATION --- */}
                  {activeSubTab === 'coverage' && (
                    <motion.div
                      key="coverage"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 space-y-6"
                    >
                      <div>
                        <h3 className="text-lg font-black text-white">Location & Regional Coverage</h3>
                        <p className="text-xs text-slate-500">Configure target districts and talukas in Maharashtra to map B2B visibility</p>
                      </div>

                      <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-5 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">State</label>
                            <input
                              type="text"
                              disabled
                              value={tempState}
                              className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-400 outline-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select District</label>
                            <select
                              value={selectedDistrict}
                              onChange={e => {
                                setSelectedDistrict(e.target.value);
                                const found = MAHARASHTRA_GEO.find(g => g.district === e.target.value);
                                if (found) setSelectedTaluka(found.talukas[0]);
                              }}
                              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                            >
                              {MAHARASHTRA_GEO.map(g => (
                                <option key={g.district} value={g.district}>{g.district}</option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Taluka</label>
                            <select
                              value={selectedTaluka}
                              onChange={e => setSelectedTaluka(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                            >
                              {MAHARASHTRA_GEO.find(g => g.district === selectedDistrict)?.talukas.map(t => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <button
                          onClick={addCoverage}
                          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-xl transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Targeted Territory
                        </button>
                      </div>

                      {/* Display targets lists */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Targeted Territory Areas ({coverages.length})</h4>
                        {coverages.length === 0 ? (
                          <div className="text-center py-10 bg-slate-950/20 border border-slate-900 rounded-2xl text-slate-500">
                            <MapPin className="w-8 h-8 mx-auto mb-2 opacity-20 text-purple-400" />
                            <p className="text-xs">No active territories targeted. Add regions above to match regional farmer queries.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {coverages.map((cov, i) => (
                              <div key={i} className="flex items-center justify-between p-3.5 bg-slate-950/50 border border-slate-850 rounded-xl">
                                <div className="flex items-center gap-3">
                                  <MapPin className="w-4 h-4 text-purple-400" />
                                  <div>
                                    <div className="text-xs font-bold text-white">{cov.district}</div>
                                    <div className="text-[10px] text-slate-500 font-semibold">{cov.taluka || 'District-wide'} • Maharashtra</div>
                                  </div>
                                </div>
                                <button
                                  onClick={() => removeCoverage(i)}
                                  className="p-1.5 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </motion.div>
                  )}

                  {/* --- TAB 3: PRODUCT CATALOG CATALOG MANAGER --- */}
                  {activeSubTab === 'products' && (
                    <motion.div
                      key="products"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 space-y-6"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-black text-white">Product Catalog Management</h3>
                          <p className="text-xs text-slate-500">Add, edit, or bulk-import products to showcase to suitable farmers</p>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                          {/* Bulk upload CSV button */}
                          <button
                            onClick={() => csvInputRef.current?.click()}
                            className="flex items-center justify-center gap-2 px-4.5 py-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl transition-all"
                            title="CSV layout: product_name,category,description,crops,price,image_url"
                          >
                            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Bulk CSV Import
                          </button>
                          <input
                            type="file"
                            ref={csvInputRef}
                            onChange={handleCSVSelect}
                            accept=".csv"
                            className="hidden"
                          />

                          <button
                            onClick={() => openProductModal()}
                            className="flex items-center justify-center gap-2 px-4.5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition-all"
                          >
                            <Plus className="w-4 h-4" /> Add Product
                          </button>
                        </div>
                      </div>

                      {/* Display catalog list */}
                      {products.length === 0 ? (
                        <div className="text-center py-16 bg-slate-950/20 border border-slate-900 rounded-2xl text-slate-500">
                          <Sprout className="w-12 h-12 mx-auto mb-3 opacity-20 text-purple-400" />
                          <p className="text-sm font-bold text-slate-400">Your catalog is empty</p>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">Upload products to display them during relevant crop searches or in localized farmer recommendations.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {products.map(prod => (
                            <div key={prod.id} className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4 flex gap-4 relative overflow-hidden hover:border-purple-500/30 transition-colors group">
                              <div className="w-20 h-20 bg-slate-900 border border-slate-800/80 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                                {prod.image_url ? (
                                  <img src={prod.image_url} alt={prod.product_name} className="w-full h-full object-cover" />
                                ) : (
                                  <Sprout className="w-8 h-8 text-slate-600" />
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <span className="px-2 py-0.5 bg-purple-500/10 border border-purple-500/20 rounded-md text-[9px] font-black text-purple-400 uppercase tracking-wide">
                                  {prod.category}
                                </span>
                                <h4 className="text-sm font-bold text-white mt-1.5 truncate">{prod.product_name}</h4>
                                <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">{prod.description}</p>
                                
                                <div className="flex flex-wrap items-center gap-4 mt-3 pt-2.5 border-t border-slate-900 text-[10px] text-slate-400">
                                  {prod.price && (
                                    <span className="font-extrabold text-white">Price: ₹{Number(prod.price).toLocaleString()}</span>
                                  )}
                                  {prod.crops && (
                                    <span className="truncate">Crops: <strong className="text-purple-400 font-bold">{prod.crops}</strong></span>
                                  )}
                                </div>
                              </div>

                              {/* Edit / Delete overlays */}
                              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => openProductModal(prod)}
                                  className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="p-1.5 bg-slate-900 hover:bg-rose-500/20 border border-slate-800 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                    </motion.div>
                  )}

                  {/* --- TAB 4: FARMER TARGETING --- */}
                  {activeSubTab === 'targeting' && (
                    <motion.div
                      key="targeting"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 space-y-6"
                    >
                      <div>
                        <h3 className="text-lg font-black text-white">Target Farmer Segments</h3>
                        <p className="text-xs text-slate-500">Configure target algorithms for crop recommendations and regional recommendations</p>
                      </div>

                      <div className="space-y-6">
                        {/* Crop targets selection */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Targeted Crops</h4>
                          <p className="text-[10px] text-slate-500">Match recommendation visibility when standard crop inquiries trigger search indexing</p>
                          <div className="flex flex-wrap gap-2 pt-2">
                            {CROPS.map(c => {
                              const active = targetCrops.includes(c);
                              return (
                                <button
                                  key={c}
                                  onClick={() => toggleTargetCrop(c)}
                                  className={`px-4 py-2 text-xs font-bold rounded-full border transition-all ${
                                    active
                                      ? 'bg-purple-600/10 border-purple-500/40 text-purple-400 shadow-sm'
                                      : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-700'
                                  }`}
                                >
                                  {c}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* District targeting selection */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Targeted Districts</h4>
                          <p className="text-[10px] text-slate-500">Restricts campaigns and product priority visibility to specific agricultural zones</p>
                          <div className="flex flex-wrap gap-2 pt-2">
                            {MAHARASHTRA_GEO.map(g => {
                              const active = targetDistricts.includes(g.district);
                              return (
                                <button
                                  key={g.district}
                                  onClick={() => toggleTargetDistrict(g.district)}
                                  className={`px-4 py-2 text-xs font-bold rounded-full border transition-all ${
                                    active
                                      ? 'bg-purple-600/10 border-purple-500/40 text-purple-400 shadow-sm'
                                      : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-700'
                                  }`}
                                >
                                  {g.district}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Seasonal Focus */}
                        <div className="space-y-2.5">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Seasonal Focus Window</label>
                          <select
                            value={seasonalFocus}
                            onChange={e => setSeasonalFocus(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl px-4 py-3.5 text-xs text-white outline-none transition-colors"
                          >
                            <option value="Kharif Focus">Kharif Season (June - October)</option>
                            <option value="Rabi Focus">Rabi Season (October - March)</option>
                            <option value="Zaid Focus">Zaid Summer Season (March - June)</option>
                            <option value="Year-round Focus">Year-round Multi-crop Focus</option>
                          </select>
                        </div>
                      </div>

                    </motion.div>
                  )}

                  {/* --- TAB 5: CRM & LEAD MANAGER --- */}
                  {activeSubTab === 'leads' && (
                    <motion.div
                      key="leads"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 space-y-6"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-black text-white">Lead Management CRM</h3>
                          <p className="text-xs text-slate-500">Contact, track, and convert farmer inquiries in your active territories</p>
                        </div>

                        {filteredLeads.length > 0 && (
                          <button
                            onClick={exportLeadsCSV}
                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl transition-all"
                          >
                            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export CSV
                          </button>
                        )}
                      </div>

                      {/* Search & Filters */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950/40 border border-slate-850 p-4 rounded-2xl">
                        <div className="sm:col-span-1 relative">
                          <input
                            type="text"
                            placeholder="Search farmer name..."
                            value={leadSearch}
                            onChange={e => setLeadSearch(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white outline-none"
                          />
                          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>

                        <select
                          value={leadFilter.district}
                          onChange={e => setLeadFilter(p => ({ ...p, district: e.target.value }))}
                          className="bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                        >
                          <option value="">All Districts</option>
                          {MAHARASHTRA_GEO.map(g => (
                            <option key={g.district} value={g.district}>{g.district}</option>
                          ))}
                        </select>

                        <select
                          value={leadFilter.crop}
                          onChange={e => setLeadFilter(p => ({ ...p, crop: e.target.value }))}
                          className="bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                        >
                          <option value="">All Crops</option>
                          {CROPS.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>

                        <select
                          value={leadFilter.status}
                          onChange={e => setLeadFilter(p => ({ ...p, status: e.target.value }))}
                          className="bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                        >
                          <option value="">All Statuses</option>
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="converted">Converted</option>
                          <option value="lost">Lost</option>
                        </select>
                      </div>

                      {/* Display filtered CRM list */}
                      {filteredLeads.length === 0 ? (
                        <div className="text-center py-16 bg-slate-950/20 border border-slate-900 rounded-2xl text-slate-500">
                          <Users className="w-12 h-12 mx-auto mb-3 opacity-20 text-purple-400" />
                          <p className="text-sm font-bold text-slate-400">No matching leads found</p>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">Leads automatically generate in CRM when farmers interact with sponsored catalogs in AI conversations.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {filteredLeads.map(lead => {
                            const isLeadsOverLimit =
                              profile?.business_account?.plan === 'free' && leads.indexOf(lead) >= 5;
                            return (
                              <div
                                key={lead.id}
                                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-950/50 border border-slate-850 rounded-xl hover:border-purple-500/20 transition-colors gap-4"
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold text-white">
                                      {lead.farmer_name || 'Anonymous Farmer'}
                                    </h4>
                                    <span className={`px-2 py-0.5 text-[8px] font-black uppercase rounded-md tracking-wider ${
                                      lead.status === 'new'
                                        ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                                        : lead.status === 'contacted'
                                        ? 'bg-purple-500/10 border border-purple-500/20 text-purple-400'
                                        : lead.status === 'converted'
                                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                                        : 'bg-slate-800 border border-slate-850 text-slate-500'
                                    }`}>
                                      {lead.status}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 mt-2 font-medium">
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-purple-400 shrink-0" /> {lead.farmer_district || 'Maharashtra'}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-slate-800" />
                                    <span>Interest: <strong className="text-white font-extrabold">{lead.crop_interest || 'General'}</strong></span>
                                    <span className="w-1 h-1 rounded-full bg-slate-800" />
                                    <span className="font-mono text-slate-500">
                                      Date: {new Date(lead.created_at).toLocaleDateString('en-IN')}
                                    </span>
                                  </div>

                                  {lead.farmer_phone && (
                                    <div className="text-[10px] text-slate-400 font-mono mt-1">
                                      Phone: {isLeadsOverLimit ? '🔒 Upgrade to Unlock Phone' : lead.farmer_phone}
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto self-stretch sm:self-auto justify-end">
                                  {lead.farmer_phone && !isLeadsOverLimit && (
                                    <a
                                      href={`tel:${lead.farmer_phone}`}
                                      className="p-2 bg-slate-900 border border-slate-800 hover:bg-emerald-500/20 hover:border-emerald-500/30 hover:text-emerald-400 text-slate-400 rounded-xl transition-all"
                                    >
                                      <Phone className="w-3.5 h-3.5" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                    </motion.div>
                  )}

                  {/* --- TAB 6: CAMPAIGN SCHEDULER --- */}
                  {activeSubTab === 'campaigns' && (
                    <motion.div
                      key="campaigns"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 space-y-6"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-lg font-black text-white">Marketing Campaigns</h3>
                          <p className="text-xs text-slate-500">Launch promotions and recommendations directly to regional farmer networks</p>
                        </div>

                        <button
                          onClick={() => setShowNewCampaign(!showNewCampaign)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition-all"
                        >
                          {showNewCampaign ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          {showNewCampaign ? 'Close Form' : 'New Campaign'}
                        </button>
                      </div>

                      {/* Show campaign creation form */}
                      {showNewCampaign && (
                        <form onSubmit={handleCreateCampaign} className="bg-slate-950/60 border border-purple-500/20 p-5 rounded-2xl space-y-4">
                          <h4 className="text-xs font-black text-purple-400 uppercase tracking-wider mb-2">Create Target Campaign</h4>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Campaign Title *</label>
                              <input
                                type="text"
                                required
                                value={newCampaign.title}
                                onChange={e => setNewCampaign(p => ({ ...p, title: e.target.value }))}
                                placeholder="e.g. Premium Cane Fertilizer Promo"
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Budget (₹)</label>
                              <input
                                type="number"
                                value={newCampaign.budget}
                                onChange={e => setNewCampaign(p => ({ ...p, budget: e.target.value }))}
                                placeholder="e.g. 5000"
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Target District</label>
                              <select
                                value={newCampaign.target_district}
                                onChange={e => setNewCampaign(p => ({ ...p, target_district: e.target.value }))}
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                              >
                                <option value="">Entire State</option>
                                {MAHARASHTRA_GEO.map(g => (
                                  <option key={g.district} value={g.district}>{g.district}</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Target Crop</label>
                              <select
                                value={newCampaign.target_crop}
                                onChange={e => setNewCampaign(p => ({ ...p, target_crop: e.target.value }))}
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                              >
                                <option value="">All Crops</option>
                                {CROPS.map(c => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            </div>

                            <div className="sm:col-span-2 space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Farmer Broadcast Message *</label>
                              <textarea
                                required
                                value={newCampaign.message}
                                onChange={e => setNewCampaign(p => ({ ...p, message: e.target.value }))}
                                placeholder="State product offerings clearly. Advise sugarcane/paddy timelines etc..."
                                rows={3}
                                className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none resize-none"
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full sm:w-auto px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-xl transition-all"
                          >
                            Schedule Campaign
                          </button>
                        </form>
                      )}

                      {/* Display campaigns list */}
                      {campaigns.length === 0 ? (
                        <div className="text-center py-12 bg-slate-950/20 border border-slate-900 rounded-2xl text-slate-500">
                          <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-25 text-purple-400" />
                          <p className="text-xs">No marketing campaigns created yet. Click New Campaign to launch one.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {campaigns.map(camp => (
                            <div key={camp.id} className="bg-slate-950/50 border border-slate-850 p-4 rounded-xl flex items-start justify-between gap-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-xs font-bold text-white">{camp.title}</h4>
                                  <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-[8px] font-bold uppercase rounded-md tracking-wider">
                                    {camp.status}
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400 leading-relaxed max-w-lg">{camp.message}</p>
                                <div className="flex gap-4 text-[9px] text-slate-500 font-semibold pt-1">
                                  {camp.target_district && <span>District: {camp.target_district}</span>}
                                  {camp.target_crop && <span>Crop: {camp.target_crop}</span>}
                                  {camp.budget && <span>Budget: ₹{Number(camp.budget).toLocaleString()}</span>}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                    </motion.div>
                  )}

                  {/* --- TAB 7: BILLING & ALERT SETTINGS --- */}
                  {activeSubTab === 'billing' && (
                    <motion.div
                      key="billing"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-900/60 border border-slate-900 rounded-3xl p-6 space-y-6"
                    >
                      {/* Subscription details */}
                      <div>
                        <h3 className="text-lg font-black text-white">Billing & Subscription Panel</h3>
                        <p className="text-xs text-slate-500">Monitor pricing plans, renewal schedules, and invoice logs</p>
                      </div>

                      <div className="bg-gradient-to-br from-purple-900/10 via-slate-950/40 to-slate-950/40 border border-purple-500/10 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Current SaaS Subscription</div>
                          <h4 className="text-xl font-black text-white capitalize mt-1">{profile?.business_account?.plan || 'Free'} Subscription Plan</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">Billing Cycle: Monthly renewal. Auto-renew enabled.</p>
                        </div>

                        {profile?.business_account?.plan === 'free' ? (
                          <Link
                            href="/business/dashboard"
                            className="px-5 py-3 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-xl transition-all shadow-md shadow-purple-600/10"
                          >
                            Upgrade Subscription
                          </Link>
                        ) : (
                          <span className="px-4 py-2 bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Plan fully active
                          </span>
                        )}
                      </div>

                      {/* Notification alerts */}
                      <div className="pt-6 border-t border-slate-900 space-y-4">
                        <div>
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">Real-time Notification Settings</h4>
                          <p className="text-[10px] text-slate-500">Stay informed about incoming leads, quota renewals, and campaign reach updates</p>
                        </div>

                        <div className="space-y-3.5 pt-1.5">
                          {[
                            { key: 'email_alerts', label: 'Email Alerts', desc: 'Receive instant lead alerts via verified business email address' },
                            { key: 'whatsapp_alerts', label: 'WhatsApp Alerts', desc: 'Deliver lead alerts and weekly intelligence digests directly to contact number' },
                            { key: 'lead_alerts', label: 'Lead Notifications', desc: 'Show toast alerts on dashboard when farmers tap your sponsored links' },
                            { key: 'renewal_reminders', label: 'Renewal Reminders', desc: 'Send invoice reminders 3 days before renewal window cutoff' },
                          ].map(notif => {
                            const val = (notifications as any)[notif.key];
                            return (
                              <div key={notif.key} className="flex items-center justify-between gap-4 p-3 bg-slate-950/20 border border-slate-900 rounded-xl">
                                <div>
                                  <div className="text-xs font-bold text-slate-200">{notif.label}</div>
                                  <div className="text-[10px] text-slate-500 font-semibold mt-0.5">{notif.desc}</div>
                                </div>

                                <button
                                  onClick={() => setNotifications(prev => ({ ...prev, [notif.key]: !val }))}
                                  className={`w-12 h-6 rounded-full p-1 transition-all ${
                                    val ? 'bg-purple-600' : 'bg-slate-800'
                                  }`}
                                >
                                  <div className={`w-4 h-4 rounded-full bg-white transition-all transform ${
                                    val ? 'translate-x-6' : 'translate-x-0'
                                  }`} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

            </div>

          </div>
        )}
      </main>

      {/* --- ADD/EDIT PRODUCT DIALOG MODAL --- */}
      <AnimatePresence>
        {showProductModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowProductModal(false)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-850 rounded-3xl p-6 max-w-md w-full relative z-10 space-y-4 shadow-2xl shadow-purple-950/10"
            >
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {editingProduct ? 'Edit Catalog Product' : 'Add Catalog Product'}
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Define product characteristics and farming compatibility</p>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={productForm.product_name}
                    onChange={e => setProductForm(p => ({ ...p, product_name: e.target.value }))}
                    placeholder="e.g. Kharif Sugarcane Booster Urea"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Category</label>
                  <select
                    value={productForm.category}
                    onChange={e => setProductForm(p => ({ ...p, category: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                  >
                    {CATEGORIES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Crop Suitability</label>
                  <input
                    type="text"
                    value={productForm.crops}
                    onChange={e => setProductForm(p => ({ ...p, crops: e.target.value }))}
                    placeholder="e.g. Sugarcane, Rice (Paddy)"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pricing (₹, Optional)</label>
                  <input
                    type="number"
                    value={productForm.price}
                    onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))}
                    placeholder="e.g. 299"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Description</label>
                  <textarea
                    value={productForm.description}
                    onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))}
                    placeholder="Describe application directions, dosage recommendation, chemical composition..."
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none resize-none"
                  />
                </div>

                <div className="flex gap-3.5 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="flex-1 px-4 py-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-black rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-black rounded-xl transition-all shadow-md shadow-purple-600/10"
                  >
                    Save Product
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
