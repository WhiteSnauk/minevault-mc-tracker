import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";
import { DataValidator } from "../../validators/DataValidator.js";
import { AuthorizationException, NotFoundException } from "../../errors/AppExceptions.js";

export class CoordinateModule {
  constructor(authModule) {
    this.authModule = authModule;
  }

  convertNetherRatio(x, z, fromDimension) {
    DataValidator.validateFiniteRange(x, "Координата X", APP_CONFIG.MIN_COORD, APP_CONFIG.MAX_COORD);
    DataValidator.validateFiniteRange(z, "Координата Z", APP_CONFIG.MIN_COORD, APP_CONFIG.MAX_COORD);
    DataValidator.validateNetherConversionAllowed(fromDimension);

    if (fromDimension === "Overworld") {
      return {
        dimension: "The Nether",
        x: Math.round(x / APP_CONFIG.NETHER_RATIO),
        z: Math.round(z / APP_CONFIG.NETHER_RATIO)
      };
    }
    return {
      dimension: "Overworld",
      x: Math.round(x * APP_CONFIG.NETHER_RATIO),
      z: Math.round(z * APP_CONFIG.NETHER_RATIO)
    };
  }

  addCoordinate(token, worldId, coordDto) {
    const session = this.authModule.validateSession(token);
    DataValidator.requireObject(coordDto, "данные навигационной точки");

    const world = dbStorage.worlds.find((w) => w.id === worldId);
    if (!world) {
      throw new NotFoundException("Мир или сервер", { worldId });
    }
    if (world.ownerId !== session.userId) {
      throw new AuthorizationException("Добавлять координаты может только владелец мира.", { worldId, actorId: session.userId });
    }

    const name = DataValidator.requireString(coordDto.name, "Название точки", 2, 60);
    const dimension = DataValidator.validateDimension(coordDto.dimension);
    const x = DataValidator.validateFiniteRange(coordDto.x, "Координата X", APP_CONFIG.MIN_COORD, APP_CONFIG.MAX_COORD);
    const y = DataValidator.validateFiniteRange(coordDto.y, "Высота Y", APP_CONFIG.MIN_Y, APP_CONFIG.MAX_Y);
    const z = DataValidator.validateFiniteRange(coordDto.z, "Координата Z", APP_CONFIG.MIN_COORD, APP_CONFIG.MAX_COORD);

    // BUG-002 fix: validate category if provided so blank/invalid category does not slip through
    const category = coordDto.category !== undefined
      ? DataValidator.requireString(coordDto.category, "Категория точки", 2, 30)
      : "База";

    const mainPoint = {
      id: crypto.randomUUID(),
      worldId,
      name,
      dimension,
      x,
      y,
      z,
      category
    };
    dbStorage.coordinates.push(mainPoint);

    let linkedPortal = null;
    if (coordDto.autoNetherPortal) {
      const converted = this.convertNetherRatio(x, z, dimension);
      linkedPortal = {
        id: crypto.randomUUID(),
        worldId,
        name: `${name} (Портал ${converted.dimension})`,
        dimension: converted.dimension,
        x: converted.x,
        y,
        z: converted.z,
        category: "Портал"
      };
      dbStorage.coordinates.push(linkedPortal);
    }

    logger.info("Coordinate saved", { worldId, name, hasLinkedPortal: Boolean(linkedPortal) });
    return { mainPoint, linkedPortal };
  }
}
