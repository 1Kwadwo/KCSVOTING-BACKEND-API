import { QrCodeService } from './qr-code.service';
import { EventsService } from '../events/events.service';
export declare class QrCodeController {
    private readonly qrCodeService;
    private readonly eventsService;
    constructor(qrCodeService: QrCodeService, eventsService: EventsService);
    generateEventQRCode(eventId: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number, lang?: string): Promise<{
        success: boolean;
        data: {
            qrCode: string;
            event: {
                id: string;
                name: string;
                slug: string;
                institutionSlug: string;
            };
            votingUrl: string;
            expirationHours: number;
            expiresAt: string;
        };
    }>;
    generateCategoryQRCode(eventId: string, categoryId: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number): Promise<{
        success: boolean;
        data: {
            qrCode: string;
            event: {
                id: string;
                name: string;
                slug: string;
                institutionSlug: string;
            };
            categoryId: string;
            votingUrl: string;
            expirationHours: number;
            expiresAt: string;
        };
    }>;
    validateQRCode(qrData: string): Promise<{
        success: boolean;
        message: string;
        data: {
            remainingTime: number;
            isExpired: boolean;
            event?: undefined;
            votingUrl?: undefined;
            expiresAt?: undefined;
        };
    } | {
        success: boolean;
        message: string;
        data: {
            event: {
                id: string;
                name: string;
                slug: string;
                institutionSlug: string;
                isActive: true;
                startsAt: Date;
                endsAt: Date;
            };
            votingUrl: string;
            remainingTime: number;
            isExpired: boolean;
            expiresAt: string;
        };
    }>;
    getPublicEventQRCode(institutionSlug: string, eventSlug: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number): Promise<{
        success: boolean;
        data: {
            qrCode: string;
            event: {
                id: string;
                name: string;
                slug: string;
                institutionSlug: string;
            };
            votingUrl: string;
            expirationHours: number;
            expiresAt: string;
        };
    }>;
    getAvailableLanguages(): {
        success: boolean;
        data: {
            languages: string[];
            defaultLanguage: string;
        };
    };
    getTranslation(key: string, lang?: string, args?: string): {
        success: boolean;
        data: {
            key: string;
            translation: string;
            language: string;
        };
        message?: undefined;
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        data?: undefined;
    };
}
