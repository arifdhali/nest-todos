import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProjectDto, ProjectsQueryDto } from './dto/new-project.dto.js';
import { userType } from '../common/constant/constant.js';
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
        const FILE_EXTENSIONS: Record<string, string> = {
            "application/pdf": ".pdf",
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx"
        };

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
                project_status: "PENDING",
                projectsAssigned: {
                    none: {}
                }
            },
            select: {
                id: true,
                title: true,
                project_status: true,
                status: true,
                budget: true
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
                budget: true,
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
                budget: true,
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
                budget: assigned.budget,
                members: assigned.projectsAssigned.map((member) => ({
                    id: member.MembersAssigned.id,
                    first_name: member.MembersAssigned.first_name
                }))

            })),
            completed: completedProjects.map((complete) => ({
                id: complete.id,
                title: complete.title,
                project_status: complete.project_status,
                budget: complete.budget,
                members: complete.projectsAssigned.map((member) => ({
                    id: member.MembersAssigned.id,
                    first_name: member.MembersAssigned.first_name
                }))

            })),
        }
        return payload;

    }

    async update(user: userType, data: UpdateProjectDto, projectID: string, file?: Express.Multer.File) {

        const FILE_EXTENSIONS: Record<string, string> = {
            "application/pdf": ".pdf",
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx"
        };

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

        let project = await this.prismaService.projects.findFirst({
            where: {
                id: projectID,
                projectsAssigned: {
                    some: {}
                }
            },
            include: {
                todo: true,
                users: true
            }
        })

        return project
    }
    async remove(user: userType, projectID: string, confirmDelete: boolean = false) {

        await this.userServices.findByID(user.sub)

        const isProjectsHas = await this.prismaService.projects.findMany({
            where: {
                id: projectID,
                project_status: ProjectStatus.ASSIGNED,
                todo: {
                    some: {}
                },

            },
        });

        console.log(isProjectsHas)
    }


    async assignedMembersToProject() { }
    async unAssignedMembersFromProject() { }


}
