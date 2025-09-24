import { OtpService } from './otp.service';
export declare class OtpCleanupService {
    private readonly otpService;
    private readonly logger;
    constructor(otpService: OtpService);
    cleanupExpiredOtps(): Promise<void>;
    deepCleanup(): Promise<void>;
}
