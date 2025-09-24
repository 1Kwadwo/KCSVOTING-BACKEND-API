import { OtpService } from './otp.service';
declare class SendOtpDto {
    email: string;
    type?: string;
}
declare class VerifyOtpDto {
    email: string;
    code: string;
    type?: string;
}
declare class ResendOtpDto {
    email: string;
}
export declare class OtpController {
    private readonly otpService;
    constructor(otpService: OtpService);
    sendOtp(dto: SendOtpDto, req: any): Promise<{
        success: boolean;
        message: string;
        data: {
            email: string;
            type: string;
            expiresIn: number;
        };
    }>;
    verifyOtp(dto: VerifyOtpDto): Promise<{
        success: boolean;
        message: string;
        data: {
            verified: boolean;
        };
    }>;
    verifyEmail(dto: VerifyOtpDto): Promise<{
        success: boolean;
        message: string;
        data: {
            verified: boolean;
        };
    }>;
    resendOtp(dto: ResendOtpDto, req: any): Promise<{
        success: boolean;
        message: string;
        data: {
            email: string;
            expiresIn: number;
        };
    }>;
    getOtpStatus(email: string, type?: string): Promise<{
        success: boolean;
        data: {
            hasValidOtp: boolean;
            expiresAt?: Date;
            attemptsRemaining: number;
        };
    }>;
    cleanupExpiredOtps(): Promise<{
        success: boolean;
        message: string;
        data: {
            cleanedCount: number;
        };
    }>;
}
export {};
