"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Save, Shield, Cpu, Key, Globe, Loader2, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export default function PlatformSettings() {
  const [settings, setSettings] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'ai' | 'api' | 'platform'>('ai');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success'>('idle');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/settings`);
      if (res.ok) {
        const data = await res.json();
        const settingsMap: any = {};
        data.forEach((s: any) => settingsMap[s.key] = s.value);
        
        // Default values if empty
        const defaults = {
          'ai_model': 'gemini-1.5-pro',
          'ai_temperature': '0.7',
          'ai_system_prompt': 'You are Krishi Sakha AI, a premium agricultural advisor specialized in Indian farming. Your goal is to provide scientific, practical, and highly localized advice. Always consider soil health, economic viability for small-scale farmers, and sustainable organic alternatives where possible. Communicate in a supportive, expert tone. Use provided RAG context as your primary source of truth.',
          'api_weather_key': '********************',
          'api_market_key': '********************',
          'platform_name': 'Krishi Sakha AI',
          'platform_language': 'Multi-lingual (Marathi/Hindi/English)'
        };

        setSettings({ ...defaults, ...settingsMap });
      }
    } catch (e) { 
      console.error(e);
      // Fallback
      setSettings({
        'ai_model': 'gemini-1.5-pro',
        'ai_temperature': '0.7',
        'ai_system_prompt': 'You are an expert agricultural advisor for Indian farmers...',
        'api_weather_key': '********************',
        'api_market_key': '********************',
        'platform_name': 'Krishi Sakha AI',
        'platform_language': 'Multi-lingual (Marathi/Hindi/English)'
      });
    }
    setIsLoading(false);
  };

  const handleUpdate = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value });
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      const payload = Object.keys(settings).map(key => ({ key, value: String(settings[key]) }));
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setSaveStatus('success');
        setTimeout(() => setSaveStatus('idle'), 3000);
      }
    } catch (e) { console.error(e); }
    finally { setIsSaving(false); }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-8 overflow-hidden relative">
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
         <div className="absolute top-[-20%] right-[-10%] w-[60rem] h-[60rem] bg-amber-600/5 blur-[150px] rounded-full rotate-45" />
         <div className="absolute bottom-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-indigo-600/5 blur-[150px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 p-8 rounded-[2.5rem] shadow-2xl">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center border border-slate-700 shadow-xl">
              <Settings className="w-8 h-8 text-slate-300 animate-[spin_8s_linear_infinite]" />
            </div>
            <div>
               <h1 className="text-3xl font-black text-white tracking-tight italic">System Configuration</h1>
               <p className="text-slate-400 mt-1 flex items-center gap-2">
                 <Shield className="w-4 h-4 text-emerald-500" /> Platform Security & Logic Parameters
               </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <AnimatePresence>
              {saveStatus === 'success' && (
                <motion.div 
                   initial={{ opacity: 0, scale: 0.9 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0 }}
                   className="hidden md:flex items-center gap-2 text-emerald-400 font-bold bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20"
                >
                   <CheckCircle2 className="w-4 h-4" /> Persisted
                </motion.div>
              )}
            </AnimatePresence>
            <button 
              onClick={saveSettings}
              disabled={isSaving}
              className="group flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-950 font-black px-8 py-4 rounded-2xl transition-all shadow-xl disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />}
              {isSaving ? "Syncing..." : "Apply Changes"}
            </button>
          </div>
        </div>

        {/* Settings Body */}
        <div className="flex flex-col lg:flex-row gap-8">
           
           {/* Navigation Tabs */}
           <div className="lg:w-72 flex flex-col gap-2">
              <TabButton 
                active={activeTab === 'ai'} 
                onClick={() => setActiveTab('ai')} 
                icon={<Cpu />} 
                label="AI Core Settings" 
              />
              <TabButton 
                active={activeTab === 'api'} 
                onClick={() => setActiveTab('api')} 
                icon={<Key />} 
                label="External APIs" 
              />
              <TabButton 
                active={activeTab === 'platform'} 
                onClick={() => setActiveTab('platform')} 
                icon={<Globe />} 
                label="General Platform" 
              />
              
              <div className="mt-8 p-6 bg-slate-900/50 rounded-3xl border border-slate-800/80">
                 <div className="flex items-center gap-2 text-amber-500 mb-3">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Environment Check</span>
                 </div>
                 <p className="text-[10px] text-slate-500 leading-relaxed italic">Changes applied here may take up to 60 seconds to propagate across all edge nodes.</p>
                 <button className="mt-4 flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-white transition-colors">
                    <RefreshCw className="w-3 h-3" /> Purge Cache
                 </button>
              </div>
           </div>

           {/* Content Area */}
           <div className="flex-1 bg-slate-900/40 backdrop-blur-md border border-slate-800/60 rounded-[2.5rem] p-10 shadow-2xl min-h-[500px]">
              {isLoading ? (
                 <div className="h-full flex flex-col items-center justify-center p-20 gap-4">
                    <Loader2 className="w-12 h-12 text-slate-700 animate-spin" />
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-slate-600">Retrieving config from Vault</span>
                 </div>
              ) : (
                <div className="max-w-3xl space-y-8">
                   <AnimatePresence mode="wait">
                      {activeTab === 'ai' && (
                        <motion.div 
                          key="ai"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-6"
                        >
                           <h2 className="text-xl font-bold text-white flex items-center gap-3 mb-6">
                              <Cpu className="text-indigo-400" /> Neural Architecture Control
                           </h2>
                           
                           <SettingInput 
                             label="Primary Intelligence Model" 
                             description="Specifies the LLM orchestrating responses."
                             value={settings['ai_model']}
                             onChange={(v: string) => handleUpdate('ai_model', v)}
                           />
                           
                           <SettingInput 
                             label="Inference Temperature" 
                             description="Controls randomness (0.1 = predictable, 1.0 = creative)."
                             value={settings['ai_temperature']}
                             onChange={(v: string) => handleUpdate('ai_temperature', v)}
                           />

                           <div className="space-y-2">
                             <label className="text-xs font-black text-slate-500 uppercase tracking-widest block ml-1">System Meta-Prompt</label>
                             <p className="text-[10px] text-slate-600 mb-3 ml-1">The core personality and instruction set for the AI Assistant.</p>
                             <textarea 
                               rows={8}
                               value={settings['ai_system_prompt']}
                               onChange={(e) => handleUpdate('ai_system_prompt', e.target.value)}
                               className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 text-slate-300 outline-none focus:border-indigo-500/50 transition-all shadow-inner font-mono text-sm leading-relaxed"
                             />
                           </div>
                        </motion.div>
                      )}

                      {activeTab === 'api' && (
                        <motion.div 
                          key="api"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-6"
                        >
                           <h2 className="text-xl font-bold text-white flex items-center gap-3 mb-6">
                              <Key className="text-amber-400" /> Integration Credentials
                           </h2>
                           <SettingInput 
                             type="password"
                             label="OpenWeatherMap API Key" 
                             description="Necessary for real-time localized irrigation advice."
                             value={settings['api_weather_key']}
                             onChange={(v: string) => handleUpdate('api_weather_key', v)}
                           />
                           <SettingInput 
                             type="password"
                             label="Data.gov.in (Mandi) Key" 
                             description="Used to fetch live Indian commodity market prices."
                             value={settings['api_market_key']}
                             onChange={(v: string) => handleUpdate('api_market_key', v)}
                           />
                        </motion.div>
                      )}

                      {activeTab === 'platform' && (
                        <motion.div 
                          key="platform"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-6"
                        >
                           <h2 className="text-xl font-bold text-white flex items-center gap-3 mb-6">
                              <Globe className="text-emerald-400" /> Branding & Global Settings
                           </h2>
                           <SettingInput 
                             label="Platform Display Name" 
                             description="The official name shown to farmers."
                             value={settings['platform_name']}
                             onChange={(v: string) => handleUpdate('platform_name', v)}
                           />
                           <SettingInput 
                             label="Supported Languages" 
                             description="List of regional dialects optimized for chat."
                             value={settings['platform_language']}
                             onChange={(v: string) => handleUpdate('platform_language', v)}
                             disabled
                           />
                        </motion.div>
                      )}
                   </AnimatePresence>
                </div>
              )}
           </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.4); border-radius: 10px; }
      `}} />
    </div>
  );
}

function TabButton({ active, icon, label, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 border ${
        active 
          ? 'bg-white text-slate-950 font-bold border-transparent shadow-xl' 
          : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-white hover:bg-slate-800'
      }`}
    >
      {React.cloneElement(icon, { className: `w-5 h-5 ${active ? 'text-slate-950' : 'text-slate-600'}` })}
      <span className="text-xs uppercase tracking-widest">{label}</span>
    </button>
  );
}

function SettingInput({ label, description, value, onChange, type = "text", disabled = false }: any) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-black text-slate-500 uppercase tracking-widest block ml-1">{label}</label>
      <p className="text-[10px] text-slate-600 mb-3 ml-1">{description}</p>
      <input 
        type={type}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-300 outline-none focus:border-indigo-500/50 transition-all shadow-inner disabled:opacity-30"
      />
    </div>
  );
}
