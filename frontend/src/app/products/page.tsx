"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Search, Filter, MapPin, Star, ChevronRight, Sprout, Bug, FlaskConical, ExternalLink, Phone } from 'lucide-react';
import Link from 'next/link';

export default function ConsumerMarketplace() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/products');
      if (res.ok) setProducts(await res.json());
    } catch (e) {
      console.error(e);
      // Fallback
      setProducts([
        { id: 1, name: "Premium Urea", category: "fertilizer", brand: "IFFCO", price: 242.50, description: "Hgh quality nitrogen source for all crops.", location: "Maharashtra" },
        { id: 2, name: "Bt Cotton Seeds", category: "seed", brand: "Nuziveedu", price: 850.00, description: "Bollworm resistant hybrid cotton seeds.", location: "Punjab" },
        { id: 3, name: "Bio-Pesticide", category: "pesticide", brand: "Multiplex", price: 420.00, description: "Organic pest control solution for vegetables.", location: "Karnataka" }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    (activeCategory === 'all' || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.brand?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      
      {/* Search & Hero */}
      <div className="bg-emerald-600 pt-12 pb-20 px-8 relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute -top-20 -left-20 w-80 h-80 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-400 rounded-full blur-[100px]" />
         </div>

         <div className="max-w-4xl mx-auto relative z-10 text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight"
            >
              Agricultural Marketplace
            </motion.h1>
            <p className="text-emerald-50 mb-10 text-lg font-medium opacity-90">Find the best seeds, fertilizers, and tools verified by Krishi Sakha.</p>
            
            <div className="relative max-w-2xl mx-auto group">
               <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
               <input 
                 type="text" 
                 placeholder="Search products by crop, brand, or name..."
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
                 className="w-full bg-white rounded-2xl py-5 pl-14 pr-6 shadow-2xl outline-none focus:ring-4 focus:ring-emerald-400/30 transition-all text-slate-800 font-medium"
               />
            </div>
         </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 -mt-8 relative z-20 pb-20">
         
         {/* Categories Sidebar/Row */}
         <div className="flex gap-4 mb-10 overflow-x-auto pb-4 no-scrollbar">
            <CategoryTab active={activeCategory === 'all'} onClick={() => setActiveCategory('all')} label="All Items" icon={<ShoppingBag />} />
            <CategoryTab active={activeCategory === 'seed'} onClick={() => setActiveCategory('seed')} label="Seeds" icon={<Sprout />} />
            <CategoryTab active={activeCategory === 'fertilizer'} onClick={() => setActiveCategory('fertilizer')} label="Fertilizer" icon={<FlaskConical />} />
            <CategoryTab active={activeCategory === 'pesticide'} onClick={() => setActiveCategory('pesticide')} label="Pesticides" icon={<Bug />} />
         </div>

         {isLoading ? (
            <div className="flex flex-col items-center justify-center p-20">
               <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
               <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Catalog...</span>
            </div>
         ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
             {filteredProducts.map((p) => (
               <motion.div 
                 key={p.id}
                 whileHover={{ y: -8 }}
                 className="bg-white rounded-[2rem] overflow-hidden shadow-xl shadow-slate-200 border border-slate-100 flex flex-col h-full group"
               >
                 <div className="h-48 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                    {p.image_url ? (
                       <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    ) : (
                       <div className="text-emerald-600/20">
                          {p.category === 'seed' && <Sprout className="w-24 h-24" />}
                          {p.category === 'fertilizer' && <FlaskConical className="w-24 h-24" />}
                          {p.category === 'pesticide' && <Bug className="w-24 h-24" />}
                          {!['seed','fertilizer','pesticide'].includes(p.category) && <ShoppingBag className="w-24 h-24" />}
                       </div>
                    )}
                    <div className="absolute top-4 left-4 z-10">
                       <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-black uppercase text-emerald-700 tracking-widest shadow-sm">
                         {p.category}
                       </span>
                    </div>
                 </div>

                 <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2 uppercase tracking-tighter">
                       <span className="text-[10px] font-bold text-slate-400">{p.brand || 'Premium Quality'}</span>
                       <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          <span className="text-[10px] font-bold">4.8</span>
                       </div>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-1 line-clamp-1 group-hover:text-emerald-700 transition-colors uppercase italic tracking-tight">{p.name}</h3>
                    {p.short_description && (
                       <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3">{p.short_description}</p>
                    )}
                    
                    <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed mb-6">
                       {p.description}
                    </p>

                    <div className="flex items-center gap-2 mb-6">
                       <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">{p.location || 'Pan India Availability'}</span>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-50">
                       <div className="text-xl font-black text-slate-900">₹{p.price || 'N/A'}</div>
                       <div className="flex gap-2">
                          <button className="p-2 bg-slate-100 rounded-full hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 transition-all border border-transparent hover:border-emerald-100">
                             <Phone className="w-4 h-4" />
                          </button>
                          {p.buy_link ? (
                            <a 
                              href={p.buy_link} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-lg shadow-emerald-600/10 transition-all active:scale-95"
                            >
                               Buy <ChevronRight className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <button className="flex items-center gap-2 bg-slate-200 text-slate-500 font-bold px-4 py-2 rounded-xl text-xs cursor-not-allowed">
                               Out of Stock
                            </button>
                          )}
                       </div>
                    </div>
                 </div>
               </motion.div>
             ))}
           </div>
         )}

         {filteredProducts.length === 0 && !isLoading && (
            <div className="text-center py-20 bg-white rounded-[3rem] shadow-inner border border-dashed border-slate-300">
               <ShoppingBag className="w-12 h-12 text-slate-200 mx-auto mb-4" />
               <h3 className="text-xl font-bold text-slate-400">No products found</h3>
               <p className="text-slate-400 text-sm mt-1">Try searching for generic terms like wheat, neem, or tools.</p>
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

function CategoryTab({ label, icon, active, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-sm transition-all whitespace-nowrap shadow-lg ${
        active 
          ? 'bg-slate-900 text-white shadow-slate-400/20' 
          : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'
      }`}
    >
      {React.cloneElement(icon, { className: `w-4 h-4 ${active ? 'text-emerald-400' : 'text-slate-400'}` })}
      <span className="uppercase tracking-[0.1em]">{label}</span>
      {active && <div className="ml-2 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
    </button>
  );
}
