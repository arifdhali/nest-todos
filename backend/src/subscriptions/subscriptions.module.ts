import { Module } from "@nestjs/common";
import { SubscriptionsController } from "./subscriptions.controller.js";
import { SubscriptionsService } from "./subscriptions.service.js";

@Module({
    imports: [],
    controllers: [SubscriptionsController],
    providers: [SubscriptionsService]
})

export class SubscriptionsModule { }