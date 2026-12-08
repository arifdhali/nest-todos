import { PrismaService } from "../prismaConfig/prisma.service.js";
import slugfiy from "slugify";
import { CreatePlanDto } from "./dto/create.dto.js";
import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { UpdatePlanDTO } from "./dto/update.dto.js";
import { Prisma } from "../generated/prisma/client.js";

@Injectable()
export class PlanService {
    constructor(private readonly prisma: PrismaService) { }


    private makeSlug(name: string) {
        if (!name) {
            throw new NotFoundException("Please provide a name");
        }
        return slugfiy(name, {
            lower: true,
            strict: true,
            trim: true
        })
    }

    async create(body: CreatePlanDto) {
        let slug = this.makeSlug(body.name);
        let isAlreadyExists = await this.prisma.plan.findFirst({
            where: {
                slug: slug,
            }
        })

        if (isAlreadyExists) {
            throw new ConflictException("This plan already exists.")
        }

        await this.prisma.plan.create({
            data: {
                name: body.name,
                slug: slug,
                description: body.description ? body.description : null,
                amount: body.amount,
                currency: body.currency,
                interval: body.interval,
                period: body.period,
                isActive: body.isActive

            }
        })

        // also send a email to the users who've not in any plan
        let user = await this.prisma.users.findMany({
            where: {
                status: true,
                subscriptions: {
                    none: {
                        status: "ACTIVE"
                    }
                }
            },
            select: {
                id: true
            }

        })
        let users = user.map((us) => us.id)

        // send email to all users we will use redis and bullmq here

        return true;
    }

    async update(body: UpdatePlanDTO) {

        const { planId, ...updateDto } = body;

        let existingPlan = await this.prisma.plan.findUnique({
            where: {
                id: planId,
            },
        })

        if (!existingPlan) {
            throw new NotFoundException("Plan not found");
        }

        const data: Prisma.PlanUpdateInput = {};

        if (body.name != undefined) {
            let slug = this.makeSlug(body.name);
            if (slug == existingPlan.slug) {
                throw new ConflictException("Please choose another name.")
            }

            let isSlugAlreadyExists = await this.prisma.plan.findFirst({
                where: {
                    slug,
                    id: {
                        notIn: [planId]
                    }
                }
            })

            if (isSlugAlreadyExists) {
                throw new BadRequestException(`This ${slug} slug is already used`);
            }
            Object.assign(data, { "slug": slug })
        }

        Object.entries(updateDto).forEach(([key, value]) => {

            if (value != undefined) {
                Object.assign(data, { [key]: value })
            }
        })

        try {
            await this.prisma.plan.update({
                where: {
                    id: planId,

                },
                data: data
            });
            return true;
        } catch (err) {
            throw err;
        }

    }


    async remove(planId: string) {


        let isExists = await this.prisma.plan.findFirst({
            where: {
                id: planId,
                isActive: true
            },
        })

        if (!isExists) {
            throw new NotFoundException("This plan is not available")
        }

        let howManyUsersIsActive = await this.prisma.users.findMany({
            where: {
                status: true,
                subscriptions: {
                    some: {
                        planId: planId
                    }
                }
            },
            select: {
                id: true,
                email: true
            }
        });

        if (howManyUsersIsActive.length >= 1) {
            throw new ConflictException(`${howManyUsersIsActive.length} user is already using this plan.`);
        }
        await this.prisma.plan.delete({
            where: {
                id: planId,
            }
        })
        return true;
    }
}