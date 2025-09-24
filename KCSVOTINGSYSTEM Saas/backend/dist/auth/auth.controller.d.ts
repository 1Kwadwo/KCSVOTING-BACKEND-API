import { AuthService } from './auth.service';
import { OtpService } from '../otp/otp.service';
export declare class AuthController {
    private readonly authService;
    private readonly otpService;
    constructor(authService: AuthService, otpService: OtpService);
    login(loginDto: {
        email: string;
        password: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            user: {
                id: string;
                email: string;
                fullName: string;
                role: import("../database/entities/user.entity").UserRole;
                institutionId: string;
            };
            accessToken: string;
            refreshToken: string;
        };
    }>;
    register(registerDto: {
        fullName: string;
        email: string;
        password: string;
        role?: string;
        institutionId?: string;
        phoneNumber?: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            user: {
                id: string;
                fullName: string;
                email: string;
                role: import("../database/entities/user.entity").UserRole;
                isVerified: boolean;
            };
        };
    }>;
    verifyEmail(verifyDto: {
        email: string;
        code: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            verified: boolean;
        };
    }>;
}
