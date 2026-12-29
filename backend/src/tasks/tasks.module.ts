import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { TasksController } from './tasks.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { UsersService } from '../users/users.service.js';

@Module({
  imports: [AuthModule],
  controllers: [TasksController],
  providers: [TasksService, UsersService],
  exports: [TasksService]
})
export class TasksModule { }

