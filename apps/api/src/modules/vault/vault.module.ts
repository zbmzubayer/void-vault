import { Module } from "@nestjs/common";

import { FolderController } from "./controllers/folder.controller.js";
import { VaultItemController } from "./controllers/vault-item.controller.js";
import { FolderService } from "./services/folder.service.js";
import { VaultItemService } from "./services/vault-item.service.js";

@Module({
  controllers: [VaultItemController, FolderController],
  providers: [VaultItemService, FolderService],
})
export class VaultModule {}
