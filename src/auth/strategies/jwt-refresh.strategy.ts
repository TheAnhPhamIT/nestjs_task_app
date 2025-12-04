// src/auth/strategies/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(cfg: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          if (req.cookies && req.cookies.refreshToken) {
            return req.cookies.refreshToken as string;
          }
          return null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: cfg.get<string>('AUTH_REFRESH_TOKEN_SECRET')!,
    });
  }

  validate(payload: { sub: string }) {
    return { id: payload.sub };
  }
}
