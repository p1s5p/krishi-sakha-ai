"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Search, Calendar, User, UserCircle, Loader2, Sparkles, Filter, Database, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ChatsMonitoring() {
  const [chats, setChats] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    // const token = localStorage.getItem('admin_token');
    // if (!token) {
    //   router.push('/ks-management/login');
    //   return;
    // }
    fetchChats();
  }, []);

  const fetchChats = async () => {
    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/admin/all-chats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setChats(await res.json());
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  const filteredChats = chats.filter(c => 
    c.message.toLowerCase().includes(search.toLowerCase()) || 
    c.users?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      
      {/* List Sidebar */}
      <aside className="w-1/3 border-r border-slate-800 bg-slate-900/40 backdrop-blur-md flex flex-col h-full">
         <div className="p-6 border-b border-slate-800">
            <h1 className="text-xl font-bold text-white flex items-center gap-3">
               <MessageSquare className="w-6 h-6 text-emerald-500" /> Interaction Monitoring
            </h1>
            <div className="relative mt-4">
               <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
               <input 
                 type="text" 
                 placeholder="Search by user or query..."
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
                 className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-sm outline-none focus:border-emerald-500/50 transition-all"
               />
            </div>
         </div>

         <div className="flex-1 overflow-y-auto custom-scrollbar">
            {isLoading ? (
               <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-emerald-500 animate-spin" /></div>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {filteredChats.map((chat) => (
                  <button 
                    key={chat.id} 
                    onClick={() => setSelectedChat(chat)}
                    className={`w-full text-left p-5 transition-all hover:bg-slate-800/40 ${selectedChat?.id === chat.id ? 'bg-emerald-500/5 border-l-4 border-emerald-500' : 'border-l-4 border-transparent'}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                       <span className="font-bold text-slate-200 text-sm truncate">{chat.users?.name || 'Anonymous User'}</span>
                       <span className="text-[10px] text-slate-500 whitespace-nowrap">{new Date(chat.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2 italic">"{chat.message}"</p>
                  </button>
                ))}
              </div>
            )}
            {!isLoading && filteredChats.length === 0 && <div className="p-12 text-center text-slate-600 text-sm italic">No recent interactions recorded.</div>}
         </div>
      </aside>

      {/* Detail Viewer */}
      <main className="flex-1 bg-slate-950 relative flex flex-col h-full overflow-hidden">
         <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] pointer-events-none" />
         
         <AnimatePresence mode="wait">
           {selectedChat ? (
             <motion.div 
               key={selectedChat.id}
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="flex-1 flex flex-col p-8 z-10"
             >
                {/* Chat Metadata Header */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl mb-8 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                         <UserCircle className="w-8 h-8 text-emerald-400" />
                      </div>
                      <div>
                         <h2 className="text-xl font-bold text-white">{selectedChat.users?.name || 'Anonymous User'}</h2>
                         <div className="flex gap-4 mt-1 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><Database className="w-3 h-3" /> UserID: {selectedChat.user_id || 'N/A'}</span>
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(selectedChat.created_at).toLocaleString()}</span>
                         </div>
                      </div>
                   </div>
                   <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex items-center gap-2 px-4 shadow-inner">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-black uppercase text-slate-400">Gemini-1.5 AI Response</span>
                   </div>
                </div>

                {/* Conversation Thread */}
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-8 pr-4">
                   {/* Farmer Message */}
                   <div className="flex flex-col items-start max-w-2xl">
                      <div className="flex items-center gap-2 mb-2 text-[10px] font-bold text-slate-500 uppercase ml-2">
                        <User className="w-3 h-3" /> Farmer Question
                      </div>
                      <div className="bg-slate-800 rounded-3xl p-6 text-slate-200 border border-slate-700/50 shadow-lg relative">
                         <div className="absolute -left-2 top-6 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[15px] border-r-slate-800 shadow-none"></div>
                         <p className="text-lg leading-relaxed">{selectedChat.message}</p>
                      </div>
                   </div>

                   {/* AI Bot Message */}
                   <div className="flex flex-col items-end w-full">
                      <div className="flex items-center gap-2 mb-2 text-[10px] font-bold text-emerald-500 uppercase mr-2">
                        System AI Advice <Sparkles className="w-3 h-3" />
                      </div>
                      <div className="bg-emerald-900/20 rounded-3xl p-6 text-slate-300 border border-emerald-500/20 shadow-xl max-w-2xl relative">
                         <div className="absolute -right-2 top-6 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-l-[15px] border-l-emerald-900/20"></div>
                         <p className="text-base leading-relaxed whitespace-pre-wrap">{selectedChat.response}</p>
                      </div>
                   </div>
                </div>
             </motion.div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-20 text-center text-slate-500">
                 <div className="w-24 h-24 rounded-full bg-slate-900/50 border border-slate-800 border-dashed flex items-center justify-center mb-6">
                    <MessageSquare className="w-10 h-10 text-slate-700" />
                 </div>
                 <h2 className="text-xl font-bold text-slate-400 mb-2">Select an Interaction</h2>
                 <p className="max-w-xs text-sm">Review full conversation threads between farmers and the Krishi Sakha AI context engine.</p>
             </div>
           )}
         </AnimatePresence>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(16, 185, 129, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(16, 185, 129, 0.8); }
      `}} />

    </div>
  );
}
