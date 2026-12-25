import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, DefaultValuePipe, ParseBoolPipe, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { TodosService } from './todos.service.js';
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
@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) { }

  @Get("")
  async findAll(@CurrentUser() user: userType, @Query() query: FindTodoQueryDto): Promise<MetaResponse> {
    let todo = await this.todosService.findAll(user, query);
    return {
      message: "Todo retrived successfull",
      data: todo
    }
  }



  @Post("create")
  @UseInterceptors(FilesInterceptor("attachment", 5, {
    storage: memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024
    }
  }))
  async create(@CurrentUser() user: userType, @Body() createTodo: CreateTodoDto, @UploadedFiles() files: Express.Multer.File[]): Promise<void> {


    console.log(files)

    let inserted = await this.todosService.create(user, createTodo, files)

    // return {
    //   message: inserted.msg,
    //   data: inserted.todo
    // }

  }



  @Get(":id/edit")
  async findOne(@CurrentUser() user: userType, @Param() params: { id: string }): Promise<MetaResponse> {
    const { id: todoID } = params;
    let todo = await this.todosService.findOne(user, todoID);


    return {
      message: "Todo retrived successfull",
      data: todo
    }
  }


  @Post("make-complete")
  async UpdateStatus(@CurrentUser() user: userType, @Body() body: { ids: string[], completed_at?: string }): Promise<MetaResponse> {



    const needToUpdate: UpdateTodoDto = {
      completed: CompletedState.completed,
      completed_at: new Date().toISOString()
    };

    let update = await this.todosService.update(body, user, needToUpdate);
    return {
      message: update.msg,
      data: update
    }

  }


  @Post("make-incomplete")
  async UpdateStatusToIncomplete(@CurrentUser() user: userType, @Body() body: { ids: string[] }): Promise<MetaResponse> {


    const needToUpdate: UpdateTodoDto = {
      completed: CompletedState.incompleted,
    };

    let update = await this.todosService.update(body, user, needToUpdate);
    return {
      message: update.msg,
      data: update,
    }

  }

  @Delete(":id")
  async delete(@CurrentUser() user: userType, @Param() params: { id: string }, @Query('forceDelete', new DefaultValuePipe(false), ParseBoolPipe) forceDelete: boolean): Promise<MetaResponse> {
    const { id: todoID } = params;

    let todo = await this.todosService.remove(user, todoID, forceDelete);
    const { message, ...others } = todo;
    return {
      message: message,
      data: others
    }
  }



  @Patch(":id/edit")
  async update(@Param() params: { id: string }, @CurrentUser() user: userType, @Body() body: UpdateTodoDto): Promise<MetaResponse> {

    await this.todosService.update(params, user, body)

    return {
      message: "Todo updated successfully",
    }
  }


}
