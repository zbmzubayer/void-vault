import { PartialType } from "@nestjs/swagger";

import { CreateVaultItemRequestDto } from "./create-vault-item-request.dto.js";

export class UpdateVaultItemRequestDto extends PartialType(CreateVaultItemRequestDto) {}
