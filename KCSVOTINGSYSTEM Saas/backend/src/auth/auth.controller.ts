import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { OtpService } from '../otp/otp.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly otpService: OtpService
  ) {}

  @Post('login')
  async login(@Body() loginDto: { email: string; password: string }) {
    try {
      const user = await this.authService.validateUser(loginDto.email, loginDto.password);
      const result = await this.authService.login({
        id: user.id,
        role: user.role,
        institutionId: user.institutionId
      });
      
      return {
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            institutionId: user.institutionId
          },
          accessToken: result.accessToken,
          refreshToken: result.refreshToken
        }
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  @Post('register')
  async register(@Body() registerDto: {
    fullName: string;
    email: string;
    password: string;
    role?: string;
    institutionId?: string;
    phoneNumber?: string;
  }) {
    try {
      // Register the user
      const result = await this.authService.register({
        fullName: registerDto.fullName,
        email: registerDto.email,
        password: registerDto.password,
        role: registerDto.role as any,
        institutionId: registerDto.institutionId || null,
        phoneNumber: registerDto.phoneNumber || null
      });

      // Send OTP for email verification
      await this.otpService.generateOtp(registerDto.email, 'email_verification');

      return {
        success: true,
        message: 'Registration successful. Please check your email for verification code.',
        data: {
          user: result.user
        }
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('verify-email')
  async verifyEmail(@Body() verifyDto: { email: string; code: string }) {
    try {
      const verified = await this.otpService.verifyEmailWithOtp(
        verifyDto.email,
        verifyDto.code
      );

      return {
        success: true,
        message: 'Email verified successfully',
        data: { verified }
      };
    } catch (error) {
      throw error;
    }
  }
}

