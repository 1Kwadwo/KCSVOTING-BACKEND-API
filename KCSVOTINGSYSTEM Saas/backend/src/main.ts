import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  console.log('🔄 Starting NestJS application...');
  
  const app = await NestFactory.create(AppModule);
  console.log('✅ NestJS application created successfully');
  
  // Enable CORS - Allow all origins for development
  app.enableCors({
    origin: true, // Allow all origins
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
  });
  console.log('✅ CORS enabled');
  
  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  console.log('✅ Validation pipe configured');
  
  // Global prefix
  app.setGlobalPrefix('api');
  console.log('✅ Global prefix set to /api');
  
  const port = process.env.PORT || 3001;
  console.log(`🔄 Starting server on port ${port}...`);
  
  await app.listen(port);
  
  console.log(`🚀 Application is running on: http://localhost:${port}/api`);
}

bootstrap();
