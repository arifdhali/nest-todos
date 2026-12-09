import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { sendMailBodyType } from '../common/constant/constant.js';

@Injectable()
export class MailService implements OnModuleInit {
    private readonly transporter: Transporter;

    constructor(private readonly config: ConfigService) {
        this.transporter = nodemailer.createTransport({
            host: this.config.getOrThrow<string>("MAIL_HOST"),
            port: this.config.getOrThrow<string>("MAIL_PORT"),
            auth: {
                user: this.config.getOrThrow<string>("MAIL_USER"),
                pass: this.config.getOrThrow<string>("MAIL_PASSWORD"),
            }
        });
    }


    async onModuleInit() {
        try {
            await this.transporter.verify();
            console.log('SMTP connection successful');

        } catch (error) {
            console.log('SMTP connection failed', error);
        }
    }



    async sendMail(body: sendMailBodyType) {

        try {

            let info = await this.transporter.sendMail({
                from: this.config.getOrThrow<string>("MAIL_FROM"),
                to: body.to,
                subject: body.subject,
                text: body.text,
                html: body.html
            });

            console.log("Message sent: %s", info.messageId);

            return info;

        } catch (err) {
            console.error("Error while sending mail:", err);
        }
    }
}
