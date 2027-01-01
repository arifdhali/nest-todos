import { BadGatewayException, BadRequestException, ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException, Optional, UnauthorizedException } from '@nestjs/common';
import { CreateTodoDto, SharedPermissionDto } from './dto/create-todo.dto.js';
import { UpdateTodoDto } from './dto/update-todo.dto.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { FILE_EXTENSIONS, type userType } from '../common/constant/constant.js';
import { FindTodoQueryDto } from './dto/find-todo.dto.js';
import { deleteStoredFile, saveAttachment } from '../common/utils/file.js';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { queueNameList } from '../queues/common.js';
import { ConfigService } from '@nestjs/config';
import { EMAIL_JOB } from '../mail/mail.constants.js';
import { UsersService } from '../users/users.service.js';
import { getPagination, getPaginationMeta } from '../common/utils/pagination.util.js';
import { replaceEditorImageUrls } from '../common/utils/replaceEditorImageUrls.js';
import { submissionTasksDto } from './dto/submit-task.dto.js';

@Injectable()
export class TasksService {
  private folderName: string = "tasks";
  constructor(private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    @InjectQueue(queueNameList.email)
    @Optional()
    private readonly emailQueue: Queue,
    private readonly userService: UsersService
  ) { }

  async create(user: userType, createTodoDto: CreateTodoDto, files?: Express.Multer.File[], editorImages?: Express.Multer.File[]) {


    // const { description } = createTodoDto;

    // const editorDocument = typeof description === "string" ? JSON.parse(description) : description;
    // const updatedDescription = await replaceEditorImageUrls(
    //   editorDocument,
    //   createTodoDto.editor_image_urls,
    //   editorImages ?? [],
    //   async (file) => {
    //     const saved = await saveAttachment(
    //       file,
    //       this.folderName,
    //       FILE_EXTENSIONS,
    //     );

    //     return saved;
    //   },
    // );
    // console.log(updatedDescription)

    const [isUser, project] = await Promise.allSettled([
      this.prismaService.users.findFirst({
        where: {
          id: user.sub,
          status: true
        },
        select: {
          id: true
        }
      }),
      this.prismaService.projects.findFirst({
        where: {
          id: createTodoDto.project_id,
          user_id: user.sub
        },
        select: {
          id: true,
          title: true,
          project_status: true,
        }
      })
    ])

    if (!isUser) {
      throw new ForbiddenException("Your account is inactive or unavailable")
    }
    if (!project) {
      throw new NotFoundException("Project is not found")
    }
    const sharedUsersList = createTodoDto.shared_with ?? [];
    let isSelfSharing = sharedUsersList?.find((u) => u.id == user.sub);

    if (isSelfSharing) {
      throw new ForbiddenException("Self sharing is not allowed")
    }
    // check whether the shared users is member of the request user
    let uniqueSharedUsers = new Map(sharedUsersList?.map((users) => [users.id, users] as const))

    const sharedUserIds = [...uniqueSharedUsers.keys()];

    const isMyMember = await this.prismaService.users.findMany({
      where: {
        id: {
          in: sharedUserIds
        },
        addedBy: user.sub
      },
      select: {
        id: true
      }
    })
    if (isMyMember.length != sharedUserIds.length) {
      throw new BadRequestException("Choose only users whos's added by you.")
    }
    if (sharedUsersList.length != uniqueSharedUsers.size) {
      throw new BadRequestException("Duplicate users found!")
    }
    const uploadResults = await Promise.allSettled((files ?? []).map((file) => saveAttachment(file, this.folderName, FILE_EXTENSIONS)));

    const attachments = uploadResults.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);

