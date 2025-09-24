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
export declare class QrCodeService {
    private readonly configService;
    constructor(configService: ConfigService);
    generateVotingQRCode(eventId: string, institutionId: string, eventSlug: string, institutionSlug: string, options?: QRCodeOptions, expirationHours?: number): Promise<string>;
    generateVotingQRCodeSVG(eventId: string, institutionId: string, eventSlug: string, institutionSlug: string, options?: QRCodeOptions, expirationHours?: number): Promise<string>;
    generateVotingQRCodeBuffer(eventId: string, institutionId: string, eventSlug: string, institutionSlug: string, options?: QRCodeOptions, expirationHours?: number): Promise<Buffer>;
    validateQRCodeData(qrData: QRCodeData): boolean;
    parseAndValidateQRCode(qrString: string): QRCodeData | null;
    getRemainingTime(qrData: QRCodeData): number;
    isExpired(qrData: QRCodeData): boolean;
    private generateSignature;
    generateVotingURL(qrData: Partial<QRCodeData> & {
        institutionSlug: string;
        eventSlug: string;
    }): string;
    generateCategoryQRCode(eventId: string, institutionId: string, eventSlug: string, institutionSlug: string, categoryId: string, options?: QRCodeOptions, expirationHours?: number): Promise<string>;
}
