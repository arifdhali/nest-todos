import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { RegisterDto, RegisterResponse } from './dtos/register.dto.js';
import { PrismaService } from '../prismaConfig/prisma.service.js';
import { Username } from './type/type.js';
import { Prisma, Role } from '../generated/prisma/client.js';
import { LoginDto } from './dtos/login.dto.js';
import { generatePassword } from 'password-generator';
import { passwordMinLength } from '../common/constant/constant.js';
import type { userType } from '../common/constant/constant.js';
import bcrypt from "bcrypt"
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { SignOptions } from "jsonwebtoken";
import { createHash, randomUUID } from 'crypto';
import ms from 'ms';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { queueNameList } from '../queues/common.js';
import { EMAIL_JOB } from '../mail/mail.constants.js';
import { RecaptchaService } from '../recaptcha/recaptcha.service.js';
import { verifyCaptch, whoomUsedCaptcha } from '../recaptcha/type.js';

@Injectable()
export class AuthService {

    private readonly expiresAt = null;
    private readonly JWT_SECRET = "JWT_SECRET";

    private readonly hashAlog = 'sha256';
    constructor(
        private readonly prismaService: PrismaService,
        private readonly configService: ConfigService,
        private readonly jwt: JwtService,
        private readonly recaptcha: RecaptchaService,


        @Optional()
        @InjectQueue(queueNameList.email)
        private readonly emailQueue?: Queue,
    ) { }

    async me(user: userType) {

        try {

            let userExits = await this.prismaService.users.findUnique({
                where: {
                    id: user.sub,
                    status: true
                },
                select: {
                    id: true,
                    first_name: true,
                    preferences: true,
                    status: true,
                    role: true
                }
            })
            if (!userExits) {
                throw new NotFoundException("No user exits")
            }
            return userExits;

        } catch (err) {
            throw err;
        }

    }
    //  Public registration -  this will required the recaptcha,
    async register(body: RegisterDto, isRecaptchaRun?: true): Promise<RegisterResponse>;

    //  Internal registration -  it dont need captcha
    async register(body: Omit<RegisterDto, "recaptcha_token">, isRecaptchaRun: false, userRole: Role, userID: number): Promise<RegisterResponse>;

    // it is final excutable method after the above conditions
    async register(body: RegisterDto | Omit<RegisterDto, "recaptcha_token">, isRecaptchaRun = true, userRole?: Role, userID?: number): Promise<RegisterResponse> {
        try {
            if (isRecaptchaRun) {
                if (!("recaptcha_token" in body) || !body.recaptcha_token) {
                    throw new BadRequestException("Recaptcha token is required");
                }
                let recaptchaPayload: verifyCaptch = {
                    token: body.recaptcha_token,
                    action: whoomUsedCaptcha.register
                }
                let recaptchResult = await this.recaptcha.verify(recaptchaPayload)

                // recaptcha 
                if (!recaptchResult) {
                    throw new ServiceUnavailableException("Recaptcha validation failed")
                }
            }
            const isUserExists = await this.prismaService.users.findFirst({
                where: {
                    email: body.email,

                    //     OR: [
                    //     { email: body.email, },

                    //     { phone: body?.phone }
                    // ]
                    //     
                }
            })
            if (isUserExists) {
                throw new UnauthorizedException("Email or Phone is already registered");
            }

            let username = await this.createUserName({ firstName: body.first_name });
            let randomPassword = await generatePassword(passwordMinLength);
            let hashedPasword = await bcrypt.hash(randomPassword, Number(this.configService.getOrThrow('PASSWORD_SALT')))

            let registered = await this.prismaService.users.create({
                data: {
                    user_name: username,
                    first_name: body.first_name,
                    last_name: body.last_name,
                    email: body.email.toLowerCase(),
                    dob: body.dob ? new Date(body.dob) : null,
                    phone: body.phone,
                    country_code: body.country_code,
                    address: body.address,
                    preferences: body.preferences as Prisma.InputJsonValue,
                    password: hashedPasword,
                    addedBy: userID || null,
                    role: userRole || "pm"
                },
                select: {
                    id: true,
                    user_name: true,
                    email: true
                }
            })

            if (!registered) {
                throw new BadRequestException("Registration failed!")
            }
            console.log(randomPassword)
            const emailData = {
                forHtml: {
                    username: registered.user_name,
                    password: randomPassword,
                    link: `${this.configService.getOrThrow<string>("CLIENT_URL")}/login?email=${registered.email}`,
                },
                mail: {
                    email: registered.email,
                    subject: "Welcome to TaskFlow",
                    text: ""
                },
                fileName: "welcome"
            }

            // let htmlTemplate = await this.mailTemplateServices.render('welcome', emailData);

            // sending email
            // let emailSent = this.mailService.sendMail({ to: registered.email, subject: "Welcome to TaskFlow", text: "hi", html: htmlTemplate });

            await this.emailQueue?.add(EMAIL_JOB.WELCOME_WITH_PASS, emailData, {
                attempts: 5,
                backoff: {
                    type: "exponential",
                    delay: 2000
                },
                removeOnComplete: 1000,
                removeOnFail: false
            });

            return {
                message: "User registered successfully",
                user: registered,
            };
        } catch (err) {
            throw err;
        }

    }

