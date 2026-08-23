import { IsNotEmpty, IsString } from "class-validator";

import { ApiProperty } from "@nestjs/swagger";

export class CreateFolderRequestDto {
  @ApiProperty({
    description: "Encrypted name of the folder",
    example: "encrypted(U2FsdGVkX1...)",
  })
  @IsString()
  @IsNotEmpty()
  encryptedName: string;
}
