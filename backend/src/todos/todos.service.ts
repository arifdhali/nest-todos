import { BadGatewayException, BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateTodoDto, SharedPermissionDto } from './dto/create-todo.dto.js';
import { UpdateTodoDto } from './dto/update-todo.dto.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { FILE_EXTENSIONS, type userType } from '../common/constant/constant.js';
import { FindTodoQueryDto } from './dto/find-todo.dto.js';
import { saveAttachment } from '../common/utils/file.js';

@Injectable()
export class TodosService {
  private folderName: string = "tasks";
  constructor(private readonly prismaService: PrismaService) { }

  async create(user: userType, createTodoDto: CreateTodoDto, files?: Express.Multer.File[]) {

    const attachments = await Promise.all((files ?? [])?.map((file) => (saveAttachment(file, this.folderName, FILE_EXTENSIONS))));
    console.log(attachments)
    // return this.prismaService.$transaction(async (tx) => {

    //   let isUser = await tx.users.findFirst({
    //     where: {
    //       id: user.sub,
    //       status: true
    //     },
    //     select: {
    //       id: true
    //     }
    //   })

    //   if (!isUser) {
    //     throw new ForbiddenException("Your account is inactive or unavailable")
    //   }
    //   const sharedUsersList = createTodoDto.shared_with ?? [];
    //   let isSelfSharing = createTodoDto.shared_with?.find((u) => u.id == user.sub);

    //   if (isSelfSharing) {
    //     throw new ForbiddenException("Self sharing is not allowed")
    //   }

    //   //  removing duplicate id and making unique
    //   let uniqueSharedUsers = new Map(createTodoDto.shared_with?.map((users) => [users.id, users] as const))

    //   if (sharedUsersList.length != uniqueSharedUsers.size) {
    //     throw new ForbiddenException("Duplicate users found!")

    //   }
    //   const sharedUserIds = [...uniqueSharedUsers.keys()];

    //   if (sharedUserIds.length >= 1) {
    //     let verifyAllUsers = await tx.users.findMany({
    //       where: {
    //         id: {
    //           in: sharedUserIds
    //         },
    //         status: true
    //       },
    //       select: {
    //         id: true,
    //         email: true,
    //         user_name: true
    //       }
    //     })
    //     if (!verifyAllUsers.length) {
    //       throw new NotFoundException("Given users is not found or Invalid")
    //     }

    //     if (sharedUserIds.length != verifyAllUsers.length) {
    //       throw new BadRequestException('One or more users do not exist')
    //     }
    //   }

    //   let todo = await tx.todo.create({
    //     data: {
    //       project_id: createTodoDto.project_id,
    //       user_id: user.sub,
    //       subject: createTodoDto.subject,
    //       description: createTodoDto.description,
    //       shareable: sharedUserIds.length >= 1,
    //       priority: createTodoDto.priority,
    //     }
    //   })

    //   if (!todo) {
    //     throw new BadGatewayException("Todo creation failed")
    //   }
    //   if (uniqueSharedUsers.size > 0) { }
    //   await tx.sharedTodos.createMany({
    //     data: [...uniqueSharedUsers.values()].map((u) => ({
    //       todo_id: todo.id,
    //       sender_id: user.sub,
    //       reciver_id: u.id,
    //       // can_read: u.read,
    //       // can_write: u.write
    //     }))
    //   })

    //   let sharedTodoInfo = await tx.todo.findMany({
    //     where: {
    //       id: todo.id,
    //       user_id: user.sub,
    //       status: true,
    //     },
    //     select: {
    //       id: true,
    //       subject: true,
    //       description: true,
    //       shareable: true,
    //       shareTodos: {
    //         select: {
    //           id: true,
    //           receiver: {
    //             select: {
    //               id: true,
    //               first_name: true,
    //               last_name: true
    //             }
    //           },
    //           can_read: true,
    //           can_write: true
    //         }
    //       }

    //     },
    //   })
    //   let result = sharedTodoInfo.map((todos) => {
    //     return {
    //       id: todos.id,
    //       subject: todos.subject,
    //       description: todos.description,
    //       ...(todos.shareTodos.length >= 1 && (
    //         {
    //           share_info: todos.shareTodos.map((share) => ({
    //             id: share.id,
    //             receiver: `${share.receiver.first_name} ${share.receiver.last_name}`,
    //             can_read: share.can_read,
    //             can_write: share.can_write,
    //           }))
    //         }
    //       ))
    //     }
    //   })

    //   // here i need to call notifications services
    //   // NotifcationServices()

    //   return {
    //     msg: "You have added a todo successfully",
    //     todo: result
    //   }
    // })
  }

