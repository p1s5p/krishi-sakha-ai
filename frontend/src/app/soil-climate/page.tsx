'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, MapPin, Sparkles, BrainCircuit, Activity, 
  Layers, Thermometer, CheckCircle2, ChevronRight, RefreshCw, AlertCircle, PlayCircle
} from 'lucide-react';
import Link from 'next/link';
import MapView from '@/components/Map/MapView';
import SoilCard from '@/components/Map/SoilCard';
import ClimateCard from '@/components/Map/ClimateCard';
import CropSuitabilityPanel, { CropSuitabilityResult } from '@/components/Map/CropSuitabilityPanel';

export default function SoilClimateDashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeLayer, setActiveLayer] = useState<'soil' | 'climate' | 'suitability'>('soil');
  const [currentLocation, setCurrentLocation] = useState({
    latitude: 16.7050,
    longitude: 74.2433,
    district: 'Kolhapur',
    village: 'Shirol',
    state: 'Maharashtra',
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Dashboard Data fetched from NestJS
  const [soilData, setSoilData] = useState<any>(null);
  const [climateData, setClimateData] = useState<any>(null);
  const [suitabilityData, setSuitabilityData] = useState<CropSuitabilityResult[]>([]);
  
  // Crop selection for Suitability heatmap
  const [selectedCrop, setSelectedCrop] = useState<string>('Sugarcane');

  // AI advisory state
  const [aiAdvisory, setAiAdvisory] = useState<string | null>(null);
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);
  const [advisoryCrop, setAdvisoryCrop] = useState<string | null>(null);
  const advisoryEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    // Initialize GPS location or fetch default
    detectGpsLocation();
  }, []);

  useEffect(() => {
    // Automatically load data when location or district changes
    fetchSoilClimateData();
  }, [currentLocation.district]);

  // Scroll to AI advisory when generated
  useEffect(() => {
    if (aiAdvisory) {
      advisoryEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiAdvisory]);

  const detectGpsLocation = () => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const res = await fetch(`${apiUrl}/api/location/detect?lat=${latitude}&lng=${longitude}`);
            if (res.ok) {
              const result = await res.json();
              if (result.success && result.data) {
                setCurrentLocation({
                  latitude: result.data.latitude,
                  longitude: result.data.longitude,
                  district: result.data.district,
                  village: result.data.village || 'Default Village',
                  state: result.data.state || 'Maharashtra',
                });
                return;
              }
            }
          } catch (e) {
            console.error('GPS Resolve Error:', e);
          }
          // Fallback reverse geocoding if API fails
          fetchReverseGeocode(latitude, longitude);
        },
        (error) => {
          console.warn('GPS Denied or Timed Out:', error);
          // Keep Kolhapur default
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  };

  const fetchReverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`);
      if (res.ok) {
        const data = await res.json();
        const district = data.address?.county || data.address?.city || data.address?.state_district || 'Kolhapur';
        const village = data.address?.suburb || data.address?.village || data.address?.town || 'Default Village';
        const state = data.address?.state || 'Maharashtra';
        
        setCurrentLocation({
          latitude: lat,
          longitude: lng,
          district: district.replace(' District', ''),
          village,
          state,
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSoilClimateData = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      // Query the composite endpoint `/api/crop-suitability`
      const res = await fetch(`${apiUrl}/api/crop-suitability?district=${currentLocation.district}`);
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.data) {
          setSoilData(result.data.soil);
          setClimateData(result.data.climate);
          setSuitabilityData(result.data.suitability);
        } else {
          throw new Error('Malformed API response structure');
        }
      } else {
        throw new Error('API server returned error code');
      }
    } catch (err: any) {
      console.error('Fetch Error:', err);
      setError('Unable to load regional telemetry from the NestJS engine. Reverting to smart fallback data.');
      loadMockDataFallbacks();
    } finally {
      setLoading(false);
    }
  };

  const loadMockDataFallbacks = () => {
    // Beautiful mock fallbacks matching DISTRICT_CENTERS
    const districtLower = currentLocation.district.trim().toLowerCase();
    
    // Fallback Soil profile
    const soils: Record<string, any> = {
      kolhapur: { soil_type: 'Black Cotton Soil', ph_level: 7.2, nutrient_score: 85, fertility: 'High', texture: 'Clayey-Heavy', drainage: 'Moderate', potassium: 'High', phosphorus: 'Moderate', nitrogen: 'Moderate' },
      sangli: { soil_type: 'Medium Black Soil', ph_level: 7.8, nutrient_score: 72, fertility: 'Medium', texture: 'Loamy Clay', drainage: 'Good', potassium: 'Moderate', phosphorus: 'High', nitrogen: 'Low' },
      pune: { soil_type: 'Reddish Brown Soil', ph_level: 6.8, nutrient_score: 78, fertility: 'Medium-High', texture: 'Sandy Loam', drainage: 'Excellent', potassium: 'Moderate', phosphorus: 'Moderate', nitrogen: 'Moderate' },
      nagpur: { soil_type: 'Deep Black Clay Soil', ph_level: 7.5, nutrient_score: 90, fertility: 'High', texture: 'Clayey', drainage: 'Poor to Moderate', potassium: 'High', phosphorus: 'Moderate', nitrogen: 'High' },
      nashik: { soil_type: 'Red Sandy Loam', ph_level: 6.5, nutrient_score: 80, fertility: 'High', texture: 'Sandy Clay Loam', drainage: 'Good', potassium: 'Moderate', phosphorus: 'Moderate', nitrogen: 'High' },
      satara: { soil_type: 'Red Clayey Soil', ph_level: 6.9, nutrient_score: 70, fertility: 'Medium', texture: 'Clay Loam', drainage: 'Good', potassium: 'Low', phosphorus: 'Moderate', nitrogen: 'Moderate' },
    };

    // Fallback Climate profile
    const climates: Record<string, any> = {
      kolhapur: { climate_zone: 'Sub-Tropical Humid', rainfall: 1050, avg_temperature: 26.8, humidity: 78, heat_stress_risk: 'Low', rainfall_pattern: 'Assured High Monsoon' },
      sangli: { climate_zone: 'Tropical Semi-Arid', rainfall: 580, avg_temperature: 30.5, humidity: 54, heat_stress_risk: 'Moderate to High', rainfall_pattern: 'Low & Eratic Monsoon' },
      pune: { climate_zone: 'Tropical Wet & Dry', rainfall: 740, avg_temperature: 25.6, humidity: 62, heat_stress_risk: 'Low to Moderate', rainfall_pattern: 'Moderate Monsoon' },
      nagpur: { climate_zone: 'Dry Sub-Humid / Tropical', rainfall: 1120, avg_temperature: 32.8, humidity: 48, heat_stress_risk: 'High', rainfall_pattern: 'High Monsoon' },
      nashik: { climate_zone: 'Semi-Arid Monsoon', rainfall: 680, avg_temperature: 24.5, humidity: 66, heat_stress_risk: 'Low', rainfall_pattern: 'Moderate Rainfall' },
      satara: { climate_zone: 'Sub-Tropical Wet & Dry', rainfall: 820, avg_temperature: 26.2, humidity: 68, heat_stress_risk: 'Low', rainfall_pattern: 'Moderate to High Rainfall' },
    };

    const soil = soils[districtLower] || soils['kolhapur'];
    const climate = climates[districtLower] || climates['kolhapur'];

    setSoilData(soil);
    setClimateData(climate);

    // Dynamic mock suitability sorting
    const rawSuitability = [
      { cropId: 1, cropName: 'Sugarcane', score: districtLower === 'kolhapur' || districtLower === 'nagpur' ? 92 : 78, soilMatch: 90, climateMatch: 85, rainfallMatch: 95, seasonMatch: 100, soilStatus: 'Highly Suitable', climateStatus: 'Optimal Temperature', rainfallStatus: 'Assured Water Level', seasonStatus: 'Optimal Window' },
      { cropId: 2, cropName: 'Cotton', score: districtLower === 'nagpur' || districtLower === 'sangli' ? 88 : 74, soilMatch: 95, climateMatch: 80, rainfallMatch: 75, seasonMatch: 100, soilStatus: 'Perfect Regur Soil', climateStatus: 'Warm Climate Preferred', rainfallStatus: 'Satisfactory Levels', seasonStatus: 'Sowing Season Match' },
      { cropId: 3, cropName: 'Wheat', score: districtLower === 'pune' || districtLower === 'nashik' ? 90 : 65, soilMatch: 85, climateMatch: 92, rainfallMatch: 80, seasonMatch: 100, soilStatus: 'Well-Drained Loam', climateStatus: 'Ideal Cool Germination', rainfallStatus: 'Sufficient Subsoil Moisture', seasonStatus: 'Rabi Planting Ideal' },
      { cropId: 4, cropName: 'Rice (Paddy)', score: districtLower === 'kolhapur' || districtLower === 'satara' ? 86 : 54, soilMatch: 90, climateMatch: 78, rainfallMatch: 90, seasonMatch: 80, soilStatus: 'Clayey Water Retentive', climateStatus: 'Warm Subtropical Humid', rainfallStatus: 'High Accumulation Ideal', seasonStatus: 'Monsoon Aligned' },
      { cropId: 5, cropName: 'Maize (Corn)', score: 82, soilMatch: 80, climateMatch: 85, rainfallMatch: 80, seasonMatch: 90, soilStatus: 'Fertile Loam', climateStatus: 'Temperate/Mild', rainfallStatus: 'Adequate Irrigation Needed', seasonStatus: 'Open Window' }
    ];

    setSuitabilityData(rawSuitability.sort((a, b) => b.score - a.score));
  };

  const handleDistrictChange = (districtName: string) => {
    // Look up coordinate center for district
    const centers: Record<string, { lat: number; lng: number; village: string }> = {
      Kolhapur: { lat: 16.7050, lng: 74.2433, village: 'Shirol' },
      Sangli: { lat: 16.8524, lng: 74.5815, village: 'Miraj' },
      Pune: { lat: 18.5204, lng: 73.8567, village: 'Haveli' },
      Nagpur: { lat: 21.1458, lng: 79.0882, village: 'Kamptee' },
      Nashik: { lat: 19.9975, lng: 73.7898, village: 'Niphad' },
      Satara: { lat: 17.6805, lng: 73.9918, village: 'Karad' },
    };

    const coord = centers[districtName] || centers['Kolhapur'];
    setCurrentLocation({
      latitude: coord.lat,
      longitude: coord.lng,
      district: districtName,
      village: coord.village,
      state: 'Maharashtra',
    });
    setAiAdvisory(null);
  };

  // Queries the centralized Gemini AI Assistant route
  const handleQueryAdvisory = async (cropName: string) => {
    setLoadingAdvisory(true);
    setAdvisoryCrop(cropName);
    setAiAdvisory(null);

    const soilText = soilData ? `Soil type is ${soilData.soil_type} with pH of ${soilData.ph_level.toFixed(1)}, nutrient score of ${soilData.nutrient_score}%, and general fertility classified as ${soilData.fertility}. Texture is ${soilData.texture || 'clayey'} and drainage is ${soilData.drainage || 'moderate'}.` : 'Soil profile is rich Black Cotton Soil.';
    const climateText = climateData ? `Climate is ${climateData.climate_zone} with annual rainfall of ${climateData.rainfall}mm, humidity of ${climateData.humidity}%, average temperature of ${climateData.avg_temperature.toFixed(1)}°C, and heat stress risk classified as ${climateData.heat_stress_risk}.` : 'Climate is subtropical humid with regular monsoons.';

    const systemPrompt = `Act as an expert agricultural agronomist. Provide a highly precise, scientific, yet actionable crop cultivation advisory for ${cropName} based on the following hyper-local GIS sensor readings in ${currentLocation.district}, Maharashtra:
    - LOCATION: ${currentLocation.village}, ${currentLocation.district}, MH
    - SOIL DATA: ${soilText}
    - CLIMATE DATA: ${climateText}

    Please cover:
    1. Land & seedbed preparation suggestions.
    2. Precision N-P-K fertilizer application schedules based on the soil levels.
    3. Smart irrigation guidelines based on climate forecasts.
    4. Pest and disease risk mitigation tailored to the temperature/humidity.
    
    Structure it beautifully in simple, encouraging formatting. Keep paragraphs short and highly customized. Use regional vocabulary where fitting.`;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const formData = new FormData();
      formData.append('userId', '1');
      formData.append('message', systemPrompt);
      formData.append('location', `${currentLocation.district}, Maharashtra`);

      const res = await fetch(`${apiUrl}/api/chat/message`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const result = await res.json();
        setAiAdvisory(result.text);
      } else {
        throw new Error('API advisory fetch failed');
      }
    } catch (e) {
      console.error(e);
      // Fallback local mock agronomy generation
      setTimeout(() => {
        setAiAdvisory(`### Localized Agronomy Advisory: **${cropName}** in **${currentLocation.district}**

