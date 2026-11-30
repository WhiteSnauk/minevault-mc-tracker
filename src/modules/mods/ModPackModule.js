import crypto from "node:crypto";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";
import { DataValidator } from "../../validators/DataValidator.js";
import { AuthorizationException, NotFoundException } from "../../errors/AppExceptions.js";

export class ModPackModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  addModToWorld(token, worldId, modDto) {
    const session = this.authModule.validateSession(token);
    DataValidator.requireObject(modDto, "данные модификации");

    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new NotFoundException("Мир или сервер", { worldId });
    }
    if (world.ownerId !== session.userId) {
      throw new AuthorizationException("Изменять список модификаций может только владелец мира.");
    }

    const modName = DataValidator.requireString(modDto.modName, "Название мода", 2, 60);
    const modVersion = DataValidator.requireString(modDto.modVersion, "Версия мода", 1, 30);

    const modItem = {
      id: crypto.randomUUID(),
      worldId,
      modName,
      modVersion,
      side: modDto.side || "Client/Server"
    };
    dbStorage.mods.push(modItem);
    logger.info("Mod added", { worldId, modName, modVersion });
    return modItem;
  }
}
