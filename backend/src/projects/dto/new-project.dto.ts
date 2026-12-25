import { Transform, TransformFnParams, Type } from 'class-transformer';
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsBoolean,
    IsDateString,
    MinLength,
    MaxLength,
    Matches,
    Min,
    IsInt,
    Max
} from 'class-validator';
export function parseBoolean({ obj, key }: TransformFnParams): unknown {
    const value = (obj as Record<string, unknown>)[key];

    if (value === 'true') return true;
    if (value === 'false') return false;

    return value;
}
export class CreateProjectDto {

    @IsString()
    @IsNotEmpty({ message: 'Project title is required' })
    @MinLength(3)
    @MaxLength(191)
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsString()
    @IsNotEmpty({ message: 'Budget is required' })
    @Matches(/^\d{1,10}(\.\d{1,2})?$/, {
        message: 'Budget must be a valid amount with up to 2 decimal places'
    })
    budget: string;

    @IsNotEmpty()
    @IsDateString()
    startDate: string;

    @IsNotEmpty()
    @IsDateString()
    endDate: string;

    @IsOptional()
    @IsBoolean()
    @Transform(parseBoolean, { toClassOnly: true })
    status?: boolean;
}


export class ProjectsQueryDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    perPage: number = 10;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;


    @IsOptional()
    status?: false;


    @IsOptional()
    @IsString()
    search?: string;
}