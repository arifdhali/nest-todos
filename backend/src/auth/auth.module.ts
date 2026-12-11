import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { PrismaModule } from '../prismaConfig/prisma.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthGuard } from './guard/auth.guard.js';
import { RefreshGuard } from './guard/refresh.guard.js';
import { BullModule } from '@nestjs/bullmq';
import { queueNameList } from '../queues/common.js';
import { RecaptchaService } from '../recaptcha/recaptcha.service.js';
import { ThrottlerModule } from "@nestjs/throttler";
@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      // imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: ((config: ConfigService) => {
        return {
          secret: config.getOrThrow<string>("JWT_SECRET"),
        }
      })
    }),
    // BullModule.registerQueue({
    //   name: queueNameList.email
    // })
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 5000,
          limit: 10
        }
      ],

    })
  ],
  providers: [AuthService, AuthGuard, RefreshGuard, RecaptchaService,],
  controllers: [AuthController],
  exports: [AuthGuard, RefreshGuard, JwtModule]
})
export class AuthModule { }
