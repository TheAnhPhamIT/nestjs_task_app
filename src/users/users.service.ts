import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { UserRepository } from './user.repository';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { CreateUserDto } from './dto/create-user.dto';
import { UserRole, UserStatus } from './user.model';
import { QueryUsersDto } from './dto/query-users.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly userRepository: UserRepository,
    private configService: ConfigService,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  async getUsers(query: QueryUsersDto) {
    return this.userRepository.findByQuery(query);
  }

  async createUser(dto: CreateUserDto): Promise<Partial<User>> {
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) throw new ConflictException('Email already exists');

    const salt = this.configService.get<number>('AUTH_HASH_SALT');
    if (!salt)
      throw new InternalServerErrorException(
        'There is a problem when registering the user',
      );
    const passwordHash = await bcrypt.hash(dto.password, +salt);

    const user = this.userRepository.create({
      ...dto,
      passwordHash,
      roles: [UserRole.USER],
    });
    await this.userRepository.save(user);
    return {
      ...user,
      passwordHash: undefined,
      currentHashedRefreshToken: undefined,
    };
  }

  async setHashedRefreshToken(userId: string, hashedRefreshToken: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    user.currentHashedRefreshToken = hashedRefreshToken;
    await this.userRepository.save(user);
  }

  async removeHashedRefreshToken(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    user.currentHashedRefreshToken = null;
    await this.userRepository.save(user);
  }

  async updateUserRoles(userId: string, roles: UserRole[]) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    user.roles = roles;
    return this.userRepository.save(user);
  }

  async verifyUser(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    user.status = UserStatus.ACTIVE;
    return this.userRepository.save(user);
  }
}
