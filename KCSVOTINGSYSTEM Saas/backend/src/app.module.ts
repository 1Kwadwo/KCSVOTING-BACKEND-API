import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { InstitutionsModule } from './institutions/institutions.module';
import { EventsModule } from './events/events.module';
import { VotesModule } from './votes/votes.module';
import { PaymentsModule } from './payments/payments.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuditModule } from './audit/audit.module';
import { OtpModule } from './otp/otp.module';
import { QrCodeModule } from './qr-code/qr-code.module';
// import { AppI18nModule } from './i18n/i18n.module';
import { WebSocketModule } from './websocket/websocket.module';
import { DevModule } from './dev/dev.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    // Load environment variables and config
    ConfigModule.forRoot({ 
      isGlobal: true,
      envFilePath: ['.env', '../.env']
    }),
    // Initialize database and redis modules
    TypeOrmModule.forRootAsync({
      imports: [DatabaseModule],
      useFactory: (db: { getTypeOrmConfig: () => any }) => db.getTypeOrmConfig(),
      inject: ["DATABASE_CONFIG_SERVICE"]
    }),
    DatabaseModule,
    RedisModule,
    // Feature modules
    AuthModule,
    UsersModule,
    InstitutionsModule,
    EventsModule,
    VotesModule,
    PaymentsModule,
    DashboardModule,
    AuditModule,
    OtpModule,
    QrCodeModule,
    // AppI18nModule,
    WebSocketModule,
    // Dev-only modules
    ...(process.env.NODE_ENV === 'development' ? [DevModule] : [])
  ],
  controllers: [AppController]
})
export class AppModule {}