    private async createUserName(data: Username): Promise<string> {

        const NAME_MAX_LENGTH = 10;

        const baseName = data.firstName.trim().toLowerCase().replace(/[^a-z0-9]/g, "").substring(0, NAME_MAX_LENGTH) || "user";

        const existingUsers = await this.prismaService.users.findMany({
            where: {
                user_name: {
                    startsWith: baseName
                }
            },
            select: {
                user_name: true
            }
        });

        if (existingUsers.length === 0) {
            return baseName;
        }

        let maxSuffix = 0;

        for (const user of existingUsers) {

            const suffix = user.user_name.slice(baseName.length);

            if (/^\d+$/.test(suffix)) {
                maxSuffix = Math.max(maxSuffix, Number(suffix));
            }
        }
        return `${baseName}${maxSuffix + 1}`;
    }
    async login(body: LoginDto) {

        try {
            if (!("recaptcha_token" in body) || !body.recaptcha_token) {
                throw new BadRequestException("Recaptcha token is required");
            }
            let recaptchaPayload: verifyCaptch = {
                token: body.recaptcha_token,
                action: whoomUsedCaptcha.login
            }
            let recaptchResult = await this.recaptcha.verify(recaptchaPayload)

            // recaptcha
            if (!recaptchResult) {
                throw new ServiceUnavailableException("Recaptcha validation failed")
            }

            let isUser = await this.prismaService.users.findFirst({
                where: {
                    email: body.email,
                    status: true
                },
                select: {
                    id: true,
                    email: true,
                    password: true,
                    user_name: true,
                    role: true,
                    addedBy: true
                }
            })

            if (!isUser) {
                throw new ConflictException("User not found ");
            }
            let password = body.password.trim();

            const comparedPassword = await bcrypt.compare(password, isUser?.password)
            if (!comparedPassword) {
                throw new UnauthorizedException("Credentials do not match our records")
            }
            const sessionID = randomUUID();

            let payload = {
                sub: isUser.id,
                sid: sessionID,
                role: isUser.role,
                username: isUser.user_name,
                email: isUser.email,
            }

            let loginToken = await this.jwt.signAsync(payload, {
                secret: this.configService.getOrThrow<string>(this.JWT_SECRET),
                expiresIn: this.configService.getOrThrow<string>("JWT_LOGIN_EXPIRES") as SignOptions["expiresIn"]
            })

            let refExpiresTimeAt = this.configService.getOrThrow<string>("JWT_REFRESH_EXPIRES") as SignOptions["expiresIn"];
            let refreshToken = await this.jwt.signAsync(payload, {
                secret: this.configService.getOrThrow<string>(this.JWT_SECRET),
                expiresIn: refExpiresTimeAt
            });

            let expiresAt = new Date(Date.now() + ms(refExpiresTimeAt as number));
            let hashRefToken = createHash(this.hashAlog).update(refreshToken).digest("hex")

            await this.prismaService.userSession.create({
                data: {
                    session_id: sessionID,
                    user_id: isUser.id,
                    refreshTokenHash: hashRefToken,
                    expiresAt
                }
            })

            return {
                login_token: loginToken,
                refresh_token: refreshToken
            }

        } catch (err) {
            throw err;
        }

    }

    async refresh(token: string) {

        try {

            let jwtSecret = await this.configService.getOrThrow(this.JWT_SECRET)

            let oldPayload = await this.jwt.verifyAsync(token, {
                secret: jwtSecret
            })
            let session = await this.prismaService.userSession.findFirst({
                where: {
                    session_id: oldPayload.sid,
                    expiresAt: {
                        gt: new Date()
                    }
                }
            })

            if (!session) {
                throw new UnauthorizedException('Somthing went wrong. Please login again');
            }

            let refTokenHased = createHash(this.hashAlog).update(token).digest("hex")

            if (refTokenHased != session.refreshTokenHash) {
                throw new UnauthorizedException("Please login again!")
            }


            if (session.revokedAt != null) {

                // remove this token from the  DB
                await this.prismaService.userSession.delete({
                    where: {
                        id: session.id
                    }
                })
                throw new UnauthorizedException('Somthing went wrong. Please login again');
            }


            let newPayload = {
                sub: oldPayload.sub,
                sid: session.session_id,
                username: oldPayload.user_name,
                email: oldPayload.email,
                role: oldPayload.role
            }

            const { sid } = newPayload;

            let newToken = await this.jwt.signAsync(newPayload, {
                secret: this.configService.getOrThrow<string>(this.JWT_SECRET),
                expiresIn: this.configService.getOrThrow<string>("JWT_LOGIN_EXPIRES") as SignOptions["expiresIn"]
            })

            let refExpiresTimeAt = this.configService.getOrThrow<string>("JWT_REFRESH_EXPIRES") as SignOptions["expiresIn"];
            let newRefreshToken = await this.jwt.signAsync(newPayload, {
                secret: this.configService.getOrThrow<string>(this.JWT_SECRET),
                expiresIn: refExpiresTimeAt
            });

            let hashToken = createHash(this.hashAlog).update(newRefreshToken).digest("hex")
            let expiresAt = new Date(Date.now() + ms(refExpiresTimeAt as number));

            let insertedNewToken = await this.prismaService.userSession.update({
                where: {
                    session_id: sid
                },
                data: {
                    refreshTokenHash: hashToken,
                    expiresAt
                }
            })

            if (!insertedNewToken) {
                throw new UnauthorizedException('Somthing went wrong. Please login again');
            }

            return {
                access_token: newToken,
                refresh_token: newRefreshToken,
            }


        } catch (err) {
            console.log(err)
            throw err;
        }

    }


    async logout(user: userType) {

        const session = await this.prismaService.userSession.updateMany({
            where: {
                user_id: user.sub,
                session_id: user.sid,
                revokedAt: null
            },
            data: {
                revokedAt: new Date()
            }
        });

        if (session.count === 0) {
            throw new UnauthorizedException("Session already expired or revoked");
        }

        return true
    }
}
