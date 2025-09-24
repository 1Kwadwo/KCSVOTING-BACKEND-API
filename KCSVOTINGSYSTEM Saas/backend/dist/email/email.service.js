"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(EmailService_1.name);
        this.initializeTransporter();
    }
    initializeTransporter() {
        const smtpConfig = {
            host: this.configService.get('SMTP_HOST', 'smtp.gmail.com'),
            port: this.configService.get('SMTP_PORT', 587),
            secure: false,
            auth: {
                user: this.configService.get('SMTP_USER'),
                pass: this.configService.get('SMTP_PASS'),
            },
        };
        if (smtpConfig.auth.user && smtpConfig.auth.pass) {
            this.transporter = nodemailer.createTransport(smtpConfig);
        }
        else {
            this.logger.warn('Email credentials not configured. Email service will use console logging.');
        }
    }
    getSmtpConfigForEmail(email) {
        const domain = email.split('@')[1]?.toLowerCase();
        if (domain === 'icloud.com' || domain === 'me.com' || domain === 'mac.com') {
            return {
                host: this.configService.get('ICLOUD_SMTP_HOST', 'smtp.mail.me.com'),
                port: this.configService.get('ICLOUD_SMTP_PORT', 587),
                secure: false,
                auth: {
                    user: this.configService.get('ICLOUD_SMTP_USER'),
                    pass: this.configService.get('ICLOUD_SMTP_PASS'),
                },
            };
        }
        return {
            host: this.configService.get('SMTP_HOST', 'smtp.gmail.com'),
            port: this.configService.get('SMTP_PORT', 587),
            secure: false,
            auth: {
                user: this.configService.get('SMTP_USER'),
                pass: this.configService.get('SMTP_PASS'),
            },
        };
    }
    async sendOtpEmail(email, otpCode, fullName) {
        const subject = 'KCS VOTES - Verify Your Email';
        const html = this.generateOtpEmailHtml(otpCode, fullName);
        const text = this.generateOtpEmailText(otpCode, fullName);
        return this.sendEmail(email, subject, html, text);
    }
    async sendWelcomeEmail(email, fullName) {
        const subject = 'Welcome to KCS VOTES!';
        const html = this.generateWelcomeEmailHtml(fullName);
        const text = this.generateWelcomeEmailText(fullName);
        return this.sendEmail(email, subject, html, text);
    }
    async sendEmail(to, subject, html, text) {
        try {
            const smtpConfig = this.getSmtpConfigForEmail(to);
            if (!smtpConfig.auth.user || !smtpConfig.auth.pass) {
                this.logger.log(`[EMAIL] To: ${to}`);
                this.logger.log(`[EMAIL] Subject: ${subject}`);
                this.logger.log(`[EMAIL] Text: ${text}`);
                this.logger.warn(`No SMTP credentials configured for ${to.split('@')[1]} domain`);
                return true;
            }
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
        }
        catch (error) {
            this.logger.error(`Failed to send email to ${to}:`, error);
            return false;
        }
    }
    generateOtpEmailHtml(otpCode, fullName) {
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
    generateOtpEmailText(otpCode, fullName) {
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
    generateWelcomeEmailHtml(fullName) {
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
    generateWelcomeEmailText(fullName) {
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
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map