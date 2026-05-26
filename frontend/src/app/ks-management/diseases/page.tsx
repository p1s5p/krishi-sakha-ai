"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Bug, Loader2, X, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DiseasesManagement() {
  const [diseases, setDiseases] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDisease, setEditingDisease] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', symptoms: '', treatment: '', crop_id: '' });
  const router = useRouter();

  useEffect(() => {
    // const token = localStorage.getItem('admin_token');
    // if (!token) {
    //   router.push('/ks-management/login');
    //   return;
    // }
    fetchDiseases();
  }, []);

  const fetchDiseases = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/disease-pest`);
      if (res.ok) {
        // Assuming the endpoint returns list of diseases
        const data = await res.json();
        setDiseases(Array.isArray(data) ? data : []);
      }
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('admin_token');
    const method = editingDisease ? 'PATCH' : 'POST';
    const url = editingDisease ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/disease-pest/${editingDisease.id}` : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/disease-pest`;

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, crop_id: parseInt(formData.crop_id) || null }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingDisease(null);
        setFormData({ name: '', symptoms: '', treatment: '', crop_id: '' });
        fetchDiseases();
      }
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this disease?')) return;
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/disease-pest/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchDiseases();
    } catch (e) { console.error(e); }
  };

  const filteredDiseases = diseases.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Bug className="w-8 h-8 text-red-500" />
              Disease Knowledge Base
            </h1>
            <p className="text-slate-400 mt-1">Manage symptoms and treatments for AI diagnosis.</p>
          </div>
          <button 
            onClick={() => { setEditingDisease(null); setFormData({ name: '', symptoms: '', treatment: '', crop_id: '' }); setIsModalOpen(true); }}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-400 text-white font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-red-500/20"
          >
            <Plus className="w-5 h-5" /> Add New Disease
          </button>
        </div>

        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search diseases by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-red-500/50 transition-all text-white shadow-xl"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 text-red-500 animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDiseases.map((disease) => (
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={disease.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl group hover:border-red-500/30 transition-all flex flex-col"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-white">{disease.name}</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { setEditingDisease(disease); setFormData({ ...disease, crop_id: disease.crop_id?.toString() || '' }); setIsModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(disease.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="space-y-4 flex-1">
                   <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Symptoms</span>
                      <p className="text-sm text-slate-300 line-clamp-3">{disease.symptoms}</p>
                   </div>
                   <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Treatment</span>
                      <p className="text-sm text-slate-400 line-clamp-3">{disease.treatment}</p>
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
              <h2 className="text-2xl font-bold text-white mb-6 underline decoration-red-500/50 underline-offset-8">
                {editingDisease ? 'Edit Disease' : 'Add New Disease'}
              </h2>
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Disease Name</label>
                  <input 
                    required 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-red-500/50" 
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Crop ID (Linkage)</label>
                  <input 
                    value={formData.crop_id} 
                    onChange={e => setFormData({...formData, crop_id: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-red-500/50" 
                    placeholder="Enter associated crop ID"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Symptoms</label>
                  <textarea 
                    rows={3}
                    required
                    value={formData.symptoms} 
                    onChange={e => setFormData({...formData, symptoms: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-red-500/50 resize-none" 
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-400 block mb-2">Treatment</label>
                  <textarea 
                    rows={3}
                    required
                    value={formData.treatment} 
                    onChange={e => setFormData({...formData, treatment: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none focus:border-red-500/50 resize-none" 
                  />
                </div>
                <button type="submit" className="w-full bg-red-500 hover:bg-red-400 text-white font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2">
                  <Check className="w-5 h-5" /> {editingDisease ? 'Update Record' : 'Save Record'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
