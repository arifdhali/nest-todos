import { PartialType } from '@nestjs/mapped-types';
import { CreateTodoDto, SharedPermissionDto } from './create-todo.dto.js';
import { CompletedState } from './find-todo.dto.js';
import { IsArray, IsDateString, IsEnum, IsNotEmpty, IsObject, IsOptional, IsPositive, IsUUID, Max, Min, ValidateNested } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class UpdateTodoDto extends PartialType(CreateTodoDto) {

    @IsOptional()
    @IsEnum(CompletedState)
    completed?: CompletedState

    @IsOptional()
    @IsPositive()
    @Min(1)
    @Max(999)
    priority?: number;

    @IsOptional()
    @IsDateString({ strict: true, strictSeparator: true }, { message: 'The date must be a valid ISO 8601 format (e.g., YYYY-MM-DD)' })
    completed_at?: string;

    @IsOptional()
    @IsObject()
    description?: Record<string, any>;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SharedPermissionDto)
    shared_with?: SharedPermissionDto[];


    @Transform(({ value }) => {
        if (typeof value !== "string") return value;

        try {
            const parsed: unknown = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : value;
        } catch {
            return value;
        }
    })
    @IsOptional()
    @IsArray()
    @IsUUID("all", { each: true })
    removed_attachments?: string[];
}
