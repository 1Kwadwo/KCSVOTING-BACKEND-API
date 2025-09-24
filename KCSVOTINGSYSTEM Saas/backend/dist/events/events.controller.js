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
exports.EventsController = void 0;
const common_1 = require("@nestjs/common");
const events_service_1 = require("./events.service");
const qr_code_service_1 = require("../qr-code/qr-code.service");
let EventsController = class EventsController {
    constructor(eventsService, qrCodeService) {
        this.eventsService = eventsService;
        this.qrCodeService = qrCodeService;
    }
    async findAll(page = 1, limit = 10) {
        return this.eventsService.findAll(page, limit);
    }
    async listActive() {
        return this.eventsService.listActive();
    }
    async findOne(id) {
        return this.eventsService.getById(id);
    }
    async create(createEventDto) {
        return this.eventsService.create(createEventDto);
    }
    async update(id, updateEventDto) {
        return this.eventsService.update(id, updateEventDto);
    }
    async remove(id) {
        return this.eventsService.remove(id);
    }
    async createCategory(eventId, createCategoryDto) {
        return this.eventsService.createCategory(eventId, createCategoryDto);
    }
    async getCategories(eventId) {
        return this.eventsService.getCategories(eventId);
    }
    async createCandidate(categoryId, createCandidateDto) {
        return this.eventsService.createCandidate(categoryId, createCandidateDto);
    }
    async getCandidates(categoryId) {
        return this.eventsService.getCandidates(categoryId);
    }
    async getEventQRCode(id, format = 'dataurl', width, margin, color, expirationHours) {
        const event = await this.eventsService.getById(id);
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
                        }),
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
                        }),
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
                        }),
                    },
                };
        }
    }
    async getCategoryQRCode(eventId, categoryId, format = 'dataurl', width, margin, color, expirationHours) {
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
            },
        };
    }
};
exports.EventsController = EventsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('active'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "listActive", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':eventId/categories'),
    __param(0, (0, common_1.Param)('eventId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)(':eventId/categories'),
    __param(0, (0, common_1.Param)('eventId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Post)('categories/:categoryId/candidates'),
    __param(0, (0, common_1.Param)('categoryId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "createCandidate", null);
__decorate([
    (0, common_1.Get)('categories/:categoryId/candidates'),
    __param(0, (0, common_1.Param)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "getCandidates", null);
__decorate([
    (0, common_1.Get)(':id/qr-code'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('format')),
    __param(2, (0, common_1.Query)('width')),
    __param(3, (0, common_1.Query)('margin')),
    __param(4, (0, common_1.Query)('color')),
    __param(5, (0, common_1.Query)('expirationHours')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, Number]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "getEventQRCode", null);
__decorate([
    (0, common_1.Get)(':eventId/categories/:categoryId/qr-code'),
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
], EventsController.prototype, "getCategoryQRCode", null);
exports.EventsController = EventsController = __decorate([
    (0, common_1.Controller)('events'),
    __metadata("design:paramtypes", [events_service_1.EventsService,
        qr_code_service_1.QrCodeService])
], EventsController);
//# sourceMappingURL=events.controller.js.map