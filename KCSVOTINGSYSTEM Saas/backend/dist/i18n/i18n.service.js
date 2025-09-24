"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TranslationService = void 0;
const common_1 = require("@nestjs/common");
const nestjs_i18n_1 = require("nestjs-i18n");
let TranslationService = class TranslationService {
    constructor(i18n) {
        this.i18n = i18n;
    }
    translate(key, args, lang) {
        return this.i18n.translate(key, { args, lang });
    }
    getCommonMessage(key, args, lang) {
        return this.translate(`common.${key}`, args, lang);
    }
    getAuthMessage(key, args, lang) {
        return this.translate(`auth.${key}`, args, lang);
    }
    getEventMessage(key, args, lang) {
        return this.translate(`events.${key}`, args, lang);
    }
    getVotingMessage(key, args, lang) {
        return this.translate(`voting.${key}`, args, lang);
    }
    getCandidateMessage(key, args, lang) {
        return this.translate(`candidates.${key}`, args, lang);
    }
    getCategoryMessage(key, args, lang) {
        return this.translate(`categories.${key}`, args, lang);
    }
    getInstitutionMessage(key, args, lang) {
        return this.translate(`institutions.${key}`, args, lang);
    }
    getQRCodeMessage(key, args, lang) {
        return this.translate(`qrCode.${key}`, args, lang);
    }
    getPaymentMessage(key, args, lang) {
        return this.translate(`payments.${key}`, args, lang);
    }
    getNotificationMessage(key, args, lang) {
        return this.translate(`notifications.${key}`, args, lang);
    }
    getErrorMessage(key, args, lang) {
        return this.translate(`errors.${key}`, args, lang);
    }
    getValidationMessage(key, args, lang) {
        return this.translate(`validation.${key}`, args, lang);
    }
    getMessage(key, args, lang) {
        return this.translate(`messages.${key}`, args, lang);
    }
    getSuccessResponse(messageKey, data, args, lang) {
        return {
            success: true,
            message: this.translate(messageKey, args, lang),
            data,
        };
    }
    getErrorResponse(messageKey, data, args, lang) {
        return {
            success: false,
            message: this.translate(messageKey, args, lang),
            data,
        };
    }
    getAvailableLanguages() {
        return ['en', 'es', 'fr'];
    }
    isLanguageSupported(lang) {
        return this.getAvailableLanguages().includes(lang);
    }
    getDefaultLanguage() {
        return 'en';
    }
};
exports.TranslationService = TranslationService;
exports.TranslationService = TranslationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_i18n_1.I18nService])
], TranslationService);
//# sourceMappingURL=i18n.service.js.map