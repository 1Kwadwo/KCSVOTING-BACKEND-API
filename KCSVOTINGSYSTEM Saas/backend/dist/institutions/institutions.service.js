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
exports.InstitutionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const institution_entity_1 = require("../database/entities/institution.entity");
const orm_utils_1 = require("../common/orm.utils");
let InstitutionsService = class InstitutionsService {
    constructor(institutionsRepo) {
        this.institutionsRepo = institutionsRepo;
    }
    async findAll(page = 1, limit = 10) {
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 10;
        const [institutions, total] = await this.institutionsRepo.findAndCount({
            where: (0, orm_utils_1.notDeleted)({}),
            skip: (pageNum - 1) * limitNum,
            take: limitNum,
            order: { createdAt: 'DESC' }
        });
        return {
            institutions,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
    async findById(id) {
        const institution = await this.institutionsRepo.findOne({
            where: (0, orm_utils_1.notDeleted)({ id })
        });
        if (!institution) {
            throw new common_1.NotFoundException('Institution not found');
        }
        return institution;
    }
    async findBySlug(slug) {
        const institution = await this.institutionsRepo.findOne({
            where: (0, orm_utils_1.notDeleted)({ slug })
        });
        if (!institution) {
            throw new common_1.NotFoundException('Institution not found');
        }
        return institution;
    }
    async create(data) {
        const institution = this.institutionsRepo.create(data);
        return this.institutionsRepo.save(institution);
    }
    async update(id, data) {
        await this.institutionsRepo.update({ id }, data);
        return this.findById(id);
    }
    async remove(id) {
        await this.institutionsRepo.update({ id }, { isDeleted: true });
        return { message: 'Institution deleted successfully' };
    }
};
exports.InstitutionsService = InstitutionsService;
exports.InstitutionsService = InstitutionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(institution_entity_1.Institution)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], InstitutionsService);
//# sourceMappingURL=institutions.service.js.map