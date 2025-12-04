import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TaskRepository } from './task.repository';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { TaskStatus } from './task.model';

@Injectable()
export class TaskService {
  constructor(private readonly taskRepository: TaskRepository) {}

  async getTasks(query: QueryTasksDto, userId?: string | null) {
    if (userId) {
      query = { ...query, createdBy: userId };
    }
    return this.taskRepository.findByQuery(query);
  }

  async getTask(id: string): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) throw new NotFoundException(`Task with id: ${id} not found`);
    return task;
  }

  async createTask(
    createTaskDto: CreateTaskDto,
    userId?: string,
  ): Promise<Task> {
    return this.taskRepository.createTask({
      ...createTaskDto,
      createdBy: userId,
    });
  }

  async deleteTask(id: string): Promise<void> {
    const result = await this.taskRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Task with id: ${id} not found`);
    }
  }

  async updateTask(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    let task = await this.taskRepository.findById(id);
    if (!task) throw new NotFoundException(`Task with id: ${id} not found`);
    task = { ...task, ...updateTaskDto };
    return this.taskRepository.save(task);
  }

  async updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
    const task = await this.taskRepository.findById(id);
    if (!task) throw new NotFoundException(`Task with id: ${id} not found`);
    if (task.status === TaskStatus.DONE)
      throw new BadRequestException(`Task with id: ${id} is already done`);
    task.status = status;
    return this.taskRepository.save(task);
  }
}
