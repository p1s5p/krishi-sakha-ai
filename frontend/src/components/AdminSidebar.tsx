"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Users, MessageSquare, Database, Activity, 
  Settings, Layers, TrendingUp, Shield,
  Sprout, Bug, FlaskConical, LogOut, ShoppingBag, MapPin, Brain, Network
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-72 flex-col bg-slate-900 border-r border-slate-800 h-screen sticky top-0">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3 group cursor-default">
        <div className="w-12 h-12 bg-white/5 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex items-center justify-center p-1 group-hover:border-emerald-500/30 transition-colors">
          <img src="/logo.png" alt="Krishi Sakha" className="w-full h-full object-contain" />
        </div>
        <div>
          <h1 className="text-lg font-black text-white tracking-tighter uppercase italic tracking-widest">Krishi Command</h1>
          <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.2em] animate-pulse">Neural Admin Center</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        <SidebarSection label="Platform Core" />
        <SidebarLink icon={<Activity />} label="System Overview" href="/ks-management" active={pathname === '/ks-management'} />
        <SidebarLink icon={<Brain />} label="Behavioral Engine" href="/ks-management/learning" active={pathname === '/ks-management/learning'} />
        <SidebarLink icon={<Users />} label="Farmer Management" href="/ks-management/users" active={pathname === '/ks-management/users'} />
        <SidebarLink icon={<MessageSquare />} label="Interaction Logs" href="/ks-management/chats" active={pathname === '/ks-management/chats'} />
        <SidebarLink icon={<MapPin />} label="Hyperlocal Network" href="/ks-management/dealers" active={pathname === '/ks-management/dealers'} />
        
        <SidebarSection label="Intelligence Base" />
        <SidebarLink icon={<Database />} label="Universal RAG DB" href="/ks-management/knowledge" active={pathname === '/ks-management/knowledge'} />
        <SidebarLink icon={<ShoppingBag />} label="Marketplace Index" href="/ks-management/products" active={pathname === '/ks-management/products'} />
        <SidebarLink icon={<Sprout />} label="Crop Repository" href="/ks-management/crops" active={pathname === '/ks-management/crops'} />
        <SidebarLink icon={<Bug />} label="Disease/Pest Lib" href="/ks-management/diseases" active={pathname === '/ks-management/diseases'} />
        <SidebarLink icon={<FlaskConical />} label="Fertilizer Catalog" href="/ks-management/fertilizers" active={pathname === '/ks-management/fertilizers'} />
        
        <SidebarSection label="Configuration" />
        <SidebarLink icon={<Settings />} label="AI Prompt Engine" href="#" />
        
        <SidebarSection label="Strategic Data" />
        <SidebarLink icon={<Network />} label="Regional Intel" href="/ks-management/intelligence" active={pathname === '/ks-management/intelligence'} />
      </nav>

      <div className="p-4 border-t border-slate-800">
         <button 
           onClick={() => { localStorage.clear(); window.location.href = '/ks-management/login'; }}
           className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20 group"
           suppressHydrationWarning={true}
         >
           <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
           <span className="text-sm font-semibold">Terminate Session</span>
         </button>
      </div>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(51, 65, 85, 0.5); border-radius: 10px; }
      `}</style>
    </aside>
  );
}

function SidebarSection({ label }: { label: string }) {
  return (
    <p className="text-[10px] uppercase font-black text-slate-600 tracking-[0.2em] mb-2 mt-6 px-4">
      {label}
    </p>
  );
}

function SidebarLink({ icon, label, href, active = false }: { icon: React.ReactElement, label: string, href: string, active?: boolean }) {
  return (
    <Link 
      href={href}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 border ${
        active 
          ? 'bg-emerald-500/10 text-emerald-400 font-bold border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.05)]' 
          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border-transparent'
      }`}
    >
      {React.cloneElement(icon, { className: `w-5 h-5 ${active ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors'}` } as any)}
      <span className="text-sm">{label}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />}
    </Link>
  );
}