  async findAll(user: userType, query: FindTodoQueryDto) {

    const { status, page, perPage } = query;


    await this.getUser(user);
    let skip = (page - 1) * perPage;

    let todos = await this.prismaService.todo.findMany({
      where: {

        status: true,
        ...(status && status !== "all" && {
          completed: status,
        }),
        OR: [
          {
            user_id: user.sub,
          },
          {
            shareTodos: {
              some: {
                reciver_id: user.sub
              }
            }
          }
        ]
      },
      select: {
        id: true,
        user_id: true,
        user: {
          select: {
            id: true,
            first_name: true
          }
        },
        subject: true,
        description: true,
        created_at: true,
        completed: true,
        priority: true,
        shareTodos: {
          where: {
            OR: [
              { sender_id: user.sub },
              { reciver_id: user.sub }
            ]
          },
          select: {
            sender: {
              select: {
                id: true,
                first_name: true,
                status: true
              }
            },
            receiver: {
              select: {
                id: true,
                first_name: true,
                status: true
              }
            }
          }
        },

      },
      take: perPage,
      skip,
      orderBy: [
        {
          priority: "asc"
        },

      ]
    })


    let result = todos.map((todo) => {

      return {
        id: todo.id,
        isOwner: todo.user_id == user.sub,
        subject: todo.subject,
        description: todo.description,
        date: todo.created_at,
        completed: todo.completed,
        priority: todo.priority,
        created_by: todo.user_id == user.sub ? "Me" : todo.user.first_name,
        shared_users: todo.shareTodos.map((share) => ({
          id: share.receiver.id,
          name: share.receiver.first_name
        }))
      }
    })

    return result;
  }

  async findOne(user: userType, todo_id: string) {

    await this.getUser(user);

    let todo = await this.prismaService.todo.findFirst({
      where: {
        id: todo_id,
        user_id: user.sub
      },
      select: {
        id: true,
        subject: true,
        description: true,
        priority: true,
        shareTodos: {
          where: {
            sender_id: user.sub,
          },
          select: {
            reciver_id: true,
          }
        }
      }
    })



    if (!todo) {
      throw new BadRequestException("Todo not found")
    }


    let normalizeSharedUser = [...new Set(todo.shareTodos)].map((todo) => todo.reciver_id);

    let sharedUser = await this.prismaService.users.findMany({
      where: {
        id: {
          in: normalizeSharedUser
        }
      },
      select: {
        id: true,
        first_name: true,
      }
    })
    const { shareTodos, ...todos } = todo;
    let result = {
      ...todos,
      shared_with: sharedUser
    }


    return result;

  }



  async remove(user: userType, id: string, forceDelete: boolean) {

    await this.getUser(user);
    let todo = await this.prismaService.todo.findFirst({
      where: {
        id: id,
        user_id: user.sub
      }
    })

    if (todo?.user_id != user.sub) {
      throw new BadRequestException("You can perform this action only on todos created by you.")
    }
    if (!todo) {
      throw new BadRequestException("Todo not found")
    }


    // check whether its has shared user or not 

    let sharedCount = await this.prismaService.sharedTodos.count({
      where: {
        todo_id: id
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
      await tx.todo.update({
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

  protected async getUser(user: Pick<userType, "sub">) {
    let isUser = await this.prismaService.users.findFirst({
      where: {
        id: user.sub,
        status: true
      }
    })

    if (!isUser) {
      throw new BadRequestException("User id not found!")
    }

    return isUser;
  }



  async update(params: any, user: userType, updateTodoData: UpdateTodoDto) {

    await this.getUser(user)

    if (!params || params?.ids.length == 0) {
      throw new BadRequestException("At least one ID is required");
    }

    const { ids: todoIDs } = params;

    let todos = await this.prismaService.todo.findMany({
      where: {
        id: {
          in: todoIDs
        },
        // user_id: user.sub,
        status: true,
        completed: {
          not: updateTodoData.completed
        }
      }
    })


    if (!todos) {
      throw new BadRequestException("Todo not found")
    }

    let isAllTodoYours = todos.every((todo) => todo.user_id == user.sub);
    if (!isAllTodoYours) {
      throw new ForbiddenException("You can perform this action only on todos created by you.")
    }


    // todos.forEach((todo) => {
    //   if (todo.completed == "completed") {
    //     throw new ConflictException(`Completed Todo cannot be updated. id ${todo.id}`);
    //   }
    // })

    const result = await this.prismaService.todo.updateMany({
      where: {
        id: {
          in: todoIDs
        },
        user_id: user.sub,

      },
      data: updateTodoData
    })

    if (result.count === 0) {
      throw new NotFoundException("No eligible todos found to update");
    }


    const updatedTodos = await this.prismaService.todo.findMany({
      where: {
        id: {
          in: todoIDs,
        },
        user_id: user.sub,
      },
    });


    return {
      updatedCount: `${result.count} (s) item is updated`,
      updatedTodos,
      msg: "Todo updated successfully"
    }
  }
}
