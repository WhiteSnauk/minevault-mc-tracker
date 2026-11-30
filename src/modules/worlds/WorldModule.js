import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { dbStorage } from "../../services/StorageService.js";

/**
 * Модуль 2 (завершённый): Управление карточками миров и серверов Minecraft (FR-04, FR-08)
 */
export class WorldModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  createWorld(token, worldDto) {
    const session = this.authModule.validateSession(token);
    if (!worldDto || !worldDto.title || worldDto.title.trim() === "") {
      throw new Error("Ошибка валидации: название мира или сервера не может быть пустым.");
    }

    const mode = worldDto.mode === "Multiplayer" ? "Multiplayer" : "Singleplayer";
    if (mode === "Multiplayer" && (!worldDto.serverIp || worldDto.serverIp.trim() === "")) {
      throw new Error("Ошибка валидации: для многопользовательского сервера необходимо указать IP-адрес.");
    }

    const coreType = APP_CONFIG.SUPPORTED_LOADERS.includes(worldDto.coreType)
      ? worldDto.coreType
      : "Vanilla";

    const worldCard = {
      id: crypto.randomUUID(),
      ownerId: session.userId,
      ownerName: session.username,
      title: worldDto.title.trim(),
      mode,
      mcVersion: worldDto.mcVersion || "1.21.4",
      coreType,
      seed: worldDto.seed || "Не указан",
      serverIp: mode === "Multiplayer" ? worldDto.serverIp.trim() : null,
      isPublic: Boolean(worldDto.isPublic),
      createdAt: new Date().toISOString()
    };

    dbStorage.worlds.push(worldCard);
    return worldCard;
  }

  /**
   * Редактирует параметры существующего мира с проверкой прав владельца
   */
  updateWorld(token, worldId, updates) {
    const session = this.authModule.validateSession(token);
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new Error("Ошибка: мир или сервер не найден.");
    }
    if (world.ownerId !== session.userId) {
      throw new Error("Ошибка доступа: редактировать карточку может только её владелец.");
    }

    if (updates.title && updates.title.trim()) world.title = updates.title.trim();
    if (updates.mcVersion) world.mcVersion = updates.mcVersion;
    if (updates.serverIp !== undefined && world.mode === "Multiplayer") {
      world.serverIp = updates.serverIp.trim();
    }
    if (typeof updates.isPublic === "boolean") world.isPublic = updates.isPublic;
    return world;
  }

  /**
   * Возвращает сводную карточку мира со связанными координатами и модами
   */
  getWorldDetails(worldId) {
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new Error("Ошибка: мир не найден.");
    }
    return {
      ...world,
      coordinates: dbStorage.coordinates.filter((c) => c.worldId === worldId),
      mods: dbStorage.mods.filter((m) => m.worldId === worldId)
    };
  }
}
