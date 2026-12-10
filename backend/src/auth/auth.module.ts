import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { PrismaModule } from '../prismaConfig/prisma.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthGuard } from './guard/auth.guard.js';
import { RefreshGuard } from './guard/refresh.guard.js';
import { MailModule } from '../mail/mail.module.js';
import { BullModule } from '@nestjs/bullmq';
import { queueNameList } from '../queues/common.js';
@Module({
  imports: [
    PrismaModule, MailModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: ((config: ConfigService) => {
        return {
          secret: config.getOrThrow<string>("JWT_SECRET"),
        }
      })
    }),
    BullModule.registerQueue({
      name: queueNameList.email
    })
  ],
  providers: [AuthService, AuthGuard, RefreshGuard],
  controllers: [AuthController],
  exports: [AuthGuard, RefreshGuard, JwtModule]
})
export class AuthModule { }
