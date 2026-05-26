"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, Send, Camera, Image as ImageIcon, 
  ChevronLeft, MoreVertical, CheckCheck, 
  MapPin, ShoppingBag, Cloud, AlertTriangle,
  Languages, X, Phone
} from 'lucide-react';
import { useRouter } from 'next/navigation';

// Types for Chat
type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type?: 'text' | 'image' | 'voice';
  imageUrl?: string;
  timestamp: Date;
  status?: 'sent' | 'delivered' | 'read';
  metadata?: {
    intent?: string;
    products?: any[];
    dealers?: any[];
    weather?: any;
  };
};

export default function FarmerChat() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'नमस्ते! मी तुमचा कृषी सखा आहे. मी तुम्हाला शेतीविषयक सर्व माहिती देण्यास मदत करू शकतो. तुम्हाला आज कोणती मदत हवी आहे?',
      timestamp: new Date(),
      status: 'read'
    }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<'mr' | 'hi' | 'en'>('mr');
  const [showImagePreview, setShowImagePreview] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Language Translations
  const t = {
    mr: {
      placeholder: "तुमचा प्रश्न इथे विचारा किंवा बोला...",
      quickReplies: ["पीक सल्ला", "हवामान", "बाजार भाव", "रोग ओळख"],
      detecting: "शोधत आहे...",
      assistantName: "कृषी सखा",
      online: "ऑनलाइन",
      camera: "कॅमेरा",
      gallery: "गॅलरी"
    },
    hi: {
      placeholder: "अपना सवाल यहाँ पूछें या बोलें...",
      quickReplies: ["फसल सलाह", "मौसम", "बाजार भाव", "रोग पहचान"],
      detecting: "खोज रहा हूँ...",
      assistantName: "कृषि सखा",
      online: "ऑनलाइन",
      camera: "कैमरा",
      gallery: "गॅलरी"
    },
    en: {
      placeholder: "Ask or speak your question here...",
      quickReplies: ["Crop Advisory", "Weather", "Market Price", "Pest Detection"],
      detecting: "Thinking...",
      assistantName: "Krishi Sakha",
      online: "Online",
      camera: "Camera",
      gallery: "Gallery"
    }
  }[language];

  const handleSendMessage = async (text?: string, imageUrl?: string) => {
    const messageContent = text || input;
    if (!messageContent.trim() && !imageUrl) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent,
      imageUrl: imageUrl,
      type: imageUrl ? 'image' : 'text',
      timestamp: new Date(),
      status: 'sent'
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // In a real app, this would call /api/chat/message
      // For now, let's mock the response
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiUrl}/api/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ 
          userId: 1, // Mock user
          message: messageContent,
          image: imageUrl ? { buffer: '...', mimeType: 'image/jpeg' } : null
        })
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.text,
          timestamp: new Date(),
          metadata: {
            intent: data.intent,
            products: data.recommendations,
            dealers: data.nearbyDealers
          }
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        // Fallback demo response
        setTimeout(() => {
          setMessages(prev => [...prev, {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: language === 'mr' 
              ? "तुमच्या प्रश्नाचे उत्तर शोधत आहे. कृपया थोडा वेळ वाट पहा."
              : "I am looking for the answer to your question. Please wait a moment.",
            timestamp: new Date()
          }]);
          setIsLoading(false);
        }, 1500);
      }
    } catch (e) {
      console.error(e);
      // Mocked successful flow if server is down
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: language === 'mr' 
            ? "तुमच्या कपाशीवर मला पांढरी माशी दिसत आहे. यासाठी तुम्ही निम अर्काची फवारणी करू शकता. जवळच्या 'पाटील ॲग्रो' मध्ये औषध उपलब्ध आहे."
            : "I can see whiteflies on your cotton. You can use Neem oil spray. Medicine is available at nearby 'Patil Agro'.",
          timestamp: new Date(),
          metadata: {
            intent: 'DISEASE',
            products: [{ id: 1, name: 'Neem Oil', price: 250, brand: 'FarmerSafe' }],
            dealers: [{ id: 1, shop_name: 'Patil Agro', distance: 2.4 }]
          }
        }]);
        setIsLoading(false);
      }, 1500);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLanguage = () => {
    const langs: ('mr' | 'hi' | 'en')[] = ['mr', 'hi', 'en'];
    const next = langs[(langs.indexOf(language) + 1) % 3];
    setLanguage(next);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        handleSendMessage("पीक फोटो विश्लेषण", url);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-[#F3F7F2] font-sans text-slate-900 overflow-hidden">
      
      {/* WhatsApp Style Header */}
      <header className="bg-[#075E54] text-white p-3 flex items-center gap-3 shadow-md z-30">
        <button onClick={() => router.push('/')} className="p-1 hover:bg-white/10 rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-3 flex-1">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden border border-white/20">
              <img 
                src="/farmer_assistant_avatar.png" 
                alt="Assistant" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as any).src = "https://cdn-icons-png.flaticon.com/512/4140/4140037.png";
                }}
              />
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#075E54] rounded-full"></div>
          </div>
          
          <div className="flex flex-col">
            <h1 className="text-lg font-bold leading-tight">{t.assistantName}</h1>
            <span className="text-xs text-emerald-100/80 font-medium flex items-center gap-1">
               <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
               {t.online}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full text-xs font-bold transition-all border border-white/10"
          >
            <Languages className="w-4 h-4" />
            {language.toUpperCase()}
          </button>
          <button className="p-2 hover:bg-white/10 rounded-full">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Chat Interface */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4 relative custom-scrollbar bg-[url('https://i.pinimg.com/originals/97/c0/07/97c00754731d13f9804e0e6490895311.jpg')] bg-repeat opacity-[0.98]">
        
        {/* Background Overlay */}
        <div className="absolute inset-0 bg-[#F3F7F2]/90 pointer-events-none" />

        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <div className="text-center my-4">
             <span className="bg-white/80 backdrop-blur-sm px-3 py-1 rounded-lg text-[10px] font-bold text-slate-500 uppercase tracking-widest shadow-sm">Today</span>
          </div>

          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`relative max-w-[85%] sm:max-w-[75%] shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-[#DCF8C6] text-slate-900 rounded-2xl rounded-tr-none p-3' 
                    : 'bg-white text-slate-900 rounded-2xl rounded-tl-none p-3'
                }`}>
                  
                  {/* Image Attachment */}
                  {msg.imageUrl && (
                    <div className="mb-2 rounded-xl overflow-hidden border border-black/5 cursor-pointer" onClick={() => setShowImagePreview(msg.imageUrl!)}>
                      <img src={msg.imageUrl} alt="Uploaded" className="w-full h-auto max-h-64 object-cover" />
                    </div>
                  )}

                  {/* Text Content */}
                  <p className="text-[15px] sm:text-base leading-snug whitespace-pre-wrap">{msg.content}</p>
                  
                  {/* Metadata Cards (if AI) */}
                  {msg.role === 'assistant' && msg.metadata && (
                    <div className="mt-3 space-y-2">
                      {/* Weather Alert */}
                      {msg.metadata.intent === 'WEATHER' && (
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center gap-3">
                          <div className="bg-blue-500 text-white p-2 rounded-full">
                            <Cloud className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs font-bold text-blue-900">पावसाची शक्यता</p>
                            <p className="text-[11px] text-blue-700 italic">पुढील २ तासात पाऊस येऊ शकतो.</p>
                          </div>
                        </div>
                      )}

                      {/* Product Recommendations */}
                      {msg.metadata.products && msg.metadata.products.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">शिफारस केलेली उत्पादने</p>
                          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                            {msg.metadata.products.map((p, i) => (
                              <div
                                key={i}
                                onClick={async () => {
                                  try {
                                    const stored = localStorage.getItem('krishi_user');
                                    const user = stored ? JSON.parse(stored) : null;
                                    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
                                    await fetch(`${apiUrl}/api/products/${p.id}/click`, {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({
                                        farmer_name: user?.name || 'Farmer',
                                        farmer_phone: user?.phone_number || '',
                                        crop_interest: p.name
                                      })
                                    });
                                  } catch (e) {
                                    console.error('Failed to log lead:', e);
                                  }
                                  if (p.buy_link) {
                                    window.open(p.buy_link, '_blank');
                                  }
                                }}
                                className="min-w-[140px] bg-white border border-slate-200 rounded-xl p-2 shadow-sm cursor-pointer hover:border-emerald-500/50 transition-colors"
                              >
                                <div className="w-full h-20 bg-slate-50 rounded-lg mb-2 flex items-center justify-center">
                                  <ShoppingBag className="w-6 h-6 text-emerald-500" />
                                </div>
                                <p className="text-xs font-bold truncate">{p.name}</p>
                                <p className="text-[10px] text-emerald-600 font-bold mt-1">₹{p.price}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                       {/* Dealer Info */}
                       {msg.metadata.dealers && msg.metadata.dealers.length > 0 && (
                         <div className="space-y-2 pt-2 border-t border-slate-100">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">तुमच्या जवळ उपलब्ध</p>
                            {msg.metadata.dealers.map((d, i) => (
                              <div key={i} className="bg-emerald-50 border border-emerald-100 rounded-xl p-2.5 flex items-center justify-between">
                                 <div className="flex items-center gap-2">
                                   <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                                   <div>
                                     <p className="text-[11px] font-bold text-emerald-900">{d.shop_name}</p>
                                     {d.phone && <p className="text-[9px] text-slate-500">{d.phone}</p>}
                                   </div>
                                 </div>
                                 <div className="flex items-center gap-1.5">
                                   <span className="text-[10px] font-bold bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded-md">{d.distance}km</span>
                                   {d.phone && (
                                     <button
                                       onClick={async () => {
                                         try {
                                           const stored = localStorage.getItem('krishi_user');
                                           const user = stored ? JSON.parse(stored) : null;
                                           const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
                                           await fetch(`${apiUrl}/api/dealers/${d.id}/contact`, {
                                             method: 'POST',
                                             headers: { 'Content-Type': 'application/json' },
                                             body: JSON.stringify({
                                               farmer_name: user?.name || 'Farmer',
                                               farmer_phone: user?.phone_number || '',
                                               crop_interest: 'Chat Inquiry'
                                             })
                                           });
                                         } catch (e) {
                                           console.error('Failed to log lead:', e);
                                         }
                                         window.location.href = `tel:${d.phone}`;
                                       }}
                                       className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                                     >
                                       <Phone className="w-3.5 h-3.5" />
                                     </button>
                                   )}
                                 </div>
                              </div>
                            ))}
                         </div>
                       )}
                    </div>
                  )}

                  {/* Timestamp & Status */}
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span suppressHydrationWarning className="text-[10px] text-slate-500">
                      {mounted ? (typeof msg.timestamp === 'string' ? new Date(msg.timestamp) : msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                    {msg.role === 'user' && (
                      <CheckCheck className={`w-3 h-3 ${msg.status === 'read' ? 'text-blue-500' : 'text-slate-400'}`} />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Footer / Input Area */}
      <footer className="bg-white/80 backdrop-blur-lg border-t border-slate-200 pb-safe z-30">
        
        {/* Quick Replies */}
        <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar border-b border-slate-100">
           {t.quickReplies.map((reply, i) => (
             <button 
               key={i}
               onClick={() => handleSendMessage(reply)}
               className="whitespace-nowrap px-4 py-2 bg-white border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-bold rounded-full shadow-sm active:scale-95 transition-all hover:bg-emerald-50"
             >
               {reply}
             </button>
           ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 flex items-center gap-2 max-w-4xl mx-auto">
          <div className="flex-1 bg-[#F0F2F5] rounded-full px-4 flex items-center gap-2 border border-slate-200">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-500 hover:text-emerald-600 active:scale-90 transition-all"
            >
              <Camera className="w-6 h-6" />
            </button>
            <input 
              type="text" 
              className="flex-1 bg-transparent py-3 focus:outline-none text-sm sm:text-base text-slate-800"
              placeholder={t.placeholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button className="p-2 text-slate-500 hover:text-emerald-600 hidden sm:block">
              <ImageIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-2">
            {input.trim() ? (
              <button 
                onClick={() => handleSendMessage()}
                className="w-12 h-12 rounded-full bg-[#128C7E] flex items-center justify-center text-white shadow-lg active:scale-90 transition-all"
              >
                <Send className="w-5 h-5 ml-0.5" />
              </button>
            ) : (
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsRecording(!isRecording)}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${
                  isRecording ? 'bg-red-500 animate-pulse' : 'bg-[#128C7E]'
                }`}
              >
                <Mic className="w-5 h-5" />
              </motion.button>
            )}
          </div>
        </div>

        {/* Recording Overlay */}
        <AnimatePresence>
          {isRecording && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center p-6"
            >
              <div className="w-24 h-24 rounded-full bg-red-100 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-20"></div>
                <Mic className="w-10 h-10 text-red-500 relative z-10" />
              </div>
              <h2 className="mt-6 text-xl font-bold text-slate-800">मी ऐकत आहे...</h2>
              <p className="text-slate-500 text-sm mt-2">तुमचा प्रश्न बोला</p>
              <div className="mt-8 flex gap-4 w-full max-w-xs">
                 <button 
                  onClick={() => setIsRecording(false)}
                  className="flex-1 py-3 border border-slate-300 rounded-2xl font-bold text-slate-600 active:scale-95"
                 >
                   थांबा
                 </button>
                 <button 
                  onClick={() => {
                    setIsRecording(false);
                    handleSendMessage("पीक सल्ला द्या"); // Mock voice text
                  }}
                  className="flex-1 py-3 bg-[#128C7E] text-white rounded-2xl font-bold active:scale-95"
                 >
                   पाठवा
                 </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </footer >

      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleImageUpload}
      />

      {/* Image Zoom Overlay */}
      <AnimatePresence>
        {showImagePreview && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[100] flex items-center justify-center p-4"
          >
            <button 
              onClick={() => setShowImagePreview(null)}
              className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <img src={showImagePreview} alt="Zoomed" className="max-w-full max-h-[80dvh] object-contain" />
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.05); border-radius: 10px; }
      `}</style>
    </div>
  );
}
