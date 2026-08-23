import { Transform } from "class-transformer";
import {
  IsEmail,
  IsIn,
  IsInt,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

import { ApiProperty } from "@nestjs/swagger";

export const KDF_ALGORITHMS = ["PBKDF2-SHA256"] as const;

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

export class RegisterRequestDto {
  @ApiProperty({ example: "John Doe" })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  name: string;

  @ApiProperty({ example: "user@example.com" })
  @IsEmail()
  @Transform(({ value }) => value.trim().toLowerCase())
  email: string;

  @ApiProperty({
    description:
      "Client-derived authentication verifier (HKDF of the master key), base64url-encoded. The raw master password never reaches the server.",
    example: "dGhpcyBpcyBub3QgYSByZWFsIHZlcmlmaWVy",
  })
  @IsString()
  @MinLength(43)
  @MaxLength(64)
  @Matches(BASE64URL_PATTERN, { message: "authVerifier must be base64url-encoded" })
  authVerifier: string;

  @ApiProperty({ enum: KDF_ALGORITHMS, example: "PBKDF2-SHA256" })
  @IsIn(KDF_ALGORITHMS)
  kdfAlgorithm: string;

  @ApiProperty({ example: 600000 })
  @IsInt()
  @Min(100_000)
  @Max(2_000_000)
  kdfIterations: number;

  @ApiProperty({ description: "Random client-generated KDF salt, base64url-encoded" })
  @IsString()
  @MinLength(16)
  @MaxLength(64)
  @Matches(BASE64URL_PATTERN, { message: "kdfSalt must be base64url-encoded" })
  kdfSalt: string;

  @ApiProperty({ description: "Vault key wrapped with the client-derived KEK, base64url-encoded" })
  @IsString()
  @MinLength(43)
  @MaxLength(64)
  @Matches(BASE64URL_PATTERN, { message: "wrappedVaultKey must be base64url-encoded" })
  wrappedVaultKey: string;

  @ApiProperty({ description: "AES-GCM IV used for key wrapping, base64url-encoded" })
  @IsString()
  @MinLength(8)
  @MaxLength(24)
  @Matches(BASE64URL_PATTERN, { message: "wrapIv must be base64url-encoded" })
  wrapIv: string;

  @ApiProperty({ description: "AES-GCM auth tag for key wrapping, base64url-encoded" })
  @IsString()
  @MinLength(16)
  @MaxLength(24)
  @Matches(BASE64URL_PATTERN, { message: "wrapAuthTag must be base64url-encoded" })
  wrapAuthTag: string;
}
