import { ApiProperty } from "@nestjs/swagger";

export class KdfParamsResponseDto {
  @ApiProperty({ example: "PBKDF2-SHA256" })
  kdfAlgorithm: string;

  @ApiProperty({ example: 600000 })
  kdfIterations: number;

  @ApiProperty({ description: "Base64url-encoded KDF salt" })
  kdfSalt: string;
}

export class KeyMaterialResponseDto extends KdfParamsResponseDto {
  @ApiProperty({ description: "Vault key wrapped with the client-derived KEK, base64url-encoded" })
  wrappedVaultKey: string;

  @ApiProperty({ description: "AES-GCM IV used for key wrapping, base64url-encoded" })
  wrapIv: string;

  @ApiProperty({ description: "AES-GCM auth tag for key wrapping, base64url-encoded" })
  wrapAuthTag: string;
}
