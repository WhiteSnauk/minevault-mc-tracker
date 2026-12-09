import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";
import { DataValidator } from "../../validators/DataValidator.js";
import { AuthorizationException, NotFoundException, ValidationException } from "../../errors/AppExceptions.js";

export class CoordinateModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  convertNetherRatio(x, z, fromDimension = "Overworld") {
    const nx = DataValidator.validateFiniteNumber(x, "X");
    const nz = DataValidator.validateFiniteNumber(z, "Z");
    if (fromDimension === "The End") {
      throw new ValidationException("Конвертация 1:8 невозможна для измерения The End.");
    }
    if (fromDimension === "Overworld") {
      return {
        dimension: "The Nether",
        x: Math.round(nx / APP_CONFIG.NETHER_RATIO),
        z: Math.round(nz / APP_CONFIG.NETHER_RATIO)
      };
    }
    if (fromDimension === "The Nether") {
      return {
        dimension: "Overworld",
        x: Math.round(nx * APP_CONFIG.NETHER_RATIO),
        z: Math.round(nz * APP_CONFIG.NETHER_RATIO)
      };
    }
    throw new ValidationException("Неподдерживаемое измерение для конвертации.");
  }

  addCoordinate(token, worldId, dto) {
    const session = this.authModule.validateSession(token);
    DataValidator.requireObject(dto, "координата");

    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new NotFoundException("Мир", { worldId });
    }
    if (world.ownerId !== session.userId) {
      throw new AuthorizationException("Добавлять координаты может только владелец мира.");
    }

    const name = DataValidator.requireString(dto.name, "Название точки", 2, 80);
    const dimension = APP_CONFIG.SUPPORTED_DIMENSIONS.includes(dto.dimension)
      ? dto.dimension
      : "Overworld";
    const x = DataValidator.validateFiniteNumber(dto.x, "X");
    const y = DataValidator.validateFiniteNumber(dto.y, "Y");
    if (y < -64 || y > 320) {
      throw new ValidationException("Высота Y должна находиться в диапазоне от -64 до 320.");
    }
    const z = DataValidator.validateFiniteNumber(dto.z, "Z");
    const category = typeof dto.category === "string" && dto.category.trim() ? dto.category.trim() : "База";

    const mainPoint = {
      id: crypto.randomUUID(),
      worldId: world.id,
      name,
      dimension,
      x,
      y,
      z,
      category
    };
    dbStorage.coordinates.unshift(mainPoint);

    let linkedPortal = null;
    if (dto.autoNetherPortal && dimension !== "The End") {
      const converted = this.convertNetherRatio(x, z, dimension);
      linkedPortal = {
        id: crypto.randomUUID(),
        worldId: world.id,
        name: `${name} (Портал 1:8)`,
        dimension: converted.dimension,
        x: converted.x,
        y: Math.min(120, Math.max(32, y)),
        z: converted.z,
        category: "Портал"
      };
      dbStorage.coordinates.unshift(linkedPortal);
    }

    logger.info("Coordinate saved", { worldId: world.id, coordId: mainPoint.id });
    return { mainPoint, linkedPortal };
  }
}
