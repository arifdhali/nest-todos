import { IsString, IsNotEmpty, IsEmail, MaxLength, MinLength } from 'class-validator';

import { Transform } from 'class-transformer';

export class AddMembersDto {

    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @IsString()
    @IsNotEmpty({ message: 'First name is required' })
    first_name: string;

    @IsString()
    @IsNotEmpty({ message: 'Last name is required' })
    last_name: string;


    @IsString()
    @IsNotEmpty({ message: 'Email is required' })
    @IsEmail({}, { message: 'Please provide a valid email address' })
    @MaxLength(191)
    email: string;
}