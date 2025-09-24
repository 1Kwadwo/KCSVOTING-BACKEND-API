import { QrCodeService } from './qr-code.service';
import { EventsService } from '../events/events.service';
import { TranslationService } from '../i18n/i18n.service';
export declare class QrCodeI18nController {
    private readonly qrCodeService;
    private readonly eventsService;
    private readonly translationService;
    constructor(qrCodeService: QrCodeService, eventsService: EventsService, translationService: TranslationService);
    generateEventQRCode(eventId: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number, lang?: string): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    generateCategoryQRCode(eventId: string, categoryId: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number, lang?: string): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    validateQRCode(qrData: string, lang?: string): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    getPublicEventQRCode(institutionSlug: string, eventSlug: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number, lang?: string): Promise<{
        success: boolean;
        message: string;
        data: any;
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
        message: string;
        data: any;
    } | {
        success: boolean;
        data: {
            key: string;
            translation: string;
            language: string;
        };
    };
}
