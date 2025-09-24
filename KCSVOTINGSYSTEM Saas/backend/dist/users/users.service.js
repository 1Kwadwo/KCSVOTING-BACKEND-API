"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const user_entity_1 = require("../database/entities/user.entity");
const orm_utils_1 = require("../common/orm.utils");
const user_role_enum_1 = require("../common/user-role.enum");
let UsersService = class UsersService {
    constructor(usersRepo) {
        this.usersRepo = usersRepo;
    }
    findByEmail(email) {
        return this.usersRepo.findOne({ where: (0, orm_utils_1.notDeleted)({ email }) });
    }
    findById(id) {
        return this.usersRepo.findOne({ where: (0, orm_utils_1.notDeleted)({ id }) });
    }
    async updateRefreshToken(userId, refreshToken) {
        await this.usersRepo.update({ id: userId }, { refreshTokenHash: refreshToken });
    }
    async create(data) {
        if (data.email) {
            const existing = await this.findByEmail(data.email);
            if (existing) {
                throw new common_1.ConflictException('Email already exists');
            }
        }
        let userData;
        if ('password' in data) {
            const createData = data;
            const passwordHash = await bcrypt.hash(createData.password, 10);
            userData = {
                fullName: createData.fullName,
                email: createData.email,
                passwordHash,
                role: createData.role || user_role_enum_1.UserRole.VOTER,
                institutionId: createData.institutionId || null,
                phoneNumber: createData.phoneNumber || null,
                isVerified: createData.isVerified !== undefined ? createData.isVerified : false,
                isDeleted: false
            };
        }
        else {
            userData = {
                ...data,
                role: data.role || user_role_enum_1.UserRole.VOTER,
                isVerified: data.isVerified !== undefined ? data.isVerified : false,
                isDeleted: false
            };
        }
        const user = this.usersRepo.create(userData);
        return this.usersRepo.save(user);
    }
    async updateVerificationStatus(userId, isVerified) {
        await this.usersRepo.update({ id: userId }, { isVerified });
    }
    async findAll(page = 1, limit = 10) {
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 10;
        const [users, total] = await this.usersRepo.findAndCount({
            where: (0, orm_utils_1.notDeleted)({}),
            skip: (pageNum - 1) * limitNum,
            take: limitNum,
            order: { createdAt: 'DESC' }
        });
        return {
            users,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
    async update(id, data) {
        await this.usersRepo.update({ id }, data);
        return this.findById(id);
    }
    async remove(id) {
        await this.usersRepo.update({ id }, { isDeleted: true });
        return { message: 'User deleted successfully' };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map