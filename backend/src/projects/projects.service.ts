import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProjectDto, ProjectsQueryDto } from './dto/new-project.dto.js';
import { FILE_EXTENSIONS, userType } from '../common/constant/constant.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { UsersService } from '../users/users.service.js';
import { ProjectStatus, UpdateProjectDto } from './dto/update-project.dto.js';
import { deleteStoredFile, saveAttachment } from '../common/utils/file.js';

@Injectable()
export class ProjectsService {
    private folderName: string = "projects"
    constructor(
        private readonly prismaService: PrismaService,
        private readonly userServices: UsersService) {

    }


    async createProject(user: userType, CreateProjectDto: CreateProjectDto, file?: Express.Multer.File) {


        if (new Date(CreateProjectDto.endDate) < new Date(CreateProjectDto.startDate)) {
            throw new BadRequestException("End date cannot be before start date.");
        }


        await this.userServices.findByID(user.sub);

        const savedFile = file ? await saveAttachment(file, this.folderName, FILE_EXTENSIONS) : null;

        try {

            const project = await this.prismaService.projects.create({
                data: {
                    user_id: user.sub,
                    project_status: "PENDING",
                    attachment_url: savedFile?.attachment,
                    attachment_name: savedFile?.attachment_name,
                    ...(CreateProjectDto),
                }
            });

            return {
                message: "Project created successfully",
                data: project
            };


        } catch (err) {
            if (savedFile) {
                await deleteStoredFile(savedFile.attachment)
            }
            throw err;
        }



    }

    async projectsById(id: string) {
        let project = await this.prismaService.projects.findFirst({
            where: {
                id,
            },
            select: {
                id: true,
                title: true,
                budget: true,
                description: true,
                startDate: true,
                endDate: true,
                status: true,
                attachment_name: true,
                attachment_url: true,
            }
        });
        if (!project) {
            throw new NotFoundException("Project not found");
        }
        const { attachment_url, ...rest } = project;

        return {
            ...rest,
            attachment_url: attachment_url ? `/media/${attachment_url}` : null
        };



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
                project_status: ProjectStatus.PENDING,
                tasks: {
                    none: {}
                }
            },
            select: {
                id: true,
                title: true,
                project_status: true,
                status: true,
                budget: true
            },
            orderBy: [
                {
                    created_at: "desc"
                }
            ]
        })

        let assignedAtLeastOne = await this.prismaService.projects.findMany({
            where: {
                user_id: user.sub,
                project_status: ProjectStatus.ASSIGNED,
                tasks: {
                    some: {}
                }
            },
            select: {
                id: true,
                title: true,
                budget: true,
                project_status: true,
                tasks: {
                    select: {
                        taskShared: {
                            select: {
                                members_id: true,
                                receiver: {
                                    select: {
                                        id: true,
                                        first_name: true
                                    }
                                }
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
                project_status: ProjectStatus.COMPLETED
            },

            select: {
                id: true,
                title: true,
                project_status: true,
                budget: true,
                tasks: {
                    select: {
                        taskShared: {
                            select: {
                                members_id: true,
                                receiver: {
                                    select: {
                                        id: true,
                                        first_name: true
                                    }
                                }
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
            assigned: assignedAtLeastOne.map((assigned) => {
                const members = assigned.tasks.flatMap((task) =>
                    task.taskShared.map((user) => ({
                        id: user.receiver.id,
                        first_name: user.receiver.first_name
                    }))
                );

                const uniqueMembers = [
                    ...new Map(
                        members.map((member) => [member.id, member])
                    ).values()
                ];

                return {
                    id: assigned.id,
                    title: assigned.title,
                    project_status: assigned.project_status,
                    budget: assigned.budget,
                    members: uniqueMembers
                };

            }),
            completed: completedProjects.map((complete) => {
                const members = complete.tasks.flatMap((task) =>
                    task.taskShared.map((user) => ({
                        id: user.receiver.id,
                        first_name: user.receiver.first_name
                    }))
                );

                const uniqueMembers = [
                    ...new Map(
                        members.map((member) => [member.id, member])
                    ).values()
                ];

                return {
                    id: complete.id,
                    title: complete.title,
                    project_status: complete.project_status,
                    budget: complete.budget,
                    members: uniqueMembers
                };
            }),
        }
        return payload;

    }

    async update(user: userType, data: UpdateProjectDto, projectID: string, file?: Express.Multer.File) {


        console.log(data)
        await this.userServices.findByID(user.sub);
        let existingProject = await this.prismaService.projects.findFirst({
            where: {
                id: projectID,
                user_id: user.sub
            }
        });
        if (!existingProject) {
            throw new NotFoundException("Project is not found.");
        }
        const { project_status, ...rest } = data;

        if (project_status == "COMPLETED") {
            const unfinishedTask = await this.prismaService.tasks.findMany({
                where: {
                    project_id: projectID,
                    status: true,
                    completed: {
                        not: "completed"
                    }
                }
            })

            if (unfinishedTask.length > 0) {
                throw new BadRequestException("Complete all active tasks before marking this project as completed.")

            }
        }


        const startDate = data.startDate ?? existingProject.startDate;
        const endDate = data.endDate ?? existingProject.endDate;

        if (new Date(endDate) < new Date(startDate)) {
            throw new BadRequestException("End date cannot be before start date.");
        }

        const attachmentData = file ? await saveAttachment(file, this.folderName, FILE_EXTENSIONS) : null;

        let updated;
        try {
            updated = await this.prismaService.projects.update({
                where: {
                    id: projectID
                },
                data: {
                    ...rest,
                    ...(project_status !== undefined && {
                        project_status: project_status
                    }),
                    ...(attachmentData && {
                        attachment_url: attachmentData.attachment,
                        attachment_name: attachmentData?.attachment_name,
                    })
                }
            })

        } catch (error) {
            if (attachmentData) {
                await deleteStoredFile(attachmentData.attachment)
            }
            throw error;
        }

        if (attachmentData && existingProject.attachment_url) {
            await deleteStoredFile(existingProject.attachment_url)
        }
        return updated
    }
    async viewProject(user: userType, projectID: string) {
        await this.userServices.findByID(user.sub)

        let [project, taskCounts] = await Promise.all([
            this.prismaService.projects.findFirst({
                where: {
                    id: projectID,
                    user_id: user.sub
                },
                include: {
                    tasks: {

                        include: {
                            taskAttachments: true,
                            taskShared: true
                        }
                    },
                    users: true,

                },

            }),
            this.prismaService.tasks.groupBy({
                by: ["completed"],
                where: {
                    project_id: projectID
                },
                _count: {
                    id: true
                }
            })

        ])
        console.log(project)
        const payload = {
            ...project,
        }




        return project
    }
    async remove(user: userType, projectID: string, confirmDelete: boolean = false) {

        await this.userServices.findByID(user.sub)

        const isProjectsHas = await this.prismaService.projects.findMany({
            where: {
                id: projectID,
                OR: [
                    {
                        tasks: {
                            some: {}
                        },
                    }

                ]

            },
        });


        if (isProjectsHas && !confirmDelete) {

            throw new ConflictException("It has already assigned tasks")
        }

        // try {
        //     await this.prismaService.$transaction(async (ts) => {
        //         await ts.projects.delete({
        //             where: {
        //                 id: projectID,
        //                 user_id: user.sub,
        //             }
        //         })
        //     })
        // } catch (err) {

        // }

    }
}
