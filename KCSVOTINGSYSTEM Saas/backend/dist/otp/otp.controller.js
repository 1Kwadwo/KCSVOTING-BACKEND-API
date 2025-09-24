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
exports.OtpController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const otp_service_1 = require("./otp.service");
const passport_1 = require("@nestjs/passport");
class SendOtpDto {
}
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], SendOtpDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SendOtpDto.prototype, "type", void 0);
class VerifyOtpDto {
}
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], VerifyOtpDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(6, 6),
    __metadata("design:type", String)
], VerifyOtpDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], VerifyOtpDto.prototype, "type", void 0);
class ResendOtpDto {
}
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], ResendOtpDto.prototype, "email", void 0);
let OtpController = class OtpController {
    constructor(otpService) {
        this.otpService = otpService;
    }
    async sendOtp(dto, req) {
        const ipAddress = req.ip || req.connection?.remoteAddress;
        const userAgent = req.headers['user-agent'];
        const code = await this.otpService.generateOtp(dto.email, dto.type || 'email_verification', ipAddress, userAgent);
        return {
            success: true,
            message: 'OTP sent successfully',
            data: {
                email: dto.email,
                type: dto.type || 'email_verification',
                expiresIn: 600
            }
        };
    }
    async verifyOtp(dto) {
        const isValid = await this.otpService.verifyOtp(dto.email, dto.code, dto.type || 'email_verification');
        return {
            success: true,
            message: 'OTP verified successfully',
            data: { verified: isValid }
        };
    }
    async verifyEmail(dto) {
        const verified = await this.otpService.verifyEmailWithOtp(dto.email, dto.code);
        return {
            success: true,
            message: 'Email verified successfully',
            data: { verified }
        };
    }
    async resendOtp(dto, req) {
        const ipAddress = req.ip || req.connection?.remoteAddress;
        const userAgent = req.headers['user-agent'];
        const code = await this.otpService.resendOtp(dto.email, ipAddress, userAgent);
        return {
            success: true,
            message: 'OTP resent successfully',
            data: {
                email: dto.email,
                expiresIn: 600
            }
        };
    }
    async getOtpStatus(email, type) {
        const status = await this.otpService.getOtpStatus(email, type || 'email_verification');
        return {
            success: true,
            data: status
        };
    }
    async cleanupExpiredOtps() {
        const cleaned = await this.otpService.cleanupAllExpiredOtps();
        return {
            success: true,
            message: 'Expired OTPs cleaned up successfully',
            data: { cleanedCount: cleaned }
        };
    }
};
exports.OtpController = OtpController;
__decorate([
    (0, common_1.Post)('send'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [SendOtpDto, Object]),
    __metadata("design:returntype", Promise)
], OtpController.prototype, "sendOtp", null);
__decorate([
    (0, common_1.Post)('verify'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [VerifyOtpDto]),
    __metadata("design:returntype", Promise)
], OtpController.prototype, "verifyOtp", null);
__decorate([
    (0, common_1.Post)('verify-email'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [VerifyOtpDto]),
    __metadata("design:returntype", Promise)
], OtpController.prototype, "verifyEmail", null);
__decorate([
    (0, common_1.Post)('resend'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ResendOtpDto, Object]),
    __metadata("design:returntype", Promise)
], OtpController.prototype, "resendOtp", null);
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Query)('email')),
    __param(1, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], OtpController.prototype, "getOtpStatus", null);
__decorate([
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, common_1.Post)('cleanup'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OtpController.prototype, "cleanupExpiredOtps", null);
exports.OtpController = OtpController = __decorate([
    (0, common_1.Controller)('otp'),
    __metadata("design:paramtypes", [otp_service_1.OtpService])
], OtpController);
//# sourceMappingURL=otp.controller.js.map