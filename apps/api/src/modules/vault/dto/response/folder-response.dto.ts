import { Expose } from "class-transformer";

import { ApiProperty } from "@nestjs/swagger";

export class FolderResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string;

  @Expose()
  @ApiProperty({ description: "Encrypted folder name" })
  encryptedName: string;

  @ApiProperty({ format: "date-time" })
  createdAt: Date;

  @ApiProperty({ format: "date-time" })
  updatedAt: Date;

  static fromModel(model: {
    id: string;
    encryptedName: string;
    createdAt: Date;
    updatedAt: Date;
  }): FolderResponseDto {
    const dto = new FolderResponseDto();
    dto.id = model.id;
    dto.encryptedName = model.encryptedName;
    dto.createdAt = model.createdAt;
    dto.updatedAt = model.updatedAt;
    return dto;
  }
}
