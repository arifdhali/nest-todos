import { OmitType, PartialType } from "@nestjs/mapped-types";
import { CreateProjectDto } from "./new-project.dto.js";
import { IsEnum, IsOptional } from "class-validator";

export enum ProjectStatus {
    NOT_ASSIGNED = "not_assigned",
    ASSIGNED = "assigned",
    COMPLETED = "completed",
}
export class UpdateProjectDto extends PartialType(OmitType(CreateProjectDto, ["status"] as const)) {
    @IsOptional()
    @IsEnum(ProjectStatus)
    project_status?: ProjectStatus;
}