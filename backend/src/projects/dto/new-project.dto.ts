import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsBoolean,
    IsDateString,
    MinLength,
    MaxLength,
    Matches
} from 'class-validator';

export class CreateProjectDto {

    @IsString()
    @IsNotEmpty({ message: 'Project title is required' })
    @MinLength(3)
    @MaxLength(191)
    title: string;

    @IsOptional()
    @IsString()
    @MaxLength(191)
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
    status?: boolean = false;
}