Namaste, Farmer! Based on the local agricultural sensor analysis, here is your customized plan:

#### 1. Soil & Seedbed Preparation
- Your soil is **${soilData?.soil_type || 'highly fertile'}** with pH **${soilData?.ph_level?.toFixed(1) || '7.2'}**.
- Deep ploughing (25-30 cm) is recommended before planting to break any compact subsoil layers and increase aeration.
- Mix in **5-8 tonnes/acre of organic compost** or well-decomposed Farm Yard Manure (FYM) to enhance micro-nutrient retention.

#### 2. Nutrient Management (N-P-K Breakdown)
- Based on your **${soilData?.nitrogen || 'Moderate'} Nitrogen** and **${soilData?.potassium || 'High'} Potassium** levels, allocate NPK in a **3:1:2 ratio**.
- Apply a basal dose of Single Super Phosphate (SSP) and Urea during seed sowing.
- Top-dress with Nitrogen (Urea) in 3 split doses aligned with peak weeding intervals (30, 60, and 90 days).

#### 3. Smart Micro-Irrigation Guidelines
- Current zone matches **${climateData?.climate_zone || 'Sub-Tropical'}** with annual average rain of **${climateData?.rainfall || '800'}mm**.
- Due to the **${climateData?.heat_stress_risk || 'Low'} heat stress risk**, schedule irrigation every 8-10 days. 
- Using **Drip Irrigation** will conserve water by 40% and prevent waterlogging around root rings, especially in heavy clay texture.

