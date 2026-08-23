import { IsIn, IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from "class-validator";

import { ApiProperty } from "@nestjs/swagger";

import { KDF_ALGORITHMS } from "./register-request.dto.js";

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

export class ChangePasswordRequestDto {
  @ApiProperty({ description: "Verifier derived from the current master password" })
  @IsString()
  @MinLength(43)
  @MaxLength(64)
  @Matches(BASE64URL_PATTERN, { message: "currentAuthVerifier must be base64url-encoded" })
  currentAuthVerifier: string;

  @ApiProperty({ description: "Verifier derived from the new master password" })
  @IsString()
  @MinLength(43)
  @MaxLength(64)
  @Matches(BASE64URL_PATTERN, { message: "newAuthVerifier must be base64url-encoded" })
  newAuthVerifier: string;

  @ApiProperty({ enum: KDF_ALGORITHMS, example: "PBKDF2-SHA256" })
  @IsIn(KDF_ALGORITHMS)
  kdfAlgorithm: string;

  @ApiProperty({ example: 600000 })
  @IsInt()
  @Min(100_000)
  @Max(2_000_000)
  kdfIterations: number;

  @ApiProperty({ description: "New random client-generated KDF salt, base64url-encoded" })
  @IsString()
  @MinLength(16)
  @MaxLength(64)
  @Matches(BASE64URL_PATTERN, { message: "kdfSalt must be base64url-encoded" })
  kdfSalt: string;

  @ApiProperty({ description: "Same vault key re-wrapped with the new KEK, base64url-encoded" })
  @IsString()
  @MinLength(43)
  @MaxLength(64)
  @Matches(BASE64URL_PATTERN, { message: "wrappedVaultKey must be base64url-encoded" })
  wrappedVaultKey: string;

  @ApiProperty({ description: "AES-GCM IV used for the new key wrap, base64url-encoded" })
  @IsString()
  @MinLength(8)
  @MaxLength(24)
  @Matches(BASE64URL_PATTERN, { message: "wrapIv must be base64url-encoded" })
  wrapIv: string;

  @ApiProperty({ description: "AES-GCM auth tag for the new key wrap, base64url-encoded" })
  @IsString()
  @MinLength(16)
  @MaxLength(24)
  @Matches(BASE64URL_PATTERN, { message: "wrapAuthTag must be base64url-encoded" })
  wrapAuthTag: string;
}
