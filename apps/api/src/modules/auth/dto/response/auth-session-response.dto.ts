import { ApiProperty } from "@nestjs/swagger";

import { AuthUserResponseDto } from "../auth-user-response.dto.js";
import { KeyMaterialResponseDto } from "./key-material-response.dto.js";

export class AuthSessionResponseDto {
  @ApiProperty({ example: "eyJhbGciOiJkaXI..." })
  accessToken: string;

  @ApiProperty({ example: "eyJhbGciOiJkaXI..." })
  refreshToken: string;

  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;

  @ApiProperty({
    type: KeyMaterialResponseDto,
    description: "KDF parameters and wrapped vault key needed to unlock the vault locally",
  })
  keyMaterial: KeyMaterialResponseDto;
}
