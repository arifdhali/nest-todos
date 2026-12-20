import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';
import { UsersService } from '../users/users.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  providers: [ProjectsService, UsersService],
  controllers: [ProjectsController]
})
export class ProjectsModule { }
