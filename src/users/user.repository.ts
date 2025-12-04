import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { User } from './user.entity';
import { QueryUsersDto } from './dto/query-users.dto';

@Injectable()
export class UserRepository extends Repository<User> {
  constructor(private dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  findByEmail(email: string): Promise<User | null> {
    return this.findOne({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.findOne({ where: { id } });
  }

  async findByQuery(query: QueryUsersDto): Promise<{
    data: User[];
    total: number;
    limit: number;
    page: number;
    lastPage: number;
  }> {
    const { page, limit, search } = query;
    const qb = this.createQueryBuilder('user')
      .skip((page - 1) * limit)
      .take(limit);

    qb.select([
      'user.id',
      'user.email',
      'user.username',
      'user.roles',
      'user.status',
      'user.createdAt',
      'user.updatedAt',
    ]);

    if (search) {
      qb.andWhere(
        '(LOWER(user.title) LIKE LOWER(:search) OR LOWER(user.description) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }
    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      limit,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }
}
