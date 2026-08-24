import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { RequestClientInfo } from "../../../common/decorators/request-client-info.decorator.js";
import type { IRequestClientInfo } from "../../../types/request-client-info.types.js";
import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { AssignVaultItemFolderRequestDto } from "../dto/request/assign-vault-item-folder-request.dto.js";
import { CreateVaultItemRequestDto } from "../dto/request/create-vault-item-request.dto.js";
import { UpdateVaultItemRequestDto } from "../dto/request/update-vault-item-request.dto.js";
import { PurgeVaultItemResponseDto } from "../dto/response/purge-vault-item-response.dto.js";
import {
  VaultItemResponseDto,
  VaultItemWithFolderResponseDto,
} from "../dto/response/vault-item-response.dto.js";
import { VaultItemService } from "../services/vault-item.service.js";

@ApiTags("Vault / Items")
@ApiBearerAuth("token")
@Controller("vault/items")
export class VaultItemController {
  constructor(private readonly vaultItemService: VaultItemService) {}

  @Post()
  @ApiOperation({ summary: "Create a new vault item" })
  @ApiCreatedResponse({ type: VaultItemResponseDto })
  async create(
    @CurrentUser("id") userId: string,
    @Body() createVaultItemDto: CreateVaultItemRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    return this.vaultItemService.create(userId, createVaultItemDto, clientInfo);
  }

  @Get()
  @ApiOperation({ summary: "List active vault items for the current user" })
  @ApiOkResponse({ type: VaultItemWithFolderResponseDto, isArray: true })
  async findAllActive(
    @CurrentUser("id") userId: string
  ): Promise<VaultItemWithFolderResponseDto[]> {
    return this.vaultItemService.findAllActive(userId);
  }

  @Get("trash")
  @ApiOperation({ summary: "List trashed vault items for the current user" })
  @ApiOkResponse({ type: VaultItemWithFolderResponseDto, isArray: true })
  async findTrash(@CurrentUser("id") userId: string): Promise<VaultItemWithFolderResponseDto[]> {
    return this.vaultItemService.findTrash(userId);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a vault item" })
  @ApiOkResponse({ type: VaultItemResponseDto })
  async update(
    @CurrentUser("id") userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateVaultItemDto: UpdateVaultItemRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    return this.vaultItemService.update(userId, id, updateVaultItemDto, clientInfo);
  }

  @Patch(":id/folder")
  @ApiOperation({ summary: "Assign a vault item to a folder" })
  @ApiBody({ type: AssignVaultItemFolderRequestDto })
  @ApiOkResponse({ type: VaultItemResponseDto })
  async assignItemToFolder(
    @CurrentUser("id") userId: string,
    @Param("id", ParseUUIDPipe) itemId: string,
    @Body() { folderId }: AssignVaultItemFolderRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    return this.vaultItemService.assignToFolder(userId, itemId, folderId, clientInfo);
  }

  @Delete(":id/soft")
  @ApiOperation({ summary: "Move a vault item to trash" })
  @ApiOkResponse({ type: VaultItemResponseDto })
  async softDelete(
    @CurrentUser("id") userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    return this.vaultItemService.softDelete(userId, id, clientInfo);
  }

  @Delete(":id/purge")
  @ApiOperation({ summary: "Permanently delete a vault item" })
  @ApiOkResponse({ type: PurgeVaultItemResponseDto })
  async permanentlyDelete(
    @CurrentUser("id") userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<PurgeVaultItemResponseDto> {
    return this.vaultItemService.permanentlyDelete(userId, id, clientInfo);
  }
}
