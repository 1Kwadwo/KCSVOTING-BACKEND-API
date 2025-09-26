import { Controller, Get } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Controller('dev')
export class DevController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    console.log('DevController initialized');
  }

  @Get('test-token')
  async getTestToken() {
    // Only allow in development
    if (process.env.NODE_ENV !== 'development') {
      return { success: false, message: 'Not allowed' };
    }

    const payload = {
      sub: 'dev-user-id',
      role: 'admin',
      institutionId: 'dev-institution',
    };

    const secret = this.configService.get<string>('JWT_SECRET');
    const expiresIn = '6h'; // short-lived for dev

    const token = this.jwtService.sign(payload, { secret, expiresIn });

    return {
      success: true,
      data: {
        user: {
          id: payload.sub,
          email: 'dev@local',
          fullName: 'Dev User',
          role: payload.role,
          institutionId: payload.institutionId,
        },
        accessToken: token,
      },
    };
  }
}
