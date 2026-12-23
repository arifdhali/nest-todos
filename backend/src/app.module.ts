import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prismaConfig/prisma.module.js';
import { ScheduleModule } from "@nestjs/schedule"
import { TodosModule } from './todos/todos.module.js';
import { UsersModule } from './users/users.module.js';
import { PlanModule } from './plan/plan.module.js';
import { RazorpayModule } from './razorpay/razorpay.module.js';
import { QueuesModule } from './queues/queues.module.js';
import { RecaptchaModule } from './recaptcha/recaptcha.module.js';
import redisConfig from "./config/redis.config.js"
import { MailModule } from './mail/mail.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { MembersModule } from './members/members.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, expandVariables: true, load: [redisConfig] }),
    ...(process.env.ENABLE_QUEUES == 'true' ? [QueuesModule] : []),
    ScheduleModule.forRoot({ cronJobs: true }),
    AuthModule,
    PrismaModule,
    TodosModule,
    UsersModule,
    PlanModule,
    RazorpayModule,
    RecaptchaModule,
    MailModule,
    ProjectsModule,
    MembersModule,

  ],
  controllers: [AppController,],
  providers: [AppService],
})
export class AppModule {

}


