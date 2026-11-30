import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";

/**
 * Модуль 3 (после отладки BUG-003 и логирования): Навигационные координаты и Незер 1:8
 */
export class CoordinateModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  convertNetherRatio(x, z, fromDimension) {
    if (typeof x !== "number" || typeof z !== "number" || !Number.isFinite(x) || !Number.isFinite(z)) {
      logger.warn("Nether conversion rejected: non-finite coordinates");
      throw new Error("Ошибка расчёта: координаты X и Z должны быть конечными числами.");
    }
    if (fromDimension === "Overworld") {
      return {
        dimension: "The Nether",
        x: Math.round(x / APP_CONFIG.NETHER_RATIO),
        z: Math.round(z / APP_CONFIG.NETHER_RATIO)
      };
    }
    if (fromDimension === "The Nether") {
      return {
        dimension: "Overworld",
        x: Math.round(x * APP_CONFIG.NETHER_RATIO),
        z: Math.round(z * APP_CONFIG.NETHER_RATIO)
      };
    }
    logger.warn("Nether conversion rejected: unsupported dimension", { fromDimension });
    throw new Error("Конвертация 1:8 поддерживается только между Overworld и The Nether.");
  }

  addCoordinate(token, worldId, coordDto) {
    const session = this.authModule.validateSession(token);
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      logger.error("Add coordinate failed: world not found", { worldId });
      throw new Error("Ошибка: указанный мир или сервер не найден.");
    }
    if (world.ownerId !== session.userId) {
      logger.warn("Add coordinate forbidden: not owner", { worldId, actorId: session.userId });
      throw new Error("Ошибка доступа: добавлять точки может только владелец мира.");
    }

    const { name, dimension, x, y, z, category, autoNetherPortal } = coordDto || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    if (!cleanName) {
      logger.warn("Add coordinate rejected: empty name");
      throw new Error("Ошибка валидации: укажите название навигационной точки.");
    }
    if (!APP_CONFIG.SUPPORTED_DIMENSIONS.includes(dimension)) {
      logger.warn("Add coordinate rejected: invalid dimension", { dimension });
      throw new Error("Ошибка валидации: недопустимое измерение Minecraft.");
    }
    if ([x, y, z].some((val) => typeof val !== "number" || !Number.isFinite(val))) {
      logger.warn("Add coordinate rejected: invalid XYZ values");
      throw new Error("Ошибка валидации: координаты X, Y, Z должны быть корректными числами.");
    }

    const mainPoint = {
      id: crypto.randomUUID(),
      worldId,
      name: cleanName,
      dimension,
      x,
      y,
      z,
      category: category || "База"
    };
    dbStorage.coordinates.push(mainPoint);

    let linkedPortal = null;
    if (autoNetherPortal && (dimension === "Overworld" || dimension === "The Nether")) {
      const converted = this.convertNetherRatio(x, z, dimension);
      linkedPortal = {
        id: crypto.randomUUID(),
        worldId,
        name: `${cleanName} (Портал ${converted.dimension})`,
        dimension: converted.dimension,
        x: converted.x,
        y,
        z: converted.z,
        category: "Портал"
      };
      dbStorage.coordinates.push(linkedPortal);
    }

    logger.info("Coordinate point added", { worldId, name: cleanName, hasLinkedPortal: Boolean(linkedPortal) });
    return { mainPoint, linkedPortal };
  }
}
