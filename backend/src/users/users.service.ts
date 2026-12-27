import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { userType } from '../common/constant/constant.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { Username } from '../auth/type/type.js';
import bcrypt from "bcrypt"
import { ConfigService } from '@nestjs/config';
import { userInfo } from 'os';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService, private readonly configService: ConfigService,
  ) { }



  async findByID(user: number) {

    try {
      let isUser = await this.prismaService.users.findFirst({
        where: {
          id: user,
          status: true
        },
        select: {
          id: true,
          first_name: true,
          last_name: true,
          email: true,
          role: true,
        }
      })

      if (!isUser) {
        throw new NotFoundException("User not found")
      }
      return isUser;
    } catch (err) {
      throw err;
    }
  }

  async findAllUsers(userId: any) {

    let user = await this.prismaService.users.findMany({
      where: {
        status: true,
        id: {
          notIn: [userId]
        }
      },
      omit: {
        password: true,
        created_at: true,
        updated_at: true,
        country_code: true
      },
      skip: 0,
      take: 10,
      orderBy: {
        created_at: "asc"
      }
    });

    return user;
  }

  // async userData(user: userType) {
  //   await this.findByID(user.sub);

  //   let sevenDaysAgo = new Date();
  //   sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)



  //   let todos = await this.prismaService.users.findMany({
  //     where: {
  //       status: true,
  //       id: user.sub
  //     },
  //     select: {
  //       id: true,
  //       first_name: true,
  //       last_name: true,
  //       todo: {
  //         where: {
  //           created_at: {
  //             gt: sevenDaysAgo
  //           }
  //         },
  //         orderBy: {
  //           created_at: "desc"
  //         },
  //         omit: {
  //           user_id: true,
  //           status: true,
  //           updated_at: true
  //         },
  //         take: 5,
  //       },
  //       sentTodoShares: {
  //         select: {
  //           todo_id: true,
  //           todo: {
  //             select: {
  //               subject: true
  //             }
  //           },
  //           can_read: true,
  //           can_write: true,
  //           receiver: {
  //             select: {
  //               id: true,
  //               first_name: true,
  //               last_name: true
  //             }
  //           },
  //         },
  //         take: 5
  //       },
  //       receiveTodoShares: {
  //         select: {
  //           todo_id: true,
  //           todo: {
  //             select: {
  //               subject: true
  //             }
  //           },
  //           can_read: true,
  //           can_write: true,
  //           sender: {
  //             select: {
  //               id: true,
  //               first_name: true,
  //               last_name: true
  //             }
  //           },
  //         },
  //         take: 5
  //       },
  //       history: {
  //         select: {
  //           updated_at: true,
  //           actions: true,
  //           todo: {
  //             select: {
  //               id: true,
  //               subject: true
  //             }
  //           }
  //         }
  //       }
  //     },
  //   })


  //   let result = todos.map(({ history: shareHistory, receiveTodoShares, sentTodoShares, ...rest }) => ({
  //     ...rest,
  //     history: shareHistory.map((his) => {
  //       return {
  //         ...his.todo,
  //         actions: his.actions,
  //         updated_at: his.updated_at,
  //       }
  //     }),
  //     reciveTodo: receiveTodoShares.map(({ todo, ...rest }) => ({
  //       ...todo,
  //       ...rest
  //     })),
  //     sendTodo: sentTodoShares.map(({ todo, ...rest }) => ({
  //       ...todo,
  //       ...rest
  //     })),
  //   }))[0]
  //   return result;

  // }


  async update(user: userType, dto: UpdateUserDto) {
    await this.findByID(user.sub);

    const { first_name, last_name, email, password } = dto;

    if (
      first_name === undefined &&
      last_name === undefined &&
      email === undefined &&
      password === undefined
    ) {
      throw new BadRequestException("No settings changes were provided.");
    }

    const hashedPassword = password === undefined ? undefined : await bcrypt.hash(password, Number(this.configService.getOrThrow("PASSWORD_SALT")),);

    try {
      return await this.prismaService.users.update({
        where: { id: user.sub },
        data: {
          ...(first_name !== undefined && { first_name }),
          ...(last_name !== undefined && { last_name }),
          ...(email !== undefined && { email }),
          ...(hashedPassword !== undefined && { password: hashedPassword }),
        },
        select: {
          id: true,
          first_name: true,
          last_name: true,
          email: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        email !== undefined
      ) {
        throw new ConflictException({
          errors: {
            email: "This email is already in use.",
          },
        });
      }

      throw error;
    }
  }

  async createUserName(data: Username): Promise<string> {
    const NAME_MAX_LENGTH = 10;
    let username = "";
    let suffix = 1;
    const { firstName } = data;
    username = firstName.toLowerCase().substring(0, NAME_MAX_LENGTH);

    let usernameExits = await this.prismaService.users.findFirst({
      where: {
        user_name: username
      }
    })

    if (usernameExits) {
      suffix++;
      username = `${username}${suffix}`
    }

    return username;
  }

}
