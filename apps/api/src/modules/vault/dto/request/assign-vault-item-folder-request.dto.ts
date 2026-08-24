import { IsOptional, IsUUID, ValidateIf } from "class-validator";

import { ApiPropertyOptional } from "@nestjs/swagger";

export class AssignVaultItemFolderRequestDto {
  @ApiPropertyOptional({
    description: "Folder identifier to assign, or omit/null to unassign",
    type: "string",
    format: "uuid",
    nullable: true,
  })
  @IsUUID()
  @IsOptional()
  @ValidateIf((object) => object.folderId !== null)
  folderId: string | null;
}
