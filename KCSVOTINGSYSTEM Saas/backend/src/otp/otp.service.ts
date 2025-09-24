import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Otp } from '../database/entities/otp.entity';
import { EmailService } from '../email/email.service';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(Otp)
    private readonly otpRepo: Repository<Otp>,
    private readonly emailService: EmailService,
    private readonly usersService: UsersService,
    private readonly auditService: AuditService
  ) {}

  async generateOtp(
    email: string, 
    type: string = 'email_verification',
    ipAddress?: string,
    userAgent?: string
  ): Promise<string> {
    // Clean up expired OTPs for this email
    await this.cleanupExpiredOtps(email, type);

    // Check if there's already a valid OTP for this email
    const existingOtp = await this.otpRepo.findOne({
      where: { email, type, isUsed: false },
      order: { createdAt: 'DESC' }
    });

    if (existingOtp && existingOtp.expiresAt > new Date()) {
      // If there's a valid OTP, return it instead of creating a new one
      return existingOtp.code;
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiration to 10 minutes from now
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Create new OTP
    const otp = this.otpRepo.create({
      email,
      code,
      type,
      expiresAt,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null
    });

    await this.otpRepo.save(otp);

    // Send OTP via email
    const user = await this.usersService.findByEmail(email);
    const fullName = user?.fullName;
    await this.emailService.sendOtpEmail(email, code, fullName);

    return code;
  }

  async verifyOtp(
    email: string, 
    code: string, 
    type: string = 'email_verification'
  ): Promise<boolean> {
    const otp = await this.otpRepo.findOne({
      where: { email, code, type, isUsed: false },
      order: { createdAt: 'DESC' }
    });

    if (!otp) {
      throw new BadRequestException('Invalid or expired OTP code');
    }

    if (otp.expiresAt < new Date()) {
      throw new BadRequestException('OTP code has expired');
    }

    // Mark OTP as used
    await this.otpRepo.update(otp.id, { isUsed: true });

    // Log the verification
    await this.auditService.log('OTP_VERIFIED', null, null, null, { email, type });

    return true;
  }

  async verifyEmailWithOtp(email: string, code: string): Promise<boolean> {
    // Verify the OTP
    await this.verifyOtp(email, code, 'email_verification');

    // Update user verification status
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.usersService.updateVerificationStatus(user.id, true);

    // Send welcome email
    await this.emailService.sendWelcomeEmail(email, user.fullName);

    // Log the email verification
    await this.auditService.log('EMAIL_VERIFIED', user.institutionId || null, user.id, null);

    return true;
  }

  async resendOtp(
    email: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<string> {
    // Check if user exists
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user is already verified
    if (user.isVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Generate new OTP
    return this.generateOtp(email, 'email_verification', ipAddress, userAgent);
  }

  async cleanupExpiredOtps(email?: string, type?: string): Promise<void> {
    const queryBuilder = this.otpRepo.createQueryBuilder()
      .delete()
      .where('expires_at < :now', { now: new Date() });

    if (email) {
      queryBuilder.andWhere('email = :email', { email });
    }

    if (type) {
      queryBuilder.andWhere('type = :type', { type });
    }

    await queryBuilder.execute();
  }

  async getOtpStatus(email: string, type: string = 'email_verification'): Promise<{
    hasValidOtp: boolean;
    expiresAt?: Date;
    attemptsRemaining: number;
  }> {
    const otp = await this.otpRepo.findOne({
      where: { email, type, isUsed: false },
      order: { createdAt: 'DESC' }
    });

    if (!otp) {
      return { hasValidOtp: false, attemptsRemaining: 3 };
    }

    const isValid = otp.expiresAt > new Date();
    return {
      hasValidOtp: isValid,
      expiresAt: otp.expiresAt,
      attemptsRemaining: 3 // You can implement rate limiting logic here
    };
  }

  // Cleanup job - should be called by a cron job
  async cleanupAllExpiredOtps(): Promise<number> {
    const result = await this.otpRepo
      .createQueryBuilder()
      .delete()
      .where('expires_at < :now', { now: new Date() })
      .execute();

    return result.affected || 0;
  }
}