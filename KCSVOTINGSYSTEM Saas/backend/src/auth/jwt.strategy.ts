import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'dev-secret'
    });
  }

  async validate(payload: any) {
    // payload contains sub, role, tenant from your AuthService login()
    const user = await this.usersService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Remove sensitive fields before attaching to req.user
    const { passwordHash, refreshTokenHash, ...safeUser } = user;

    return {
      ...safeUser,
      role: payload.role,
      tenant: payload.tenant
    };
  }
}

