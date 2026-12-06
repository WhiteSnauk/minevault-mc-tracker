import { describe, it, expect, beforeEach } from "vitest";
import { dbStorage } from "../src/services/storageService.js";
import { AuthModule } from "../src/modules/authentication/AuthModule.js";
import { WorldModule } from "../src/modules/worlds/WorldModule.js";
import { CoordinateModule } from "../src/modules/coordinates/CoordinateModule.js";

describe("CoordinateModule", () => {
  let coords;

  beforeEach(() => {
    dbStorage.init();
    const auth = new AuthModule();
    coords = new CoordinateModule(auth);
  });

  it("конвертирует координаты Overworld <-> The Nether в пропорции 1:8", () => {
    expect(coords.convertNetherRatio(800, -1600, "Overworld")).toEqual({
      dimension: "The Nether",
      x: 100,
      z: -200
    });
  });
});