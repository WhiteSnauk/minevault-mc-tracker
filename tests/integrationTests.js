import assert from "node:assert/strict";
import { dbStorage } from "../src/services/StorageService.js";
import { AuthModule } from "../src/modules/authentication/AuthModule.js";
import { WorldModule } from "../src/modules/worlds/WorldModule.js";
import { CoordinateModule } from "../src/modules/coordinates/CoordinateModule.js";
import { ModPackModule } from "../src/modules/mods/ModPackModule.js";

console.log("=== Интеграционное тестирование единой системы MineVault v0.5.0 ===");

dbStorage.init();
const auth = new AuthModule();
const worlds = new WorldModule(auth);
const coords = new CoordinateModule(auth);
const mods = new ModPackModule(auth);

// Сценарий 1: Инициализация хранилища и регистрация/вход пользователя
const user = auth.registerUser({ username: "Steve_MC", email: "steve@mc.net", password: "secretPassword" });
const session = auth.loginUser("steve@mc.net", "secretPassword");
assert.ok(session.token.startsWith("mv_jwt_"));
console.log("[PASS] Сценарий 1: Запуск и авторизация пользователя с выдачей токена сессии.");

// Сценарий 2: Межмодульное создание мира по токену из AuthModule
const world = worlds.createWorld(session.token, {
  title: "Выживание 1.21",
  mode: "Multiplayer",
  mcVersion: "1.21.4",
  coreType: "Fabric",
  serverIp: "mc.example.ru"
});
assert.equal(world.ownerName, "Steve_MC");
console.log("[PASS] Сценарий 2: Создание карточки мира через токен сессии (AuthModule -> WorldModule).");

// Сценарий 3: Редактирование существующей записи и проверка защиты от чужого токена
const updatedWorld = worlds.updateWorld(session.token, world.id, { title: "Выживание 1.21 PRO" });
assert.equal(updatedWorld.title, "Выживание 1.21 PRO");
assert.throws(() => worlds.updateWorld("invalid_token", world.id, { title: "Взлом" }), /Ошибка доступа/);
console.log("[PASS] Сценарий 3: Редактирование карточки мира и блокировка неавторизованного доступа.");

// Сценарий 4: Создание координат с автоконвертацией 1:8 и добавление мода
const pts = coords.addCoordinate(session.token, world.id, {
  name: "Спавн",
  dimension: "Overworld",
  x: -400,
  y: 65,
  z: 1200,
  autoNetherPortal: true
});
assert.equal(pts.linkedPortal.x, -50);
assert.equal(pts.linkedPortal.z, 150);
mods.addModToWorld(session.token, world.id, { modName: "Iris Shaders", modVersion: "1.8.0" });
console.log("[PASS] Сценарий 4: Добавление координат 1:8 (-400, 1200 -> -50, 150) и привязка мода.");

// Сценарий 5: Получение агрегированной информации о мире из всех модулей
const details = worlds.getWorldDetails(world.id);
assert.equal(details.coordinates.length, 2);
assert.equal(details.mods.length, 1);
console.log("[PASS] Сценарий 5: Получение сводной карточки мира (2 точки координат, 1 мод).");

console.log("=== Все 5 интеграционных сценариев пройдены успешно! ===");
