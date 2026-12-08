import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Max } from "class-validator";
export enum periodEnum {
    MONTHLY = "monthly",
    YEARLY = "yearly"
}
export class CreatePlanDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    slug: string;

    @IsString()
    @IsOptional()
    description: string;

    @IsNumber({
        maxDecimalPlaces: 2
    })
    @IsPositive({ message: "Amount must be greater than 0" })
    @IsNotEmpty()
    @Max(1000)
    amount: number;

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

