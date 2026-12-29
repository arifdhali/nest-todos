import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, DefaultValuePipe, ParseBoolPipe, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { CreateTodoDto } from './dto/create-todo.dto.js';
import { UpdateTodoDto } from './dto/update-todo.dto.js';
import { CurrentUser } from '../common/decorator/current-user.decorator.js';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';
import { CompletedState, FindTodoQueryDto } from './dto/find-todo.dto.js';
import type { userType } from '../common/constant/constant.js';
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { submissionTasksDto, submitTasksDto } from './dto/submit-task.dto.js';

type TaskUploadFiles = {
  attachment?: Express.Multer.File[];
  editor_images?: Express.Multer.File[];
};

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
  @UseInterceptors(FileFieldsInterceptor(
    [
      { name: "attachment", maxCount: 5 },
      { name: "editor_images", maxCount: 10 }
    ],
    {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024
      }
    }
  ))
  async create(@CurrentUser() user: userType, @Body() createTodo: CreateTodoDto, @UploadedFiles() files?: TaskUploadFiles): Promise<MetaResponse> {

    let inserted = await this.TasksService.create(user, createTodo, files?.attachment, files?.editor_images)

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


  @Post("submit")
  async taskSubmitController(@CurrentUser() user: userType, @Body() body: submitTasksDto): Promise<MetaResponse> {



    const needToUpdate: UpdateTodoDto = {
      completed: CompletedState.completed,
      completed_at: new Date().toISOString()
    };

    let update = await this.TasksService.submitTasks(user, body, needToUpdate);
    return {
      message: update.msg,
      data: update.updatedTodos
    }

  }
  @Post("/submission/:id")
  async taskSubmissionController(@CurrentUser() user: userType, @Param() params: { id: string }, @Body() body: submissionTasksDto): Promise<void> {
    console.log(body)
    return;
    // let update = await this.TasksService.submimissionApprove(user, params.id, body);
    // return {
    //   message: update.msg,
    //   data: update.updatedTodos
    // }

  }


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



  @Patch(":id/edit")
  @UseInterceptors(FileFieldsInterceptor(
    [
      { name: "attachment", maxCount: 5 },
    ],
    {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024
      }
    }
  ))
  async update(@Param() params: { id: string }, @CurrentUser() user: userType, @Body() body: UpdateTodoDto,
    @UploadedFiles() files?: TaskUploadFiles): Promise<MetaResponse> {

    const task = await this.TasksService.update(params, user, body, files?.attachment)

    return {
      message: task.msg,
      data: task.updatedTasks
    }
  }




}
