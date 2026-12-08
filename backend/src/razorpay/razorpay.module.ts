import { Module } from '@nestjs/common';
import { RazorpayService } from './razorpay.service.js';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    providers: [RazorpayService],
    exports: [RazorpayService]
})
export class RazorpayModule { }
