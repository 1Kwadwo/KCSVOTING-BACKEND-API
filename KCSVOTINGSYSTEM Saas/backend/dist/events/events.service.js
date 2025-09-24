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
exports.EventsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const event_entity_1 = require("../database/entities/event.entity");
const category_entity_1 = require("../database/entities/category.entity");
const candidate_entity_1 = require("../database/entities/candidate.entity");
const orm_utils_1 = require("../common/orm.utils");
let EventsService = class EventsService {
    constructor(eventsRepo, categoriesRepo, candidatesRepo) {
        this.eventsRepo = eventsRepo;
        this.categoriesRepo = categoriesRepo;
        this.candidatesRepo = candidatesRepo;
    }
    async listActive() {
        return this.eventsRepo.find({
            where: (0, orm_utils_1.activeAndNotDeleted)({}),
            relations: ['institution', 'categories', 'categories.candidates'],
            order: { createdAt: 'DESC' }
        });
    }
    async getById(id) {
        const event = await this.eventsRepo.findOne({
            where: (0, orm_utils_1.notDeleted)({ id }),
            relations: ['institution', 'categories', 'categories.candidates']
        });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        return event;
    }
    async findAll(page = 1, limit = 10) {
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 10;
        const [events, total] = await this.eventsRepo.findAndCount({
            where: (0, orm_utils_1.notDeleted)({}),
            relations: ['institution'],
            skip: (pageNum - 1) * limitNum,
            take: limitNum,
            order: { createdAt: 'DESC' }
        });
        return {
            events,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
    async create(data) {
        const event = this.eventsRepo.create(data);
        return this.eventsRepo.save(event);
    }
    async update(id, data) {
        await this.eventsRepo.update({ id }, data);
        return this.getById(id);
    }
    async remove(id) {
        await this.eventsRepo.update({ id }, { isDeleted: true });
        return { message: 'Event deleted successfully' };
    }
    async createCategory(eventId, data) {
        const category = this.categoriesRepo.create({
            ...data,
            eventId
        });
        return this.categoriesRepo.save(category);
    }
    async getCategories(eventId) {
        return this.categoriesRepo.find({
            where: (0, orm_utils_1.notDeleted)({ eventId }),
            relations: ['candidates'],
            order: { createdAt: 'ASC' }
        });
    }
    async createCandidate(categoryId, data) {
        const candidate = this.candidatesRepo.create({
            ...data,
            categoryId
        });
        return this.candidatesRepo.save(candidate);
    }
    async getCandidates(categoryId) {
        return this.candidatesRepo.find({
            where: (0, orm_utils_1.notDeleted)({ categoryId }),
            order: { createdAt: 'ASC' }
        });
    }
};
exports.EventsService = EventsService;
exports.EventsService = EventsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(event_entity_1.Event)),
    __param(1, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(2, (0, typeorm_1.InjectRepository)(candidate_entity_1.Candidate)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], EventsService);
//# sourceMappingURL=events.service.js.map