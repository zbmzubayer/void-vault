import { ApiProperty } from "@nestjs/swagger";

import { AuthUserResponseDto } from "../auth-user-response.dto.js";

export class AuthSessionResponseDto {
  @ApiProperty({ example: "eyJhbGciOiJkaXI..." })
  accessToken: string;

  @ApiProperty({ example: "eyJhbGciOiJkaXI..." })
  refreshToken: string;

  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;
}
