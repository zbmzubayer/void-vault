import { PartialType } from "@nestjs/swagger";

import { CreateFolderRequestDto } from "./create-folder-request.dto.js";

export class UpdateFolderRequestDto extends PartialType(CreateFolderRequestDto) {}
