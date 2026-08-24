import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { AuditActorType } from "../../../generated/prisma/client.js";
import { PrismaService } from "../../../prisma/prisma.service.js";
import type { IRequestClientInfo } from "../../../types/request-client-info.types.js";
import { CreateFolderRequestDto } from "../dto/request/create-folder-request.dto.js";
import { UpdateFolderRequestDto } from "../dto/request/update-folder-request.dto.js";
import { FolderResponseDto } from "../dto/response/folder-response.dto.js";

@Injectable()
export class FolderService {
  constructor(private readonly prisma: PrismaService) {}

  async createFolder(
    userId: string,
    dto: CreateFolderRequestDto,
    context: IRequestClientInfo
  ): Promise<FolderResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      const folder = await tx.folder.create({
        data: { userId, encryptedName: dto.encryptedName },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.folder_created",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { folderId: folder.id },
        },
      });

      return FolderResponseDto.fromModel(folder);
    });
  }

  async findAllFolders(userId: string) {
    const folders = await this.prisma.folder.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
    return folders.map(FolderResponseDto.fromModel);
  }

  async updateFolder(
    userId: string,
    folderId: string,
    dto: UpdateFolderRequestDto,
    context: IRequestClientInfo
  ): Promise<FolderResponseDto> {
    await this.verifyFolderOwnership(userId, folderId);

    return this.prisma.$transaction(async (tx) => {
      const folder = await tx.folder.update({
        where: { id: folderId },
        data: { encryptedName: dto.encryptedName },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.folder_updated",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { folderId },
        },
      });

      return FolderResponseDto.fromModel(folder);
    });
  }

  async deleteFolder(
    userId: string,
    folderId: string,
    context: IRequestClientInfo
  ): Promise<FolderResponseDto> {
    await this.verifyFolderOwnership(userId, folderId);

    const activeItemsCount = await this.prisma.vaultItem.count({
      where: { folderId, isTrash: false },
    });

    if (activeItemsCount > 0) {
      throw new ConflictException(
        "Folder contains active vault items and cannot be deleted. Move or trash them first."
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const folder = await tx.folder.delete({ where: { id: folderId } });

      await tx.auditEvent.create({
        data: {
          actorUserId: userId,
          actorUserType: AuditActorType.USER,
          type: "vault.folder_deleted",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { folderId },
        },
      });

      return FolderResponseDto.fromModel(folder);
    });
  }

  async verifyFolderOwnership(userId: string, folderId: string) {
    const folder = await this.prisma.folder.findUnique({
      where: { id: folderId },
    });
    if (!folder) throw new NotFoundException("Folder not found");
    if (folder.userId !== userId)
      throw new ForbiddenException("You do not have access to this folder");

    return folder;
  }
}
