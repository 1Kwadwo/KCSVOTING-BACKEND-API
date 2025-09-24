import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OtpService } from './otp.service';

@Injectable()
export class OtpCleanupService {
  private readonly logger = new Logger(OtpCleanupService.name);

  constructor(private readonly otpService: OtpService) {}

  // Run cleanup every hour
  @Cron(CronExpression.EVERY_HOUR)
  async cleanupExpiredOtps() {
    try {
      this.logger.log('Starting OTP cleanup job...');
      const cleanedCount = await this.otpService.cleanupAllExpiredOtps();
      this.logger.log(`OTP cleanup completed. Removed ${cleanedCount} expired OTPs.`);
    } catch (error) {
      this.logger.error('Error during OTP cleanup:', error);
    }
  }

  // Run cleanup every 6 hours for more thorough cleanup
  @Cron('0 */6 * * *')
  async deepCleanup() {
    try {
      this.logger.log('Starting deep OTP cleanup job...');
      const cleanedCount = await this.otpService.cleanupAllExpiredOtps();
      this.logger.log(`Deep OTP cleanup completed. Removed ${cleanedCount} expired OTPs.`);
    } catch (error) {
      this.logger.error('Error during deep OTP cleanup:', error);
    }
  }
}