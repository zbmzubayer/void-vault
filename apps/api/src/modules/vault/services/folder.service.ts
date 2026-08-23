import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";
import { CreateFolderRequestDto } from "../dto/request/create-folder-request.dto.js";
import { UpdateFolderRequestDto } from "../dto/request/update-folder-request.dto.js";
import { FolderResponseDto } from "../dto/response/folder-response.dto.js";

@Injectable()
export class FolderService {
  constructor(private readonly prisma: PrismaService) {}

  async createFolder(userId: string, dto: CreateFolderRequestDto): Promise<FolderResponseDto> {
    const folder = await this.prisma.folder.create({
      data: { userId, encryptedName: dto.encryptedName },
    });
    return FolderResponseDto.fromModel(folder);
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
    dto: UpdateFolderRequestDto
  ): Promise<FolderResponseDto> {
    await this.verifyFolderOwnership(userId, folderId);

    const folder = await this.prisma.folder.update({
      where: { id: folderId },
      data: { encryptedName: dto.encryptedName },
    });
    return FolderResponseDto.fromModel(folder);
  }

  async deleteFolder(userId: string, folderId: string): Promise<FolderResponseDto> {
    await this.verifyFolderOwnership(userId, folderId);

    const folder = await this.prisma.folder.delete({ where: { id: folderId } });
    return FolderResponseDto.fromModel(folder);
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
