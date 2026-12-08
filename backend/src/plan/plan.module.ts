import { Module } from "@nestjs/common";
import { PlanController } from "./plan.controller.js";
import { PlanService } from "./plan.service.js";

@Module({

    imports: [],
    controllers: [PlanController],
    providers: [PlanService],
    exports: []
})
export class PlanModule { }