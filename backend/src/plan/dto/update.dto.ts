import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";

export class UpdatePlanDTO {
    @IsString()
    @IsOptional()
    name: string;



    @IsString()
    @IsNotEmpty()
    planId: string;


    @IsNumber({
        maxDecimalPlaces: 2
    })
    @IsPositive({ message: "Amount must be greater than 0" })
    @IsOptional()
    amount: number;

    @IsBoolean()
    @IsOptional()
    isActive: boolean = false;

}