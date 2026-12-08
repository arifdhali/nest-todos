import { Controller, Get } from "@nestjs/common";
import { PlanService } from "./plan.service.js";

@Controller("plan")
export class PlanController {
    constructor(private readonly planService: PlanService) { }


    @Get("/create")
    private async createPlan() {
        await this.planService.create()
    }
    private async removePlan() { }
    private async updatePlan() { }
}