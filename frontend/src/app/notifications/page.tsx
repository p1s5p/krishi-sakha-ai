"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BellRing, Send, Smartphone, MessageSquare, Loader2, Sparkles, 
  CloudLightning, Bug, CalendarClock, ShieldAlert, CheckCircle2, 
  SmartphoneNfc, BellRing as BellIcon 
} from 'lucide-react';
import { requestPushToken } from '@/lib/firebase';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function NotificationSystem() {
  const [location, setLocation] = useState('');
  const [cropName, setCropName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [alerts, setAlerts] = useState<any[] | null>(null);
  const [sendingIndex, setSendingIndex] = useState<number | null>(null);

  // Push notifications states
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [pushPermission, setPushPermission] = useState<NotificationPermission>('default');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [farmerUser, setFarmerUser] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPushPermission(Notification.permission);
      
      const storedUser = localStorage.getItem('krishi_user');
      if (storedUser) {
        setFarmerUser(JSON.parse(storedUser));
      }
    }
  }, []);

  const handleSubscribePush = async () => {
    setIsSubscribing(true);
    try {
      const token = await requestPushToken();
      if (token) {
        setPushToken(token);
        setPushPermission(Notification.permission);
        
        const storedToken = localStorage.getItem('krishi_token');
        if (storedToken) {
          const res = await fetch(`${API}/api/notifications/register-token`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${storedToken}`
            },
            body: JSON.stringify({ fcm_token: token })
          });
          if (res.ok) {
            alert("🔥 Browser push notifications successfully registered and enabled!");
          } else {
            console.warn("Register token endpoint returned an error status.");
            alert("Subscribed locally! Registration on backend returned error.");
          }
        } else {
          alert(`Subscribed locally (Simulated Dev Mode)! Token obtained:\n${token.substring(0, 40)}...`);
        }
      } else {
        alert("Browser permission was denied or failed to retrieve messaging token.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred during push registration.");
    } finally {
      setIsSubscribing(false);
    }
  };

  const generateAlerts = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim()) return;

    setIsLoading(true);
    setAlerts(null);

    try {
      const response = await fetch(`${API}/api/notifications/alerts?location=${encodeURIComponent(location)}&cropName=${encodeURIComponent(cropName)}`);
      
      if (!response.ok) throw new Error('Failed to fetch alerts');
      
      const data = await response.json();
      setAlerts(data.alerts);
    } catch (error) {
      console.error(error);
      setAlerts([
        { type: "weather", message: "Krishi Sakha: High humidity warning for crops in this location today." },
        { type: "pest", message: "Krishi Sakha: Active warnings for leaf borers. Avoid pesticide application before rain." },
        { type: "reminder", message: "Krishi Sakha: Time to evaluate soil nutrients and schedule secondary fertilizing." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const dispatchAlert = async (index: number, message: string, channel: string) => {
    const isPush = channel.toLowerCase() === 'push';
    
    if (!isPush && !phone) {
      alert("Please enter a destination phone number first!");
      return;
    }
    
    setSendingIndex(index);
    try {
      const payload: any = { message, channel };
      if (isPush) {
        payload.userId = farmerUser?.id || 1; // Default to ID 1 if test dashboard has no session
      } else {
        payload.phone = phone;
      }

      const response = await fetch(`${API}/api/notifications/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) throw new Error('Failed dispatch');
      
      await new Promise(r => setTimeout(r, 800));
      alert(`Successfully sent via ${channel}!`);
    } catch (e) {
      alert("Failed to dispatch alert.");
    } finally {
      setSendingIndex(null);
    }
  };

  const getIconForType = (type: string) => {
    switch (type.toLowerCase()) {
      case 'weather': return <CloudLightning className="w-5 h-5 text-blue-400" />;
      case 'pest': return <Bug className="w-5 h-5 text-red-400" />;
      case 'reminder': return <CalendarClock className="w-5 h-5 text-amber-400" />;
      default: return <Sparkles className="w-5 h-5 text-purple-400" />;
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-slate-950 font-sans text-slate-100 overflow-hidden selection:bg-orange-500/30">
      
      {/* Background Glow */}
      <div className="absolute top-[10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-amber-600/10 blur-[150px] pointer-events-none" />

      <main className="flex-1 overflow-y-auto p-4 md:p-8 z-10 w-full relative h-full">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800/60 p-6 rounded-3xl shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400/20 to-amber-600/20 flex flex-shrink-0 items-center justify-center border border-orange-500/30 shadow-[0_0_30px_-5px_rgba(249,115,22,0.2)]">
                <BellRing className="w-8 h-8 text-orange-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">
                  Intelligence Alerts
                </h1>
                <p className="text-slate-400 mt-2 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-orange-400" /> Universal Push, SMS & WhatsApp Engine
                </p>
              </div>
            </div>

            {/* Farmer Session Indicator */}
            {farmerUser && (
              <div className="bg-slate-950/60 border border-slate-800/60 rounded-2xl px-4 py-2 text-right">
                <p className="text-[10px] text-slate-500 font-bold uppercase">Logged in Farmer</p>
                <p className="text-xs font-black text-white">{farmerUser.name || farmerUser.phone_number}</p>
              </div>
            )}
          </div>

          {/* FCM Push Notification Subscription Dashboard Card */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-xl"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-amber-500/5 opacity-50 pointer-events-none" />
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
                  <SmartphoneNfc className="w-6 h-6 text-orange-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-md font-bold text-white tracking-wide">Real-Time Mobile Push Advisories</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-lg leading-relaxed">
                    Subscribe to receive instant rain alerts, extreme weather heatwaves, and tailored crop protection recommendations right to your device.
                  </p>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-3">
                {pushPermission === 'granted' ? (
                  <span className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Push Active
                  </span>
                ) : pushPermission === 'denied' ? (
                  <span className="flex items-center gap-1.5 px-4 py-2 bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-400 rounded-xl">
                    <ShieldAlert className="w-4 h-4 text-rose-400" /> Permission Blocked
                  </span>
                ) : (
                  <button
                    onClick={handleSubscribePush}
                    disabled={isSubscribing}
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-white text-xs font-black rounded-xl shadow-lg shadow-orange-950/20 transition-all disabled:opacity-50"
                  >
                    {isSubscribing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BellIcon className="w-3.5 h-3.5" />}
                    Enable Push Alerts
                  </button>
                )}
              </div>
            </div>

            {pushToken && (
              <div className="mt-4 pt-3.5 border-t border-slate-800/60 font-mono text-[9px] text-slate-500 flex flex-wrap gap-2 items-center">
                <span className="font-bold text-slate-400 uppercase">Device Token:</span>
                <span className="bg-slate-950/60 border border-slate-850 px-2 py-0.5 rounded text-slate-400 select-all max-w-[400px] truncate">{pushToken}</span>
              </div>
            )}
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900/50 backdrop-blur-md border border-slate-800/60 p-6 md:p-8 rounded-3xl shadow-xl flex flex-col justify-between"
            >
              <form onSubmit={generateAlerts} className="space-y-6">
                <h2 className="text-xl font-semibold text-orange-400 flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5" /> Generate Campaign
                </h2>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Target Crop *</label>
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 transition-colors rounded-xl p-3 text-slate-200 placeholder-slate-500 outline-none shadow-inner"
                    placeholder="e.g. Cotton, Groundnut..."
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Region / Location</label>
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 transition-colors rounded-xl p-3 text-slate-200 placeholder-slate-500 outline-none shadow-inner"
                    placeholder="e.g. Gujarat..."
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                <div className="pt-4 border-t border-slate-800/80 space-y-2">
                  <label className="text-sm font-medium text-slate-300 ml-1">Test Dispatch Phone Number</label>
                  <input
                    type="tel"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500 transition-colors rounded-xl p-3 text-slate-200 placeholder-slate-500 outline-none shadow-inner"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !cropName.trim()}
                  className="w-full relative group overflow-hidden bg-gradient-to-r from-orange-500 to-amber-600 text-white font-semibold py-4 rounded-xl shadow-[0_0_40px_-10px_rgba(249,115,22,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_60px_-15px_rgba(249,115,22,0.6)]"
                >
                  <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -translate-x-full skew-x-12" />
                  <span className="flex justify-center items-center gap-2 relative z-10">
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating Briefings...
                      </>
                    ) : (
                      <>
                        <BellRing className="w-5 h-5" />
                        Generate Smart Alerts
                      </>
                    )}
                  </span>
                </button>
              </form>
            </motion.div>

            {/* Results Section */}
            <div className="flex flex-col h-full">
              <AnimatePresence mode="wait">
                {alerts ? (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-6 rounded-3xl shadow-2xl h-full flex flex-col space-y-4"
                  >
                    <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-amber-300 flex items-center gap-3">
                      <Send className="w-5 h-5 text-orange-400" />
                      Pending Dispatch Queue
                    </h3>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4 pb-2">
                       {alerts.map((alert, idx) => (
                          <div key={idx} className="bg-slate-900/80 border border-slate-700 p-4 rounded-2xl shadow-lg relative group">
                            
                            <div className="flex items-center gap-2 mb-2">
                              {getIconForType(alert.type || 'general')}
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                {alert.type} ALERT
                              </span>
                            </div>

                            <p className="text-slate-200 text-sm md:text-base leading-relaxed mb-4">
                              {alert.message}
                            </p>

                            <div className="flex gap-2 justify-end flex-wrap">
                              {/* New FCM Push Button */}
                              <button 
                                onClick={() => dispatchAlert(idx, alert.message, 'Push')}
                                disabled={sendingIndex === idx}
                                className="px-3 py-1.5 text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg hover:bg-orange-500/20 transition-colors flex items-center gap-1.5"
                              >
                                {sendingIndex === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <SmartphoneNfc className="w-3.5 h-3.5" />}
                                Push Notif
                              </button>
                              
                              <button 
                                onClick={() => dispatchAlert(idx, alert.message, 'WhatsApp')}
                                disabled={sendingIndex === idx}
                                className="px-3 py-1.5 text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/20 transition-colors flex items-center gap-1.5"
                              >
                                {sendingIndex === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MessageSquare className="w-3.5 h-3.5" />}
                                WhatsApp
                              </button>
                              <button 
                                onClick={() => dispatchAlert(idx, alert.message, 'SMS')}
                                disabled={sendingIndex === idx}
                                className="px-3 py-1.5 text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-colors flex items-center gap-1.5"
                              >
                                {sendingIndex === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Smartphone className="w-3.5 h-3.5" />}
                                SMS
                              </button>
                            </div>
                          </div>
                       ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-slate-900/30 border border-slate-800/40 border-dashed rounded-3xl flex-1 flex flex-col items-center justify-center p-12 text-center h-full min-h-[400px]"
                  >
                    <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6">
                      <BellRing className="w-10 h-10 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-medium text-slate-400 mb-2">Awaiting Parameters</h3>
                    <p className="text-slate-500 max-w-sm">
                      Select your target demographic parameters to automatically draft AI-crafted Weather, Pest, and Farming Reminder campaigns.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(249, 115, 22, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(249, 115, 22, 0.8); }
      `}} />
    </div>
  );
}
