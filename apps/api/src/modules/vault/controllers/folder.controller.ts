import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { RequestClientInfo } from "../../../common/decorators/request-client-info.decorator.js";
import type { IRequestClientInfo } from "../../../types/request-client-info.types.js";
import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { CreateFolderRequestDto } from "../dto/request/create-folder-request.dto.js";
import { UpdateFolderRequestDto } from "../dto/request/update-folder-request.dto.js";
import { FolderResponseDto } from "../dto/response/folder-response.dto.js";
import { FolderService } from "../services/folder.service.js";

@ApiTags("Vault / Folders")
@ApiBearerAuth("token")
@Controller("vault/folders")
export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  @Post()
  @ApiOperation({ summary: "Create a new vault folder" })
  @ApiCreatedResponse({ type: FolderResponseDto })
  createFolder(
    @CurrentUser("id") userId: string,
    @Body() createFolderDto: CreateFolderRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<FolderResponseDto> {
    return this.folderService.createFolder(userId, createFolderDto, clientInfo);
  }

  @Get()
  @ApiOperation({ summary: "List all folders for the current user" })
  @ApiOkResponse({ type: FolderResponseDto, isArray: true })
  findAllFolders(@CurrentUser("id") userId: string): Promise<FolderResponseDto[]> {
    return this.folderService.findAllFolders(userId);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a vault folder" })
  @ApiOkResponse({ type: FolderResponseDto })
  updateFolder(
    @CurrentUser("id") userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateFolderDto: UpdateFolderRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<FolderResponseDto> {
    return this.folderService.updateFolder(userId, id, updateFolderDto, clientInfo);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a vault folder" })
  @ApiOkResponse({ type: FolderResponseDto })
  deleteFolder(
    @CurrentUser("id") userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<FolderResponseDto> {
    return this.folderService.deleteFolder(userId, id, clientInfo);
  }
}
