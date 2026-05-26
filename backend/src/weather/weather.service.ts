import { Injectable, Logger } from '@nestjs/common';
import { GeminiService } from '../gemini/gemini.service';
import { RedisService } from '../common/services/redis.service';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  constructor(
    private gemini: GeminiService,
    private redis: RedisService
  ) {}

  async getWeather(location: string) {
    const cacheKey = `weather:${location.toLowerCase()}`;
    const cachedData = await this.redis.get<any>(cacheKey);
    
    if (cachedData) {
      this.logger.log(`Cache Hit: Weather for ${location}`);
      return cachedData;
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    let data = { main: { temp: 30 }, weather: [{ description: 'Sunny' }] };

    if (apiKey && apiKey !== 'your_openweather_api_key_here') {
      try {
        const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(location)}&limit=1&appid=${apiKey}`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();
        
        if (geoData && geoData.length > 0) {
          const lat = geoData[0].lat;
          const lon = geoData[0].lon;
          const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
          const weatherRes = await fetch(weatherUrl);
          data = await weatherRes.json();
          
          // Cache for 10 minutes
          await this.redis.set(cacheKey, data, 600);
          this.logger.log(`Cache Set: Weather for ${location}`);
        }
      } catch (e) { 
        this.logger.error(`Failed to fetch weather for ${location}:`, e.message);
      }
    }
    return data;
  }

  async getWeatherIntelligence(location: string, cropName?: string) {
    const weather = await this.getWeather(location);
    
    const rawWeatherData = {
      temperature: weather.main?.temp || 28,
      humidity: weather.main?.humidity || 50,
      description: weather.weather?.[0]?.description || 'Clear skies',
      wind: weather.wind?.speed || 10
    };

    const weatherDataStr = JSON.stringify(rawWeatherData);

    const prompt = `
      You are an expert Agricultural Meteorologist.
      A farmer is asking for weather-based agricultural advice.
      Location: ${location}
      Crop: ${cropName || 'General farming'}
      LIVE Weather Context: ${weatherDataStr}

      Provide:
      1. Brief overview of current conditions.
      2. Immediate Irrigation Suggestions.
      3. Pest & Disease Warnings.
      4. An actionable farm task / alert for today.
      Use clear, encouraging language suitable for Indian farmers.
    `;

    const advice = await this.gemini.generateRawPrompt(prompt);
    
    return {
      weather: rawWeatherData,
      advice
    };
  }
}
