"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, FlaskConical, Loader2, X, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function FertilizersManagement() {
  const [fertilizers, setFertilizers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFertilizer, setEditingFertilizer] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', type: '', suitable_for: '', application_instructions: '' });
  const router = useRouter();

  useEffect(() => {
    // const token = localStorage.getItem('admin_token');
    // if (!token) {
    //   router.push('/ks-management/login');
    //   return;
    // }
    fetchFertilizers();
  }, []);

  const fetchFertilizers = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/fertilizer`);
      if (res.ok) setFertilizers(await res.json());
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('admin_token');
    const method = editingFertilizer ? 'PATCH' : 'POST';
    const url = editingFertilizer ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/fertilizer/${editingFertilizer.id}` : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/fertilizer`;

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingFertilizer(null);
        setFormData({ name: '', type: '', suitable_for: '', application_instructions: '' });
        fetchFertilizers();
      }
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this fertilizer?')) return;
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/fertilizer/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchFertilizers();
    } catch (e) { console.error(e); }
  };

  const filteredFertilizers = fertilizers.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <FlaskConical className="w-8 h-8 text-amber-500" />
              Nutrient Knowledge Base
            </h1>
            <p className="text-slate-400 mt-1">Manage fertilizers and nutritional application guidance.</p>
          </div>
          <button 
            onClick={() => { setEditingFertilizer(null); setFormData({ name: '', type: '', suitable_for: '', application_instructions: '' }); setIsModalOpen(true); }}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-5 h-5" /> Add Fertilizer
          </button>
        </div>

        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search fertilizers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-amber-500/50 transition-all text-white shadow-xl"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 text-amber-500 animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFertilizers.map((f) => (
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={f.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl group hover:border-amber-500/30 transition-all flex flex-col"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-white">{f.name}</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { setEditingFertilizer(f); setFormData({ ...f }); setIsModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 rounded-xl transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(f.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-4 flex-1">
                   <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Type:</span>
                      <span className="text-xs font-semibold py-1 px-2.5 bg-slate-800 border border-slate-700/50 rounded-lg text-amber-400">{f.type || 'N/A'}</span>
                   </div>
                   <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Suitable For</span>
                      <p className="text-sm text-slate-300 line-clamp-2">{f.suitable_for}</p>
                   </div>
                   <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Instructions</span>
                      <p className="text-sm text-slate-400 line-clamp-3 italic">"{f.application_instructions}"</p>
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-8 shadow-2xl relative"
            >
              <button onClick={() => setIsModalOpen(false)} className="absolute right-6 top-6 text-slate-500 hover:text-white"><X /></button>
              <h2 className="text-2xl font-bold text-white mb-6 underline decoration-amber-500/50 underline-offset-8">
                {editingFertilizer ? 'Edit Fertilizer' : 'Add New Fertilizer'}
              </h2>
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Fertilizer Name</label>
                  <input 
                    required 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-amber-500/50" 
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Type (e.g. Organic, NPK)</label>
                  <input 
                    value={formData.type} 
                    onChange={e => setFormData({...formData, type: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-amber-500/50" 
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Suitable For</label>
                  <textarea 
                    rows={2}
                    value={formData.suitable_for} 
                    onChange={e => setFormData({...formData, suitable_for: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-amber-500/50 resize-none" 
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Application Instructions</label>
                  <textarea 
                    rows={3}
                    value={formData.application_instructions} 
                    onChange={e => setFormData({...formData, application_instructions: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-amber-500/50 resize-none" 
                  />
                </div>
                <button type="submit" className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> {editingFertilizer ? 'Update Catalog' : 'Add to Catalog'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
