import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { MembersService } from './members.service.js';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { RegisterDto } from '../auth/dtos/register.dto.js';
import { CurrentUser } from '../common/decorator/current-user.decorator.js';
import type { userType } from '../common/constant/constant.js';
import { MembersQueryDto } from './dto/members.dto.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';
import { UpdateMemberDto } from './dto/update.dto.js';

@UseGuards(AuthGuard)
@Controller('members')
export class MembersController {

    constructor(private readonly memberService: MembersService) { }

    @Get("")
    async getMembers(@CurrentUser() user: userType, @Query() query: MembersQueryDto): Promise<MetaResponse> {

        let members = await this.memberService.getMyMembers(user, query);

        return {
            message: "Members retreived successfully",
            data: members,
            pagination: members.pagination
        }

    }

    @Get("share")
    async getShareMembers(@CurrentUser() user: userType, @Query() query: { search: string }): Promise<MetaResponse> {

        const members = await this.memberService.getShareMembers(user, query.search);


        return {
            message: "Member retreived successfull",
            data: members
        }

    }


    @Get(":id")
    async getMembersById(@CurrentUser() user: userType, @Param() params: { id: number }): Promise<MetaResponse> {

        const member = await this.memberService.getSingleMember(user, Number(params.id));
        console.log(member)
        return {
            message: "Member retreived successfully",
            data: member
        }

    }

    @Patch("/:id/update")
    async updateMemberS(@CurrentUser() user: userType, @Body() body: UpdateMemberDto, @Param() param: { id: number }): Promise<MetaResponse> {
        const updated = await this.memberService.updateMember(body, Number(param.id));

        return {
            message: "Member update successfully",
            data: updated
        }
    }




    @Post("new")
    async addMembers(@CurrentUser() user: userType, @Body() body: Omit<RegisterDto, "recaptcha_token">): Promise<MetaResponse> {
        const payload = {
            ...body,
            preferences: {
                "theme": "light"
            }
        }
        const add = await this.memberService.addMembersByUser(user, payload);
        return {
            message: "Members create successfully",
            data: add.data
        }

    }

    @Delete("")
    async removeMember(@CurrentUser() user: userType, @Body() body: { memberIds: number[] }): Promise<MetaResponse> {

        const member = await this.memberService.removeMembers(body?.memberIds, user);
        console.log(body.memberIds)
        return {
            message: "Member removed successfully",
            data: `This much ${member.deletedCount} is deleted`
        }

    }
}
