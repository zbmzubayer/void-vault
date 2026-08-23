import { Transform } from "class-transformer";
import { IsEmail, IsString, Matches, MaxLength, MinLength } from "class-validator";

import { ApiProperty } from "@nestjs/swagger";

export class LoginRequestDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail()
  @Transform(({ value }) => value.trim().toLowerCase())
  email: string;

  @ApiProperty({
    description: "Client-derived authentication verifier, base64url-encoded",
    example: "dGhpcyBpcyBub3QgYSByZWFsIHZlcmlmaWVy",
  })
  @IsString()
  @MinLength(43)
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9_-]+$/, { message: "authVerifier must be base64url-encoded" })
  authVerifier: string;
}
