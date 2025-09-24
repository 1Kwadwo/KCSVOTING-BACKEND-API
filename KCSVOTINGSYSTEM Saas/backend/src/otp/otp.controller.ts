import { Body, Controller, Post, Get, Query, UseGuards, Req } from '@nestjs/common';
import { IsEmail, IsString, Length, IsOptional } from 'class-validator';
import { OtpService } from './otp.service';
import { AuthGuard } from '@nestjs/passport';

class SendOtpDto {
  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  type?: string;
}

class VerifyOtpDto {
  @IsEmail()
  email!: string;

  @IsString()
  @Length(6, 6)
  code!: string;

  @IsOptional()
  @IsString()
  type?: string;
}

class ResendOtpDto {
  @IsEmail()
  email!: string;
}

@Controller('otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  @Post('send')
  async sendOtp(
    @Body() dto: SendOtpDto,
    @Req() req: any
  ) {
    const ipAddress = req.ip || req.connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const code = await this.otpService.generateOtp(
      dto.email,
      dto.type || 'email_verification',
      ipAddress,
      userAgent
    );

    return {
      success: true,
      message: 'OTP sent successfully',
      data: {
        email: dto.email,
        type: dto.type || 'email_verification',
        expiresIn: 600 // 10 minutes in seconds
      }
    };
  }

  @Post('verify')
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    const isValid = await this.otpService.verifyOtp(
      dto.email,
      dto.code,
      dto.type || 'email_verification'
    );

    return {
      success: true,
      message: 'OTP verified successfully',
      data: { verified: isValid }
    };
  }

  @Post('verify-email')
  async verifyEmail(@Body() dto: VerifyOtpDto) {
    const verified = await this.otpService.verifyEmailWithOtp(
      dto.email,
      dto.code
    );

    return {
      success: true,
      message: 'Email verified successfully',
      data: { verified }
    };
  }

  @Post('resend')
  async resendOtp(
    @Body() dto: ResendOtpDto,
    @Req() req: any
  ) {
    const ipAddress = req.ip || req.connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const code = await this.otpService.resendOtp(
      dto.email,
      ipAddress,
      userAgent
    );

    return {
      success: true,
      message: 'OTP resent successfully',
      data: {
        email: dto.email,
        expiresIn: 600 // 10 minutes in seconds
      }
    };
  }

  @Get('status')
  async getOtpStatus(
    @Query('email') email: string,
    @Query('type') type?: string
  ) {
    const status = await this.otpService.getOtpStatus(
      email,
      type || 'email_verification'
    );

    return {
      success: true,
      data: status
    };
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('cleanup')
  async cleanupExpiredOtps() {
    const cleaned = await this.otpService.cleanupAllExpiredOtps();
    
    return {
      success: true,
      message: 'Expired OTPs cleaned up successfully',
      data: { cleanedCount: cleaned }
    };
  }
}