import { IsBoolean, IsOptional } from "class-validator";

import { ApiPropertyOptional, PartialType } from "@nestjs/swagger";

import { CreateVaultItemRequestDto } from "./create-vault-item-request.dto.js";

export class UpdateVaultItemRequestDto extends PartialType(CreateVaultItemRequestDto) {
  @ApiPropertyOptional({ description: "Move the item in or out of trash" })
  @IsBoolean()
  @IsOptional()
  isTrash?: boolean;
}
