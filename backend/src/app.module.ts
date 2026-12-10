import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prismaConfig/prisma.module.js';
import { ScheduleModule } from "@nestjs/schedule"
import { TodosModule } from './todos/todos.module.js';
import { UsersModule } from './users/users.module.js';
import { PlanModule } from './plan/plan.module.js';
import { RazorpayModule } from './razorpay/razorpay.module.js';
import { BullModule } from '@nestjs/bullmq';
import { QueuesModule } from './queues/queues.module.js';
import redisConfig from "./config/redis.config.js"
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [redisConfig] }),
    ScheduleModule.forRoot({ cronJobs: true }),
    AuthModule,
    PrismaModule,
    TodosModule,
    UsersModule,
    PlanModule,
    RazorpayModule,
    QueuesModule
  ],
  controllers: [AppController,],
  providers: [AppService],
})
export class AppModule {

}


