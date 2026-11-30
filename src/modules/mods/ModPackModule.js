import crypto from "node:crypto";
import { dbStorage } from "../../services/StorageService.js";

/**
 * Модуль 4 (новый интегрированный модуль): Учёт модификаций и плагинов мира (FR-07)
 */
export class ModPackModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  addModToWorld(token, worldId, modDto) {
    const session = this.authModule.validateSession(token);
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) throw new Error("Ошибка: мир не найден.");
    if (world.ownerId !== session.userId) {
      throw new Error("Ошибка доступа: изменять список модов может только владелец.");
    }
    if (!modDto || !modDto.modName || !modDto.modVersion) {
      throw new Error("Ошибка валидации: укажите название и версию модификации.");
    }

    const modItem = {
      id: crypto.randomUUID(),
      worldId,
      modName: modDto.modName.trim(),
      modVersion: modDto.modVersion.trim(),
      side: modDto.side || "Client/Server"
    };
    dbStorage.mods.push(modItem);
    return modItem;
  }
}
