import { PrismaService } from "../prismaConfig/prisma.service.js";
import slugfiy from "slugify";
import { CreatePlanDto } from "./dto/create.dto.js";
import { BadGatewayException, BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { UpdatePlanDTO } from "./dto/update.dto.js";
import { Prisma } from "../generated/prisma/client.js";
import { RazorpayService } from "../razorpay/razorpay.service.js";

@Injectable()
export class PlanService {
    constructor(private readonly prisma: PrismaService, private readonly razorpayService: RazorpayService) { }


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

        let existingPlan = await this.prisma.plan.findUnique({
            where: {
                slug: slug,
            }
        })

        if (existingPlan) {
            throw new ConflictException("This plan already exists.")
        }
        let razorpay_plan_id: string | null = null;
        let period = body.period.toLocaleLowerCase() as "daily" | "weekly" | "monthly" | "yearly";

        if (body.amount > 0) {
            try {
                let razorpayPlan = await this.razorpayService.client.plans.create({
                    period,
                    interval: body.interval ?? 1,
                    item: {
                        name: body.name,
                        amount: body.amount * 100,
                        currency: body.currency ?? "INR",
                        description: body.description ?? null
                    },
                    notes: {
                        notes_key_1: "Tea, Earl Grey, Hot",
                        notes_key_2: "Tea, Earl Grey… decaf."
                    }
                });
                razorpay_plan_id = razorpayPlan.id;
            } catch (err) {
                throw new BadGatewayException(
                    "Unable to create plan with payment provider."
                );
            }
        }

        try {
            let plan = await this.prisma.$transaction(async (tx) => {
                const newPlan = await tx.plan.create({
                    data: {
                        name: body.name,
                        slug: slug,
                        description: body.description ? body.description : null,
                        amount: body.amount,
                        currency: body.currency,
                        interval: body.interval,
                        period,
                        razorpayPlanId: razorpay_plan_id,
                        isActive: body.isActive
                    }
                });


                if (newPlan.isActive) {
                    // await tx.outboxEvent.create({
                    //     data: {
                    //         eventType: "PLAN_CREATED",
                    //         payload: {
                    //             planId: newPlan.id
                    //         }
                    //     }
                    // });
                }
                return newPlan;
            })

        } catch {
            throw new BadGatewayException("Unable to create plan with payment provider.");
        }
        // also send a email to the users who've not in any plan
        // let user = await this.prisma.users.findMany({
        //     where: {
        //         status: true,
        //         subscriptions: {
        //             none: {
        //                 status: "ACTIVE"
        //             }
        //         }
        //     },
        //     select: {
        //         id: true
        //     }

        // })
        // let users = user.map((us) => us.id)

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