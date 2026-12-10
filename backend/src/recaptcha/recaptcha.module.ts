import { Module } from '@nestjs/common';
import { RecaptchaService } from './recaptcha.service.js';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [],
  providers: [RecaptchaService, ConfigService],
  exports: [RecaptchaService]
})
export class RecaptchaModule { }
