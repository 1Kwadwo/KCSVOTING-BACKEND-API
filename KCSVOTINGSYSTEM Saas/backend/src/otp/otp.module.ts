import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { Otp } from '../database/entities/otp.entity';
import { OtpService } from './otp.service';
import { OtpController } from './otp.controller';
import { OtpCleanupService } from './otp-cleanup.service';
import { EmailModule } from '../email/email.module';
import { UsersModule } from '../users/users.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Otp]),
    ScheduleModule.forRoot(),
    EmailModule,
    UsersModule,
    AuditModule
  ],
  providers: [OtpService, OtpCleanupService],
  controllers: [OtpController],
  exports: [OtpService]
})
export class OtpModule {}