import { describe, it, expect, beforeEach } from "vitest";
import { dbStorage } from "../src/services/StorageService.js";
import { AuthModule } from "../src/modules/authentication/AuthModule.js";
import { WorldModule } from "../src/modules/worlds/WorldModule.js";
import { CoordinateModule } from "../src/modules/coordinates/CoordinateModule.js";
import { ModPackModule } from "../src/modules/mods/ModPackModule.js";

describe("MineVault Core Modules", () => {
  let auth;
  let worlds;
  let coords;
  let mods;

  beforeEach(() => {
    dbStorage.init();
    auth = new AuthModule();
    worlds = new WorldModule(auth);
    coords = new CoordinateModule(auth);
    mods = new ModPackModule(auth);
  });

  it("registers, logs in, and isolates user worlds", () => {
    auth.registerUser({ username: "PlayerOne", email: "p1@example.com", password: "Pass1234" });
    const s1 = auth.loginUser("PlayerOne", "Pass1234");
    const w1 = worlds.createWorld(s1.token, {
      title: "Survival One",
      mode: "Singleplayer",
      mcVersion: "1.21.4",
      coreType: "Fabric",
      isPublic: false
    });
    expect(w1.ownerId).toBe(s1.userId);

    auth.registerUser({ username: "PlayerTwo", email: "p2@example.com", password: "Pass5678" });
    const s2 = auth.loginUser("PlayerTwo", "Pass5678");
    expect(() => worlds.updateWorld(s2.token, w1.id, { title: "Hijack" })).toThrow();
  });

  it("converts 1:8 Overworld and Nether coordinates and adds mods", () => {
    auth.registerUser({ username: "Builder", email: "b@example.com", password: "Pass1234" });
    const s = auth.loginUser("Builder", "Pass1234");
    const w = worlds.createWorld(s.token, {
      title: "Nether Hub",
      mode: "Singleplayer",
      mcVersion: "1.21.4",
      coreType: "Vanilla"
    });
    const added = coords.addCoordinate(s.token, w.id, {
      name: "Base",
      dimension: "Overworld",
      x: 800,
      y: 70,
      z: -1600,
      autoNetherPortal: true
    });
    expect(added.linkedPortal.dimension).toBe("The Nether");
    expect(added.linkedPortal.x).toBe(100);
    expect(added.linkedPortal.z).toBe(-200);

    const mod = mods.addModToWorld(s.token, w.id, { modName: "Sodium", modVersion: "0.6.5" });
    expect(mod.modName).toBe("Sodium");
  });
});
