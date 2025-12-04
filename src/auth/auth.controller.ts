import {
  Body,
  Controller,
  Post,
  Request,
  Response,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { User } from 'src/users/user.entity';
import type { Request as Req, Response as Res } from 'express';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UsersService } from '../users/users.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAccessAuthGuard, JwtRefreshAuthGuard } from './guards';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
  ) {}
  @Post('/register')
  async register(@Body() body: CreateUserDto) {
    return this.usersService.createUser(body);
  }

  @UseGuards(LocalAuthGuard)
  @Post('/login')
  async login(
    @Request() req: { user: User; [key: string]: any },
    @Response() res: Res,
  ) {
    const tokens = await this.authService.login(req.user);
    // Set httpOnly secure cookie for refresh token
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/auth/refresh',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return res.status(200).json({
      accessToken: tokens.accessToken,
    });
  }

  @UseGuards(JwtRefreshAuthGuard)
  @Post('refresh')
  async refresh(@Request() req: { user: User } & Req, @Response() res: Res) {
    const refreshToken = req.cookies.refreshToken as string;
    if (!refreshToken)
      throw new UnauthorizedException('Refresh token not found');
    const { id } = req.user;
    const tokens = await this.authService.refreshTokens(id, refreshToken);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/auth/refresh',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return res.status(200).json({ accessToken: tokens.accessToken });
  }

  @UseGuards(JwtAccessAuthGuard)
  @Post('/logout')
  async logout(@Request() req: { user: User }, @Response() res: Res) {
    const { id: userId } = req.user;
    await this.authService.logout(userId);
    res.clearCookie('refreshToken', {
      path: '/auth/refresh',
    });
    return res.sendStatus(200);
  }
}
