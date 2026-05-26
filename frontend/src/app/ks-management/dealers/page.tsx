"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, Search, Trash2, Edit2, Phone, User, Store, ShieldCheck, Globe, Loader2, X, Map as MapIcon } from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';

export default function DealerManagement() {
  const [dealers, setDealers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState('');
  
  const [formData, setFormData] = useState({
    shop_name: '', owner_name: '', phone: '', address: '', district: '', latitude: '', longitude: '', is_premium: false
  });

  useEffect(() => {
    fetchDealers();
  }, []);

  const fetchDealers = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/dealers`);
      if (res.ok) setDealers(await res.json());
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/dealers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude)
        }),
      });
      if (res.ok) {
        setIsModalOpen(false);
        setFormData({ shop_name: '', owner_name: '', phone: '', address: '', district: '', latitude: '', longitude: '', is_premium: false });
        fetchDealers();
      }
    } catch (e) { console.error(e); }
    finally { setIsSaving(false); }
  };

  const deleteDealer = async (id: number) => {
    if (!confirm('Are you sure you want to remove this dealer?')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/dealers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchDealers();
    } catch (e) { console.error(e); }
  };

  const filteredDealers = dealers.filter(d => 
    d.shop_name.toLowerCase().includes(search.toLowerCase()) || 
    d.district?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">
      <AdminSidebar />
      
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-2xl shadow-blue-500/10">
              <MapIcon className="w-7 h-7 text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight underline decoration-blue-500/30 underline-offset-8">Dealer Network</h1>
              <p className="text-slate-400 mt-2 flex items-center gap-2 text-sm font-medium">
                <Globe className="w-4 h-4 text-emerald-400" /> Hyperlocal Agri-Trade Management
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 text-white font-black px-8 py-4 rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-95"
          >
            <Plus className="w-5 h-5" /> Add New Shop
          </button>
        </div>

        <div className="relative group max-w-2xl mb-12">
           <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
           <input 
             type="text" 
             placeholder="Search by shop name, owner, or district..." 
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             className="w-full bg-slate-900/50 border border-slate-800 rounded-3xl py-5 pl-14 pr-6 text-white outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
           />
        </div>

        {isLoading ? (
           <div className="flex flex-col items-center justify-center p-20">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
              <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Scanning Grid...</span>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDealers.map((d) => (
              <motion.div 
                layout
                key={d.id}
                className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] hover:border-blue-500/30 transition-all group relative overflow-hidden"
              >
                {d.is_premium && (
                   <div className="absolute top-0 right-0 bg-gradient-to-l from-blue-600 to-blue-400 text-[10px] font-black px-4 py-1.5 rounded-bl-2xl text-white shadow-xl">PREMIUM</div>
                )}
                
                <div className="flex justify-between items-start mb-6">
                   <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 group-hover:border-blue-500/20 transition-colors">
                      <Store className="w-6 h-6 text-blue-400" />
                   </div>
                   <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-slate-500 hover:text-white bg-slate-950 rounded-xl border border-slate-800"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => deleteDealer(d.id)} className="p-2 text-slate-500 hover:text-red-400 bg-slate-950 rounded-xl border border-slate-800"><Trash2 className="w-4 h-4" /></button>
                   </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{d.shop_name}</h3>
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-6">
                   <User className="w-3.5 h-3.5" /> <span>{d.owner_name}</span>
                </div>

                <div className="space-y-3 mb-8">
                   <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                      <div className="w-7 h-7 bg-slate-950 rounded-lg flex items-center justify-center border border-slate-800"><Phone className="w-3.5 h-3.5" /></div>
                      {d.phone}
                   </div>
                   <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                      <div className="w-7 h-7 bg-slate-950 rounded-lg flex items-center justify-center border border-slate-800"><MapPin className="w-3.5 h-3.5" /></div>
                      {d.district}, {d.latitude.slice(0,7)}, {d.longitude.slice(0,7)}
                   </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-slate-800/50">
                   <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${d.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                      {d.is_active ? 'Online' : 'Offline'}
                   </span>
                   {d.is_premium && (
                      <div className="flex items-center gap-1.5 text-blue-400">
                         <ShieldCheck className="w-4 h-4 animate-pulse" />
                         <span className="text-[10px] font-black uppercase tracking-tighter">Verified Priority</span>
                      </div>
                   )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-md bg-slate-950/40">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="bg-slate-900 border border-slate-800 rounded-[3rem] w-full max-w-2xl shadow-2xl overflow-hidden"
             >
                <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-blue-400"><Store className="w-5 h-5" /></div>
                      <h2 className="text-xl font-black text-white uppercase tracking-tighter">Onboard Hyperlocal Dealer</h2>
                   </div>
                   <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-500 hover:text-white"><X /></button>
                </div>

                <form onSubmit={handleSave} className="p-10 space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Shop Name</label>
                         <input required value={formData.shop_name} onChange={e => setFormData({...formData, shop_name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Owner Name</label>
                         <input value={formData.owner_name} onChange={e => setFormData({...formData, owner_name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Phone Number</label>
                         <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">District</label>
                         <input value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Latitude</label>
                         <input required type="number" step="any" value={formData.latitude} onChange={e => setFormData({...formData, latitude: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Longitude</label>
                         <input required type="number" step="any" value={formData.longitude} onChange={e => setFormData({...formData, longitude: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                      </div>
                   </div>

                   <div className="flex items-center justify-between p-6 bg-slate-950 rounded-[2rem] border border-slate-800">
                      <div>
                         <h4 className="text-sm font-bold text-white mb-1 uppercase tracking-tight">Premium Listing</h4>
                         <p className="text-[10px] text-slate-500 font-bold uppercase">Boost shop visibility in AI Chat context</p>
                      </div>
                      <input type="checkbox" checked={formData.is_premium} onChange={e => setFormData({...formData, is_premium: e.target.checked})} className="w-6 h-6 rounded-lg accent-blue-600" />
                   </div>

                   <div className="pt-4 flex gap-4">
                      <button type="submit" disabled={isSaving} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-[2rem] transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3">
                         {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register Dealer'}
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
