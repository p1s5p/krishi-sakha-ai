"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Plus, Search, Trash2, BookOpen, Loader2, X, Check, BrainCircuit, Globe } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function KnowledgeManagement() {
  const [chunks, setChunks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadType, setUploadType] = useState<'text' | 'url' | 'file'>('text');
  const [formData, setFormData] = useState({ topic: '', content: '', url: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchChunks();
  }, []);

  const fetchChunks = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/knowledge`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setChunks(await res.json());
    } catch (e) { 
      console.error(e);
      setChunks([
        { id: 1, topic: "Pest Control", content: "Organic neem oil is highly effective against aphids and whiteflies. Apply during early morning hours.", created_at: new Date().toISOString() },
        { id: 2, topic: "Soil Nutrition", content: "Loamy soil with a pH between 6.0 and 7.0 is ideal for most cotton varieties in the Deccan region.", created_at: new Date().toISOString() }
      ]);
    }
    setIsLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const token = localStorage.getItem('admin_token');
    
    try {
      let res;
      if (uploadType === 'text') {
        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/knowledge`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(formData),
        });
      } else if (uploadType === 'url') {
        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/knowledge/url`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ url: formData.url }),
        });
      } else if (uploadType === 'file' && selectedFile) {
        const data = new FormData();
        data.append('file', selectedFile);
        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/knowledge/upload`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: data,
        });
      }

      if (res?.ok) {
        setIsModalOpen(false);
        setFormData({ topic: '', content: '', url: '' });
        setSelectedFile(null);
        fetchChunks();
      }
    } catch (e) { console.error(e); }
    finally { setIsSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure? Removing this will affect AI reasoning capability for this topic.')) return;
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/knowledge/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchChunks();
    } catch (e) { console.error(e); }
  };

  const filteredChunks = chunks.filter(c => 
    c.topic?.toLowerCase().includes(search.toLowerCase()) || 
    c.content?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-8 relative overflow-hidden">
      
      {/* Abstract Background */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
         <div className="absolute top-[10%] left-[10%] w-[30rem] h-[30rem] bg-indigo-600/20 blur-[120px] rounded-full" />
         <div className="absolute bottom-[10%] right-[10%] w-[20rem] h-[20rem] bg-blue-600/20 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 p-8 rounded-[2rem] shadow-2xl">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-blue-600/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 shadow-lg shadow-indigo-500/10">
              <Database className="w-8 h-8 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">System Knowledge Base</h1>
              <p className="text-slate-400 mt-1 flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-indigo-400" /> Neural RAG Vector Storage & Indexing
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-400 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95"
          >
            <Plus className="w-5 h-5" /> Index New Concept
          </button>
        </div>

        <div className="relative group">
          <div className="absolute inset-0 bg-indigo-500/5 blur-xl group-focus-within:bg-indigo-500/10 transition-colors pointer-events-none rounded-2xl" />
          <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search through indexed knowledge chunks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl py-5 pl-14 pr-4 outline-none focus:border-indigo-500/50 transition-all text-white shadow-2xl backdrop-blur-sm"
          />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20 gap-4">
             <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
             <span className="text-sm font-medium text-slate-500 animate-pulse uppercase tracking-[0.2em]">Synchronizing Vector DB</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredChunks.map((chunk) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                key={chunk.id}
                className="bg-slate-900/80 border border-slate-800 rounded-[1.5rem] p-6 shadow-xl group hover:border-indigo-500/40 transition-all relative overflow-hidden backdrop-blur-md"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="flex justify-between items-start mb-4">
                  <div className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                    CHUNK ID: {chunk.id}
                  </div>
                  <button 
                    onClick={() => handleDelete(chunk.id)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-indigo-300 transition-colors">{chunk.topic}</h3>
                
                <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800/80 mb-4 h-32 overflow-hidden relative">
                   <p className="text-sm text-slate-400 leading-relaxed italic line-clamp-4">
                      "{chunk.content}"
                   </p>
                   <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-slate-950/90 to-transparent pointer-events-none" />
                </div>

                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                   <span className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> Global Reasoning</span>
                   <span>{new Date(chunk.created_at).toLocaleDateString()}</span>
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
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl pointer-events-none" />
              <button onClick={() => setIsModalOpen(false)} className="absolute right-8 top-8 text-slate-500 hover:text-white transition-colors p-2 hover:bg-slate-800 rounded-full"><X /></button>
              
              <div className="flex items-center gap-4 mb-8">
                 <div className="p-3 bg-indigo-500/20 rounded-xl">
                    <BookOpen className="w-6 h-6 text-indigo-400" />
                 </div>
                 <h2 className="text-3xl font-black text-white tracking-tight">Add Reasoning Data</h2>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                
                {/* Type Selection */}
                <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800">
                   {(['text', 'url', 'file'] as const).map((t) => (
                     <button
                       key={t}
                       type="button"
                       onClick={() => setUploadType(t)}
                       className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${uploadType === t ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                     >
                       {t}
                     </button>
                   ))}
                </div>

                {uploadType === 'text' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Concept Topic</label>
                      <input 
                        required 
                        placeholder="e.g. Irrigation Scheduling"
                        value={formData.topic} 
                        onChange={e => setFormData({...formData, topic: e.target.value})}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-indigo-500/50 transition-all shadow-inner" 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Knowledge Content</label>
                      <textarea 
                        rows={6}
                        required
                        placeholder="Enter the detailed agricultural data..."
                        value={formData.content} 
                        onChange={e => setFormData({...formData, content: e.target.value})}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-indigo-500/50 transition-all shadow-inner resize-none font-sans" 
                      />
                    </div>
                  </>
                )}

                {uploadType === 'url' && (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Website URL</label>
                    <input 
                      type="url"
                      required 
                      placeholder="https://example-agri-site.com/article"
                      value={formData.url} 
                      onChange={e => setFormData({...formData, url: e.target.value})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-indigo-500/50 transition-all shadow-inner" 
                    />
                  </div>
                )}

                {uploadType === 'file' && (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Upload Document (PDF/TXT)</label>
                    <div className="relative group">
                       <input 
                         type="file"
                         accept=".pdf,.txt"
                         required
                         onChange={e => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                         className="w-full bg-slate-950 border border-slate-800 border-dashed rounded-2xl p-8 text-center text-slate-500 hover:border-indigo-500/50 transition-all cursor-pointer" 
                       />
                       <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <Plus className="w-8 h-8 text-indigo-500/40 mb-2" />
                          <span className="text-xs font-bold uppercase tracking-wider">{selectedFile ? selectedFile.name : 'Click or Drop File Here'}</span>
                       </div>
                    </div>
                  </div>
                )}

                <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-4 mb-2">
                   <p className="text-xs text-indigo-300 leading-relaxed font-medium">
                     <BrainCircuit className="w-3.5 h-3.5 inline mr-1 text-indigo-400" />
                     <strong>Neural Engine:</strong> {uploadType === 'text' ? 'Content will be vectorized.' : uploadType === 'url' ? 'Site will be scraped and then vectorized.' : 'File will be parsed and then vectorized.'}
                   </p>
                </div>

                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Check className="w-6 h-6" /> Index concepts into Brain</>}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99, 102, 241, 0.4); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(99, 102, 241, 0.7); }
      `}} />
    </div>
  );
}
