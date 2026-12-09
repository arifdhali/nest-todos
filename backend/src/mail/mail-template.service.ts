import { readFile, access } from "fs/promises";
import { join } from "path"
import Handlebars from "handlebars"
import { Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class MailTemplateService {
    private readonly templatePath = join(process.cwd(), "dist", "mail", "templates");


    constructor(private readonly config: ConfigService) { }

    async render(templateName?: string, data?: any): Promise<string> {



        let emailFolder = join(this.templatePath, "emails", `${templateName}.hbs`);

        let emailContent = await readFile(emailFolder, "utf8")

        try {
            await access(emailFolder);
        } catch (error: any) {
            console.log(error)
            if (error.code === 'ENOENT') {
                console.log('File does not exist');
                throw new NotFoundException("Email file does not exist")
            } else {
                throw error;
            }
        }

        let emailTemplate = Handlebars.compile(emailContent);
        let body = emailTemplate(data);

        try {
            // main layout content . we will use to put the body into this 
            let layoutContent = await readFile(join(this.templatePath, "layout", `main.hbs`), "utf8")

            let layoutTemplate = Handlebars.compile(layoutContent);

            let title = this.config.getOrThrow<string>("APP_NAME");

            let template = layoutTemplate({ title, body, year: new Date().getFullYear() })

            return template;


        } catch (err) {
            throw err;
        }

    }

}