import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as net from 'net';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  // 1. Environment Validation
  const requiredEnv = ['DATABASE_URL', 'GOOGLE_AI_API_KEY', 'JWT_SECRET'];
  const missingEnv = requiredEnv.filter(env => !process.env[env]);
  if (missingEnv.length > 0) {
    logger.error(`❌ Missing required environment variables: ${missingEnv.join(', ')}`);
    process.exit(1);
  }

  // 2. Setup Application
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: process.env.NODE_ENV === 'production' ? ['error', 'warn'] : ['log', 'debug', 'error', 'warn'],
  });

  // 3. Security & Production Middleware
  app.enableCors();
  app.enableShutdownHooks();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  
  // Optional: Add helmet and compression if installed
  try {
    const helmet = require('helmet');
    app.use(helmet());
    const compression = require('compression');
    app.use(compression());
  } catch (e) {}

  // 4. Dynamic Port Handling
  const findAvailablePort = (startPort: number): Promise<number> => {
    return new Promise((resolve) => {
      const server = net.createServer();
      server.listen(startPort, () => {
        const { port } = server.address() as net.AddressInfo;
        server.close(() => resolve(port));
      });
      server.on('error', () => resolve(findAvailablePort(startPort + 1)));
    });
  };

  const preferredPort = parseInt(process.env.PORT as string) || 3001;
  const actualPort = await findAvailablePort(preferredPort);

  // 5. Start Server
  try {
    await app.listen(actualPort);
    
    // Centralized Startup Summary
    console.log('\n' + '='.repeat(40));
    console.log(`🌾 KRISHI SAKHA AI - BACKEND READY`);
    console.log(`🚀 Port: ${actualPort}`);
    console.log(`🌍 Env:  ${process.env.NODE_ENV || 'development'}`);
    console.log(`🩺 Health: http://localhost:${actualPort}/health`);
    console.log('='.repeat(40) + '\n');

  } catch (err: any) {
    logger.error(`❌ Critical failure during startup: ${err.message}`);
    process.exit(1);
  }
}

// Global process handlers
process.on('uncaughtException', (err) => {
  console.error('CRITICAL: Uncaught Exception', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('CRITICAL: Unhandled Rejection', reason);
});

bootstrap();
