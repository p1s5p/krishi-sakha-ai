"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Plus, Search, Trash2, Edit2, Link as LinkIcon, Package, Filter, Loader2, X, Check, Globe, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProductManagement() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', category: 'seed', short_description: '', description: '', dosage: '', brand: '', price: '', location: '', image_url: '', buy_link: '', embeddingText: '' 
  });
  const [isBulkLoading, setIsBulkLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/products`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setProducts(await res.json());
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsBulkLoading(true);
    const token = localStorage.getItem('admin_token');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/products/bulk`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) fetchProducts();
    } catch (e) { console.error(e); }
    finally { setIsBulkLoading(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const token = localStorage.getItem('admin_token');
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/products`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: formData.price ? parseFloat(formData.price) : null,
          embeddingText: `${formData.name} ${formData.category} ${formData.short_description} ${formData.description} ${formData.brand}`
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setFormData({ name: '', category: 'seed', short_description: '', description: '', dosage: '', brand: '', price: '', location: '', image_url: '', buy_link: '', embeddingText: '' });
        fetchProducts();
      }
    } catch (e) { console.error(e); }
    finally { setIsSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Permanently remove this product from index?')) return;
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchProducts();
    } catch (e) { console.error(e); }
  };

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(search.toLowerCase()) || 
    p.category?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 border border-slate-800 p-8 rounded-[2rem] shadow-2xl">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-lg shadow-blue-500/5">
              <ShoppingBag className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight underline decoration-blue-500/30 underline-offset-8">Inventory Engine</h1>
              <p className="text-slate-400 mt-2 flex items-center gap-2 text-sm font-medium">
                <Globe className="w-4 h-4 text-emerald-400" /> Intelligent Product Mapping & Marketplace Sync
              </p>
            </div>
          </div>
          
          <div className="flex gap-4">
            <label className={`flex items-center gap-3 px-6 py-4 rounded-2xl border border-slate-700 bg-slate-800/50 text-slate-300 font-bold cursor-pointer hover:bg-slate-800 transition-all ${isBulkLoading ? 'opacity-50 pointer-events-none' : ''}`}>
               {isBulkLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LinkIcon className="w-5 h-5" />}
               <span>{isBulkLoading ? 'Processing...' : 'Import CSV'}</span>
               <input type="file" accept=".csv" onChange={handleBulkUpload} className="hidden" />
            </label>

            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 text-white font-black px-8 py-4 rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-95"
            >
              <Plus className="w-5 h-5" /> Onboard Product
            </button>
          </div>
        </div>

        <div className="relative group max-w-2xl">
          <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search catalog by name, brand, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl py-5 pl-14 pr-4 outline-none focus:border-blue-500/50 transition-all text-white shadow-xl backdrop-blur-sm"
          />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20 gap-4">
             <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
             <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-600">Syncing Catalog Index</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((p) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                key={p.id}
                className="bg-slate-900 border border-slate-800 rounded-[2rem] p-7 shadow-xl group hover:border-blue-500/40 transition-all relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-3xl rounded-full translate-x-12 -translate-y-12" />
                
                <div className="flex justify-between items-start mb-6">
                  <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                    p.category === 'seed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                    p.category === 'pesticide' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                    'bg-amber-500/10 text-amber-500 border-amber-500/20'
                  }`}>
                    {p.category}
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 text-slate-500 hover:text-white rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(p.id)} className="p-2 text-slate-500 hover:text-red-400 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors uppercase tracking-tight">{p.name}</h3>
                <p className="text-xs text-slate-500 font-bold mb-4 flex items-center gap-2">
                   <Package className="w-3.5 h-3.5" /> BRAND: {p.brand || 'Generic'}
                </p>
                
                <div className="bg-slate-950/50 rounded-2xl p-4 border border-slate-800/80 mb-6">
                   <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                      {p.description}
                   </p>
                </div>

                <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-800/50">
                   <div className="flex items-center gap-2 font-black text-white italic">
                      ₹{p.price || 'N/A'}
                   </div>
                   <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold uppercase tracking-tighter">
                      <MapPin className="w-3 h-3 text-blue-400" /> {p.location || 'Pan India'}
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-[3rem] p-10 shadow-2xl relative overflow-hidden h-[90vh] overflow-y-auto custom-scrollbar"
            >
              <button onClick={() => setIsModalOpen(false)} className="absolute right-8 top-8 text-slate-500 hover:text-white"><X /></button>
              
              <div className="flex items-center gap-4 mb-10">
                 <div className="p-3 bg-blue-500/20 rounded-2xl border border-blue-500/30">
                    <ShoppingBag className="w-6 h-6 text-blue-400" />
                 </div>
                 <h2 className="text-3xl font-black text-white tracking-tighter italic">Register Agri-Product</h2>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Product Name</label>
                      <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Category</label>
                      <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50 appearance-none">
                         <option value="seed">Seeds</option>
                         <option value="fertilizer">Fertilizer</option>
                         <option value="pesticide">Pesticide</option>
                         <option value="tool">Agricultural Tool</option>
                      </select>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Thumbnail (Image URL)</label>
                      <input placeholder="https://..." value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Affiliate/Buy Link</label>
                      <input placeholder="https://amazon.in/..." value={formData.buy_link} onChange={e => setFormData({...formData, buy_link: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Short Catchphrase / Highlight</label>
                    <input placeholder="e.g. 20% Higher Yield Guaranteed" value={formData.short_description} onChange={e => setFormData({...formData, short_description: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Brand Name</label>
                      <input value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Retail Price (₹)</label>
                      <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Usage Description</label>
                    <textarea 
                      rows={4}
                      required
                      value={formData.description} 
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50 resize-none" 
                    />
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Recommended Dosage</label>
                      <input placeholder="e.g. 500ml per acre" value={formData.dosage} onChange={e => setFormData({...formData, dosage: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Availability Location</label>
                      <input placeholder="e.g. Maharashtra, Karnataka" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-blue-500/50" />
                    </div>
                 </div>

                 <button 
                  type="submit" 
                  disabled={isSaving}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-6 rounded-[2rem] shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50 mt-4 uppercase tracking-widest"
                >
                  {isSaving ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Check className="w-6 h-6" /> Index into Marketplace</>}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(59, 130, 246, 0.4); border-radius: 10px; }
      `}} />
    </div>
  );
}
