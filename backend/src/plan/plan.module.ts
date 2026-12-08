import { Module } from "@nestjs/common";
import { PlanController } from "./plan.controller.js";
import { PrismaService } from "../prismaConfig/prisma.service.js";

@Module({

    imports: [],
    controllers: [PlanController],
    providers: [PrismaService]
})
export class Plan { }