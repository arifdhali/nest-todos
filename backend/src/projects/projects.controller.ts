import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { ProjectsService } from './projects.service.js';
import { CreateProjectDto } from './dto/new-project.dto.js';
import { CurrentUser } from '../common/decorator/current-user.decorator.js';
import type { userType } from '../common/constant/constant.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';

@UseGuards(AuthGuard)
@Controller('projects')
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) { }

    @Get("")
    getProjectsList() {
        return {
            a: "hi"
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
