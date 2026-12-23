import { Module } from '@nestjs/common';
import { MembersService } from './members.service.js';
import { MembersController } from './members.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { UsersModule } from '../users/users.module.js';

@Module({
    imports: [AuthModule, UsersModule],
    providers: [MembersService,],
    controllers: [MembersController]
})
export class MembersModule { }
