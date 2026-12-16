import { PartialType } from '@nestjs/mapped-types';
import { CreateTodoDto } from './create-todo.dto.js';
import { CompletedState } from './find-todo.dto.js';
import { IsEnum, IsNotEmpty, IsOptional, IsPositive, Max, Min } from 'class-validator';

export class UpdateTodoDto extends PartialType(CreateTodoDto) {

    @IsOptional()
    @IsEnum(CompletedState)
    completed?: CompletedState

    @IsOptional()
    @IsPositive()
    @Min(1)
    @Max(999)
    priority?: number;
}
