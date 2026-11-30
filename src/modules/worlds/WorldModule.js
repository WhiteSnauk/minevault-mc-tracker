import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";

/**
 * Модуль 2 (после отладки BUG-002 и логирования): Управление карточками миров и серверов
 */
export class WorldModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  createWorld(token, worldDto) {
    const session = this.authModule.validateSession(token);
    if (!worldDto || typeof worldDto !== "object") {
      logger.warn("Create world rejected: empty payload", { userId: session.userId });
      throw new Error("Ошибка валидации: данные мира не переданы.");
    }

    const title = typeof worldDto.title === "string" ? worldDto.title.trim() : "";
    if (!title) {
      logger.warn("Create world rejected: blank title", { userId: session.userId });
      throw new Error("Ошибка валидации: название мира или сервера не может быть пустым.");
    }

    const mode = worldDto.mode === "Multiplayer" ? "Multiplayer" : "Singleplayer";
    const serverIp = typeof worldDto.serverIp === "string" ? worldDto.serverIp.trim() : "";
    if (mode === "Multiplayer" && !serverIp) {
      logger.warn("Create world rejected: missing serverIp for Multiplayer", { title });
      throw new Error("Ошибка валидации: для многопользовательского сервера необходимо указать IP-адрес.");
    }

    const coreType = APP_CONFIG.SUPPORTED_LOADERS.includes(worldDto.coreType)
      ? worldDto.coreType
      : "Vanilla";

    const worldCard = {
      id: crypto.randomUUID(),
      ownerId: session.userId,
      ownerName: session.username,
      title,
      mode,
      mcVersion: worldDto.mcVersion || "1.21.4",
      coreType,
      seed: worldDto.seed || "Не указан",
      serverIp: mode === "Multiplayer" ? serverIp : null,
      isPublic: Boolean(worldDto.isPublic),
      createdAt: new Date().toISOString()
    };

    dbStorage.worlds.push(worldCard);
    logger.info("World card created", { worldId: worldCard.id, title: worldCard.title, mode: worldCard.mode });
    return worldCard;
  }

  updateWorld(token, worldId, updates) {
    const session = this.authModule.validateSession(token);
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      logger.error("Update world failed: world not found", { worldId });
      throw new Error("Ошибка: мир или сервер не найден.");
    }
    if (world.ownerId !== session.userId) {
      logger.warn("Update world forbidden: not owner", { worldId, actorId: session.userId });
      throw new Error("Ошибка доступа: редактировать карточку может только её владелец.");
    }

    if (updates && typeof updates.title === "string" && updates.title.trim()) {
      world.title = updates.title.trim();
    }
    if (updates && updates.mcVersion) {
      world.mcVersion = updates.mcVersion;
    }
    if (updates && updates.serverIp !== undefined && world.mode === "Multiplayer") {
      world.serverIp = String(updates.serverIp).trim();
    }
    if (updates && typeof updates.isPublic === "boolean") {
      world.isPublic = updates.isPublic;
    }

    logger.info("World card updated", { worldId: world.id, title: world.title });
    return world;
  }

  getWorldDetails(worldId) {
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      logger.error("Get world details failed: world not found", { worldId });
      throw new Error("Ошибка: мир не найден.");
    }
    const details = {
      ...world,
      coordinates: dbStorage.coordinates.filter((c) => c.worldId === worldId),
      mods: dbStorage.mods.filter((m) => m.worldId === worldId)
    };
    logger.debug("World details assembled", { worldId, coordsCount: details.coordinates.length, modsCount: details.mods.length });
    return details;
  }
}
