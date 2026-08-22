import { ApiProperty } from "@nestjs/swagger";

export class AuthUserResponseDto {
  @ApiProperty({ example: "01912345-6789-7abc-8def-0123456789ab" })
  id: string;

  @ApiProperty({ example: "John Doe" })
  name: string;

  @ApiProperty({ example: "user@example.com" })
  email: string;

  @ApiProperty({ example: false })
  emailVerified: boolean;
}
