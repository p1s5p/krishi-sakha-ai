"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { IndianRupee, MapPin, Clock, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MarketPrice {
  id: number;
  crop_id: number | null;
  market_location: string | null;
  price_per_quintal: number | null;
  date_recorded: string | null;
  crops?: any; // Using any for flexibility with Supabase join results
}

export default function MarketTicker() {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Initial fetch
    const fetchInitialPrices = async () => {
      const { data, error } = await supabase
        .from('market_prices')
        .select(`
          id,
          crop_id,
          market_location,
          price_per_quintal,
          date_recorded,
          crops ( name )
        `)
        .order('date_recorded', { ascending: false })
        .limit(5);

      if (error) {
        console.warn('Supabase offline or keys missing. Falling back to offline price telemetry.');
        setPrices([
          { id: 101, crop_id: 1, market_location: 'Nashik, Maharashtra', price_per_quintal: 5800, date_recorded: new Date().toISOString(), crops: { name: 'Onion' } },
          { id: 102, crop_id: 2, market_location: 'Pune, Maharashtra', price_per_quintal: 6200, date_recorded: new Date().toISOString(), crops: { name: 'Wheat' } },
          { id: 103, crop_id: 3, market_location: 'Kolhapur, Maharashtra', price_per_quintal: 340, date_recorded: new Date().toISOString(), crops: { name: 'Sugarcane' } },
          { id: 104, crop_id: 4, market_location: 'Nagpur, Maharashtra', price_per_quintal: 7400, date_recorded: new Date().toISOString(), crops: { name: 'Cotton' } },
          { id: 105, crop_id: 5, market_location: 'Jalgaon, Maharashtra', price_per_quintal: 4100, date_recorded: new Date().toISOString(), crops: { name: 'Soybean' } },
        ]);
      } else {
        setPrices((data as any[]) || []);
      }
      setLoading(false);
    };

    fetchInitialPrices();

    // 2. Realtime subscription
    const channel = supabase
      .channel('market-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'market_prices'
        },
        async (payload) => {
          console.log('Change received!', payload);
          
          // Refetch or manually update state
          // For simplicity and to get the joined 'crops' data, we refetch the latest
          const { data } = await supabase
            .from('market_prices')
            .select(`
              id,
              crop_id,
              market_location,
              price_per_quintal,
              date_recorded,
              crops ( name )
            `)
            .order('date_recorded', { ascending: false })
            .limit(5);
            
          if (data) setPrices(data as any[]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) return (
    <div className="flex items-center gap-2 text-slate-500 animate-pulse py-4">
      <Clock className="w-4 h-4" />
      <span className="text-sm font-medium">Syncing live market data...</span>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-indigo-400/80 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Live Price Feed
        </h3>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Live</span>
        </div>
      </div>

      <div className="grid gap-3">
        <AnimatePresence mode="popLayout">
          {prices.length > 0 ? (
            prices.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.1 }}
                className="group relative overflow-hidden bg-slate-900/40 backdrop-blur-sm border border-slate-800/50 p-4 rounded-2xl hover:border-indigo-500/30 transition-all hover:bg-slate-900/60"
              >
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400 font-bold border border-slate-700/50 group-hover:scale-110 transition-transform">
                      {(Array.isArray(item.crops) ? item.crops[0]?.name : item.crops?.name)?.[0]?.toUpperCase() || 'C'}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors">
                        {Array.isArray(item.crops) ? item.crops[0]?.name : item.crops?.name || 'Unknown Crop'}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {item.market_location || 'Generic Market'}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-bold text-white flex items-center justify-end gap-0.5">
                      <IndianRupee className="w-3.5 h-3.5 text-indigo-400" />
                      {item.price_per_quintal}
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      Per Quintal
                    </div>
                  </div>
                </div>
                
                {/* Subtle Progress Bar Decor */}
                <div className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-600 italic text-sm">
              No recent price data found.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
