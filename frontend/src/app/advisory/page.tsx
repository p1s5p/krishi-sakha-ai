"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CloudRain, Sun, Wind, Thermometer, AlertTriangle, Bug, Sprout, MapPin, 
  Droplets, Send, Mic, User, Loader2, ArrowRight, ShieldCheck, TrendingUp,
  ShoppingBag, Phone, ArrowUpRight, CheckCircle2, ChevronDown, ChevronUp, Brain, Layers
} from 'lucide-react';
import Link from 'next/link';

export default function AdvisoryDashboard() {
  const [mounted, setMounted] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [crops, setCrops] = useState<any[]>([]);
  const [diseases, setDiseases] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [dealers, setDealers] = useState<any[]>([]);
  const [expandedCrop, setExpandedCrop] = useState<number | null>(null);

  // Chat state
  const [messages, setMessages] = useState<any[]>([
    { role: 'ai', text: 'Namaste! I am Krishi Sakha. How can I help with your farm today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    fetchData();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  const fetchData = async () => {
    // 1. Get Location
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            const data = await res.json();
            const name = data.address?.county || data.address?.state_district || data.address?.state || 'Maharashtra';
            setUserLocation({ lat: latitude, lng: longitude, name });
            loadDashboardData(latitude, longitude);
          } catch {
            const fallbackLoc = { lat: latitude, lng: longitude, name: 'Maharashtra' };
            setUserLocation(fallbackLoc);
            loadDashboardData(latitude, longitude);
          }
        },
        () => {
           // Fallback if denied
           setUserLocation({ lat: 19.0760, lng: 72.8777, name: 'Maharashtra' });
           loadDashboardData(19.0760, 72.8777);
        }
      );
    } else {
       setUserLocation({ lat: 19.0760, lng: 72.8777, name: 'Maharashtra' });
       loadDashboardData(19.0760, 72.8777);
    }
  };

  const loadDashboardData = async (lat: number, lng: number) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    
    // Fetch Weather
    try {
      const wRes = await fetch(`${apiUrl}/api/weather?lat=${lat}&lon=${lng}`, {
        cache: 'no-store'
      });
      if (wRes.ok) setWeather(await wRes.json());
      else throw new Error('Weather fallback');
    } catch {
      setWeather({
        temp: 28, humidity: 65, description: 'Clear Sky', icon: '01d', alerts: ['High humidity expected next week.']
      });
    }

    // Fetch Crops
    try {
      const cRes = await fetch(`${apiUrl}/api/crops`, {
        next: { revalidate: 3600 }
      });
      const cData = await cRes.json();
      if (cRes.ok && cData.length > 0) setCrops(cData);
      else throw new Error('Fallback crops');
    } catch {
      setCrops([
        { id: 1, name: 'Cotton (Bt)', season: 'Kharif', soil_type: 'Black Soil', planting_guide: 'Sow at 4x4 ft spacing. Requires deep black soil. Keep weed-free for first 60 days.', suitability: 92, duration: '150-180 days', water: 'Medium' },
        { id: 2, name: 'Sugarcane', season: 'All', soil_type: 'Loamy Soil', planting_guide: 'Plant setts with 2-3 buds. Requires heavy irrigation. Earthing up needed at 120 days.', suitability: 85, duration: '12-14 months', water: 'High' }
      ]);
    }

    // Fetch Diseases
    try {
      const dRes = await fetch(`${apiUrl}/api/disease-pest`, {
        next: { revalidate: 3600 }
      });
      const dData = await dRes.json();
      if (dRes.ok && dData.length > 0) setDiseases(dData);
      else throw new Error('Fallback diseases');
    } catch {
      setDiseases([
        { id: 1, name: 'Pink Bollworm', affected_crops: 'Cotton', symptoms: 'Rosetted flowers, holes in bolls', prevention: 'Use pheromone traps, spray neem seed kernel extract (NSKE).' },
        { id: 2, name: 'Early Blight', affected_crops: 'Tomato, Potato', symptoms: 'Brown spots on lower leaves', prevention: 'Maintain proper spacing for aeration. Apply Mancozeb.' }
      ]);
    }

    // Fetch Dealers
    try {
      const deRes = await fetch(`${apiUrl}/api/dealers`, {
        next: { revalidate: 1800 }
      });
      const deData = await deRes.json();
      if (deRes.ok && deData.length > 0) setDealers(deData.slice(0, 3));
      else throw new Error('Fallback dealers');
    } catch {
      setDealers([
        { id: 1, shop_name: 'Kisan Seva Kendra', address: 'Main Market, near ST Stand', phone: '+91 9876543210', distance: 2.4 },
        { id: 2, shop_name: 'AgriPro Solutions', address: 'Highway Road, Plot 42', phone: '+91 9876543211', distance: 5.1 }
      ]);
    }
  };

  const handleChat = async (e?: React.FormEvent, presetMsg?: string) => {
    e?.preventDefault();
    const msg = presetMsg || input;
    if (!msg.trim()) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setIsTyping(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const formData = new FormData();
      formData.append('message', msg);
      formData.append('userId', '1');
      if (userLocation) {
        formData.append('location', userLocation.name);
      }

      const res = await fetch(`${apiUrl}/api/chat/message`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'ai', text: data.text }]);
      } else {
         throw new Error('API failed');
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: 'I am experiencing connectivity issues. Please try again later or check your internet connection.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24 md:pb-8">
      
      {/* 1. HERO / WELCOME SECTION */}
      <div className="bg-emerald-700 text-white rounded-b-[2rem] p-6 pt-10 shadow-xl relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
         
         <div className="max-w-4xl mx-auto relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
               <p className="text-emerald-200 font-bold mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> {userLocation?.name || 'Detecting Location...'}
               </p>
               <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
                  Namaste Farmer 👋
               </h1>
               <p className="text-emerald-100 text-lg max-w-lg mb-4">
                  {weather ? `It is currently ${weather.temp}°C and ${weather.description} in your area.` : 'Loading real-time weather and advisory...'}
               </p>
               <Link 
                 href="/soil-climate" 
                 className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-600 border border-emerald-600 hover:border-emerald-500 rounded-xl text-xs font-bold text-white shadow-lg transition-all hover:scale-105 active:scale-95"
               >
                  <Layers className="w-4 h-4 text-emerald-300" />
                  Check Soil & Climate GIS Map
               </Link>
            </div>
            
            {weather && (
               <div className="bg-emerald-800/50 backdrop-blur-md border border-emerald-600/50 rounded-2xl p-4 flex items-center gap-6 shadow-lg">
                  <div className="text-center">
                     <Thermometer className="w-6 h-6 mx-auto mb-1 text-emerald-300" />
                     <p className="text-sm font-bold">{weather.temp}°C</p>
                  </div>
                  <div className="text-center">
                     <Droplets className="w-6 h-6 mx-auto mb-1 text-blue-300" />
                     <p className="text-sm font-bold">{weather.humidity}%</p>
                  </div>
                  <div className="text-center">
                     <Wind className="w-6 h-6 mx-auto mb-1 text-amber-300" />
                     <p className="text-sm font-bold">Good</p>
                  </div>
               </div>
            )}
         </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-6 relative z-20 space-y-6">
         
         {/* 9. SMART ALERTS SECTION */}
         {weather?.alerts && weather.alerts.length > 0 && (
            <motion.div 
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
               className="bg-amber-50 border-l-4 border-amber-500 rounded-r-2xl p-4 shadow-md flex gap-4 items-start"
            >
               <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
               <div>
                  <h3 className="font-bold text-amber-800 text-sm">Weather Alert</h3>
                  <p className="text-amber-700 text-sm mt-1">{weather.alerts[0]}</p>
               </div>
            </motion.div>
         )}

         {/* 5. DISEASE & PEST ALERTS */}
         {diseases.length > 0 && (
            <motion.div 
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
               className="bg-rose-50 border-l-4 border-rose-500 rounded-r-2xl p-4 shadow-md flex gap-4 items-start"
            >
               <Bug className="w-6 h-6 text-rose-500 shrink-0 mt-1" />
               <div>
                  <h3 className="font-bold text-rose-800 text-sm">Pest Risk Detected in {userLocation?.name || 'Your Region'}</h3>
                  <p className="text-rose-700 text-sm mt-1 font-semibold">{diseases[0].name} (Affects: {diseases[0].affected_crops})</p>
                  <p className="text-rose-600 text-xs mt-1 bg-white/50 p-2 rounded-lg border border-rose-100">{diseases[0].prevention}</p>
               </div>
            </motion.div>
         )}

         {/* 2 & 3. RECOMMENDED CROPS & ADVISORY PANEL */}
         <div>
            <h2 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
               <Sprout className="w-6 h-6 text-emerald-600" /> Recommended Crops
            </h2>
            <div className="grid grid-cols-1 gap-4">
               {crops.map((crop, idx) => (
                  <div key={idx} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                     <div 
                        className="p-5 cursor-pointer hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        onClick={() => setExpandedCrop(expandedCrop === crop.id ? null : crop.id)}
                     >
                        <div className="flex-1">
                           <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-bold text-slate-900">{crop.name}</h3>
                              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-wider rounded-md">
                                 {crop.suitability || 90}% Match
                              </span>
                           </div>
                           <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
                              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-500" /> {crop.soil_type}</span>
                              <span className="flex items-center gap-1"><CloudRain className="w-4 h-4 text-blue-500" /> {crop.water} Water Req.</span>
                              <span className="flex items-center gap-1"><TrendingUp className="w-4 h-4 text-amber-500" /> {crop.duration}</span>
                           </div>
                        </div>
                        <button className="hidden sm:block p-2 bg-slate-100 text-slate-500 rounded-full">
                           {expandedCrop === crop.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                     </div>
                     
                     <AnimatePresence>
                        {expandedCrop === crop.id && (
                           <motion.div 
                              initial={{ height: 0, opacity: 0 }} 
                              animate={{ height: 'auto', opacity: 1 }} 
                              exit={{ height: 0, opacity: 0 }}
                              className="border-t border-slate-100 bg-slate-50"
                           >
                              <div className="p-5 space-y-4">
                                 <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                    <h4 className="text-xs font-black uppercase text-emerald-600 mb-2 tracking-wider">Expert Planting Guide</h4>
                                    <p className="text-sm text-slate-600 leading-relaxed">{crop.planting_guide}</p>
                                 </div>
                                 <div className="flex flex-wrap gap-3">
                                    <button 
                                      onClick={() => handleChat(undefined, `What fertilizer should I use for ${crop.name}?`)}
                                      className="px-4 py-2 bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-sm font-bold text-slate-600 rounded-xl transition-colors shadow-sm"
                                    >
                                       Ask about Fertilizer
                                    </button>
                                    <button 
                                      onClick={() => handleChat(undefined, `How to prevent pests in ${crop.name}?`)}
                                      className="px-4 py-2 bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-600 text-sm font-bold text-slate-600 rounded-xl transition-colors shadow-sm"
                                    >
                                       Ask about Pest Control
                                    </button>
                                 </div>
                              </div>
                           </motion.div>
                        )}
                     </AnimatePresence>
                  </div>
               ))}
            </div>
         </div>

         {/* 6. AI CHAT ASSISTANT SECTION */}
         <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 flex flex-col h-[500px] overflow-hidden">
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20">
                     <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                     <h2 className="font-bold">Krishi Sakha AI</h2>
                     <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Always Online</p>
                  </div>
               </div>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
               {messages.map((m, idx) => (
                  <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                     <div className={`max-w-[85%] p-4 rounded-2xl ${
                        m.role === 'user' 
                           ? 'bg-emerald-600 text-white rounded-tr-sm' 
                           : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm shadow-sm'
                     }`}>
                        <p className="text-sm whitespace-pre-wrap">{m.text}</p>
                     </div>
                  </div>
               ))}
               {isTyping && (
                  <div className="flex justify-start">
                     <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-sm shadow-sm flex gap-1">
                        <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                        <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                        <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                     </div>
                  </div>
               )}
            </div>

            {/* Suggested Prompts */}
            {messages.length === 1 && (
               <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar bg-slate-50 border-t border-slate-100">
                  <button onClick={() => handleChat(undefined, "Why are my leaves turning yellow?")} className="shrink-0 px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-emerald-700 hover:bg-emerald-50 whitespace-nowrap">"Why are my leaves turning yellow?"</button>
                  <button onClick={() => handleChat(undefined, "Will it rain tomorrow?")} className="shrink-0 px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-emerald-700 hover:bg-emerald-50 whitespace-nowrap">"Will it rain tomorrow?"</button>
               </div>
            )}

            <form onSubmit={handleChat} className="p-4 bg-white border-t border-slate-100 flex gap-2">
               <input 
                  type="text" 
                  placeholder="Ask about your crops..." 
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  className="flex-1 bg-slate-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
               />
               <button type="submit" disabled={!input.trim() || isTyping} className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white p-3 rounded-xl transition-colors">
                  <Send className="w-5 h-5" />
               </button>
            </form>
         </div>

         {/* 8. NEARBY DEALERS */}
         {dealers.length > 0 && (
            <div className="pt-4">
               <h2 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-6 h-6 text-blue-600" /> Agri Shops Near You
               </h2>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dealers.map((dealer, idx) => (
                     <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-slate-900">{dealer.shop_name}</h3>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> {dealer.address}</p>
                        
                        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                           <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{dealer.distance.toFixed(1)} km away</span>
                           <div className="flex gap-2">
                              <a href={`tel:${dealer.phone}`} className="p-2 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-600 text-slate-600 rounded-full transition-colors"><Phone className="w-4 h-4" /></a>
                              <button className="p-2 bg-slate-100 hover:bg-blue-100 hover:text-blue-600 text-slate-600 rounded-full transition-colors"><ArrowUpRight className="w-4 h-4" /></button>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
         .no-scrollbar::-webkit-scrollbar { display: none; }
         .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
