import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { QueryUsersDto } from './dto/query-users.dto';
import { JwtAccessAuthGuard, RolesGuard } from '@/auth/guards';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserRole } from './user.model';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @UseGuards(JwtAccessAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  getUsers(@Query() query: QueryUsersDto) {
    return this.usersService.getUsers(query);
  }

  @UseGuards(JwtAccessAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/roles')
  updateUserRoles(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () =>
          new BadRequestException(
            'The user ID provided is not a valid UUID format.',
          ),
      }),
    )
    userId: string,
    @Body('roles') roles: UserRole[],
  ) {
    return this.usersService.updateUserRoles(userId, roles);
  }

  @UseGuards(JwtAccessAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/verify')
  async verifyUser(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () =>
          new BadRequestException(
            'The user ID provided is not a valid UUID format.',
          ),
      }),
    )
    userId: string,
  ) {
    await this.usersService.verifyUser(userId);
    return { message: 'User verified' };
  }
}
