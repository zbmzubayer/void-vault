import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from "class-validator";

import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

import { VaultItemType } from "../../../../generated/prisma/enums.js";

export class CreateVaultItemRequestDto {
  @ApiProperty({
    description: "Type of vault item",
    enum: VaultItemType,
    enumName: "VaultItemType",
    example: VaultItemType.LOGIN,
  })
  @IsEnum(VaultItemType)
  type: VaultItemType;

  @ApiProperty({
    description: "Encrypted payload of the vault item",
    example: "encrypted({ username: '...', password: '...' })",
  })
  @IsString()
  @IsNotEmpty()
  encryptedData: string;

  @ApiProperty({
    description: "Initialization vector used to encrypt the payload",
    example: "a1b2c3d4e5f6...",
  })
  @IsString()
  @IsNotEmpty()
  iv: string;

  @ApiProperty({
    description: "AES-GCM authentication tag for the encrypted payload",
    example: "a1b2c3d4...",
  })
  @IsString()
  @IsNotEmpty()
  authTag: string;

  @ApiProperty({
    description: "Encrypted title of the vault item",
    example: "encrypted('My Login')",
  })
  @IsString()
  @IsNotEmpty()
  encryptedTitle: string;

  @ApiPropertyOptional({
    description: "Whether the item is marked as favorite",
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isFavorite?: boolean;

  @ApiPropertyOptional({
    description: "Optional folder association",
    format: "uuid",
  })
  @IsUUID()
  @IsOptional()
  folderId?: string;
}
