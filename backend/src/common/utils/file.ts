import { BadRequestException, UnsupportedMediaTypeException } from '@nestjs/common'
import { randomUUIDv7 } from 'crypto';
import type { Express } from 'express'
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join } from 'path';
export type attachementReturnType = {
    attachment: string;
    attachment_name: string;
    attachment_size: number;
    attachment_mimetype: string

}
const staticPath = `uploads`
export async function saveAttachment(file: Express.Multer.File, folder: string, allowedExtenstion: Record<string, string>): Promise<attachementReturnType> {

    const valieExtenstions = allowedExtenstion[file?.mimetype];

    if (!valieExtenstions) {
        throw new UnsupportedMediaTypeException("This file is not supported")
    }
    const directory = join(process.cwd(), staticPath, folder);
    await mkdir(directory, { recursive: true })
    const filename = `${randomUUIDv7()}${valieExtenstions}`;
    const filepath = join(directory, filename);


    await writeFile(filepath, file.buffer, { flag: "wx" })


    return {
        attachment: `${folder}/${filename}`,
        attachment_name: file.originalname,
        attachment_size: file.size,
        attachment_mimetype: file.mimetype
    }
}

export async function deleteStoredFile(attachment: string): Promise<boolean> {
    try {
        await unlink(join(process.cwd(), staticPath, attachment));
        return true;
    } catch (err) {
        console.log('file deleted -- ', err)
        throw new BadRequestException("File deletion failed!")
    }
}