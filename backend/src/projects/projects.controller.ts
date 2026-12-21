import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { ProjectsService } from './projects.service.js';
import { CreateProjectDto, ProjectsQueryDto } from './dto/new-project.dto.js';
import { CurrentUser } from '../common/decorator/current-user.decorator.js';
import type { userType } from '../common/constant/constant.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';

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

    @Get(":id")
    async getProjectById(@Param() params: { id: string }): Promise<MetaResponse> {
        let project = await this.projectsService.projectsById(params.id);

        return {
            message: "Project update successfully",
            data: project
        }
    }

    @Post("create")
    async newProjects(@CurrentUser() user: userType, @Body() body: CreateProjectDto): Promise<MetaResponse> {


        const projectCreate = await this.projectsService.createProject(user, body,)


        return {
            message: "Project created successfull",
            data: null
        }


    }
}
