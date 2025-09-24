import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter?: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const smtpConfig = {
      host: this.configService.get<string>('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    };

    // Only create transporter if email credentials are provided
    if (smtpConfig.auth.user && smtpConfig.auth.pass) {
      this.transporter = nodemailer.createTransport(smtpConfig);
    } else {
      this.logger.warn('Email credentials not configured. Email service will use console logging.');
    }
  }

  private getSmtpConfigForEmail(email: string) {
    const domain = email.split('@')[1]?.toLowerCase();
    
    // iCloud email configuration
    if (domain === 'icloud.com' || domain === 'me.com' || domain === 'mac.com') {
      return {
        host: this.configService.get<string>('ICLOUD_SMTP_HOST', 'smtp.mail.me.com'),
        port: this.configService.get<number>('ICLOUD_SMTP_PORT', 587),
        secure: false,
        auth: {
          user: this.configService.get<string>('ICLOUD_SMTP_USER'),
          pass: this.configService.get<string>('ICLOUD_SMTP_PASS'),
        },
      };
    }
    
    // Gmail configuration (default)
    return {
      host: this.configService.get<string>('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    };
  }

  async sendOtpEmail(email: string, otpCode: string, fullName?: string): Promise<boolean> {
    const subject = 'KCS VOTES - Verify Your Email';
    const html = this.generateOtpEmailHtml(otpCode, fullName);
    const text = this.generateOtpEmailText(otpCode, fullName);

    return this.sendEmail(email, subject, html, text);
  }

  async sendWelcomeEmail(email: string, fullName: string): Promise<boolean> {
    const subject = 'Welcome to KCS VOTES!';
    const html = this.generateWelcomeEmailHtml(fullName);
    const text = this.generateWelcomeEmailText(fullName);

    return this.sendEmail(email, subject, html, text);
  }

  private async sendEmail(
    to: string,
    subject: string,
    html: string,
    text: string
  ): Promise<boolean> {
    try {
      // Get SMTP config based on email domain
      const smtpConfig = this.getSmtpConfigForEmail(to);
      
      // Check if we have credentials for this email domain
      if (!smtpConfig.auth.user || !smtpConfig.auth.pass) {
        this.logger.log(`[EMAIL] To: ${to}`);
        this.logger.log(`[EMAIL] Subject: ${subject}`);
        this.logger.log(`[EMAIL] Text: ${text}`);
        this.logger.warn(`No SMTP credentials configured for ${to.split('@')[1]} domain`);
        return true;
      }

      // Create transporter for this specific email domain
      const transporter = nodemailer.createTransport(smtpConfig);

      const mailOptions = {
        from: `"KCS VOTES" <${smtpConfig.auth.user}>`,
        to,
        subject,
        text,
        html,
      };

      const result = await transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully to ${to} via ${smtpConfig.host}: ${result.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  private generateOtpEmailHtml(otpCode: string, fullName?: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .otp-code { 
            background: #1f2937; 
            color: #f9fafb; 
            font-size: 32px; 
            font-weight: bold; 
            text-align: center; 
            padding: 20px; 
            margin: 20px 0; 
            border-radius: 8px; 
            letter-spacing: 8px;
            font-family: 'Courier New', monospace;
          }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
          .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Email Verification</h1>
          </div>
          <div class="content">
            <h2>Hello${fullName ? ` ${fullName}` : ''}!</h2>
            <p>Thank you for registering with KCS VOTES. To complete your registration, please verify your email address using the OTP code below:</p>
            
            <div class="otp-code">${otpCode}</div>
            
            <p><strong>This code will expire in 10 minutes.</strong></p>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong> Never share this code with anyone. Our team will never ask for your OTP code.
            </div>
            
            <p>If you didn't request this verification, please ignore this email.</p>
            
            <p>Best regards,<br>KCS VOTES Team</p>
          </div>
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private generateOtpEmailText(otpCode: string, fullName?: string): string {
    return `
Email Verification - KCS VOTES

Hello${fullName ? ` ${fullName}` : ''}!

Thank you for registering with KCS VOTES. To complete your registration, please verify your email address using the OTP code below:

OTP Code: ${otpCode}

This code will expire in 10 minutes.

Security Notice: Never share this code with anyone. Our team will never ask for your OTP code.

If you didn't request this verification, please ignore this email.

Best regards,
KCS VOTES Team

---
This is an automated message. Please do not reply to this email.
    `.trim();
  }

  private generateWelcomeEmailHtml(fullName: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to KC Voting System</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .cta-button { 
            display: inline-block; 
            background: #4f46e5; 
            color: white; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 6px; 
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to KCS VOTES!</h1>
          </div>
          <div class="content">
            <h2>Hello ${fullName}!</h2>
            <p>Congratulations! Your email has been successfully verified and your account is now active.</p>
            
            <p>You can now:</p>
            <ul>
              <li>Participate in voting events</li>
              <li>Create and manage voting campaigns</li>
              <li>Track your voting history</li>
              <li>Access real-time results</li>
            </ul>
            
            <p>Ready to get started? Log in to your account and explore the platform!</p>
            
            <p>If you have any questions, feel free to contact our support team.</p>
            
            <p>Best regards,<br>KCS VOTES Team</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private generateWelcomeEmailText(fullName: string): string {
    return `
Welcome to KCS VOTES!

Hello ${fullName}!

Congratulations! Your email has been successfully verified and your account is now active.

You can now:
- Participate in voting events
- Create and manage voting campaigns
- Track your voting history
- Access real-time results

Ready to get started? Log in to your account and explore the platform!

If you have any questions, feel free to contact our support team.

Best regards,
KCS VOTES Team
    `.trim();
  }
}