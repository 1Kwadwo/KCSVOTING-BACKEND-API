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
exports.OtpService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const otp_entity_1 = require("../database/entities/otp.entity");
const email_service_1 = require("../email/email.service");
const users_service_1 = require("../users/users.service");
const audit_service_1 = require("../audit/audit.service");
let OtpService = class OtpService {
    constructor(otpRepo, emailService, usersService, auditService) {
        this.otpRepo = otpRepo;
        this.emailService = emailService;
        this.usersService = usersService;
        this.auditService = auditService;
    }
    async generateOtp(email, type = 'email_verification', ipAddress, userAgent) {
        await this.cleanupExpiredOtps(email, type);
        const existingOtp = await this.otpRepo.findOne({
            where: { email, type, isUsed: false },
            order: { createdAt: 'DESC' }
        });
        if (existingOtp && existingOtp.expiresAt > new Date()) {
            return existingOtp.code;
        }
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 10);
        const otp = this.otpRepo.create({
            email,
            code,
            type,
            expiresAt,
            ipAddress: ipAddress || null,
            userAgent: userAgent || null
        });
        await this.otpRepo.save(otp);
        const user = await this.usersService.findByEmail(email);
        const fullName = user?.fullName;
        await this.emailService.sendOtpEmail(email, code, fullName);
        return code;
    }
    async verifyOtp(email, code, type = 'email_verification') {
        const otp = await this.otpRepo.findOne({
            where: { email, code, type, isUsed: false },
            order: { createdAt: 'DESC' }
        });
        if (!otp) {
            throw new common_1.BadRequestException('Invalid or expired OTP code');
        }
        if (otp.expiresAt < new Date()) {
            throw new common_1.BadRequestException('OTP code has expired');
        }
        await this.otpRepo.update(otp.id, { isUsed: true });
        await this.auditService.log('OTP_VERIFIED', null, null, null, { email, type });
        return true;
    }
    async verifyEmailWithOtp(email, code) {
        await this.verifyOtp(email, code, 'email_verification');
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        await this.usersService.updateVerificationStatus(user.id, true);
        await this.emailService.sendWelcomeEmail(email, user.fullName);
        await this.auditService.log('EMAIL_VERIFIED', user.institutionId || null, user.id, null);
        return true;
    }
    async resendOtp(email, ipAddress, userAgent) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.isVerified) {
            throw new common_1.BadRequestException('Email is already verified');
        }
        return this.generateOtp(email, 'email_verification', ipAddress, userAgent);
    }
    async cleanupExpiredOtps(email, type) {
        const queryBuilder = this.otpRepo.createQueryBuilder()
            .delete()
            .where('expires_at < :now', { now: new Date() });
        if (email) {
            queryBuilder.andWhere('email = :email', { email });
        }
        if (type) {
            queryBuilder.andWhere('type = :type', { type });
        }
        await queryBuilder.execute();
    }
    async getOtpStatus(email, type = 'email_verification') {
        const otp = await this.otpRepo.findOne({
            where: { email, type, isUsed: false },
            order: { createdAt: 'DESC' }
        });
        if (!otp) {
            return { hasValidOtp: false, attemptsRemaining: 3 };
        }
        const isValid = otp.expiresAt > new Date();
        return {
            hasValidOtp: isValid,
            expiresAt: otp.expiresAt,
            attemptsRemaining: 3
        };
    }
    async cleanupAllExpiredOtps() {
        const result = await this.otpRepo
            .createQueryBuilder()
            .delete()
            .where('expires_at < :now', { now: new Date() })
            .execute();
        return result.affected || 0;
    }
};
exports.OtpService = OtpService;
exports.OtpService = OtpService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(otp_entity_1.Otp)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        email_service_1.EmailService,
        users_service_1.UsersService,
        audit_service_1.AuditService])
], OtpService);
//# sourceMappingURL=otp.service.js.map