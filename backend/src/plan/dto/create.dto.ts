import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Max } from "class-validator";
export enum periodEnum {
    MONTHLY = "MONTHLY",
    YEARLY = "YEARLY",
    DAILY = "DAILY",
    WEEKLY = "WEEKLY"

}
export class CreatePlanDto {
    @IsString()
    @IsNotEmpty()
    name: string;


    @IsString()
    @IsOptional()
    description: string;

    @IsNumber({
        maxDecimalPlaces: 2
    })
    @IsPositive({ message: "Amount must be greater than 0" })
    @IsNotEmpty()
    amount: number;

    @IsString()
    @IsNotEmpty()
    currency: string;

    @IsNumber()
    @IsNotEmpty()
    interval: number;

    @IsString()
    @IsNotEmpty()
    @IsEnum(periodEnum)
    period: periodEnum

    @IsBoolean()
    @IsNotEmpty()
    isActive: boolean = false;

}

