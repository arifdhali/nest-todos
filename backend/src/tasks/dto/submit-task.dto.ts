import { IsArray, IsBoolean, IsNotEmpty, IsString } from "class-validator";

export class submitTasksDto {
    @IsArray()
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    ids: string[];
}


export class submissionTasksDto {

    @IsBoolean()
    approve: boolean;
}