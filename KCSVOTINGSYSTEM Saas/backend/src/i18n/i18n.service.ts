import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class TranslationService {
  constructor(private readonly i18n: I18nService) {}

  /**
   * Get translated message
   */
  translate(key: string, args?: any, lang?: string): string {
    return this.i18n.translate(key, { args, lang });
  }

  /**
   * Get translated message for common actions
   */
  getCommonMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`common.${key}`, args, lang);
  }

  /**
   * Get translated message for authentication
   */
  getAuthMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`auth.${key}`, args, lang);
  }

  /**
   * Get translated message for events
   */
  getEventMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`events.${key}`, args, lang);
  }

  /**
   * Get translated message for voting
   */
  getVotingMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`voting.${key}`, args, lang);
  }

  /**
   * Get translated message for candidates
   */
  getCandidateMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`candidates.${key}`, args, lang);
  }

  /**
   * Get translated message for categories
   */
  getCategoryMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`categories.${key}`, args, lang);
  }

  /**
   * Get translated message for institutions
   */
  getInstitutionMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`institutions.${key}`, args, lang);
  }

  /**
   * Get translated message for QR codes
   */
  getQRCodeMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`qrCode.${key}`, args, lang);
  }

  /**
   * Get translated message for payments
   */
  getPaymentMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`payments.${key}`, args, lang);
  }

  /**
   * Get translated message for notifications
   */
  getNotificationMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`notifications.${key}`, args, lang);
  }

  /**
   * Get translated message for errors
   */
  getErrorMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`errors.${key}`, args, lang);
  }

  /**
   * Get translated message for validation
   */
  getValidationMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`validation.${key}`, args, lang);
  }

  /**
   * Get translated message for general messages
   */
  getMessage(key: string, args?: any, lang?: string): string {
    return this.translate(`messages.${key}`, args, lang);
  }

  /**
   * Get success response with translation
   */
  getSuccessResponse(messageKey: string, data?: any, args?: any, lang?: string) {
    return {
      success: true,
      message: this.translate(messageKey, args, lang),
      data,
    };
  }

  /**
   * Get error response with translation
   */
  getErrorResponse(messageKey: string, data?: any, args?: any, lang?: string) {
    return {
      success: false,
      message: this.translate(messageKey, args, lang),
      data,
    };
  }

  /**
   * Get available languages
   */
  getAvailableLanguages(): string[] {
    return ['en', 'es', 'fr'];
  }

  /**
   * Check if language is supported
   */
  isLanguageSupported(lang: string): boolean {
    return this.getAvailableLanguages().includes(lang);
  }

  /**
   * Get default language
   */
  getDefaultLanguage(): string {
    return 'en';
  }
}


