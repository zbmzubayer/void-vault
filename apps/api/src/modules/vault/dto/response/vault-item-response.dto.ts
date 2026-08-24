import { ApiProperty } from "@nestjs/swagger";

import { VaultItemType } from "../../../../generated/prisma/enums.js";
import { FolderResponseDto } from "./folder-response.dto.js";

export class VaultItemResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string;

  @ApiProperty({ format: "uuid" })
  userId: string;

  @ApiProperty({ type: "string", format: "uuid", nullable: true })
  folderId: string | null;

  @ApiProperty({
    description: "Type of vault item",
    enum: VaultItemType,
    enumName: "VaultItemType",
  })
  type: VaultItemType;

  @ApiProperty({ description: "Encrypted title" })
  encryptedTitle: string;

  @ApiProperty({ description: "Encrypted payload" })
  encryptedData: string;

  @ApiProperty({ description: "Initialization vector" })
  iv: string;

  @ApiProperty({ description: "AES-GCM authentication tag" })
  authTag: string;

  @ApiProperty({ description: "Whether the item is marked as favorite" })
  isFavorite: boolean;

  @ApiProperty({ description: "Whether the item is in trash" })
  isTrash: boolean;

  @ApiProperty({ format: "date-time" })
  createdAt: Date;

  @ApiProperty({ format: "date-time" })
  updatedAt: Date;

  static fromModel(model: {
    id: string;
    userId: string;
    folderId: string | null;
    type: VaultItemType;
    encryptedTitle: string;
    encryptedData: string;
    iv: string;
    authTag: string;
    isFavorite: boolean;
    isTrash: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): VaultItemResponseDto {
    const dto = new VaultItemResponseDto();
    dto.id = model.id;
    dto.userId = model.userId;
    dto.folderId = model.folderId;
    dto.type = model.type;
    dto.encryptedTitle = model.encryptedTitle;
    dto.encryptedData = model.encryptedData;
    dto.iv = model.iv;
    dto.authTag = model.authTag;
    dto.isFavorite = model.isFavorite;
    dto.isTrash = model.isTrash;
    dto.createdAt = model.createdAt;
    dto.updatedAt = model.updatedAt;
    return dto;
  }
}

export class VaultItemWithFolderResponseDto extends VaultItemResponseDto {
  @ApiProperty({
    description: "Associated folder",
    type: FolderResponseDto,
    nullable: true,
  })
  folder: FolderResponseDto | null;

  static fromModel(model: {
    id: string;
    userId: string;
    folderId: string | null;
    type: VaultItemType;
    encryptedTitle: string;
    encryptedData: string;
    iv: string;
    authTag: string;
    isFavorite: boolean;
    isTrash: boolean;
    createdAt: Date;
    updatedAt: Date;
    folder: {
      id: string;
      userId: string;
      encryptedName: string;
      createdAt: Date;
      updatedAt: Date;
    } | null;
  }): VaultItemWithFolderResponseDto {
    const dto = new VaultItemWithFolderResponseDto();
    dto.id = model.id;
    dto.userId = model.userId;
    dto.folderId = model.folderId;
    dto.type = model.type;
    dto.encryptedTitle = model.encryptedTitle;
    dto.encryptedData = model.encryptedData;
    dto.iv = model.iv;
    dto.authTag = model.authTag;
    dto.isFavorite = model.isFavorite;
    dto.isTrash = model.isTrash;
    dto.createdAt = model.createdAt;
    dto.updatedAt = model.updatedAt;
    dto.folder = model.folder ? FolderResponseDto.fromModel(model.folder) : null;
    return dto;
  }
}
