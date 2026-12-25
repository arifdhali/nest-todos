import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { userType } from '../common/constant/constant.js';
import { UsersService } from '../users/users.service.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { AuthService } from '../auth/auth.service.js';
import { RegisterDto } from '../auth/dtos/register.dto.js';
import { MetaResponse } from '../common/interceptor/response.interceptor.js';
import { MembersQueryDto } from './dto/members.dto.js';
import { AddMembersDto } from './dto/add.dto.js';
import { UpdateMemberDto } from './dto/update.dto.js';
import { getPagination, getPaginationMeta } from '../common/utils/pagination.util.js';

@Injectable()
export class MembersService {

    constructor(
        private readonly userService: UsersService,
        private readonly prismaService: PrismaService,
        private readonly authService: AuthService
    ) { }

    async getMyMembers(user: userType, query: MembersQueryDto) {
        const { search, page, perPage } = query;
        const { skip, take } = getPagination(page, perPage)
        await this.userService.findByID(user.sub);

        const [members, total] = await Promise.all([
            this.prismaService.users.findMany({
                where: {
                    addedBy: user.sub,
                    ...(search && {
                        OR: [
                            {
                                first_name: {
                                    contains: search
                                }
                            },
                            {
                                last_name: {
                                    contains: search
                                }

                            },
                            {
                                email: {
                                    contains: search
                                }
                            }
                        ]

                    })

                },
                select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    created_at: true,
                    status: true
                },
                take,
                skip,
                orderBy: {
                    created_at: "desc"
                }
            }),

            this.prismaService.users.count({
                where: {
                    addedBy: user.sub
                }
            })
        ])


        return {
            members: members,
            pagination: getPaginationMeta(page, perPage, total)
        };
    }

    async getShareMembers(user: userType, search: string) {

        await this.userService.findByID(user.sub);

        const myMembers = await this.prismaService.users.findMany({
            where: {
                addedBy: user.sub,
                ...(search && {
                    OR: [
                        {
                            first_name: {
                                contains: search
                            }
                        }, {
                            last_name: {
                                contains: search
                            }
                        }
                    ]
                })
            },
            select: {

                id: true,
                first_name: true,
                last_name: true,
                email: true
            }
        })

        return myMembers;
    }


    async addMembersByUser(user: userType, data: Omit<RegisterDto, "recaptcha_token">) {

        await this.userService.findByID(user.sub);

        const isMemberAdded = await this.authService.register(data, false, "user", user.sub);

        return {
            message: "Member added successfully",
            data: isMemberAdded.user
        }


    }
    async getSingleMember(user: userType, member_id: number) {
        const member = await this.userService.findByID(member_id);
        const isMyMember = await this.prismaService.users.findFirst({
            where: {
                addedBy: user.sub,
                id: member_id,
            },
            select: {
                first_name: true
            }
        })

        if (!isMyMember) {
            throw new BadRequestException(`Invalid! Its not your member`);
        }
        return member;

    }

    async updateMember(data: UpdateMemberDto, memberID: number) {

        if (data.email) {
            const existingUser = await this.prismaService.users.findUnique({
                where: {
                    email: data.email,
                },
                select: {
                    id: true,
                },
            });

            if (existingUser && existingUser.id !== memberID) {
                throw new ConflictException({
                    message: "Email already exists",
                    errors: {
                        email: "This email is already taken",
                    },
                });
            }
        }

        const updatedMember = await this.prismaService.users.update({
            where: {
                id: memberID,
            },
            data: {
                ...(data.first_name !== undefined && {
                    first_name: data.first_name,
                }),
                ...(data.last_name !== undefined && {
                    last_name: data.last_name,
                }),
                ...(data.email !== undefined && {
                    email: data.email,
                }),
            },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
            },
        });

        return updatedMember;
    }

    async removeMembers(memberIds: number[], user: userType) {

        await this.userService.findByID(user.sub);

        const ids = Array.isArray(memberIds) ? memberIds : [memberIds];
        const members = await this.prismaService.users.findMany({
            where: {
                addedBy: user.sub,
                id: {
                    in: ids,
                },
            },
            select: {
                id: true,
            },
        });
        const result = await this.prismaService.users.deleteMany({
            where: {
                id: {
                    in: members.map((member) => member.id)
                },
                status: true
            },
        });
        return {
            deletedCount: result.count,
        };
    }
}
