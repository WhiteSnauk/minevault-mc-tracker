import assert from "node:assert/strict";
import { dbStorage } from "../src/services/StorageService.js";
import { AuthModule } from "../src/modules/authentication/AuthModule.js";
import { WorldModule } from "../src/modules/worlds/WorldModule.js";
import { CoordinateModule } from "../src/modules/coordinates/CoordinateModule.js";
import {
  ValidationException,
  AuthenticationException,
  AuthorizationException,
  NotFoundException,
  BusinessRuleException,
  StorageException
} from "../src/errors/AppExceptions.js";

console.log("=== Тестирование обработки исключительных ситуаций и валидации (День 7) ===");

dbStorage.init();
const auth = new AuthModule();
const worlds = new WorldModule(auth);
const coords = new CoordinateModule(auth);

const owner = auth.registerUser({ username: "WhiteSnauk", email: "snauk@minevault.ru", password: "CraftPassword123" });
const ownerSession = auth.loginUser("WhiteSnauk", "CraftPassword123");

const guest = auth.registerUser({ username: "AlexPlayer", email: "alex@minevault.ru", password: "GuestPassword9" });
const guestSession = auth.loginUser("AlexPlayer", "GuestPassword9");

const world = worlds.createWorld(ownerSession.token, {
  title: "SMP Сезон 4",
  mode: "Multiplayer",
  serverIp: "play.smp-vault.ru"
});

// Сценарий 1: Передача пустых данных -> ValidationException
assert.throws(
  () => auth.registerUser({ username: "   ", email: "test@mc.ru", password: "Password1" }),
  ValidationException
);
console.log("[PASS] Сценарий 1: Пустые данные отклонены (ValidationException).");

// Сценарий 2: Передача данных неправильного типа -> ValidationException
assert.throws(
  () => coords.addCoordinate(ownerSession.token, world.id, { name: "База", dimension: "Overworld", x: "800", y: 64, z: 100 }),
  ValidationException
);
console.log("[PASS] Сценарий 2: Неправильный тип данных отклонён (ValidationException).");

// Сценарий 3: Значение за допустимыми пределами (высота Y = 500 > 320) -> ValidationException
assert.throws(
  () => coords.addCoordinate(ownerSession.token, world.id, { name: "Небо", dimension: "Overworld", x: 0, y: 500, z: 0 }),
  ValidationException
);
console.log("[PASS] Сценарий 3: Выход за допустимый диапазон [-64; 320] отклонён (ValidationException).");

// Сценарий 4: Некорректный формат Email и IP-адреса -> ValidationException
assert.throws(
  () => auth.registerUser({ username: "NewUser", email: "invalid-email-format", password: "Password1" }),
  ValidationException
);
console.log("[PASS] Сценарий 4: Некорректный формат данных отклонён (ValidationException).");

// Сценарий 5: Обращение к отсутствующему объекту -> NotFoundException
assert.throws(
  () => worlds.getWorldDetails("non-existent-world-uuid"),
  NotFoundException
);
console.log("[PASS] Сценарий 5: Обращение к несуществующему миру вызвало NotFoundException.");

// Сценарий 6: Попытка выполнения операции без прав владельца -> AuthorizationException
assert.throws(
  () => worlds.updateWorld(guestSession.token, world.id, { title: "Чужой мир" }),
  AuthorizationException
);
console.log("[PASS] Сценарий 6: Попытка изменения чужого мира заблокирована (AuthorizationException).");

// Сценарий 7: Нарушение бизнес-правила (конвертация 1:8 для The End) -> BusinessRuleException
assert.throws(
  () => coords.convertNetherRatio(100, 200, "The End"),
  BusinessRuleException
);
console.log("[PASS] Сценарий 7: Нарушение бизнес-правила (портал 1:8 в The End) вызвало BusinessRuleException.");

// Сценарий 8: Искусственно вызванный сбой хранилища / невалидная сессия -> StorageException / AuthenticationException
dbStorage.isConnected = false;
assert.throws(() => worlds.getWorldDetails(world.id), StorageException);
dbStorage.isConnected = true;
assert.throws(() => auth.validateSession("fake_token"), AuthenticationException);
console.log("[PASS] Сценарий 8: Искусственный сбой БД (StorageException) и неверный токен (AuthenticationException) обработаны.");

console.log("=== Все 8 сценариев проверки исключений и валидации пройдены успешно! ===");
