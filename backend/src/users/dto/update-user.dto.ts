import { Transform } from "class-transformer";
import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MinLength,
    ValidateIf,
} from "class-validator";
import { passwordMinLength } from "../../common/constant/constant.js";

export class UpdateUserDto {
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    first_name?: string;

    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    last_name?: string;

    @Transform(({ value }) =>
        typeof value === "string" ? value.trim().toLowerCase() : value,
    )
    @ValidateIf((_, value) => value !== undefined)
    @IsEmail()
    email?: string;

    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @MinLength(passwordMinLength, {
        message: `Password must be at least ${passwordMinLength} characters long.`,
    })
    password?: string;
}