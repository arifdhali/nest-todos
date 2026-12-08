import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Razorpay from "razorpay"
@Injectable()
export class RazorpayService {
    readonly client: Razorpay;

    constructor(private readonly config: ConfigService) {

        this.client = new Razorpay({
            key_id: this.config.getOrThrow<string>('RAZORPAY_KEY_ID'),
            key_secret: this.config.getOrThrow<string>("RAZORPAY_KEY_SECRET")
        })
    }


    async fetchPlan(planId: string) {

        return await this.client.plans.fetch(planId);

    }




}