    let result;
    try {
      const hasFailed = uploadResults.some((result) => result.status === "rejected");

      if (hasFailed) {
        throw new InternalServerErrorException("Attachment upload failed");
      }

      result = await this.prismaService.$transaction(async (tx) => {

        if (sharedUserIds.length >= 1) {
          let verifyAllUsers = await tx.users.findMany({
            where: {
              id: {
                in: sharedUserIds
              },
              status: true
            },
            select: {
              id: true,
              email: true,
              user_name: true
            }
          })
          if (!verifyAllUsers.length) {
            throw new NotFoundException("Given users is not found or Invalid")
          }

          if (sharedUserIds.length != verifyAllUsers.length) {
            throw new BadRequestException('One or more users do not exist')
          }
        }

        let tasks = await tx.tasks.create({
          data: {
            creator_id: user.sub,
            project_id: createTodoDto.project_id,
            subject: createTodoDto.subject,
            description: createTodoDto.description,
            status: true,
            priority: createTodoDto.priority,
          }
        })

        const projectStatus = project.status == "fulfilled" ? project.value?.project_status : null
        // updte the project status
        if (projectStatus == "PENDING") {
          await tx.projects.updateMany({
            where: {
              id: tasks.project_id,
              project_status: "PENDING"
            },
            data: {
              project_status: "ASSIGNED"
            }
          })
        }

        if (uniqueSharedUsers.size > 0) {
          await tx.taskShared.createMany({
            data: [...uniqueSharedUsers.values()].map((u) => ({
              task_id: tasks.id,
              members_id: u.id,
              can_read: true,
              can_write: true
            }))
          })
        }

        // inserting attachment if any
        if (attachments.length > 0) {
          await tx.taskAttachments.createMany({
            data: attachments.map((attachment) => ({
              task_id: tasks.id,
              title: attachment.attachment_name,
              mimeType: attachment.attachment_mimetype,
              url: attachment.attachment,
              status: true,
            }))
          })
        }


        const sharedTodoInfo = await tx.tasks.findUniqueOrThrow({
          where: {
            id: tasks.id,
            creator_id: user.sub,
            status: true,
          },
          select: {
            id: true,
            subject: true,
            description: true,
            user: {
              select: {
                first_name: true,
                last_name: true,
              }
            },
            taskShared: {
              select: {
                id: true,
                receiver: {
                  select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    email: true
                  }
                }
              }
            },

            taskAttachments: {
              where: {
                status: true
              },
              select: {
                id: true,
                title: true,
                mimeType: true,
                url: true
              }
            }
          }
        });

        const { taskShared, taskAttachments, ...task } = sharedTodoInfo;
        const result = {
          ...task,
          share_info: taskShared.map((share) => ({
            id: share.id,
            receiver_id: share.receiver.id,
            receiver: [share.receiver.first_name, share.receiver.last_name].filter(Boolean).join(" "),
            email: share.receiver.email
          })),
          attachments: taskAttachments.map((file) => ({
            id: file.id,
            title: file.title,
            mimeType: file.mimeType,
            url: `/media/${file.url}`
          }))
        };
        return result;
      })
    } catch (error) {
      const cleanupFiles = await Promise.allSettled(attachments.map((file) => deleteStoredFile(file.attachment)));
      cleanupFiles.forEach((file) => {
        console.log('cleaned up file', file.status == "rejected" ? file.reason : error)
      })
      throw error;
    }


    const projectTitle = project.status == "fulfilled" ? project.value?.title : "No title";
    const emailData = {
      forHtml: {
        assigneeName: result.share_info[0].receiver,
        assignedBy: [result.user.first_name, result.user.last_name].filter(Boolean).join(" "),
        taskTitle: result.subject,
        projectName: projectTitle,
        taskUrl: `${this.configService.getOrThrow<string>("CLIENT_URL")}/tasks?id=${result.id}`,
      },
      mail: {
        email: result.share_info[0].email,
        subject: "New task assigned to you!",
        text: ""
      },
      fileName: "new_task"

    }

    // await this.emailQueue.add(EMAIL_JOB.ASSIGNED_TASK, emailData, {
    //   attempts: 5,
    //   backoff: {
    //     type: "exponential",
    //     delay: 2000
    //   },
    //   removeOnComplete: 1000,
    //   removeOnFail: false
    // })

    return {
      result,
      msg: "You have added a task successfully",
    };
  }
  async findAll(user: userType, query: FindTodoQueryDto) {

    const { status, page, perPage, search } = query;

    const { skip, take } = getPagination(page, perPage)

    const userInfo = await this.userService.findByID(user.sub);

    const isMember = userInfo.role == "user";
    let [tasks, total] = await Promise.all([
      this.prismaService.tasks.findMany({
        where: {
          status: true,
          ...(status && status !== "all" && {
            completed: status,
          }),
          ...(search && {
            OR: [
              {
                subject: {
                  startsWith: search
                }
              },
              {
                projects: {
                  title: {
                    startsWith: search
                  }
                }
              }
            ]
          }), ...(isMember ? {
            taskShared: {
              some: {
                members_id: user.sub,
              }
            }
          } : {
            creator_id: user.sub
          })
        },
        select: {
          id: true,
          creator_id: true,
          subject: true,
          created_at: true,
          completed: true,
          priority: true,
          user: {
            select: {
              id: true,
              first_name: true
            }
          },
          projects: {
            select: {
              title: true
            }
          },

          taskShared: {
            select: {
              receiver: {
                select: {
                  id: true,
                  first_name: true,
                  last_name: true
                }
              }
            }
          }

        },
        take,
        skip,
        orderBy: [
          { completed: "desc" },
          { priority: "asc" },
        ]
      }),
      this.prismaService.tasks.count({
        where: {
          status: true,
          ...(status && status !== "all" && {
            completed: status,
          }),
          ...(userInfo.role == "user" ? {
            taskShared: {
              some: {
                members_id: user.sub,
              }
            }
          } : {
            creator_id: user.sub
          })

        },
      })
    ])


    const result = tasks.map((task) => ({
      id: task.id,
      isOwner: task.creator_id === user.sub,
      subject: task.subject,
      date: task.created_at,
      completed: task.completed,
      priority: task.priority,
      project_title: task.projects.title,
      assignedTo: task.taskShared.flatMap((user) => [user.receiver.first_name, user.receiver.last_name].filter((Boolean)).join(" ")),
      created_by: task.user.id === user.sub
        ? "You"
        : task.user.first_name,


    }));

    return {
      tasks: result,
      pagination: getPaginationMeta(page, perPage, total)
    };
  }

  async findOne(user: userType, task_id: string) {

    await this.userService.findByID(user.sub);

    let tasks = await this.prismaService.tasks.findFirst({
      where: {
        id: task_id,
        creator_id: user.sub
      },
      select: {
        id: true,
        subject: true,
        description: true,
        priority: true,
        projects: {
          select: {
            title: true
          }
        },
        taskShared: {
          where: {
            task_id: task_id
          },
          select: {
            receiver: {
              select: {
                id: true,
                first_name: true,
                last_name: true
              }
            }
          }
        },
        taskAttachments: {
          where: {
            task_id: task_id
          },
          select: {
            id: true,
            title: true,
            url: true
          }
        }
      }
    })



    if (!tasks) {
      throw new BadRequestException("Todo not found")
    }

    let result = {
      id: tasks.id,
      subject: tasks.subject,
      description: tasks.description,
      priority: tasks.priority,
      project_title: tasks.projects.title,
      shared_with: tasks.taskShared.map((share) => ({
        id: share.receiver.id,
        name: [share.receiver.first_name, share.receiver.last_name].filter(Boolean).join(" "),
      })),
      task_attachments: tasks.taskAttachments.map((attachement) => ({
        id: attachement.id,
        title: attachement.title,
        url: `/media/${attachement.url}`
      }))
    }

    return result;

  }



  async remove(user: userType, id: string, forceDelete: boolean) {

    const userInfo = await this.userService.findByID(user.sub);
    let tasks = await this.prismaService.tasks.findFirst({
      where: {
        id: id,
        creator_id: user.sub
      }
    })

    if (tasks?.creator_id != user.sub) {
      throw new BadRequestException("You can perform this action only on todos created by you.")
    }
    if (!tasks) {
      throw new BadRequestException("Todo not found")
    }

    // check whether its has shared user or not 
    let sharedCount = await this.prismaService.taskShared.count({
      where: {
        task_id: id
      }
    });

    if (sharedCount > 0 && !forceDelete) {
      return {
        confirmationRequired: true,
        shared_count: sharedCount,
        message: `You have shared this Todo with ${sharedCount} user(s). Do you really want to delete it?`,
      };
    }
    await this.prismaService.$transaction(async (tx) => {
      await tx.tasks.update({
        where: { id },
        data: {
          status: false
        }
      });
    })

    return {
      message: 'Todo deleted successfully',
    }

  }

  async update(params: any, user: userType, updateTodoData: UpdateTodoDto, files?: Express.Multer.File[]) {

    await this.userService.findByID(user.sub);

    if (!params.id) {
      throw new BadRequestException("Task ID is required");
    }

    const { id: tasksID } = params;

    const { removed_attachments = [], shared_with, ...taskData } = updateTodoData;

    const newFiles = files ?? [];

    const tasks = await this.prismaService.tasks.findUnique({
      where: {
        id: tasksID,
        creator_id: user.sub,
        status: true
      },
      select: {
        id: true,
        taskShared: {
          where: {
            task_id: tasksID
          },
          select: {
            id: true
          }
        },
        taskAttachments: {
          where: {
            status: true
          },
          select: {
            id: true,
            url: true
          }
        }
      }
    });

    if (!tasks) {
      throw new NotFoundException("Task not found");
    }

    const attachmentsToRemove = tasks.taskAttachments.filter((attachment) => removed_attachments.includes(attachment.id))

    if (attachmentsToRemove.length !== removed_attachments.length) {
      throw new BadRequestException("One or more attachment IDs are invalid");
    }
    const remainingAttachments = tasks.taskAttachments.length - attachmentsToRemove.length;

    const totalAttachments = remainingAttachments + newFiles.length;

    if (totalAttachments > 5) {
      throw new BadRequestException(
        "Maximum 5 attachments are allowed"
      );
    }


    const uploadResults = await Promise.allSettled(newFiles.map((file) => saveAttachment(file, this.folderName, FILE_EXTENSIONS)));


    const attachments = uploadResults.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);



    let updatedTasks;

    try {

      const hasFailed = uploadResults.some((result) => result.status === "rejected");
      if (hasFailed) {
        throw new InternalServerErrorException("One or more attachment uploads failed");
      }

      updatedTasks = await this.prismaService.$transaction(async (ts) => {

        await ts.tasks.update({
          where: {
            id: tasksID,
            creator_id: user.sub,
            status: true
          },
          data: taskData
        });

        if (shared_with && shared_with?.length > 0) {
          await ts.taskShared.update({
            where: {
              id: tasks.taskShared[0].id
            },
            data: {
              members_id: shared_with[0].id
            }
          })

        }

        if (attachmentsToRemove.length > 0) {
          await ts.taskAttachments.deleteMany({
            where: {
              task_id: tasksID,
              id: {
                in: removed_attachments
              }
            }
          })
        }

        if (attachments.length > 0) {
          await ts.taskAttachments.createMany({
            data: attachments.map((attachment) => ({
              task_id: tasksID,
              title: attachment.attachment_name,
              mimeType: attachment.attachment_mimetype,
              url: attachment.attachment,
              status: true,
            }))
          })
        }


        return await ts.tasks.findUniqueOrThrow({
          where: {
            id: tasksID,
            creator_id: user.sub,
            status: true
          },
          include: {
            taskAttachments: {
              where: {
                status: true
              }
            }
          }
        });

      })

    } catch (error) {
      await Promise.allSettled(attachments.map((file) => deleteStoredFile(file.attachment)));
      throw error;
    }


    if (attachmentsToRemove.length > 0) {
      await Promise.allSettled(attachmentsToRemove.map((remove) => {
        deleteStoredFile(remove.url)
      }))
    }

    return {
      updatedTasks,
      msg: "Task updated successfully"
    }
  }

  async submitTasks(user: userType, taskIds: { ids: string[] }, needToUpdate?: UpdateTodoDto) {


    await this.userService.findByID(user.sub);

    const isMember = user.role == "user";

    const task = await this.prismaService.tasks.findMany({
      where: {
        id: {
          in: taskIds.ids
        },
        taskShared: {
          every: {
            task_id: {
              in: taskIds.ids
            }
          }
        }
      }
    });
    console.log(task)
    if (!task) {
      throw new NotFoundException("Task is not found")
    }


    await this.prismaService.tasks.updateMany({
      where: {
        id: {
          in: taskIds.ids
        }
      },
      data: {
        ...(isMember ? {
          completed: "inreview"
        } : {
          completed: needToUpdate?.completed,
          completed_at: needToUpdate?.completed_at
        })
      },

    })

    const updatedTodos = await this.prismaService.tasks.findMany({
      where: {
        id: {
          in: taskIds.ids
        }
      }
    })

    return {
      msg: isMember ? "Task is submitted for review" : "Task is completed successfully",
      updatedTodos
    };

  }
  async submimissionApprove(user: userType, taskIds: string, { approve }: submissionTasksDto) {

    await this.userService.findByID(user.sub);

    const isMember = user.role == "user";
    if (isMember) return;

    const task = await this.prismaService.tasks.findMany({
      where: {
        id: taskIds
      }
    });

    if (!task) {
      throw new NotFoundException("Task is not found")
    }

    const needTOUpdate = {}
    Object.assign(needTOUpdate, {
      completed: "completed",
      completed_at: new Date().toISOString()
    })
    if (!approve) {
      Object.assign(needTOUpdate, {
        completed: "reject",
      })
    }

    await this.prismaService.tasks.updateMany({
      where: {
        id: taskIds
      },
      data: needTOUpdate,

    })
    //  if reject 

    // Notifications

    const updatedTodos = await this.prismaService.tasks.findMany({
      where: {
        id: taskIds
      }
    })

    return {
      msg: approve ? "Task is completed successfully" : "Task is reject for review",
      updatedTodos
    };

  }
}
