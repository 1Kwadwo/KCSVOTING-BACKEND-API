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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcrypt"));
const users_service_1 = require("../users/users.service");
const audit_service_1 = require("../audit/audit.service");
const user_role_enum_1 = require("../common/user-role.enum");
const config_1 = require("@nestjs/config");
let AuthService = class AuthService {
    constructor(usersService, jwtService, auditService, configService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.auditService = auditService;
        this.configService = configService;
    }
    async validateUser(email, password) {
        const user = await this.usersService.findByEmail(email);
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match)
            throw new common_1.UnauthorizedException('Invalid credentials');
        if (!user.isVerified) {
            throw new common_1.UnauthorizedException('Please verify your email before logging in');
        }
        return user;
    }
    async login(user) {
        const payload = {
            sub: user.id,
            role: user.role,
            tenant: user.institutionId || null
        };
        const accessToken = await this.jwtService.signAsync(payload, {
            expiresIn: '15m',
            secret: this.configService.get('JWT_SECRET') || 'dev-secret'
        });
        const refreshToken = await this.jwtService.signAsync(payload, {
            expiresIn: '7d',
            secret: this.configService.get('JWT_REFRESH_SECRET') || 'dev-refresh-secret'
        });
        const hashedRefresh = await bcrypt.hash(refreshToken, 10);
        await this.usersService.updateRefreshToken(user.id, hashedRefresh);
        await this.auditService.log('USER_LOGIN', user.institutionId || null, user.id, null);
        return { accessToken, refreshToken };
    }
    async register(data) {
        const existing = await this.usersService.findByEmail(data.email);
        if (existing)
            throw new common_1.ConflictException('Email already exists');
        const passwordHash = await bcrypt.hash(data.password, 10);
        const user = await this.usersService.create({
            fullName: data.fullName,
            email: data.email,
            passwordHash,
            role: data.role || user_role_enum_1.UserRole.VOTER,
            institutionId: data.institutionId || null,
            phoneNumber: data.phoneNumber || null,
            isVerified: false
        });
        await this.auditService.log('USER_REGISTER', data.institutionId || null, user.id, null);
        return {
            success: true,
            message: 'Registration successful. Please check your email for verification code.',
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified
            }
        };
    }
    async refresh(refreshToken) {
        const payload = await this.jwtService.verifyAsync(refreshToken, {
            secret: this.configService.get('JWT_REFRESH_SECRET') || 'dev-refresh-secret'
        });
        const user = await this.usersService.findById(payload.sub);
        if (!user || !user.refreshTokenHash) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const match = await bcrypt.compare(refreshToken, user.refreshTokenHash);
        if (!match)
            throw new common_1.UnauthorizedException('Invalid refresh token');
        return this.login({ id: user.id, role: user.role, institutionId: user.institutionId || null });
    }
    async logout(userId) {
        await this.usersService.updateRefreshToken(userId, null);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        audit_service_1.AuditService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map