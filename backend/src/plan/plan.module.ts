import { Module } from "@nestjs/common";
import { PlanController } from "./plan.controller.js";
import { PlanService } from "./plan.service.js";
import { RazorpayModule } from "../razorpay/razorpay.module.js";

@Module({

    imports: [RazorpayModule],
    controllers: [PlanController],
    providers: [PlanService],
    exports: []
})
export class PlanModule { }