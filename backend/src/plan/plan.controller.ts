import { Body, Controller, Delete, Get, Patch, Post } from "@nestjs/common";
import { PlanService } from "./plan.service.js";
import { CreatePlanDto } from "./dto/create.dto.js";
import { MetaResponse } from "../common/interceptor/response.interceptor.js";
import { UpdatePlanDTO } from "./dto/update.dto.js";


@Controller("plan")
export class PlanController {
    constructor(private readonly planService: PlanService) { }


    @Post("/create")
    private async createPlan(@Body() body: CreatePlanDto): Promise<MetaResponse> {
        let plan = await this.planService.create(body);
        console.log(plan)
        return {
            message: "Plan created successfully",
            data: null
        }


    }

    @Patch("/update")
    private async updatePlan(@Body() body: UpdatePlanDTO): Promise<MetaResponse> {
        await this.planService.update(body);
        return {
            message: "Plan updated successfully",
            data: null
        }
    }

    @Delete("/delete")
    private async removePlan(@Body() body: { planId: string }): Promise<MetaResponse> {

        await this.planService.remove(body.planId);

        return {
            message: "Plan deleted successfully",
            data: null
        }
    }
}