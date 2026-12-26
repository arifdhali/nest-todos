import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, DefaultValuePipe, ParseBoolPipe, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { CreateTodoDto } from './dto/create-todo.dto.js';
import { UpdateTodoDto } from './dto/update-todo.dto.js';
import { CurrentUser } from '../common/decorator/current-user.decorator.js';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';
import { CompletedState, FindTodoQueryDto } from './dto/find-todo.dto.js';
import type { userType } from '../common/constant/constant.js';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';



@UseGuards(AuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly TasksService: TasksService) { }

  @Get("")
  async findAll(@CurrentUser() user: userType, @Query() query: FindTodoQueryDto): Promise<MetaResponse> {
    let tasks = await this.TasksService.findAll(user, query);

    return {
      message: "Tasks retrived successfull",
      data: tasks,
      pagination: tasks.pagination
    }
  }



  @Post("create")
  @UseInterceptors(FilesInterceptor("attachment", 5, {
    storage: memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024
    }
  }))
  async create(@CurrentUser() user: userType, @Body() createTodo: CreateTodoDto, @UploadedFiles() files: Express.Multer.File[]): Promise<MetaResponse> {

    let inserted = await this.TasksService.create(user, createTodo, files)

    return {
      message: inserted.msg,
      data: inserted.result
    }

  }



  @Get(":id/")
  async findOne(@CurrentUser() user: userType, @Param() params: { id: string }): Promise<MetaResponse> {
    const { id: taskID } = params;
    let task = await this.TasksService.findOne(user, taskID);


    return {
      message: "Task retrived successfull",
      data: task
    }
  }


  // @Post("make-complete")
  // async UpdateStatus(@CurrentUser() user: userType, @Body() body: { ids: string[], completed_at?: string }): Promise<MetaResponse> {



  //   const needToUpdate: UpdateTodoDto = {
  //     completed: CompletedState.completed,
  //     completed_at: new Date().toISOString()
  //   };

  //   let update = await this.TasksService.update(body, user, needToUpdate);
  //   return {
  //     message: update.msg,
  //     data: update
  //   }

  // }


  // @Post("make-incomplete")
  // async UpdateStatusToIncomplete(@CurrentUser() user: userType, @Body() body: { ids: string[] }): Promise<MetaResponse> {


  //   const needToUpdate: UpdateTodoDto = {
  //     completed: CompletedState.incompleted,
  //   };

  //   let update = await this.TasksService.update(body, user, needToUpdate);
  //   return {
  //     message: update.msg,
  //     data: update,
  //   }

  // }

  @Delete(":id")
  async delete(@CurrentUser() user: userType, @Param() params: { id: string }, @Query('forceDelete', new DefaultValuePipe(false), ParseBoolPipe) forceDelete: boolean): Promise<MetaResponse> {
    const { id: todoID } = params;

    let tasks = await this.TasksService.remove(user, todoID, forceDelete);
    const { message, ...others } = tasks;
    return {
      message: message,
      data: others
    }
  }



  // @Patch(":id/edit")
  // async update(@Param() params: { id: string }, @CurrentUser() user: userType, @Body() body: UpdateTodoDto): Promise<MetaResponse> {

  //   await this.TasksService.update(params, user, body)

  //   return {
  //     message: "Todo updated successfully",
  //   }
  // }


}
