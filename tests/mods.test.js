import { describe, it, expect, beforeEach } from "vitest";
import { dbStorage } from "../src/services/StorageService.js";
import { AuthModule } from "../src/modules/authentication/AuthModule.js";
import { WorldModule } from "../src/modules/worlds/WorldModule.js";
import { ModPackModule } from "../src/modules/mods/ModPackModule.js";
import { AuthorizationException, NotFoundException, ValidationException } from "../src/errors/AppExceptions.js";

describe("ModPackModule", () => {
  let auth, worlds, mods, ownerToken, world;

  beforeEach(() => {
    dbStorage.init();
    auth = new AuthModule();
    worlds = new WorldModule(auth);
    mods = new ModPackModule(auth);

    auth.registerUser({ username: "WhiteSnauk", email: "snauk@minevault.ru", password: "CraftPassword123" });
    ownerToken = auth.loginUser("WhiteSnauk", "CraftPassword123").token;
    world = worlds.createWorld(ownerToken, {
      title: "Fabric Сборка 1.21.4",
      mode: "Singleplayer",
      coreType: "Fabric"
    });
  });

  it("добавляет модификацию в карточку мира владельца", () => {
    const mod = mods.addModToWorld(ownerToken, world.id, {
      modName: "Sodium",
      modVersion: "0.6.0",
      side: "Client"
    });
    expect(mod.modName).toBe("Sodium");
    expect(mod.modVersion).toBe("0.6.0");
    expect(mod.side).toBe("Client");
    expect(dbStorage.mods).toHaveLength(1);
  });

  it("отклоняет добавление мода при отсутствии мира, чужих правах или некорректных данных", () => {
    expect(() =>
      mods.addModToWorld(ownerToken, "non-existent-id", { modName: "Iris", modVersion: "1.8.0" })
    ).toThrow(NotFoundException);

    expect(() =>
      mods.addModToWorld(ownerToken, world.id, { modName: "", modVersion: "1.8.0" })
    ).toThrow(ValidationException);

    auth.registerUser({ username: "Guest", email: "guest@minevault.ru", password: "GuestPassword1" });
    const guestToken = auth.loginUser("Guest", "GuestPassword1").token;
    expect(() =>
      mods.addModToWorld(guestToken, world.id, { modName: "Iris", modVersion: "1.8.0" })
    ).toThrow(AuthorizationException);
  });
});