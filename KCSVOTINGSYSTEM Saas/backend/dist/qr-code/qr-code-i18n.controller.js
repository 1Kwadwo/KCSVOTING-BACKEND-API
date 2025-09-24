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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrCodeI18nController = void 0;
const common_1 = require("@nestjs/common");
const qr_code_service_1 = require("./qr-code.service");
const events_service_1 = require("../events/events.service");
const i18n_service_1 = require("../i18n/i18n.service");
let QrCodeI18nController = class QrCodeI18nController {
    constructor(qrCodeService, eventsService, translationService) {
        this.qrCodeService = qrCodeService;
        this.eventsService = eventsService;
        this.translationService = translationService;
    }
    async generateEventQRCode(eventId, format = 'dataurl', width, margin, color, expirationHours, lang) {
        const event = await this.eventsService.getById(eventId);
        if (!event) {
            return this.translationService.getErrorResponse('events.eventNotFound', null, {}, lang);
        }
        const options = {};
        if (width)
            options.width = width;
        if (margin)
            options.margin = margin;
        if (color) {
            options.color = {
                dark: color,
                light: '#FFFFFF',
            };
        }
        const expiration = expirationHours || 24;
        try {
            let qrCode;
            switch (format) {
                case 'svg':
                    qrCode = await this.qrCodeService.generateVotingQRCodeSVG(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
                    break;
                case 'buffer':
                    const buffer = await this.qrCodeService.generateVotingQRCodeBuffer(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
                    qrCode = buffer.toString('base64');
                    break;
                default:
                    qrCode = await this.qrCodeService.generateVotingQRCode(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
            }
            return this.translationService.getSuccessResponse('qrCode.qrCodeGenerated', {
                qrCode,
                event: {
                    id: event.id,
                    name: event.name,
                    slug: event.slug,
                    institutionSlug: event.institution.slug,
                },
                votingUrl: this.qrCodeService.generateVotingURL({
                    eventId: event.id,
                    institutionId: event.institutionId,
                    eventSlug: event.slug,
                    institutionSlug: event.institution.slug,
                    timestamp: Date.now(),
                }),
                expirationHours: expiration,
                expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
            }, {}, lang);
        }
        catch (error) {
            return this.translationService.getErrorResponse('qrCode.qrCodeFailed', null, { error: error.message }, lang);
        }
    }
    async generateCategoryQRCode(eventId, categoryId, format = 'dataurl', width, margin, color, expirationHours, lang) {
        const event = await this.eventsService.getById(eventId);
        if (!event) {
            return this.translationService.getErrorResponse('events.eventNotFound', null, {}, lang);
        }
        const options = {};
        if (width)
            options.width = width;
        if (margin)
            options.margin = margin;
        if (color) {
            options.color = {
                dark: color,
                light: '#FFFFFF',
            };
        }
        const expiration = expirationHours || 24;
        try {
            const qrCode = await this.qrCodeService.generateCategoryQRCode(event.id, event.institutionId, event.slug, event.institution.slug, categoryId, options, expiration);
            return this.translationService.getSuccessResponse('qrCode.qrCodeGenerated', {
                qrCode,
                event: {
                    id: event.id,
                    name: event.name,
                    slug: event.slug,
                    institutionSlug: event.institution.slug,
                },
                categoryId,
                votingUrl: this.qrCodeService.generateVotingURL({
                    eventId: event.id,
                    institutionId: event.institutionId,
                    eventSlug: event.slug,
                    institutionSlug: event.institution.slug,
                    timestamp: Date.now(),
                }),
                expirationHours: expiration,
                expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
            }, {}, lang);
        }
        catch (error) {
            return this.translationService.getErrorResponse('qrCode.qrCodeFailed', null, { error: error.message }, lang);
        }
    }
    async validateQRCode(qrData, lang) {
        const parsedData = this.qrCodeService.parseAndValidateQRCode(qrData);
        if (!parsedData) {
            return this.translationService.getErrorResponse('qrCode.qrCodeInvalid', null, {}, lang);
        }
        if (this.qrCodeService.isExpired(parsedData)) {
            return this.translationService.getErrorResponse('qrCode.qrCodeExpired', {
                remainingTime: 0,
                isExpired: true,
            }, {}, lang);
        }
        const event = await this.eventsService.getById(parsedData.eventId);
        if (!event || !event.isActive) {
            return this.translationService.getErrorResponse('events.eventNotFound', null, {}, lang);
        }
        const remainingTime = this.qrCodeService.getRemainingTime(parsedData);
        return this.translationService.getSuccessResponse('qrCode.qrCodeValid', {
            event: {
                id: event.id,
                name: event.name,
                slug: event.slug,
                institutionSlug: event.institution.slug,
                isActive: event.isActive,
                startsAt: event.startsAt,
                endsAt: event.endsAt,
            },
            votingUrl: this.qrCodeService.generateVotingURL(parsedData),
            remainingTime: Math.round(remainingTime * 100) / 100,
            isExpired: false,
            expiresAt: parsedData.expiresAt ? new Date(parsedData.expiresAt).toISOString() : null,
        }, {}, lang);
    }
    async getPublicEventQRCode(institutionSlug, eventSlug, format = 'dataurl', width, margin, color, expirationHours, lang) {
        const events = await this.eventsService.findAll(1, 1000);
        const event = events.events.find((e) => e.institution.slug === institutionSlug && e.slug === eventSlug);
        if (!event) {
            return this.translationService.getErrorResponse('events.eventNotFound', null, {}, lang);
        }
        const options = {};
        if (width)
            options.width = width;
        if (margin)
            options.margin = margin;
        if (color) {
            options.color = {
                dark: color,
                light: '#FFFFFF',
            };
        }
        const expiration = expirationHours || 24;
        try {
            let qrCode;
            switch (format) {
                case 'svg':
                    qrCode = await this.qrCodeService.generateVotingQRCodeSVG(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
                    break;
                case 'buffer':
                    const buffer = await this.qrCodeService.generateVotingQRCodeBuffer(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
                    qrCode = buffer.toString('base64');
                    break;
                default:
                    qrCode = await this.qrCodeService.generateVotingQRCode(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
            }
            return this.translationService.getSuccessResponse('qrCode.qrCodeGenerated', {
                qrCode,
                event: {
                    id: event.id,
                    name: event.name,
                    slug: event.slug,
                    institutionSlug: event.institution.slug,
                },
                votingUrl: this.qrCodeService.generateVotingURL({
                    eventId: event.id,
                    institutionId: event.institutionId,
                    eventSlug: event.slug,
                    institutionSlug: event.institution.slug,
                    timestamp: Date.now(),
                }),
                expirationHours: expiration,
                expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
            }, {}, lang);
        }
        catch (error) {
            return this.translationService.getErrorResponse('qrCode.qrCodeFailed', null, { error: error.message }, lang);
        }
    }
    getAvailableLanguages() {
        return {
            success: true,
            data: {
                languages: this.translationService.getAvailableLanguages(),
                defaultLanguage: this.translationService.getDefaultLanguage(),
            },
        };
    }
    getTranslation(key, lang, args) {
        try {
            const parsedArgs = args ? JSON.parse(args) : {};
            const translation = this.translationService.translate(key, parsedArgs, lang);
            return {
                success: true,
                data: {
                    key,
                    translation,
                    language: lang || this.translationService.getDefaultLanguage(),
                },
            };
        }
        catch (error) {
            return this.translationService.getErrorResponse('errors.validationError', null, { error: error.message }, lang);
        }
    }
};
exports.QrCodeI18nController = QrCodeI18nController;
__decorate([
    (0, common_1.Get)('event/:eventId'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Query)('format')),
    __param(2, (0, common_1.Query)('width')),
    __param(3, (0, common_1.Query)('margin')),
    __param(4, (0, common_1.Query)('color')),
    __param(5, (0, common_1.Query)('expirationHours')),
    __param(6, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, Number, String]),
    __metadata("design:returntype", Promise)
], QrCodeI18nController.prototype, "generateEventQRCode", null);
__decorate([
    (0, common_1.Get)('event/:eventId/category/:categoryId'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Param)('categoryId')),
    __param(2, (0, common_1.Query)('format')),
    __param(3, (0, common_1.Query)('width')),
    __param(4, (0, common_1.Query)('margin')),
    __param(5, (0, common_1.Query)('color')),
    __param(6, (0, common_1.Query)('expirationHours')),
    __param(7, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, Number, String, Number, String]),
    __metadata("design:returntype", Promise)
], QrCodeI18nController.prototype, "generateCategoryQRCode", null);
__decorate([
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)('qrData')),
    __param(1, (0, common_1.Body)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], QrCodeI18nController.prototype, "validateQRCode", null);
__decorate([
    (0, common_1.Get)('public/:institutionSlug/:eventSlug'),
    __param(0, (0, common_1.Param)('institutionSlug')),
    __param(1, (0, common_1.Param)('eventSlug')),
    __param(2, (0, common_1.Query)('format')),
    __param(3, (0, common_1.Query)('width')),
    __param(4, (0, common_1.Query)('margin')),
    __param(5, (0, common_1.Query)('color')),
    __param(6, (0, common_1.Query)('expirationHours')),
    __param(7, (0, common_1.Query)('lang')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, Number, String, Number, String]),
    __metadata("design:returntype", Promise)
], QrCodeI18nController.prototype, "getPublicEventQRCode", null);
__decorate([
    (0, common_1.Get)('languages'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], QrCodeI18nController.prototype, "getAvailableLanguages", null);
__decorate([
    (0, common_1.Get)('translate/:key'),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Query)('lang')),
    __param(2, (0, common_1.Query)('args')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], QrCodeI18nController.prototype, "getTranslation", null);
exports.QrCodeI18nController = QrCodeI18nController = __decorate([
    (0, common_1.Controller)('qr-code'),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => events_service_1.EventsService))),
    __metadata("design:paramtypes", [qr_code_service_1.QrCodeService,
        events_service_1.EventsService,
        i18n_service_1.TranslationService])
], QrCodeI18nController);
//# sourceMappingURL=qr-code-i18n.controller.js.map