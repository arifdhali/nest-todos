import { PrismaService } from "../prismaConfig/prisma.service.js";


export class PlanService {
    constructor(private readonly prisma: PrismaService) { }


    async create() { }
}