import { Injectable } from '@nestjs/common';
import { CreateProjectDto } from './dto/new-project.dto.js';
import { userType } from '../common/constant/constant.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class ProjectsService {

    constructor(private readonly prismaService: PrismaService,
        private readonly userServices: UsersService
    ) {

    }

    async createProject(user: userType, CreateProjectDto: CreateProjectDto) {


        try {

            await this.userServices.findByID(user.sub);
        } catch (err) {
            throw err;
        }

        let create = await this.prismaService.projects.create({
            data: CreateProjectDto
        });



        return true;


    }
}
