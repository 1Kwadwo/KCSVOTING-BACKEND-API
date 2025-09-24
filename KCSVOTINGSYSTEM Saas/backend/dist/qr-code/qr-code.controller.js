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
exports.QrCodeController = void 0;
const common_1 = require("@nestjs/common");
const qr_code_service_1 = require("./qr-code.service");
const events_service_1 = require("../events/events.service");
let QrCodeController = class QrCodeController {
    constructor(qrCodeService, eventsService) {
        this.qrCodeService = qrCodeService;
        this.eventsService = eventsService;
    }
    async generateEventQRCode(eventId, format = 'dataurl', width, margin, color, expirationHours, lang) {
        const event = await this.eventsService.getById(eventId);
        if (!event) {
            throw new Error('Event not found');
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
        switch (format) {
            case 'svg':
                return {
                    success: true,
                    data: {
                        qrCode: await this.qrCodeService.generateVotingQRCodeSVG(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration),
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
                            expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
                        }),
                        expirationHours: expiration,
                        expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
                    },
                };
            case 'buffer':
                const buffer = await this.qrCodeService.generateVotingQRCodeBuffer(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
                return {
                    success: true,
                    data: {
                        qrCode: buffer.toString('base64'),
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
                            expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
                        }),
                        expirationHours: expiration,
                        expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
                    },
                };
            default:
                return {
                    success: true,
                    data: {
                        qrCode: await this.qrCodeService.generateVotingQRCode(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration),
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
                            expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
                        }),
                        expirationHours: expiration,
                        expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
                    },
                };
        }
    }
    async generateCategoryQRCode(eventId, categoryId, format = 'dataurl', width, margin, color, expirationHours) {
        const event = await this.eventsService.getById(eventId);
        if (!event) {
            throw new Error('Event not found');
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
        const qrCode = await this.qrCodeService.generateCategoryQRCode(event.id, event.institutionId, event.slug, event.institution.slug, categoryId, options, expiration);
        return {
            success: true,
            data: {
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
            },
        };
    }
    async validateQRCode(qrData) {
        const parsedData = this.qrCodeService.parseAndValidateQRCode(qrData);
        if (!parsedData) {
            return {
                success: false,
                message: 'Invalid QR code data',
                data: null,
            };
        }
        if (this.qrCodeService.isExpired(parsedData)) {
            return {
                success: false,
                message: 'QR code has expired',
                data: {
                    remainingTime: 0,
                    isExpired: true,
                },
            };
        }
        const event = await this.eventsService.getById(parsedData.eventId);
        if (!event || !event.isActive) {
            return {
                success: false,
                message: 'Event not found or inactive',
                data: null,
            };
        }
        const remainingTime = this.qrCodeService.getRemainingTime(parsedData);
        return {
            success: true,
            message: 'QR code is valid',
            data: {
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
            },
        };
    }
    async getPublicEventQRCode(institutionSlug, eventSlug, format = 'dataurl', width, margin, color, expirationHours) {
        const events = await this.eventsService.findAll(1, 1000);
        const event = events.events.find((e) => e.institution.slug === institutionSlug && e.slug === eventSlug);
        if (!event) {
            throw new Error('Event not found');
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
        switch (format) {
            case 'svg':
                return {
                    success: true,
                    data: {
                        qrCode: await this.qrCodeService.generateVotingQRCodeSVG(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration),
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
                            expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
                        }),
                        expirationHours: expiration,
                        expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
                    },
                };
            case 'buffer':
                const buffer = await this.qrCodeService.generateVotingQRCodeBuffer(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration);
                return {
                    success: true,
                    data: {
                        qrCode: buffer.toString('base64'),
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
                            expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
                        }),
                        expirationHours: expiration,
                        expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
                    },
                };
            default:
                return {
                    success: true,
                    data: {
                        qrCode: await this.qrCodeService.generateVotingQRCode(event.id, event.institutionId, event.slug, event.institution.slug, options, expiration),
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
                            expiresAt: Date.now() + (expiration * 60 * 60 * 1000),
                        }),
                        expirationHours: expiration,
                        expiresAt: new Date(Date.now() + (expiration * 60 * 60 * 1000)).toISOString(),
                    },
                };
        }
    }
    getAvailableLanguages() {
        return {
            success: true,
            data: {
                languages: ['en'],
                defaultLanguage: 'en',
            },
        };
    }
    getTranslation(key, lang, args) {
        try {
            const parsedArgs = args ? JSON.parse(args) : {};
            const translation = `Translation for ${key}`;
            return {
                success: true,
                data: {
                    key,
                    translation,
                    language: lang || 'en',
                },
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Validation error',
                error: error.message,
            };
        }
    }
};
exports.QrCodeController = QrCodeController;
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
], QrCodeController.prototype, "generateEventQRCode", null);
__decorate([
    (0, common_1.Get)('event/:eventId/category/:categoryId'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Param)('categoryId')),
    __param(2, (0, common_1.Query)('format')),
    __param(3, (0, common_1.Query)('width')),
    __param(4, (0, common_1.Query)('margin')),
    __param(5, (0, common_1.Query)('color')),
    __param(6, (0, common_1.Query)('expirationHours')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, Number, String, Number]),
    __metadata("design:returntype", Promise)
], QrCodeController.prototype, "generateCategoryQRCode", null);
__decorate([
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)('qrData')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], QrCodeController.prototype, "validateQRCode", null);
__decorate([
    (0, common_1.Get)('public/:institutionSlug/:eventSlug'),
    __param(0, (0, common_1.Param)('institutionSlug')),
    __param(1, (0, common_1.Param)('eventSlug')),
    __param(2, (0, common_1.Query)('format')),
    __param(3, (0, common_1.Query)('width')),
    __param(4, (0, common_1.Query)('margin')),
    __param(5, (0, common_1.Query)('color')),
    __param(6, (0, common_1.Query)('expirationHours')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, Number, String, Number]),
    __metadata("design:returntype", Promise)
], QrCodeController.prototype, "getPublicEventQRCode", null);
__decorate([
    (0, common_1.Get)('languages'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], QrCodeController.prototype, "getAvailableLanguages", null);
__decorate([
    (0, common_1.Get)('translate/:key'),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Query)('lang')),
    __param(2, (0, common_1.Query)('args')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], QrCodeController.prototype, "getTranslation", null);
exports.QrCodeController = QrCodeController = __decorate([
    (0, common_1.Controller)('qr-code'),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => events_service_1.EventsService))),
    __metadata("design:paramtypes", [qr_code_service_1.QrCodeService,
        events_service_1.EventsService])
], QrCodeController);
//# sourceMappingURL=qr-code.controller.js.map