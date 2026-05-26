"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Sprout, Loader2, X, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CropsManagement() {
  const [crops, setCrops] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', season: '', soil_type: '', planting_guide: '' });
  const router = useRouter();

  useEffect(() => {
    // const token = localStorage.getItem('admin_token');
    // if (!token) {
    //   router.push('/ks-management/login');
    //   return;
    // }
    fetchCrops();
  }, []);

  const fetchCrops = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/crops`);
      if (res.ok) setCrops(await res.json());
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('admin_token');
    const method = editingCrop ? 'PATCH' : 'POST';
    const url = editingCrop ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/crops/${editingCrop.id}` : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/crops`;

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
        setEditingCrop(null);
        setFormData({ name: '', season: '', soil_type: '', planting_guide: '' });
        fetchCrops();
      }
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this crop?')) return;
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/crops/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchCrops();
    } catch (e) { console.error(e); }
  };

  const filteredCrops = crops.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Sprout className="w-8 h-8 text-emerald-500" />
              Crop Knowledge Base
            </h1>
            <p className="text-slate-400 mt-1">Manage agricultural data for localized advisory.</p>
          </div>
          <button 
            onClick={() => { setEditingCrop(null); setFormData({ name: '', season: '', soil_type: '', planting_guide: '' }); setIsModalOpen(true); }}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-5 h-5" /> Add New Crop
          </button>
        </div>

        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search crops by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-emerald-500/50 transition-all text-white shadow-xl"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 text-emerald-500 animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop) => (
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={crop.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl group hover:border-emerald-500/30 transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-white">{crop.name}</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { setEditingCrop(crop); setFormData({ ...crop }); setIsModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-xl transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(crop.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <Badge label="Season" value={crop.season} />
                  <Badge label="Soil" value={crop.soil_type} />
                  <p className="text-sm text-slate-500 line-clamp-3 mt-2">{crop.planting_guide}</p>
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
              <h2 className="text-2xl font-bold text-white mb-6 underline decoration-emerald-500/50 underline-offset-8">
                {editingCrop ? 'Edit Crop Details' : 'Add New Crop Entity'}
              </h2>
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Crop Name</label>
                  <input 
                    required 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500/50" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-400 block mb-2">Season</label>
                    <input 
                      value={formData.season} 
                      onChange={e => setFormData({...formData, season: e.target.value})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500/50" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-400 block mb-2">Soil Type</label>
                    <input 
                      value={formData.soil_type} 
                      onChange={e => setFormData({...formData, soil_type: e.target.value})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500/50" 
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Planting Guide</label>
                  <textarea 
                    rows={4}
                    value={formData.planting_guide} 
                    onChange={e => setFormData({...formData, planting_guide: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-emerald-500/50 resize-none" 
                  />
                </div>
                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> {editingCrop ? 'Update Database' : 'Save to Database'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

function Badge({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider w-12">{label}:</span>
      <span className="text-xs font-semibold py-1 px-2.5 bg-slate-800 border border-slate-700/50 rounded-lg text-emerald-400">{value || 'N/A'}</span>
    </div>
  );
}
