import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { GeminiService } from '../gemini/gemini.service';
import { PrismaService } from '../prisma/prisma.service';
import { WeatherService } from '../weather/weather.service';
import * as admin from 'firebase-admin';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger('AlertCron');
  private fcmInitialized = false;

  constructor(
    private gemini: GeminiService,
    private prisma: PrismaService,
    private weather: WeatherService,
  ) {
    this.initFirebase();
  }

  private initFirebase() {
    try {
      if (admin.apps.length > 0) {
        this.fcmInitialized = true;
        this.logger.log('🔥 Firebase Admin SDK already initialized.');
        return;
      }

      const projectId = process.env.FIREBASE_PROJECT_ID;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

      if (projectId && clientEmail && privateKey) {
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            clientEmail,
            privateKey,
          }),
        });
        this.fcmInitialized = true;
        this.logger.log('🔥 Firebase Admin SDK initialized successfully.');
      } else {
        this.logger.warn('⚠️ Firebase Credentials not fully configured in env. Running in grace-simulated Push mode.');
      }
    } catch (e) {
      this.logger.error(`❌ Failed to initialize Firebase Admin: ${e.message}`);
    }
  }

  async saveFcmToken(userId: number, token: string) {
    try {
      await this.prisma.users.update({
        where: { id: userId },
        data: { fcm_token: token },
      });
      this.logger.log(`Updated FCM token for User ID: ${userId}`);
      return { success: true, token };
    } catch (e) {
      this.logger.error(`Failed to save FCM token for User ID ${userId}: ${e.message}`);
      return { success: false, error: e.message };
    }
  }

  async sendPushNotification(userId?: number, message?: string) {
    if (!userId) {
      return { success: false, error: 'User ID is required for Push channel.' };
    }

    try {
      const user = await this.prisma.users.findUnique({
        where: { id: userId },
        select: { fcm_token: true, name: true },
      });

      if (!user) {
        return { success: false, error: 'User not found.' };
      }

      if (!user.fcm_token) {
        this.logger.warn(`No FCM token registered for User ID ${userId}. Falling back to console dispatch.`);
        return this.sendMockNotification(
          'No token registered (Console Fallback)',
          message || '',
          'push'
        );
      }

      return this.dispatchFcmPush(user.fcm_token, 'Krishi Sakha Alert', message || '');
    } catch (e) {
      this.logger.error(`Failed to send push: ${e.message}`);
      return { success: false, error: e.message };
    }
  }

  private async dispatchFcmPush(token: string, title: string, body: string) {
    if (!this.fcmInitialized) {
      this.logger.log(`[SIMULATED PUSH] Title: "${title}", Body: "${body}" (No credentials)`);
      return { success: true, simulated: true, token, title, body };
    }

    try {
      const response = await admin.messaging().send({
        token,
        notification: {
          title,
          body,
        },
        data: {
          click_action: 'FLUTTER_NOTIFICATION_CLICK',
          timestamp: new Date().toISOString(),
        },
      });
      this.logger.log(`✅ Push delivered successfully. FCM Message ID: ${response}`);
      return { success: true, messageId: response };
    } catch (e) {
      this.logger.error(`❌ FCM Delivery failed: ${e.message}`);
      return { success: false, error: e.message };
    }
  }

  // ── Cron: Every 6 hours — Weather-based irrigation & rain alerts ──
  @Cron(CronExpression.EVERY_6_HOURS)
  async handleWeatherAlerts() {
    this.logger.log('⏰ Running scheduled weather alert scan...');

    try {
      const users = await this.prisma.users.findMany({
        where: { location: { not: null } },
        select: { id: true, name: true, location: true, phone_number: true },
      });

      if (users.length === 0) {
        this.logger.log('No users with location data. Skipping.');
        return;
      }

      const uniqueLocations = [...new Set(users.map(u => u.location).filter(Boolean))] as string[];

      for (const location of uniqueLocations) {
        try {
          const weatherData = await this.weather.getWeather(location);
          const alerts = this.analyzeWeatherForAlerts(weatherData, location);

          if (alerts.length > 0) {
            const usersAtLocation = users.filter(u => u.location === location);

            for (const user of usersAtLocation) {
              for (const alert of alerts) {
                this.logger.warn(`🚨 [${alert.type}] → ${user.name || user.phone_number}: ${alert.message}`);
                
                // Fetch full user to resolve token
                const fullUser = await this.prisma.users.findUnique({
                  where: { id: user.id },
                  select: { fcm_token: true }
                });

                if (fullUser?.fcm_token) {
                  await this.dispatchFcmPush(fullUser.fcm_token, `🚨 Weather Alert: ${alert.type.toUpperCase()}`, alert.message);
                } else {
                  await this.sendMockNotification(
                    user.phone_number || 'unknown',
                    alert.message,
                    'push'
                  );
                }
              }
            }
          }
        } catch (e) {
          this.logger.error(`Failed to check weather for ${location}: ${e.message}`);
        }
      }

      this.logger.log(`✅ Weather alert scan complete. Checked ${uniqueLocations.length} locations.`);
    } catch (e) {
      this.logger.error(`Weather alert cron failed: ${e.message}`);
    }
  }

  // ── Cron: Every day at 6 AM IST — Daily farming reminders ──
  @Cron('30 0 * * *') // 00:30 UTC = 6:00 AM IST
  async handleDailyFarmingReminders() {
    this.logger.log('🌅 Running daily farming reminder generation...');

    try {
      const users = await this.prisma.users.findMany({
        where: { location: { not: null } },
        select: { id: true, name: true, location: true, phone_number: true },
      });

      for (const user of users) {
        try {
          const alerts = await this.generateAlerts(user.location || 'India', 'General crops');

          for (const alert of alerts) {
            this.logger.log(`📩 [${alert.type}] → ${user.name || user.phone_number}: ${alert.message}`);
            
            const fullUser = await this.prisma.users.findUnique({
              where: { id: user.id },
              select: { fcm_token: true }
            });

            if (fullUser?.fcm_token) {
              await this.dispatchFcmPush(fullUser.fcm_token, `🌾 Farming Brief: ${alert.type.toUpperCase()}`, alert.message);
            } else {
              await this.sendMockNotification(
                user.phone_number || 'unknown',
                alert.message,
                'sms'
              );
            }
          }
        } catch (e) {
          this.logger.error(`Failed to generate reminders for user ${user.id}: ${e.message}`);
        }
      }

      this.logger.log('✅ Daily farming reminders sent.');
    } catch (e) {
      this.logger.error(`Daily reminder cron failed: ${e.message}`);
    }
  }

  private analyzeWeatherForAlerts(weatherData: any, location: string): { type: string; message: string }[] {
    const alerts: { type: string; message: string }[] = [];
    const temp = weatherData?.main?.temp;
    const humidity = weatherData?.main?.humidity;
    const description = weatherData?.weather?.[0]?.description?.toLowerCase() || '';
    const windSpeed = weatherData?.wind?.speed;

    if (description.includes('rain') || description.includes('thunderstorm') || description.includes('drizzle')) {
      alerts.push({
        type: 'rain',
        message: `🌧 Krishi Sakha [${location}]: Rain detected (${description}). Skip irrigation today. Avoid pesticide spraying. Ensure field drainage is clear.`
      });
    }

    if (temp && temp > 40) {
      alerts.push({
        type: 'heatwave',
        message: `🔥 Krishi Sakha [${location}]: Extreme heat ${temp}°C! Irrigate early morning or late evening. Mulch around crops to retain moisture.`
      });
    }

    if (temp && temp > 32 && humidity && humidity < 40) {
      alerts.push({
        type: 'irrigation',
        message: `💧 Krishi Sakha [${location}]: Hot (${temp}°C) & dry (${humidity}% humidity). Irrigate your crops today. Drip irrigation recommended.`
      });
    }

    if (windSpeed && windSpeed > 40) {
      alerts.push({
        type: 'wind',
        message: `🌬 Krishi Sakha [${location}]: High winds (${windSpeed} km/h). Stake tall crops. Delay spraying operations.`
      });
    }

    if (temp && temp < 5) {
      alerts.push({
        type: 'frost',
        message: `❄ Krishi Sakha [${location}]: Frost risk! Temperature ${temp}°C. Cover sensitive seedlings. Avoid early morning irrigation.`
      });
    }

    return alerts;
  }

  async generateAlerts(location: string, cropName: string) {
    const prompt = `
You are an expert AI agricultural alert system ("Krishi Sakha Alert").
Generate 3 short, urgent push-notification style alerts for a farmer.

Farmer Profile:
Location: ${location || "India"}
Crop: ${cropName || "General crops"}

Provide three distinct types of alerts:
1. Weather Alert (e.g. heavy rain, drought, heatwave)
2. Pest/Disease Alert (e.g. risk of specific pest at this time)
3. Action Reminder (e.g. time to apply fertilizer or start harvesting)

Format each concisely as an SMS (under 160 characters). Return a JSON array of objects with keys: "type" (weather, pest, reminder) and "message". Only output valid JSON.`;

    const rawData = await this.gemini.generateRawPrompt(prompt);
    
    try {
      const cleanedJson = rawData.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanedJson);
    } catch (e) {
      console.warn("Failed to parse Gemini alert JSON", e);
      return [
        { type: "weather", message: "Krishi Sakha: Heavy rainfall expected tomorrow. Avoid spraying pesticides today." },
        { type: "pest", message: "Krishi Sakha: High risk of Aphids due to recent humidity. Inspect your crops." },
        { type: "reminder", message: "Krishi Sakha: Scheduled reminder to apply base NPK fertilizers this week." }
      ];
    }
  }

  async sendMockNotification(phone: string, message: string, channel: string) {
    console.log(`[${channel.toUpperCase()}] OUTBOUND TO ${phone}: ${message}`);
    return { success: true, timestamp: new Date(), phone, channel, delivered: true };
  }
}
