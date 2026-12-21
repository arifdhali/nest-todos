import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsInt, IsNotEmpty, IsNumber, IsObject, IsOptional, IsPositive, IsString, Max, Min, ValidateIf, ValidateNested } from "class-validator";


export class SharedPermissionDto {
    @IsInt()
    id: number;


    @IsBoolean()
    read: boolean = true;

    @IsBoolean()
    write: boolean = false;
}

export class CreateTodoDto {
    @IsNotEmpty()
    @IsString()
    subject: string;

    @IsNotEmpty()
    @IsString()
    project_id: string;

    @IsOptional()
    @IsObject()
    description?: Record<string, any>;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SharedPermissionDto)
    shared_with?: SharedPermissionDto[];



    @IsNotEmpty()
    @IsPositive()
    @Min(1)
    @Max(999)
    priority: number;
}
