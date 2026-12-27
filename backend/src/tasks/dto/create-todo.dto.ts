import { Transform, Type } from "class-transformer";

import {
    IsArray,
    IsInt,
    IsNotEmpty,
    IsObject,
    IsOptional,
    IsString,
    ArrayNotEmpty,
    Max,
    Min,
    ValidateNested
} from "class-validator";

import {
    parseJSON,
    ParseJSONArray
} from '../../common/transformers.js';

export class SharedPermissionDto {

    @IsInt()
    @Min(1)
    id: number;
}

export class CreateTodoDto {

    @IsNotEmpty()
    @IsString()
    subject: string;

    @IsNotEmpty()
    @IsString()
    project_id: string;

    @IsOptional()
    @Transform(parseJSON, { toClassOnly: true })
    @IsObject()
    description?: Record<string, any>;

    @ParseJSONArray(SharedPermissionDto)
    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    shared_with: SharedPermissionDto[];

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(999)
    priority: number;

    @IsOptional()
    @IsString()
    editor_image_urls?: string;
}