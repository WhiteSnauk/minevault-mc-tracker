import { APP_CONFIG } from "../config/appConfig.js";
import { dbStorage } from "./services/StorageService.js";
import { AuthModule } from "./modules/authentication/AuthModule.js";
import { WorldModule } from "./modules/worlds/WorldModule.js";
import { CoordinateModule } from "./modules/coordinates/CoordinateModule.js";
import { ModPackModule } from "./modules/mods/ModPackModule.js";
import { logger } from "./utils/Logger.js";

/**
 * Точка входа приложения MineVault v0.6.0 с поддержкой отладки и логирования
 */
class MineVaultApplication {
  constructor() {
    this.config = APP_CONFIG;
    this.storage = dbStorage;
    this.authModule = null;
    this.worldModule = null;
    this.coordinateModule = null;
    this.modPackModule = null;
  }

  initialize() {
    logger.info("Application started", { app: this.config.APP_NAME, version: this.config.VERSION });
    this.storage.init();
    this.authModule = new AuthModule();
    this.worldModule = new WorldModule(this.authModule);
    this.coordinateModule = new CoordinateModule(this.authModule);
    this.modPackModule = new ModPackModule(this.authModule);
    logger.debug("All modules initialized and wired via DI");
  }

  runMainWorkflow() {
    const user = this.authModule.registerUser({
      username: "WhiteSnauk",
      email: "snauk@minevault.ru",
      password: "CraftPassword123"
    });
    const session = this.authModule.loginUser("WhiteSnauk", "CraftPassword123");

    const server = this.worldModule.createWorld(session.token, {
      title: "SMP Приватный Сезон 4",
      mode: "Multiplayer",
      mcVersion: "1.21.4",
      coreType: "Fabric",
      seed: "-4829104829104",
      serverIp: "play.smp-vault.ru",
      isPublic: true
    });

    this.worldModule.updateWorld(session.token, server.id, {
      title: "SMP Приватный Сезон 4 (Отлажен)"
    });

    const coords = this.coordinateModule.addCoordinate(session.token, server.id, {
      name: "Главная база в вишнёвой роще",
      dimension: "Overworld",
      x: 800,
      y: 72,
      z: -1600,
      category: "База",
      autoNetherPortal: true
    });

    this.modPackModule.addModToWorld(session.token, server.id, {
      modName: "Sodium",
      modVersion: "0.6.5+mc1.21.4",
      side: "Client"
    });

    const details = this.worldModule.getWorldDetails(server.id);
    logger.info("Main workflow completed", {
      worldTitle: details.title,
      coordsCount: details.coordinates.length,
      modsCount: details.mods.length,
      netherPortal: `${coords.linkedPortal.x}, ${coords.linkedPortal.z}`
    });
  }

  shutdown() {
    const stats = this.storage.getStats();
    logger.info("Application stopped cleanly", stats);
  }
}

const app = new MineVaultApplication();
try {
  app.initialize();
  app.runMainWorkflow();
  app.shutdown();
} catch (error) {
  logger.critical("Unhandled fatal error in application", { message: error.message });
  process.exit(1);
}
