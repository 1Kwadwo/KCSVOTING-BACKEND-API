import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private readonly configService;
    private readonly logger;
    private transporter?;
    constructor(configService: ConfigService);
    private initializeTransporter;
    private getSmtpConfigForEmail;
    sendOtpEmail(email: string, otpCode: string, fullName?: string): Promise<boolean>;
    sendWelcomeEmail(email: string, fullName: string): Promise<boolean>;
    private sendEmail;
    private generateOtpEmailHtml;
    private generateOtpEmailText;
    private generateWelcomeEmailHtml;
    private generateWelcomeEmailText;
}
