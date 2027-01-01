import { OmitType, PartialType } from "@nestjs/mapped-types";
import { CreateProjectDto, parseBoolean } from "./new-project.dto.js";
import { IsBoolean, IsEnum, IsOptional } from "class-validator";
import { Transform } from "class-transformer";

export enum ProjectStatus {
    PENDING = "PENDING",
    NOT_ASSIGNED = "NOT_ASSIGNED",
    ASSIGNED = "ASSIGNED",
    COMPLETED = "COMPLETED",
}
export enum actionsType {
    move = "move",
    edit = "edit"
}
export class UpdateProjectDto extends PartialType(OmitType(CreateProjectDto, ["status"] as const)) {
    @IsOptional()
    @IsEnum(ProjectStatus)
    project_status?: ProjectStatus;

    @IsOptional()
    @IsBoolean()
    @Transform(parseBoolean, { toClassOnly: true })
    status?: boolean;


    @IsOptional()
    @IsEnum(actionsType)
    action?: actionsType = actionsType.edit;
}

