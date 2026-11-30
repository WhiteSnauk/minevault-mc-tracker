import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { dbStorage } from "../../services/StorageService.js";

/**
 * Модуль 3 (завершённый): Навигационные координаты, конвертация 1:8 и редактирование точек (FR-05, FR-06, FR-09)
 */
export class CoordinateModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  convertNetherRatio(x, z, fromDimension) {
    if (typeof x !== "number" || typeof z !== "number" || Number.isNaN(x) || Number.isNaN(z)) {
      throw new Error("Ошибка расчёта: координаты X и Z должны быть числами.");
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
    throw new Error("Конвертация 1:8 поддерживается только между Overworld и The Nether.");
  }

  addCoordinate(token, worldId, coordDto) {
    const session = this.authModule.validateSession(token);
    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new Error("Ошибка: указанный мир или сервер не найден.");
    }
    if (world.ownerId !== session.userId) {
      throw new Error("Ошибка доступа: добавлять точки может только владелец мира.");
    }

    const { name, dimension, x, y, z, category, autoNetherPortal } = coordDto || {};
    if (!name || name.trim() === "") {
      throw new Error("Ошибка валидации: укажите название навигационной точки.");
    }
    if (!APP_CONFIG.SUPPORTED_DIMENSIONS.includes(dimension)) {
      throw new Error("Ошибка валидации: недопустимое измерение Minecraft.");
    }
    if ([x, y, z].some((val) => typeof val !== "number" || Number.isNaN(val))) {
      throw new Error("Ошибка валидации: координаты X, Y, Z должны быть корректными числами.");
    }

    const mainPoint = {
      id: crypto.randomUUID(),
      worldId,
      name: name.trim(),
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
        name: `${name.trim()} (Портал ${converted.dimension})`,
        dimension: converted.dimension,
        x: converted.x,
        y,
        z: converted.z,
        category: "Портал"
      };
      dbStorage.coordinates.push(linkedPortal);
    }

    return { mainPoint, linkedPortal };
  }

  updateCoordinate(token, coordId, patch) {
    const session = this.authModule.validateSession(token);
    const point = dbStorage.coordinates.find((c) => c.id === coordId);
    if (!point) throw new Error("Ошибка: навигационная точка не найдена.");

    const world = dbStorage.worlds.find((w) => w.id === point.worldId);
    if (!world || world.ownerId !== session.userId) {
      throw new Error("Ошибка доступа: нет прав на изменение точки.");
    }

    if (patch.name) point.name = patch.name.trim();
    if (typeof patch.x === "number") point.x = patch.x;
    if (typeof patch.y === "number") point.y = patch.y;
    if (typeof patch.z === "number") point.z = patch.z;
    if (patch.category) point.category = patch.category;
    return point;
  }

  searchCoordinates(worldId, dimension = "", query = "") {
    return dbStorage.coordinates.filter((pt) => {
      const matchWorld = pt.worldId === worldId;
      const matchDim = dimension ? pt.dimension === dimension : true;
      const matchQuery = query ? pt.name.toLowerCase().includes(query.toLowerCase()) : true;
      return matchWorld && matchDim && matchQuery;
    });
  }
}
