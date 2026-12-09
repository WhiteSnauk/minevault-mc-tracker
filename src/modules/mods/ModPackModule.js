import crypto from "node:crypto";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";
import { DataValidator } from "../../validators/DataValidator.js";
import { AuthorizationException, NotFoundException } from "../../errors/AppExceptions.js";

export class ModPackModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  addModToWorld(token, worldId, dto) {
    const session = this.authModule.validateSession(token);
    DataValidator.requireObject(dto, "модификация");

    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new NotFoundException("Мир", { worldId });
    }
    if (world.ownerId !== session.userId) {
      throw new AuthorizationException("Добавлять моды может только владелец мира.");
    }

    const modName = DataValidator.requireString(dto.modName, "Название мода", 2, 80);
    const modVersion = DataValidator.requireString(dto.modVersion, "Версия мода", 1, 40);
    const side = typeof dto.side === "string" && dto.side.trim() ? dto.side.trim() : "Client/Server";

    const modItem = {
      id: crypto.randomUUID(),
      worldId: world.id,
      modName,
      modVersion,
      side
    };
    dbStorage.mods.push(modItem);
    logger.info("Mod added", { worldId: world.id, modName });
    return modItem;
  }
}
