import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Job } from "bullmq";
import { queueNameList } from "../queues/common.js";
import { EMAIL_JOB } from "./mail.constants.js";
import { MailService } from "./mail.service.js";
import { MailTemplateService } from "./mail-template.service.js";


@Processor(queueNameList.email)
export class EmailProcessor extends WorkerHost {

    constructor(
        private readonly mailService: MailService,
        private readonly mailTemplateServices: MailTemplateService,
    ) {
        super()

    }
    async process(job: Job, token?: string): Promise<void> {
        console.log('Job received:', job.name);
        console.log('Job data:', job.data);

        switch (job.name) {
            case EMAIL_JOB.WELCOME_WITH_PASS:
                // let htmlTemplate = await this.mailTemplateServices.render('welcome', emailData);
                // let emailSent = this.mailService.sendMail({ to: registered.email, subject: "Welcome to TaskFlow", text: "hi", html: htmlTemplate });
                break;

            default:
                throw new Error(`Unknown job ${job.name}, please recheck.`)

        }


    }
}