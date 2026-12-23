import { PartialType } from "@nestjs/mapped-types";
import { AddMembersDto } from "./add.dto.js";

export class UpdateMemberDto extends PartialType(AddMembersDto) { }