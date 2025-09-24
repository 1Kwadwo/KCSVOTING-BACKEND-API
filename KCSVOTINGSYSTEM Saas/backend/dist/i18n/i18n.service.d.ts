import { I18nService } from 'nestjs-i18n';
export declare class TranslationService {
    private readonly i18n;
    constructor(i18n: I18nService);
    translate(key: string, args?: any, lang?: string): string;
    getCommonMessage(key: string, args?: any, lang?: string): string;
    getAuthMessage(key: string, args?: any, lang?: string): string;
    getEventMessage(key: string, args?: any, lang?: string): string;
    getVotingMessage(key: string, args?: any, lang?: string): string;
    getCandidateMessage(key: string, args?: any, lang?: string): string;
    getCategoryMessage(key: string, args?: any, lang?: string): string;
    getInstitutionMessage(key: string, args?: any, lang?: string): string;
    getQRCodeMessage(key: string, args?: any, lang?: string): string;
    getPaymentMessage(key: string, args?: any, lang?: string): string;
    getNotificationMessage(key: string, args?: any, lang?: string): string;
    getErrorMessage(key: string, args?: any, lang?: string): string;
    getValidationMessage(key: string, args?: any, lang?: string): string;
    getMessage(key: string, args?: any, lang?: string): string;
    getSuccessResponse(messageKey: string, data?: any, args?: any, lang?: string): {
        success: boolean;
        message: string;
        data: any;
    };
    getErrorResponse(messageKey: string, data?: any, args?: any, lang?: string): {
        success: boolean;
        message: string;
        data: any;
    };
    getAvailableLanguages(): string[];
    isLanguageSupported(lang: string): boolean;
    getDefaultLanguage(): string;
}
