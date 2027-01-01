import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { ProjectsService } from './projects.service.js';
import { CreateProjectDto, ProjectsQueryDto } from './dto/new-project.dto.js';
import { CurrentUser } from '../common/decorator/current-user.decorator.js';
import type { userType } from '../common/constant/constant.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express'
import { saveAttachment } from '../common/utils/file.js';
import { memoryStorage } from 'multer';

@UseGuards(AuthGuard)
@Controller('projects')
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) { }

    @Get("")
    async getProjectsList(@CurrentUser() user: userType, @Query() query: ProjectsQueryDto): Promise<MetaResponse> {

        const allProjects = await this.projectsService.getAllProjectsOnlyExcludeCompleted(user)

        return {
            message: "Project retrieved successfull",
            data: allProjects

        }



    }
    @Get("all-projects")
    async getMyAllProjectsList(@CurrentUser() user: userType, @Query() query: ProjectsQueryDto): Promise<MetaResponse> {

        const allProjects = await this.projectsService.getMyProjects(user, query)

        return {
            message: "Project retrieved successfull",
            data: allProjects

        }



    }


    @Get("/:id/view")
    async getViewPage(@CurrentUser() user: userType, @Param('id', ParseUUIDPipe) id: string): Promise<MetaResponse> {

        const view = await this.projectsService.viewProject(user, id);

        return {
            message: "View page retrieved",
            data: view
        }
    }

    @Get("/:id")
    async getProjectById(@Param() params: { id: string }): Promise<MetaResponse> {
        let project = await this.projectsService.projectsById(params.id);

        return {
            message: "Project retrieved successfull",
            data: project
        }
    }


    @Post("create")
    @UseInterceptors(FileInterceptor("attachment", {
        storage: memoryStorage(),
        limits: {
            fileSize: 5 * 1024 * 1024,
            files: 1
        }
    }))
    async newProjects(@CurrentUser() user: userType, @Body() body: CreateProjectDto, @UploadedFile() file?: Express.Multer.File,): Promise<MetaResponse> {

        const created = await this.projectsService.createProject(user, body, file)

        return {
            message: created.message,
            data: created.data
        }


    }

    @Patch("/:id/update")
    @UseInterceptors(FileInterceptor("attachment", {
        storage: memoryStorage(),
        limits: {
            fileSize: 5 * 1024 * 1024,
            files: 1
        }
    }))
    async updateProjectsById(@CurrentUser() user: userType, @Body() Body: UpdateProjectDto,
        @Param('id', ParseUUIDPipe) id: string, @UploadedFile() file?: Express.Multer.File): Promise<MetaResponse> {

        await this.projectsService.update(user, Body, id, file);

        return {
            message: "Project update successfull",
            data: null
        }
    }

    @Delete(":id")
    async deleteProject(@CurrentUser() user: userType, @Param() param: { id: string }): Promise<MetaResponse> {

        const result = await this.projectsService.remove(user, param.id)

        return {
            message: result.msg,
            data: result.failedFiles
        }
    }
}
