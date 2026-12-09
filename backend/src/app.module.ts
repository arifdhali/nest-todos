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
import redisConfig from "./config/redis.config.js"
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [redisConfig] }),
    ScheduleModule.forRoot({ cronJobs: true }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.getOrThrow<string>('redis.host'),
          port: config.getOrThrow<number>('redis.port'),
          password: config.get<string>('redis.password')
        }
      })
    }),
    AuthModule,
    PrismaModule,
    TodosModule,
    UsersModule,
    PlanModule,
    RazorpayModule
  ],
  controllers: [AppController,],
  providers: [AppService],
})
export class AppModule {

}


