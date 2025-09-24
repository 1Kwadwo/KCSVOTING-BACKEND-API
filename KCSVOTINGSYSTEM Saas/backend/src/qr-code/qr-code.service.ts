import { Injectable } from '@nestjs/common';
import * as QRCode from 'qrcode';
import { ConfigService } from '@nestjs/config';

export interface QRCodeData {
  eventId: string;
  institutionId: string;
  eventSlug: string;
  institutionSlug: string;
  timestamp: number;
  expiresAt: number;
  signature?: string;
}

export interface QRCodeOptions {
  width?: number;
  margin?: number;
  color?: {
    dark?: string;
    light?: string;
  };
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
}

@Injectable()
export class QrCodeService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Generate QR code data URL for a voting event
   */
  async generateVotingQRCode(
    eventId: string,
    institutionId: string,
    eventSlug: string,
    institutionSlug: string,
    options: QRCodeOptions = {},
    expirationHours: number = 24
  ): Promise<string> {
    const now = Date.now();
    const qrData: QRCodeData = {
      eventId,
      institutionId,
      eventSlug,
      institutionSlug,
      timestamp: now,
      expiresAt: now + (expirationHours * 60 * 60 * 1000), // Convert hours to milliseconds
    };

    // Add signature for security if needed
    const signature = this.generateSignature(qrData);
    qrData.signature = signature;

    const qrString = JSON.stringify(qrData);
    
    const defaultOptions: QRCodeOptions = {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const qrCodeDataURL = await QRCode.toDataURL(qrString, finalOptions);
      return qrCodeDataURL;
    } catch (error) {
      throw new Error(`Failed to generate QR code: ${error.message}`);
    }
  }

  /**
   * Generate QR code as SVG string
   */
  async generateVotingQRCodeSVG(
    eventId: string,
    institutionId: string,
    eventSlug: string,
    institutionSlug: string,
    options: QRCodeOptions = {},
    expirationHours: number = 24
  ): Promise<string> {
    const now = Date.now();
    const qrData: QRCodeData = {
      eventId,
      institutionId,
      eventSlug,
      institutionSlug,
      timestamp: now,
      expiresAt: now + (expirationHours * 60 * 60 * 1000),
    };

    const signature = this.generateSignature(qrData);
    qrData.signature = signature;

    const qrString = JSON.stringify(qrData);
    
    const defaultOptions: QRCodeOptions = {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const qrCodeSVG = await QRCode.toString(qrString, { 
        type: 'svg',
        ...finalOptions 
      });
      return qrCodeSVG;
    } catch (error) {
      throw new Error(`Failed to generate QR code SVG: ${error.message}`);
    }
  }

  /**
   * Generate QR code as Buffer (for file storage)
   */
  async generateVotingQRCodeBuffer(
    eventId: string,
    institutionId: string,
    eventSlug: string,
    institutionSlug: string,
    options: QRCodeOptions = {},
    expirationHours: number = 24
  ): Promise<Buffer> {
    const now = Date.now();
    const qrData: QRCodeData = {
      eventId,
      institutionId,
      eventSlug,
      institutionSlug,
      timestamp: now,
      expiresAt: now + (expirationHours * 60 * 60 * 1000),
    };

    const signature = this.generateSignature(qrData);
    qrData.signature = signature;

    const qrString = JSON.stringify(qrData);
    
    const defaultOptions: QRCodeOptions = {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const qrCodeBuffer = await QRCode.toBuffer(qrString, finalOptions);
      return qrCodeBuffer;
    } catch (error) {
      throw new Error(`Failed to generate QR code buffer: ${error.message}`);
    }
  }

  /**
   * Validate QR code data
   */
  validateQRCodeData(qrData: QRCodeData): boolean {
    try {
      // Check if all required fields are present
      if (!qrData.eventId || !qrData.institutionId || !qrData.eventSlug || !qrData.institutionSlug) {
        return false;
      }

      // Check if QR code has expired
      const now = Date.now();
      if (qrData.expiresAt && now > qrData.expiresAt) {
        return false;
      }

      // Fallback: Check timestamp for backward compatibility (24 hours max)
      if (!qrData.expiresAt) {
        const qrTimestamp = qrData.timestamp;
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        if (now - qrTimestamp > maxAge) {
          return false;
        }
      }

      // Verify signature if present
      if (qrData.signature) {
        const expectedSignature = this.generateSignature(qrData);
        return qrData.signature === expectedSignature;
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Parse QR code string and validate
   */
  parseAndValidateQRCode(qrString: string): QRCodeData | null {
    try {
      const qrData: QRCodeData = JSON.parse(qrString);
      
      if (this.validateQRCodeData(qrData)) {
        return qrData;
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get remaining time until QR code expires (in hours)
   */
  getRemainingTime(qrData: QRCodeData): number {
    if (!qrData.expiresAt) {
      // Fallback for old QR codes without expiresAt
      const now = Date.now();
      const qrTimestamp = qrData.timestamp;
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
      const remaining = maxAge - (now - qrTimestamp);
      return Math.max(0, remaining / (60 * 60 * 1000)); // Convert to hours
    }
    
    const now = Date.now();
    const remaining = qrData.expiresAt - now;
    return Math.max(0, remaining / (60 * 60 * 1000)); // Convert to hours
  }

  /**
   * Check if QR code is expired
   */
  isExpired(qrData: QRCodeData): boolean {
    if (!qrData.expiresAt) {
      // Fallback for old QR codes
      const now = Date.now();
      const qrTimestamp = qrData.timestamp;
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
      return (now - qrTimestamp) > maxAge;
    }
    
    return Date.now() > qrData.expiresAt;
  }

  /**
   * Generate a simple signature for QR code security
   */
  private generateSignature(qrData: Omit<QRCodeData, 'signature'>): string {
    const secret = this.configService.get<string>('QR_CODE_SECRET') || 'default-qr-secret';
    const dataString = `${qrData.eventId}-${qrData.institutionId}-${qrData.timestamp}`;
    
    // Simple hash-based signature (in production, use a more secure method)
    const crypto = require('crypto');
    return crypto
      .createHmac('sha256', secret)
      .update(dataString)
      .digest('hex')
      .substring(0, 16); // Use first 16 characters for shorter QR codes
  }

  /**
   * Generate voting URL from QR code data
   */
  generateVotingURL(qrData: Partial<QRCodeData> & { institutionSlug: string; eventSlug: string }): string {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    return `${frontendUrl}/vote/${qrData.institutionSlug}/${qrData.eventSlug}`;
  }

  /**
   * Generate QR code for a specific voting category
   */
  async generateCategoryQRCode(
    eventId: string,
    institutionId: string,
    eventSlug: string,
    institutionSlug: string,
    categoryId: string,
    options: QRCodeOptions = {},
    expirationHours: number = 24
  ): Promise<string> {
    const now = Date.now();
    const qrData: QRCodeData = {
      eventId,
      institutionId,
      eventSlug,
      institutionSlug,
      timestamp: now,
      expiresAt: now + (expirationHours * 60 * 60 * 1000),
    };

    const signature = this.generateSignature(qrData);
    const qrString = JSON.stringify({ ...qrData, signature });
    
    const defaultOptions: QRCodeOptions = {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const qrCodeDataURL = await QRCode.toDataURL(qrString, finalOptions);
      return qrCodeDataURL;
    } catch (error) {
      throw new Error(`Failed to generate category QR code: ${error.message}`);
    }
  }
}
