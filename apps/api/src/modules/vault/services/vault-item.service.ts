import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";

import { AuditActorType } from "../../../generated/prisma/client.js";
import { PrismaService } from "../../../prisma/prisma.service.js";
import type { IRequestClientInfo } from "../../../types/request-client-info.types.js";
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

  async create(
    userId: string,
    dto: CreateVaultItemRequestDto,
    context: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    if (dto.folderId) {
      await this.folderService.verifyFolderOwnership(userId, dto.folderId);
    }

    return this.prisma.$transaction(async (tx) => {
      const item = await tx.vaultItem.create({ data: { userId, ...dto } });

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.item_created",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { itemId: item.id, type: item.type },
        },
      });

      return VaultItemResponseDto.fromModel(item);
    });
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
    dto: UpdateVaultItemRequestDto,
    context: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    if (dto.folderId) {
      await this.folderService.verifyFolderOwnership(userId, dto.folderId);
    }

    return this.prisma.$transaction(async (tx) => {
      const item = await tx.vaultItem.update({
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

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.item_updated",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: {
            itemId,
            type: item.type,
            changed: this.changedFields(dto),
          },
        },
      });

      return VaultItemResponseDto.fromModel(item);
    });
  }

  async assignToFolder(
    userId: string,
    itemId: string,
    folderId: string | null,
    context: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    if (folderId) {
      await this.folderService.verifyFolderOwnership(userId, folderId);
    }

    return this.prisma.$transaction(async (tx) => {
      const item = await tx.vaultItem.update({
        where: { id: itemId },
        data: { folderId },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.item_updated",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { itemId, type: item.type, folderId },
        },
      });

      return VaultItemResponseDto.fromModel(item);
    });
  }

  async softDelete(
    userId: string,
    itemId: string,
    context: IRequestClientInfo
  ): Promise<VaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    return this.prisma.$transaction(async (tx) => {
      const item = await tx.vaultItem.update({
        where: { id: itemId },
        data: { isTrash: true, trashedAt: new Date() },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.item_moved_to_trash",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { itemId, type: item.type },
        },
      });

      return VaultItemResponseDto.fromModel(item);
    });
  }

  async permanentlyDelete(
    userId: string,
    itemId: string,
    context: IRequestClientInfo
  ): Promise<PurgeVaultItemResponseDto> {
    await this.verifyItemOwnership(userId, itemId);

    return this.prisma.$transaction(async (tx) => {
      await tx.vaultItem.delete({ where: { id: itemId } });

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.item_purged",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { itemId },
        },
      });

      return { id: itemId, deleted: true };
    });
  }

  private async verifyItemOwnership(userId: string, itemId: string) {
    const item = await this.prisma.vaultItem.findUnique({ where: { id: itemId } });
    if (!item) throw new NotFoundException("Vault item not found");
    if (item.userId !== userId)
      throw new ForbiddenException("You do not have access to this vault item");

    return item;
  }

  private changedFields(dto: UpdateVaultItemRequestDto): string[] {
    const fields: string[] = [];
    for (const key of Object.keys(dto)) {
      fields.push(key);
    }
    return fields;
  }
}
