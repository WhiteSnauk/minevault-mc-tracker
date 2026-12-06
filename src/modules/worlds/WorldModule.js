import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";
import { DataValidator } from "../../validators/DataValidator.js";
import { AuthorizationException, NotFoundException, BusinessRuleException } from "../../errors/AppExceptions.js";

export class WorldModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  hasDuplicateTitle(ownerId, title, excludeWorldId = null) {
    const normalized = title.trim().toLowerCase();
    return dbStorage.worlds.some(
      (w) => w.id !== excludeWorldId && w.ownerId === ownerId && w.title.toLowerCase() === normalized
    );
  }

  applyWorldUpdates(world, ownerId, updates) {
    if (updates.title !== undefined) {
      const nextTitle = DataValidator.requireString(updates.title, "Название мира", 2, 80);
      if (this.hasDuplicateTitle(ownerId, nextTitle, world.id)) {
        throw new BusinessRuleException(`Мир с названием «${nextTitle}» уже существует в вашем профиле.`);
      }
      world.title = nextTitle;
    }
    if (updates.serverIp !== undefined && world.mode === "Multiplayer") {
      world.serverIp = DataValidator.validateServerIp(updates.serverIp);
    }
    if (typeof updates.isPublic === "boolean") {
      world.isPublic = updates.isPublic;
    }
  }

  createWorld(token, worldDto) {
    const session = this.authModule.validateSession(token);
    DataValidator.requireObject(worldDto, "данные мира или сервера");

    const title = DataValidator.requireString(worldDto.title, "Название мира", 2, 80);
    if (this.hasDuplicateTitle(session.userId, title)) {
      throw new BusinessRuleException(`Мир с названием «${title}» уже существует в вашем профиле.`);
    }

    const mode = worldDto.mode === "Multiplayer" ? "Multiplayer" : "Singleplayer";
    const serverIp = mode === "Multiplayer" ? DataValidator.validateServerIp(worldDto.serverIp) : null;
    const coreType = APP_CONFIG.SUPPORTED_LOADERS.includes(worldDto.coreType) ? worldDto.coreType : "Vanilla";

    const worldCard = {
      id: crypto.randomUUID(),
      ownerId: session.userId,
      ownerName: session.username,
      title,
      mode,
      mcVersion: worldDto.mcVersion || "1.21.4",
      coreType,
      seed: worldDto.seed || "Не указан",
      serverIp,
      isPublic: Boolean(worldDto.isPublic),
      createdAt: new Date().toISOString()
    };

    dbStorage.worlds.push(worldCard);
    logger.info("World created", { worldId: worldCard.id, title: worldCard.title });
    return worldCard;
  }

  updateWorld(token, worldId, updates) {
    const session = this.authModule.validateSession(token);
    DataValidator.requireObject(updates, "данные для обновления");

    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new NotFoundException("Мир или сервер", { worldId });
    }
    if (world.ownerId !== session.userId) {
      throw new AuthorizationException(
        "Редактировать карточку мира может только её владелец.",
        { worldId, ownerId: world.ownerId, actorId: session.userId }
      );
    }

    this.applyWorldUpdates(world, session.userId, updates);
    logger.info("World updated", { worldId: world.id, title: world.title });
    return world;
  }

  getWorldDetails(worldId) {
    dbStorage.ensureConnected();
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new NotFoundException("Мир или сервер", { worldId });
    }
    return {
      ...world,
      coordinates: dbStorage.coordinates.filter((c) => c.worldId === worldId),
      mods: dbStorage.mods.filter((m) => m.worldId === worldId)
    };
  }
}
