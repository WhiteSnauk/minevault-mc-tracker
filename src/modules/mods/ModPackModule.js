import crypto from "node:crypto";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";

export class ModPackModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  addModToWorld(token, worldId, modDto) {
    const session = this.authModule.validateSession(token);
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      logger.error("Add mod failed: world not found", { worldId });
      throw new Error("Ошибка: мир не найден.");
    }
    if (world.ownerId !== session.userId) {
      logger.warn("Add mod forbidden: not owner", { worldId, actorId: session.userId });
      throw new Error("Ошибка доступа: изменять список модов может только владелец.");
    }

    const modName = modDto && typeof modDto.modName === "string" ? modDto.modName.trim() : "";
    const modVersion = modDto && typeof modDto.modVersion === "string" ? modDto.modVersion.trim() : "";
    if (!modName || !modVersion) {
      logger.warn("Add mod rejected: missing mod name or version");
      throw new Error("Ошибка валидации: укажите название и версию модификации.");
    }

    const modItem = {
      id: crypto.randomUUID(),
      worldId,
      modName,
      modVersion,
      side: modDto.side || "Client/Server"
    };
    dbStorage.mods.push(modItem);
    logger.info("Mod added to world", { worldId, modName, modVersion });
    return modItem;
  }
}
