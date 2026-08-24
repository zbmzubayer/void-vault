import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";
import { CreateVaultItemRequestDto } from "../dto/request/create-vault-item-request.dto.js";
import { UpdateVaultItemRequestDto } from "../dto/request/update-vault-item-request.dto.js";
import { PurgeVaultItemResponseDto } from "../dto/response/purge-vault-item-response.dto.js";
import {
  VaultItemResponseDto,
  VaultItemWithFolderResponseDto,
} from "../dto/response/vault-item-response.dto.js";
import { FolderService } from "./folder.service.js";

@Injectable()
export class VaultItemService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly folderService: FolderService
  ) {}

  async create(userId: string, dto: CreateVaultItemRequestDto): Promise<VaultItemResponseDto> {
    if (dto.folderId) {
      await this.folderService.verifyFolderOwnership(userId, dto.folderId);
    }

    const item = await this.prisma.vaultItem.create({ data: { userId, ...dto } });
    return VaultItemResponseDto.fromModel(item);
  }

  async findAllActive(userId: string): Promise<VaultItemWithFolderResponseDto[]> {
    const items = await this.prisma.vaultItem.findMany({
      where: { userId, isTrash: false },
      include: { folder: true }, // Easily pull associated folder strings
      orderBy: { updatedAt: "desc" },
    });
    return items.map(VaultItemWithFolderResponseDto.fromModel);
  }

  async findTrash(userId: string): Promise<VaultItemWithFolderResponseDto[]> {
    const items = await this.prisma.vaultItem.findMany({
      where: { userId, isTrash: true },
      include: { folder: true },
      orderBy: { updatedAt: "desc" },
    });
    return items.map(VaultItemWithFolderResponseDto.fromModel);
  }

  async update(
    userId: string,
    itemId: string,
    dto: UpdateVaultItemRequestDto
  ): Promise<VaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    if (dto.folderId) {
      await this.folderService.verifyFolderOwnership(userId, dto.folderId);
    }

    const item = await this.prisma.vaultItem.update({
      where: { id: itemId },
      data: {
        type: dto.type,
        encryptedData: dto.encryptedData,
        iv: dto.iv,
        authTag: dto.authTag,
        encryptedTitle: dto.encryptedTitle,
        isFavorite: dto.isFavorite,
        folderId: dto.folderId,
        isTrash: dto.isTrash,
        trashedAt: dto.isTrash === true ? new Date() : dto.isTrash === false ? null : undefined,
      },
    });
    return VaultItemResponseDto.fromModel(item);
  }

  async assignToFolder(
    userId: string,
    itemId: string,
    folderId: string | null
  ): Promise<VaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    if (folderId) {
      await this.folderService.verifyFolderOwnership(userId, folderId);
    }

    const item = await this.prisma.vaultItem.update({
      where: { id: itemId },
      data: { folderId },
    });
    return VaultItemResponseDto.fromModel(item);
  }

  async softDelete(userId: string, itemId: string): Promise<VaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    const item = await this.prisma.vaultItem.update({
      where: { id: itemId },
      data: { isTrash: true, trashedAt: new Date() },
    });
    return VaultItemResponseDto.fromModel(item);
  }

  async permanentlyDelete(userId: string, itemId: string): Promise<PurgeVaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    await this.prisma.vaultItem.delete({ where: { id: itemId } });

    return { id: itemId, deleted: true };
  }

  private async verifyItemOwnership(userId: string, itemId: string) {
    const item = await this.prisma.vaultItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException("Vault item not found");
    if (item.userId !== userId)
      throw new ForbiddenException("You do not have access to this vault item");

    return item;
  }
}
