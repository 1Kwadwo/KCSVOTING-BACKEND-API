import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';
import { UserRole } from '../common/user-role.enum';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly auditService: AuditService,
    private readonly configService: ConfigService
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) throw new UnauthorizedException('Invalid credentials');
    
    // Check if user is verified
    if (!user.isVerified) {
      throw new UnauthorizedException('Please verify your email before logging in');
    }
    
    return user;
  }

  async login(user: { id: string; role: string; institutionId?: string | null }) {
    const payload = {
      sub: user.id,
      role: user.role,
      tenant: user.institutionId || null
    };
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
      secret: this.configService.get<string>('JWT_SECRET') || 'dev-secret'
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      expiresIn: '7d',
      secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'dev-refresh-secret'
    });
    const hashedRefresh = await bcrypt.hash(refreshToken, 10);
    await this.usersService.updateRefreshToken(user.id, hashedRefresh);
    await this.auditService.log('USER_LOGIN', user.institutionId || null, user.id, null);
    return { accessToken, refreshToken };
  }

  async register(data: {
    fullName: string;
    email: string;
    password: string;
    role?: UserRole;
    institutionId?: string | null;
    phoneNumber?: string | null;
  }) {
    const existing = await this.usersService.findByEmail(data.email);
    if (existing) throw new ConflictException('Email already exists');
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await this.usersService.create({
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      role: data.role || UserRole.VOTER,
      institutionId: data.institutionId || null,
      phoneNumber: data.phoneNumber || null,
      isVerified: false
    });
    await this.auditService.log('USER_REGISTER', data.institutionId || null, user.id, null);
    
    // Return user info without tokens - user needs to verify email first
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

  async refresh(refreshToken: string) {
    const payload = await this.jwtService.verifyAsync(refreshToken, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'dev-refresh-secret'
    });
    const user = await this.usersService.findById(payload.sub);
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const match = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!match) throw new UnauthorizedException('Invalid refresh token');
    return this.login({ id: user.id, role: user.role, institutionId: user.institutionId || null });
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null as unknown as string);
  }
}