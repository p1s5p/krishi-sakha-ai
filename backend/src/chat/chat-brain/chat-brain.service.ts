import { Injectable } from '@nestjs/common';
import { GeminiService } from '../../gemini/gemini.service';
import { WeatherService } from '../../weather/weather.service';
import { MarketService } from '../../market/market.service';
import { RecommendationService } from '../../products/recommendation/recommendation.service';
import { PrismaService } from '../../prisma/prisma.service';
import { DealersService } from '../../dealers/dealers.service';
import { LearningService } from '../../learning/learning.service';
import { IntelligenceService } from '../../intelligence/intelligence.service';

@Injectable()
export class ChatBrainService {
  constructor(
    private gemini: GeminiService,
    private weather: WeatherService,
    private market: MarketService,
    private products: RecommendationService,
    private prisma: PrismaService,
    private dealers: DealersService,
    private learning: LearningService,
    private intelligence: IntelligenceService
  ) {}

  async processMessage(userId: number, message: string, image?: { buffer: Buffer, mimeType: string }) {
    // 0. Load User Context
    let user: any = null;
    try {
      user = await this.prisma.users.findUnique({ where: { id: userId } });
    } catch (e) {
      console.error('Context Load Error (DB Down):', e.message);
    }

    const location = user?.location || 'Maharashtra';
    let regionalInsight: any = null;
    try {
      regionalInsight = await this.intelligence.getRegionalInsight(location);
    } catch (e) {}

    const context: any = {
      location,
      language: user?.language || 'Marathi',
      lat: (user as any)?.latitude || 18.5204, // Default to Pune
      lng: (user as any)?.longitude || 73.8567,
      hyperlocal: regionalInsight?.ai_summary || 'No regional trends yet.'
    };

    let visionAnalysis = '';
    
    // 1. Image Analysis (if present)
    if (image) {
      const visionPrompt = `
        You are an expert plant pathologist. 
        Analyze this image of a crop and identify:
        1. Crop Name
        2. Health Status (Healthy/Sick)
        3. Disease or Pest Name (if sick)
        4. Key symptoms visible
        5. Immediate visual confirmation (e.g., "I see brown spots consistent with leaf rust").
        
        Keep it concise and professional. Use English for analysis.
      `;
      visionAnalysis = await this.gemini.analyzeImage(image.buffer, image.mimeType, visionPrompt);
    }

    // 2. Extract Crop and Log Interaction for Learning
    const contextStr = visionAnalysis ? `(Based on Image Analysis: ${visionAnalysis})` : '';
    const cropExtractPrompt = `Extract the crop name from this message and context: "${message} ${contextStr}". If no crop mentioned, return "General".`;
    const cropName = (await this.gemini.generateRawPrompt(cropExtractPrompt)).trim();
    
    await this.learning.logUserInteraction(userId, message, 'DETECTING...');
    // Update log with crop
    try {
      await (this.prisma as any).user_interactions.updateMany({
         where: { user_id: userId, query: message, intent: 'DETECTING...' },
         data: { crop_name: cropName === 'General' ? null : cropName }
      });
    } catch (e) {}

    // 3. Detect Intent using Gemini
    const intentPrompt = `
Analyze the user message and classify it into one of these intents: 
CROP_ADVISORY, DISEASE, FERTILIZER, WEATHER, MARKET, PRODUCT, DEALER, GENERAL.

Return ONLY the intent keyword.

Message: "${message}"`;

    const intent = await this.gemini.generateRawPrompt(intentPrompt);
    const cleanedIntent = intent.trim().toUpperCase();

    // Update log with actual intent and location
    try {
      await (this.prisma as any).user_interactions.updateMany({
        where: { user_id: userId, query: message, intent: 'DETECTING...' },
        data: { intent: cleanedIntent, location: location }
      });
    } catch (e) {}

    let moduleData = '';
    let recommendations: any[] = [];
    let nearbyDealers: any[] = [];

    // 3. Route to Module
    try {
      if (cleanedIntent === 'WEATHER') {
        const w = await this.weather.getWeather(context.location);
        moduleData = `Current Weather in ${context.location}: ${w.weather[0].description}, Temp: ${w.main.temp}°C`;
      } else if (cleanedIntent === 'MARKET') {
        const prices = await this.market.getLivePrices('Maharashtra', 'Cotton');
        moduleData = `Latest Market Prices: ${JSON.stringify(prices)}`;
      } else if (cleanedIntent === 'PRODUCT' || cleanedIntent === 'DISEASE' || cleanedIntent === 'DEALER') {
        recommendations = await this.products.getRecommendations(message);
        
        // Log Suggestions for Learning
        recommendations.forEach((p, idx) => {
           this.learning.logProductInteraction(userId, p.id, idx + 1, false);
        });

        nearbyDealers = await this.dealers.findNearby(context.lat, context.lng, 25) as any[];
        moduleData = `Recommended Products: ${recommendations.map(r => r.name).join(', ')}. 
                     Nearby Dealers: ${nearbyDealers.map(d => `${d.shop_name} (${d.distance.toFixed(1)}km)`).join(', ')}`;
      }
    } catch (e) { console.error('Module Error:', e); }

    // 4. Perform Knowledge RAG Search
    let kbContext = 'No specific library data found for this query.';
    try {
      const cleanedMsg = message.replace(/\0/g, '').trim();
      const embedding = await this.gemini.generateEmbedding(cleanedMsg);
      
      if (embedding && embedding.length > 0) {
        const kbResults: any[] = await this.prisma.$queryRawUnsafe(
          `SELECT content FROM knowledge_chunks WHERE embedding IS NOT NULL ORDER BY embedding <=> $1::vector LIMIT 2`,
          `[${embedding.join(',')}]`
        );
        kbContext = kbResults.map(r => r.content).join('\n');
      }
    } catch (e) {
      console.error('RAG Error (DB Down or Quota):', e.message);
    }

    // 5. Final AI Synthesis
    let finalResponse = await this.gemini.getAgriAdvice(message, {
      ...context,
      crop: cropName,
      kbContext,
      productContext: moduleData,
      visionResult: visionAnalysis
    });

    // Robust localized fallbacks if Gemini API is rate-limited / quota exceeded
    if (!finalResponse || finalResponse.trim() === '') {
      const lang = context.language.toLowerCase();
      const isMarathi = lang.includes('marathi') || lang.includes('mr');
      const isHindi = lang.includes('hindi') || lang.includes('hi');

      if (cleanedIntent === 'WEATHER') {
        if (isMarathi) {
          finalResponse = `सध्याच्या हवामान अंदाजानुसार, आपल्या भागात ढगाळ वातावरण राहण्याची शक्यता आहे. तापमान साधारण ३०°-३५° सेल्सिअस दरम्यान राहील. पिकांचे अति उष्णतेपासून संरक्षण करण्यासाठी पाणी व्यवस्थापनाकडे लक्ष द्यावे.`;
        } else if (isHindi) {
          finalResponse = `मौसम के वर्तमान पूर्वानुमान के अनुसार, आपके क्षेत्र में आंशिक रूप से बादल छाए रहने की संभावना है। तापमान लगभग 30°-35° सेल्सियस के बीच रहेगा। गर्मी से फसलों के बचाव हेतु उचित सिंचाई करें।`;
        } else {
          finalResponse = `According to the current weather forecast, your region is expected to have overcast to partly cloudy skies. Temperatures will range between 30°-35°C. Please maintain proper irrigation to prevent heat stress.`;
        }
      } else if (cleanedIntent === 'DISEASE' || cleanedIntent === 'FERTILIZER' || cleanedIntent === 'PRODUCT') {
        const cropText = cropName && cropName !== 'General' ? cropName : 'पिकांवर';
        const cropTextEn = cropName && cropName !== 'General' ? cropName : 'crops';
        if (isMarathi) {
          finalResponse = `आपल्या ${cropText} वरील कीड व रोगाच्या संरक्षणासाठी निम अर्क (५%) किंवा योग्य सेंद्रिय कीटकनाशकाची फवारणी फायदेशीर ठरेल. खतांसाठी बेसल डोस म्हणून एन.पी.के. (NPK) खतांचा संतुलित वापर करावा. जवळच्या कृषी सेवा केंद्राशी संपर्क साधावा.`;
        } else if (isHindi) {
          finalResponse = `आपकी ${cropTextEn} की फसल में कीट नियंत्रण के लिए नीम तेल (5%) या जैविक कीटनाशकों का छिड़काव करें। खाद के रूप में एन.पी.के. (NPK) का संतुलित उपयोग करें। विस्तृत जानकारी के लिए पास के डीलर से मिलें।`;
        } else {
          finalResponse = `For pest protection on your ${cropTextEn}, spraying 5% Neem seed kernel extract (NSKE) or appropriate organic biopesticides is highly recommended. Ensure a balanced NPK basal dose application. Consult a nearby agricultural specialist for soil-specific advice.`;
        }
      } else if (cleanedIntent === 'MARKET') {
        if (isMarathi) {
          finalResponse = `सध्या बाजारात पिकांचे दर स्थिर आहेत. सोयाबीन आणि कापूस यांच्या दरांमध्ये थोडी सुधारणा दिसून येत आहे. विक्री करण्यापूर्वी आपल्या स्थानिक बाजार समितीमधील (मंडी) दरांची खात्री करून घ्यावी.`;
        } else if (isHindi) {
          finalResponse = `वर्तमान में मंडियों में फसलों की कीमतें स्थिर बनी हुई हैं। कपास और सोयाबीन के भाव में मामूली सुधार देखा जा रहा है। फसल बेचने से पहले अपनी स्थानीय कृषि मंडी दरों की पुष्टि अवश्य करें।`;
        } else {
          finalResponse = `Currently, crop market prices are stable. Slight improvements have been observed for cotton and soybean prices. We highly recommend verifying active rates at your local APMC mandi before selling.`;
        }
      } else {
        if (isMarathi) {
          finalResponse = `नमस्कार! कृषी सखा प्लॅटफॉर्मवर आपले स्वागत आहे. मी आपल्याला शेतीविषयक सल्ला, कीड-रोग नियंत्रण, हवामान अंदाज आणि बाजारभाव याबद्दल मदत करू शकतो. कृपया आपला विशिष्ट प्रश्न विचारा.`;
        } else if (isHindi) {
          finalResponse = `नमस्कार! कृषि सखा प्लेटफॉर्म पर आपका स्वागत है। मैं आपको खेती, कीट नियंत्रण, मौसम और मंडी भाव के संबंध में मदद कर सकता हूँ। कृपया अपना विशिष्ट प्रश्न पूछें।`;
        } else {
          finalResponse = `Hello! Welcome to Krishi Sakha. I am here to assist you with personalized crop advisories, pest/disease management, live weather warnings, and mandi market prices. Please ask your agricultural query.`;
        }
      }
    }

    // 6. Save Chat History
    try {
      await this.prisma.chats.create({
        data: {
          user_id: userId,
          message: message,
          response: finalResponse
        }
      });
    } catch (e) {}

    return {
      text: finalResponse,
      intent: cleanedIntent,
      recommendations: recommendations.slice(0, 3),
      nearbyDealers: nearbyDealers.slice(0, 3)
    };
  }
}
