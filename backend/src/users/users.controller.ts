import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';
import { CurrentUser } from '../common/decorator/current-user.decorator.js';
import type { userType } from '../common/constant/constant.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }



  // @Get("dashboard")
  // async userData(@CurrentUser() user: userType): Promise<MetaResponse> {


  //   let userData = await this.usersService.userData(user)

  //   return {
  //     message: "Dashboard retrived successfull",
  //     data: userData
  //   }

  // }
  @Get("")
  async getUsers(@CurrentUser() user: userType): Promise<MetaResponse> {

    let users = await this.usersService.findAllUsers(user.sub);


    return {
      data: users,
      message: "Users retrived successfull"
    }

  }

  @Get("settings")
  async settingsPage(@CurrentUser() user: userType): Promise<MetaResponse> {

    const { id, first_name, last_name, email } = await this.usersService.findByID(user.sub);
    return {
      message: "Setting page retrived",
      data: { first_name, last_name, email }
    }
  }


  @Patch("settings")
  async updateSettingsPage(@CurrentUser() user: userType, @Body() body: UpdateUserDto): Promise<MetaResponse> {

    const result = await this.usersService.update(user, body);

    return {
      message: "You made changed successfull",
      data: result
    }
  }

}