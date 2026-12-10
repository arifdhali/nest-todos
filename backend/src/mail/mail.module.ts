import { Module } from "@nestjs/common";
import { MailService } from './mail.service.js';
import { ConfigModule } from "@nestjs/config";
import { MailTemplateService } from "./mail-template.service.js";
import { EmailProcessor } from "./email.processor.js";

@Module({
    imports: [ConfigModule],
    providers: [MailService, MailTemplateService, EmailProcessor],
    exports: [MailService, MailTemplateService]
})
export class MailModule { }