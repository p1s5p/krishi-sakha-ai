import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

@Injectable()
export class GeminiService implements OnModuleInit {
  private readonly logger = new Logger(GeminiService.name);
  private genAI: any;

  onModuleInit() {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      this.logger.error('GOOGLE_AI_API_KEY is missing in environment variables');
      return;
    }
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async generateEmbedding(text: string): Promise<number[] | null> {
    if (!this.genAI) return null;
    try {
      const cleanedText = text.replace(/\0/g, '').trim();
      if (!cleanedText) return null;
      const model = this.genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
      let retries = 3;
      let delay = 1000;
      while (retries > 0) {
        try {
          const result = await model.embedContent(cleanedText);
          return result.embedding.values;
        } catch (error: any) {
          if (error?.status === 429 || error?.message?.includes('429')) {
            this.logger.warn(`Gemini Quota Exceeded. Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            retries--;
            delay *= 2;
          } else {
            throw error;
          }
        }
      }
      return null;
    } catch (error) {
      this.logger.error('Error generating embedding:', error);
      return null;
    }
  }

  async generateRawPrompt(prompt: string): Promise<string> {
    if (!this.genAI) {
      this.logger.error('Gemini AI not initialized. Check GOOGLE_AI_API_KEY.');
      return 'I am currently having trouble connecting to my AI brain. Please check the API configuration.';
    }
    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      this.logger.error('Error in generateRawPrompt:', error);
      return '';
    }
  }

  async getAgriAdvice(message: string, context: any): Promise<string> {
    const prompt = `
      You are Krishi Sakha, a smart agricultural AI.
      User Location: ${context.location}
      User Language: ${context.language}
      Current Crop: ${context.crop || 'Unknown'}
      Hyperlocal Trends: ${context.hyperlocal}
      Library Data: ${context.kbContext}
      Market/Product Data: ${context.productContext}
      Visual Analysis: ${context.visionResult || 'None'}

      User Message: ${message}

      Provide helpful, actionable agricultural advice in ${context.language}.
    `;
    return this.generateRawPrompt(prompt);
  }

  async analyzeImage(buffer: Buffer, mimeType: string, prompt: string): Promise<string> {
    if (!this.genAI) return 'Could not analyze image. AI brain not initialized.';
    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const result = await model.generateContent([
        prompt,
        { inlineData: { data: buffer.toString('base64'), mimeType } }
      ]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      this.logger.error('Error in analyzeImage:', error);
      return 'Could not analyze image.';
    }
  }

  async detectLanguage(text: string): Promise<string> {
    const prompt = `Identify the language of this text and return ONLY "Marathi", "Hindi", or "English": "${text}"`;
    return (await this.generateRawPrompt(prompt)).trim() || 'English';
  }
}
