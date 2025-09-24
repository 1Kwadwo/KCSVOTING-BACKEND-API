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
var OtpCleanupService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OtpCleanupService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const otp_service_1 = require("./otp.service");
let OtpCleanupService = OtpCleanupService_1 = class OtpCleanupService {
    constructor(otpService) {
        this.otpService = otpService;
        this.logger = new common_1.Logger(OtpCleanupService_1.name);
    }
    async cleanupExpiredOtps() {
        try {
            this.logger.log('Starting OTP cleanup job...');
            const cleanedCount = await this.otpService.cleanupAllExpiredOtps();
            this.logger.log(`OTP cleanup completed. Removed ${cleanedCount} expired OTPs.`);
        }
        catch (error) {
            this.logger.error('Error during OTP cleanup:', error);
        }
    }
    async deepCleanup() {
        try {
            this.logger.log('Starting deep OTP cleanup job...');
            const cleanedCount = await this.otpService.cleanupAllExpiredOtps();
            this.logger.log(`Deep OTP cleanup completed. Removed ${cleanedCount} expired OTPs.`);
        }
        catch (error) {
            this.logger.error('Error during deep OTP cleanup:', error);
        }
    }
};
exports.OtpCleanupService = OtpCleanupService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OtpCleanupService.prototype, "cleanupExpiredOtps", null);
__decorate([
    (0, schedule_1.Cron)('0 */6 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OtpCleanupService.prototype, "deepCleanup", null);
exports.OtpCleanupService = OtpCleanupService = OtpCleanupService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [otp_service_1.OtpService])
], OtpCleanupService);
//# sourceMappingURL=otp-cleanup.service.js.map