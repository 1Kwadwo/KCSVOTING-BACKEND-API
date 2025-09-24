export declare class Otp {
    id: string;
    email: string;
    code: string;
    type: string;
    isUsed: boolean;
    expiresAt: Date;
    ipAddress?: string | null;
    userAgent?: string | null;
    createdAt: Date;
    updatedAt: Date;
}
