import { ApiProperty } from "@nestjs/swagger";

export class PurgeVaultItemResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string;

  @ApiProperty()
  deleted: boolean;
}
