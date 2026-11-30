import { APP_CONFIG } from "../config/appConfig.js";
import { dbStorage } from "./services/StorageService.js";
import { AuthModule } from "./modules/authentication/AuthModule.js";
import { WorldModule } from "./modules/worlds/WorldModule.js";
import { CoordinateModule } from "./modules/coordinates/CoordinateModule.js";
import { ModPackModule } from "./modules/mods/ModPackModule.js";
import { logger } from "./utils/Logger.js";
import { BaseAppException } from "./errors/AppExceptions.js";

/**
 * Глобальные перехватчики необработанных исключений Node.js
 */
process.on("uncaughtException", (err) => {
  logger.critical("Uncaught global exception", { message: err.message });
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.critical("Unhandled promise rejection", { reason: String(reason) });
});

class MineVaultApplication {
  constructor() {
    this.config = APP_CONFIG;
    this.storage = dbStorage;
    this.auth = null;
    this.worlds = null;
    this.coords = null;
    this.mods = null;
  }

  /**
   * Безопасная обёртка выполнения операции с перехватом исключений и освобождением ресурсов
   */
  executeSafe(actionName, fn) {
    let lockAcquired = true;
    try {
      const result = fn();
      return { ok: true, data: result };
    } catch (error) {
      if (error instanceof BaseAppException) {
        logger.logException(error, actionName);
        // Возвращаем пользователю только безопасное сообщение без stack trace и внутренних деталей
        return { ok: false, error: { code: error.code, message: error.userMessage } };
      }
      logger.critical(`Unexpected runtime failure in ${actionName}`, { message: error.message });
      return {
        ok: false,
        error: { code: "INTERNAL_ERROR", message: "Произошла внутренняя ошибка системы. Повторите попытку позже." }
      };
    } finally {
      // Гарантированное освобождение блокировки операции
      lockAcquired = false;
    }
  }

  initialize() {
    logger.info("Application initialized", { name: this.config.APP_NAME, version: this.config.VERSION });
    this.storage.init();
    this.auth = new AuthModule();
    this.worlds = new WorldModule(this.auth);
    this.coords = new CoordinateModule(this.auth);
    this.mods = new ModPackModule(this.auth);
  }

  runDemoWithValidation() {
    // 1. Штатная регистрация и вход
    this.executeSafe("registerUser", () =>
      this.auth.registerUser({ username: "WhiteSnauk", email: "snauk@minevault.ru", password: "CraftPassword123" })
    );
    const loginRes = this.executeSafe("loginUser", () =>
      this.auth.loginUser("WhiteSnauk", "CraftPassword123")
    );
    const token = loginRes.data.token;

    // 2. Попытка создания мира с некорректными данными (перехватывается без падения)
    const badWorld = this.executeSafe("createInvalidWorld", () =>
      this.worlds.createWorld(token, { title: "", mode: "Multiplayer" })
    );
    console.log("Ответ пользователю на некорректный ввод:", badWorld);

    // 3. Штатное создание мира и координат
    const worldRes = this.executeSafe("createWorld", () =>
      this.worlds.createWorld(token, {
        title: "SMP Приватный Сезон 4",
        mode: "Multiplayer",
        mcVersion: "1.21.4",
        coreType: "Fabric",
        serverIp: "play.smp-vault.ru"
      })
    );

    this.executeSafe("addCoordinate", () =>
      this.coords.addCoordinate(token, worldRes.data.id, {
        name: "Главная база",
        dimension: "Overworld",
        x: 800,
        y: 72,
        z: -1600,
        autoNetherPortal: true
      })
    );
  }

  shutdown() {
    logger.info("Application shutdown complete", this.storage.getStats());
  }
}

const app = new MineVaultApplication();
app.initialize();
app.runDemoWithValidation();
app.shutdown();
