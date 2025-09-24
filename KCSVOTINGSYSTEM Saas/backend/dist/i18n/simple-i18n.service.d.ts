export declare class SimpleI18nService {
    private translations;
    getAvailableLanguages(): string[];
    getDefaultLanguage(): string;
    translate(key: string, args?: any, lang?: string): string;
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
    getEventMessage(key: string, args?: any, lang?: string): string;
    getVotingMessage(key: string, args?: any, lang?: string): string;
    getQRCodeMessage(key: string, args?: any, lang?: string): string;
    getAuthMessage(key: string, args?: any, lang?: string): string;
    getCommonMessage(key: string, args?: any, lang?: string): string;
    getErrorMessage(key: string, args?: any, lang?: string): string;
}
