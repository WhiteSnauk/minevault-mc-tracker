import { APP_CONFIG } from "../config/appConfig.js";
import { dbStorage } from "./services/StorageService.js";
import { AuthModule } from "./modules/authentication/AuthModule.js";
import { WorldModule } from "./modules/worlds/WorldModule.js";
import { CoordinateModule } from "./modules/coordinates/CoordinateModule.js";
import { ModPackModule } from "./modules/mods/ModPackModule.js";

/**
 * Единая точка входа приложения MineVault (День 5: интеграция модулей)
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

  /**
   * Инициализирует конфигурацию, хранилище и связывает программные модули
   */
  initialize() {
    console.log(`[INIT] Запуск ${this.config.APP_NAME} v${this.config.VERSION}...`);
    this.storage.init();
    console.log("[INIT] Слой хранения данных (StorageService) инициализирован.");

    // Внедрение зависимостей (DI) между модулями
    this.authModule = new AuthModule();
    this.worldModule = new WorldModule(this.authModule);
    this.coordinateModule = new CoordinateModule(this.authModule);
    this.modPackModule = new ModPackModule(this.authModule);
    console.log("[INIT] Модули AuthModule, WorldModule, CoordinateModule и ModPackModule успешно интегрированы.");
  }

  /**
   * Выполняет сквозной пользовательский сценарий работы интегрированной системы
   */
  runMainWorkflow() {
    // Шаг 1: Регистрация и вход
    const user = this.authModule.registerUser({
      username: "WhiteSnauk",
      email: "snauk@minevault.ru",
      password: "CraftPassword123"
    });
    const session = this.authModule.loginUser("WhiteSnauk", "CraftPassword123");
    console.log(`[AUTH] Пользователь ${user.username} авторизован (токен: ${session.token.slice(0, 14)}...).`);

    // Шаг 2: Создание карточки сервера (передача токена сессии из AuthModule в WorldModule)
    const server = this.worldModule.createWorld(session.token, {
      title: "SMP Приватный Сезон 4",
      mode: "Multiplayer",
      mcVersion: "1.21.4",
      coreType: "Fabric",
      seed: "-4829104829104",
      serverIp: "play.smp-vault.ru",
      isPublic: true
    });
    console.log(`[WORLD] Создан мир: "${server.title}" [${server.coreType} ${server.mcVersion}]`);

    // Шаг 3: Редактирование описания/версии мира
    this.worldModule.updateWorld(session.token, server.id, {
      title: "SMP Приватный Сезон 4 (Обновлён)"
    });
    console.log(`[WORLD] Карточка мира обновлена: "${server.title}"`);

    // Шаг 4: Добавление координат с авто-порталом в Незер 1:8
    const coords = this.coordinateModule.addCoordinate(session.token, server.id, {
      name: "Главная база в вишнёвой роще",
      dimension: "Overworld",
      x: 800,
      y: 72,
      z: -1600,
      category: "База",
      autoNetherPortal: true
    });
    console.log(`[COORDS] Точка "${coords.mainPoint.name}" (${coords.mainPoint.x}, ${coords.mainPoint.z}) -> Незер (${coords.linkedPortal.x}, ${coords.linkedPortal.z})`);

    // Шаг 5: Добавление модификации в сборку сервера
    const mod = this.modPackModule.addModToWorld(session.token, server.id, {
      modName: "Sodium",
      modVersion: "0.6.5+mc1.21.4",
      side: "Client"
    });
    console.log(`[MODS] Добавлен мод: ${mod.modName} v${mod.modVersion}`);

    // Шаг 6: Получение полной агрегированной карточки мира из всех модулей
    const fullCard = this.worldModule.getWorldDetails(server.id);
    console.log(`[SUMMARY] Сводка мира "${fullCard.title}": точек координат = ${fullCard.coordinates.length}, модов = ${fullCard.mods.length}`);
  }

  /**
   * Корректное завершение работы приложения
   */
  shutdown() {
    const stats = this.storage.getStats();
    console.log(`[SHUTDOWN] Состояние БД: пользователей=${stats.usersCount}, миров=${stats.worldsCount}, точек=${stats.coordinatesCount}, модов=${stats.modsCount}.`);
    console.log("[SHUTDOWN] Работа приложения MineVault корректно завершена (код выхода 0).");
  }
}

// Точка запуска
const app = new MineVaultApplication();
try {
  app.initialize();
  app.runMainWorkflow();
  app.shutdown();
} catch (error) {
  console.error("[FATAL ERROR]", error.message);
  process.exit(1);
}
