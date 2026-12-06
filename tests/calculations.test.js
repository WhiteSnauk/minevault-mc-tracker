import { describe, it, expect, beforeEach } from "vitest";
import { dbStorage } from "../src/services/storageService.js";
import { AuthModule } from "../src/modules/authentication/AuthModule.js";
import { WorldModule } from "../src/modules/worlds/WorldModule.js";
import { CoordinateModule } from "../src/modules/coordinates/CoordinateModule.js";
import { BusinessRuleException, AuthorizationException } from "../src/errors/AppExceptions.js";

describe("CoordinateModule & WorldModule", () => {
  let auth, worlds, coords, ownerToken, world;

  beforeEach(() => {
    dbStorage.init();
    auth = new AuthModule();
    worlds = new WorldModule(auth);
    coords = new CoordinateModule(auth);

    auth.registerUser({ username: "WhiteSnauk", email: "snauk@minevault.ru", password: "CraftPassword123" });
    ownerToken = auth.loginUser("WhiteSnauk", "CraftPassword123").token;
    world = worlds.createWorld(ownerToken, {
      title: "SMP Сезон 4",
      mode: "Multiplayer",
      serverIp: "play.smp-vault.ru"
    });
  });

  it("конвертирует координаты между Overworld и The Nether в пропорции 1:8", () => {
    expect(coords.convertNetherRatio(800, -1600, "Overworld")).toEqual({
      dimension: "The Nether",
      x: 100,
      z: -200
    });
    expect(coords.convertNetherRatio(100, -200, "The Nether")).toEqual({
      dimension: "Overworld",
      x: 800,
      z: -1600
    });
  });

  it("сохраняет точку и автоматически создаёт портал 1:8 при autoNetherPortal = true", () => {
    const res = coords.addCoordinate(ownerToken, world.id, {
      name: "Крепость",
      dimension: "Overworld",
      x: 400,
      y: 68,
      z: -800,
      autoNetherPortal: true
    });
    expect(res.mainPoint.name).toBe("Крепость");
    expect(res.linkedPortal).toMatchObject({ dimension: "The Nether", x: 50, y: 68, z: -100 });
  });

  it("запрещает переименование мира в дублирующееся название и блокирует чужой доступ", () => {
    worlds.createWorld(ownerToken, { title: "Резервный мир", mode: "Singleplayer" });
    expect(() => worlds.updateWorld(ownerToken, world.id, { title: "Резервный мир" })).toThrow(BusinessRuleException);

    auth.registerUser({ username: "Guest", email: "guest@minevault.ru", password: "GuestPassword1" });
    const guestToken = auth.loginUser("Guest", "GuestPassword1").token;
    expect(() => worlds.updateWorld(guestToken, world.id, { title: "Чужой мир" })).toThrow(AuthorizationException);
  });
});