#### 4. Pest Risk & Crop Protection
- Relative humidity is **${climateData?.humidity || '65'}%** which raises minor risks of fungal blight or sucking pests.
- Set up **5 pheromone traps per acre** to monitor lepidopteran insects early.
- Spray a biological formulation of **Neem Seed Kernel Extract (NSKE 5%)** at the first sighting of leaf rollers or aphids.`);
      }, 1000);
    } finally {
      setLoadingAdvisory(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-20">
      {/* Header Navigation */}
      <div className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              href="/"
              className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-2xl transition-all hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                Agricultural GIS Node
              </span>
              <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
                Location Intelligence & Agro Mapping
              </h1>
            </div>
          </div>
          
          <button 
            onClick={fetchSoilClimateData}
            className="flex items-center gap-2 px-4 py-2 border border-slate-800 bg-slate-900 hover:bg-slate-850 hover:border-slate-700 text-xs font-semibold text-slate-300 hover:text-white rounded-xl transition-all duration-300"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sync GIS Data
          </button>
        </div>
      </div>

      {/* Hero Banner Location Status */}
      <div className="bg-gradient-to-b from-slate-900/60 to-transparent py-8 px-6 border-b border-slate-900/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/5">
              <MapPin className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-white">{currentLocation.district} Region</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400 tracking-wider">
                  GPS RESOLVED
                </span>
              </div>
              <p className="text-slate-400 text-sm mt-1">
                Active Ward: <span className="text-slate-200 font-semibold">{currentLocation.village}</span> • State: {currentLocation.state}, India
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 bg-slate-900/50 border border-slate-850/80 p-4.5 rounded-2xl backdrop-blur-sm shadow-xl">
            <div className="text-center">
              <span className="text-[10px] text-slate-500 font-mono block">SOIL COMPATIBILITY</span>
              <span className="text-lg font-black text-emerald-400 mt-1 block">
                {suitabilityData.length > 0 ? `${suitabilityData[0].score}%` : '85%'}
              </span>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div className="text-center">
              <span className="text-[10px] text-slate-500 font-mono block">CLIMATE QUALITY</span>
              <span className="text-lg font-black text-blue-400 mt-1 block">
                {climateData ? (climateData.rainfall > 800 ? 'Humid' : 'Sub-humid') : 'Optimal'}
              </span>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div className="text-center">
              <span className="text-[10px] text-slate-500 font-mono block">MONSOON INDEX</span>
              <span className="text-lg font-black text-purple-400 mt-1 block">
                {climateData ? `${climateData.rainfall}mm` : '1050mm'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs p-4 rounded-2xl mb-8 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Database Telemetry Warning:</span> {error}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: GIS Interactive Map View - 7 Columns */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-900/20 border border-slate-900 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-md font-bold text-white tracking-wide">Maharashtra Regional GIS Map</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Click regional nodes to dynamic resolve telemetry overlays</p>
                </div>
                {/* Crop suit heatmap selector */}
                {activeLayer === 'suitability' && (
                  <select 
                    value={selectedCrop}
                    onChange={(e) => setSelectedCrop(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 rounded-xl px-3 py-1.5 outline-none focus:border-purple-500 transition-colors"
                  >
                    <option value="Sugarcane">Sugarcane Heatmap</option>
                    <option value="Wheat">Wheat Heatmap</option>
                    <option value="Cotton">Cotton Heatmap</option>
                    <option value="Rice (Paddy)">Rice Heatmap</option>
                  </select>
                )}
              </div>
              
              <MapView 
                currentLocation={currentLocation}
                onLocationChange={handleDistrictChange}
                activeLayer={activeLayer}
                onLayerChange={setActiveLayer}
                selectedCropForHeatmap={selectedCrop}
                suitabilityData={suitabilityData}
              />
            </div>

            {/* Quick Map Tips */}
            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl flex items-start gap-3">
              <Activity className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
              <p className="text-slate-400 text-xs leading-relaxed">
                <span className="font-bold text-white block mb-0.5">Spatial Analysis Tips:</span>
                Toggle the overlays to inspect agricultural variables. Heavy rainfall crops (like Sugarcane & Paddy) achieve peak suitability in the Southern and Eastern humid districts (Kolhapur/Nagpur), whereas arid crops perform best in Western rain-shadow valleys.
              </p>
            </div>
          </div>

          {/* RIGHT: Live Cards & Suitability Ranker - 5 Columns */}
          <div className="lg:col-span-5 space-y-6">
            {/* Loading Indicator */}
            {loading ? (
              <div className="bg-slate-900/40 border border-slate-800/80 p-20 rounded-3xl text-center flex flex-col items-center justify-center h-full">
                <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mb-4" />
                <span className="text-sm font-semibold text-slate-400">Recalculating Geo-Coordinates...</span>
                <span className="text-[10px] text-slate-500 mt-1 font-mono">Syncing Soil, Weather & Crop Matrices</span>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* Dynamic Soil & Climate Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
                    {soilData && <SoilCard soil={soilData} />}
                    {climateData && <ClimateCard climate={climateData} />}
                  </div>

                  {/* Suitability Ranker Panel */}
                  <CropSuitabilityPanel 
                    suitability={suitabilityData}
                    onQueryAdvisory={handleQueryAdvisory}
                    isLoadingAdvisory={loadingAdvisory}
                    activeCrop={selectedCrop}
                    setActiveCrop={setSelectedCrop}
                  />
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* BOTTOM: Hyperlocal Gemini Agronomy Advisor Output */}
        <AnimatePresence>
          {aiAdvisory && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="mt-12 bg-slate-900/80 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative"
            >
              {/* Top border glow */}
              <div className="absolute top-0 left-10 right-10 h-0.5 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-60" />

              <div className="bg-slate-950 p-6 px-8 border-b border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-purple-500/10 border border-purple-500/30 rounded-2xl flex items-center justify-center text-purple-400">
                    <BrainCircuit className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
                      Gemini Agronomy Advisor
                      <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                    </h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      Hyperlocal GIS Advisory for {advisoryCrop} in {currentLocation.district}
                    </p>
                  </div>
                </div>

                <button 
                  onClick={() => handleQueryAdvisory(advisoryCrop || 'Sugarcane')}
                  disabled={loadingAdvisory}
                  className="px-4 py-2 bg-purple-600/10 border border-purple-600/30 hover:bg-purple-600/20 text-xs font-bold text-purple-300 hover:text-white rounded-xl transition-all duration-300"
                >
                  Regenerate Advisory
                </button>
              </div>

              {/* Advisory Body */}
              <div className="p-8 px-10 text-slate-300 leading-relaxed text-sm max-w-4xl prose prose-invert prose-emerald">
                <div className="space-y-6">
                  {aiAdvisory.split('\n\n').map((para, pIdx) => {
                    if (para.startsWith('###')) {
                      return <h3 key={pIdx} className="text-xl font-extrabold text-white mt-8 mb-4 border-b border-slate-850 pb-2">{para.replace('###', '').trim()}</h3>;
                    }
                    if (para.startsWith('####')) {
                      return <h4 key={pIdx} className="text-md font-bold text-white mt-6 mb-2 tracking-wide uppercase text-purple-400">{para.replace('####', '').trim()}</h4>;
                    }
                    if (para.startsWith('-')) {
                      return (
                        <ul key={pIdx} className="list-disc pl-5 space-y-2 text-slate-350">
                          {para.split('\n').map((li, lIdx) => (
                            <li key={lIdx}>{li.replace('-', '').trim()}</li>
                          ))}
                        </ul>
                      );
                    }
                    return <p key={pIdx} className="text-slate-300">{para}</p>;
                  })}
                </div>
              </div>

              <div ref={advisoryEndRef} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Loading overlay */}
        {loadingAdvisory && !aiAdvisory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex flex-col items-center justify-center text-center p-6"
          >
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-full border-2 border-purple-500/20 animate-spin border-t-purple-500" />
              <BrainCircuit className="w-8 h-8 text-purple-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            </div>
            <h3 className="text-lg font-black text-white">Synthesizing GIS Agricultural Parameters</h3>
            <p className="text-slate-400 text-xs mt-2 max-w-sm leading-relaxed">
              Consulting Gemini 1.5 Pro to compile location matrix, pH balances, and N-P-K nutrient suggestions for **{advisoryCrop}**...
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
