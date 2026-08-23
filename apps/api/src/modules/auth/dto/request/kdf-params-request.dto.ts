import { Transform } from "class-transformer";
import { IsEmail } from "class-validator";

import { ApiProperty } from "@nestjs/swagger";

export class KdfParamsRequestDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail()
  @Transform(({ value }) => value.trim().toLowerCase())
  email: string;
}
