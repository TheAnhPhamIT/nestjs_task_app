// src/auth/strategies/jwt.strategy.ts
import { UserRole, UserStatus } from '@/users/user.model';
import { UsersService } from '@/users/users.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(
  Strategy,
  'jwt-access',
) {
  constructor(
    cfg: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // or from cookie
      ignoreExpiration: false,
      secretOrKey: cfg.get<string>('AUTH_ACCESS_TOKEN_SECRET')!,
    });
  }

  async validate(payload: { sub: string; email: string; roles: string[] }) {
    // Fetch user from DB using the payload ID
    const user = await this.usersService.findById(payload.sub);

    if (!user || user.status === UserStatus.INACTIVE) {
      // If the user is inactive or doesn't exist, throw an exception
      throw new UnauthorizedException('Your account has been deactivated.');
    } else if (user.status === UserStatus.UNVERIFIED) {
      // If the user is unverified, throw an exception
      throw new UnauthorizedException('Your account is not verified yet.');
    }

    return {
      id: payload.sub,
      email: payload.email,
      roles: payload.roles,
      isAdmin: payload.roles.includes(UserRole.ADMIN),
    };
  }
}
