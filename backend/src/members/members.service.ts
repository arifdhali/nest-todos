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

@Injectable()
export class MembersService {

    constructor(
        private readonly userService: UsersService,
        private readonly prismaService: PrismaService,
        private readonly authService: AuthService
    ) { }

    async getMyMembers(user: userType, query: MembersQueryDto) {
        const { search, page, perPage } = query;
        let skip = (page - 1) * perPage;

        await this.userService.findByID(user.sub);

        let members = await this.prismaService.members.findMany({
            where: {
                user_id: user.sub,
                ...(search && {
                    members: {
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
                    }
                })

            },
            select: {
                members: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        created_at: true,
                        status: true
                    }
                }
            },
            take: perPage,
            skip,
            orderBy: {
                created_at: "desc"
            }
        })
        const payload = {
            members: members.map((item) => item.members),
            meta: {}
        }
        return payload;
    }

    async addMembersByUser(user: userType, data: Omit<RegisterDto, "recaptcha_token">): Promise<MetaResponse> {

        await this.userService.findByID(user.sub);

        const isMemberAdded = await this.authService.register(data, false);

        await this.prismaService.members.create({
            data: {
                user_id: user.sub,
                member_id: isMemberAdded.user.id
            }
        });

        return {
            message: "Member added successfully",
            data: isMemberAdded.user
        }


    }
    async getSingleMember(user: userType, member_id: number) {
        const member = await this.userService.findByID(member_id);
        const isMyMember = await this.prismaService.members.findMany({
            where: {
                user_id: user.sub,
                member_id: member_id,
            },
            select: {
                user: {
                    select: {
                        first_name: true
                    }
                }
            }
        })

        if (isMyMember.length == 0) {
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
        const members = await this.prismaService.members.findMany({
            where: {
                user_id: user.sub,
                member_id: {
                    in: ids,
                },
            },
            select: {
                member_id: true,
            },
        });
        const result = await this.prismaService.users.updateMany({
            where: {
                id: {
                    in: members.map((member) => member.member_id)
                },
                status: true
            },
            data: {
                status: false
            }
        });
        return {
            deletedCount: result.count,
        };
    }
}
