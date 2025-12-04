import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<Omit<User, 'passwordHash' | 'currentHashedRefreshToken'> | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    const match = await bcrypt.compare(password, user.passwordHash);
    if (match) {
      return {
        ...user,
        passwordHash: undefined,
        currentHashedRefreshToken: undefined,
      } as Omit<User, 'passwordHash' | 'currentHashedRefreshToken'>;
    }
    return null;
  }

  async login(user: User) {
    const payload = {
      email: user.email,
      sub: user.id,
      roles: user.roles,
      username: user.username,
    };
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<number>('AUTH_ACCESS_TOKEN_EXPIRES_IN'),
      secret: this.configService.get<string>('AUTH_ACCESS_TOKEN_SECRET'),
    });
    const refreshToken = this.jwtService.sign(
      { sub: user.id, username: user.username },
      {
        expiresIn: this.configService.get<number>(
          'AUTH_REFRESH_TOKEN_EXPIRES_IN',
        ),
        secret: this.configService.get<string>('AUTH_REFRESH_TOKEN_SECRET'),
      },
    );
    // store hashed refresh token
    const hashed = await bcrypt.hash(
      refreshToken,
      +this.configService.get<string>('AUTH_HASH_SALT')!,
    );
    await this.usersService.setHashedRefreshToken(user.id, hashed);
    return { accessToken, refreshToken };
  }

  async logout(userId: string) {
    await this.usersService.removeHashedRefreshToken(userId);
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.currentHashedRefreshToken)
      throw new UnauthorizedException(
        'User not found or refresh token not found',
      );

    const isMatch = await bcrypt.compare(
      refreshToken,
      user.currentHashedRefreshToken,
    );
    if (!isMatch) throw new UnauthorizedException('Invalid refresh token');

    // rotate tokens
    return this.login(user);
  }
}
