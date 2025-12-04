import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskService } from './task.service';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { JwtAccessAuthGuard } from '@/auth/guards/jwt-access-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { UserRole } from '@/users/user.model';
import type { AuthRequest } from '@/shared/models';
import { UserCacheInterceptor } from '@/shared/interceptors';

@Controller('tasks')
export class TasksController {
  constructor(private readonly taskService: TaskService) {}

  @UseGuards(JwtAccessAuthGuard, RolesGuard)
  @Roles(UserRole.USER)
  @UseInterceptors(UserCacheInterceptor) // Caches the response of this specific route
  @Get()
  getTasks(@Request() req: AuthRequest, @Query() query: QueryTasksDto) {
    let userId: string | null = req.user.id;
    // if admin, get all tasks
    if (req.user.isAdmin) userId = null;
    return this.taskService.getTasks(query, userId);
  }

  @Get(':id')
  getTask(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () =>
          new BadRequestException(
            'The task ID provided is not a valid UUID format.',
          ),
      }),
    )
    id: string,
  ) {
    return this.taskService.getTask(id);
  }

  @UseGuards(JwtAccessAuthGuard, RolesGuard)
  @Roles(UserRole.USER)
  @Post()
  createTask(
    @Request() req: AuthRequest,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    const { id } = req.user;
    return this.taskService.createTask(createTaskDto, id);
  }

  @Patch(':id/status')
  updateTaskStatus(
    @Body() updateTaskStatusDto: UpdateTaskStatusDto,
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () =>
          new BadRequestException(
            'The task ID provided is not a valid UUID format.',
          ),
      }),
    )
    id: string,
  ) {
    const { status } = updateTaskStatusDto;
    return this.taskService.updateTaskStatus(id, status);
  }

  @Put(':id')
  updateTask(
    @Body() updateTaskDto: CreateTaskDto,
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () =>
          new BadRequestException(
            'The task ID provided is not a valid UUID format.',
          ),
      }),
    )
    id: string,
  ) {
    return this.taskService.updateTask(id, updateTaskDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteTask(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => {
          // You can customize the message or return a specific HTTP exception
          return new BadRequestException(
            'The task ID provided is not a valid UUID format.',
          );

          // Alternatively, return a more complex object:
          // return new BadRequestException({
          //   statusCode: 400,
          //   message: 'Validation failed',
          //   error: 'Invalid UUID format for the ID parameter',
          // });
        },
      }),
    )
    id: string,
  ) {
    return this.taskService.deleteTask(id);
  }
}
