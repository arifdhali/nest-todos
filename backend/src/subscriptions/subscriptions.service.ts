import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prismaConfig/prisma.service.js";

@Injectable()
export class SubscriptionsService {
    constructor(private readonly prisma: PrismaService) { }


    async currentSubscriptions() {

    }
    async placeSubscriptions() { }
    async cancleSubscriptions() { }
    async recurringSubscription() { }

}