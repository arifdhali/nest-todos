import { Controller, Get } from "@nestjs/common";
import { SubscriptionsService } from "./subscriptions.service.js";
import { CurrentUser } from "../common/decorator/current-user.decorator.js";
import type { userType } from "../common/constant/constant.js";

@Controller("/subscriptions")
export class SubscriptionsController {

    constructor(private readonly subscriptions: SubscriptionsService) { }



    @Get("current")
    async getSubscriptions(@CurrentUser() user: userType) {
        await this.subscriptions.currentSubscriptions();
    }
}