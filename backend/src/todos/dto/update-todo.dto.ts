import { PartialType } from '@nestjs/mapped-types';
import { CreateTodoDto } from './create-todo.dto.js';
import { CompletedState } from './find-todo.dto.js';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsPositive, Max, Min } from 'class-validator';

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
}
