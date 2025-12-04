import { DataSource, Repository } from 'typeorm';
import { Task } from './task.entity';
import { TaskStatus } from './task.model';
import { CreateTaskDto } from './dto/create-task.dto';
import { Injectable } from '@nestjs/common';
import { QueryTasksDto } from './dto/query-tasks.dto';

@Injectable()
export class TaskRepository extends Repository<Task> {
  constructor(private dataSource: DataSource) {
    super(Task, dataSource.createEntityManager());
  }
  findByStatus(status: TaskStatus): Promise<Task[]> {
    return this.find({ where: { status } });
  }

  createTask(createTaskDto: CreateTaskDto): Promise<Task> {
    const { title, description, createdBy } = createTaskDto;
    const task = this.create({
      title,
      description,
      createdById: createdBy,
    });
    return this.save(task);
  }

  findById(id: string): Promise<Task | null> {
    return this.findOne({
      where: { id },
      relations: ['createdBy'],
      select: { createdBy: { email: true, username: true, id: true } },
    });
  }

  async findByQuery(query: QueryTasksDto): Promise<{
    data: Task[];
    total: number;
    limit: number;
    page: number;
    lastPage: number;
  }> {
    const { page, limit, search, sortBy, sortOrder, createdBy } = query;
    const qb = this.createQueryBuilder('task')
      .orderBy(`task.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    qb.leftJoinAndSelect('task.createdBy', 'user');

    qb.select(['task', 'user.email', 'user.username', 'user.id']);

    if (search) {
      qb.andWhere(
        '(LOWER(task.title) LIKE LOWER(:search) OR LOWER(task.description) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    if (createdBy) {
      qb.andWhere('task.createdBy = :createdBy', { createdBy });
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
