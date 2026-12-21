import { Injectable } from '@nestjs/common';
import { CreateProjectDto, ProjectsQueryDto } from './dto/new-project.dto.js';
import { userType } from '../common/constant/constant.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class ProjectsService {

    constructor(
        private readonly prismaService: PrismaService,
        private readonly userServices: UsersService) {

    }

    async createProject(user: userType, CreateProjectDto: CreateProjectDto) {


        try {
            await this.userServices.findByID(user.sub);
        } catch (err) {
            throw err;
        }

        let create = await this.prismaService.projects.create({
            data: {
                user_id: user.sub,
                project_status: "PENDING",
                ...(CreateProjectDto),
            }
        });



        return true;


    }

    async projectsById(id: string) {
        let project = await this.prismaService.projects.findFirst({
            where: {
                id,
                status: true
            },
            select: {
                id: true,
                title: true,
                budget: true,
                description: true,
                startDate: true,
                endDate: true,
                status: true,
            }
        });

        return project;



    }

    async getAllProjectsOnlyExcludeCompleted(user: userType,) {

        await this.userServices.findByID(user.sub)


        let projects = await this.prismaService.projects.findMany({

            where: {
                user_id: user.sub,
                status: true
            },
            select: {
                id: true,
                title: true
            }
        })
        console.log(projects)

        return projects

    }


    async getMyProjects(user: userType, query: ProjectsQueryDto) {

        const { status, page, perPage } = query;

        let skip = (page - 1) * perPage;

        await this.userServices.findByID(user.sub);

        let notAssignedYet = await this.prismaService.projects.findMany({
            where: {
                user_id: user.sub,
                project_status: "PENDING",
                projectsAssigned: {
                    none: {}
                }
            },
            select: {
                id: true,
                title: true,
                project_status: true,
                status: true
            }
        })

        let assignedAtLeastOne = await this.prismaService.projects.findMany({
            where: {
                user_id: user.sub,
                status: true,
                project_status: "ASSIGNED",
                projectsAssigned: {
                    some: {}
                },
            },
            select: {
                id: true,
                title: true,
                project_status: true,
                projectsAssigned: {
                    select: {
                        MembersAssigned: {
                            select: {
                                id: true,
                                first_name: true
                            }
                        }
                    }
                },
            },
            orderBy: [{
                created_at: "asc"
            }
            ]
        });

        const completedProjects = await this.prismaService.projects.findMany({
            where: {
                status: true,
                project_status: "COMPLETED"
            },

            select: {
                id: true,
                title: true,
                project_status: true,
                projectsAssigned: {
                    select: {
                        MembersAssigned: {
                            select: {
                                id: true,
                                first_name: true
                            }
                        }
                    }
                },
            },
            orderBy: [{
                updated_at: "asc"
            }]
        });


        const payload = {
            not_assigned: notAssignedYet,
            assigned: assignedAtLeastOne.map((assigned) => ({
                id: assigned.id,
                title: assigned.title,
                project_status: assigned.project_status,
                members: assigned.projectsAssigned.map((member) => ({
                    id: member.MembersAssigned.id,
                    first_name: member.MembersAssigned.first_name
                }))

            })),
            completed: completedProjects.map((assigned) => ({
                id: assigned.id,
                title: assigned.title,
                project_status: assigned.project_status,
                members: assigned.projectsAssigned.map((member) => ({
                    id: member.MembersAssigned.id,
                    first_name: member.MembersAssigned.first_name
                }))

            })),
        }
        return payload;

    }



    async assignedMembersToProject() { }
    async unAssignedMembersFromProject() { }
    async update() { }
    async remove() { }


}
