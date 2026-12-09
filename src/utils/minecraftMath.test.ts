import test from "node:test";
import assert from "node:assert/strict";
import {
  convertNetherCoordinates,
  calculateDistance2D,
  calculateDistance3D,
  calculateLevelProgress,
  formatWorldExportTxt,
  parseWorldImportJson
} from "./minecraftMath";

test("convertNetherCoordinates converts 1:8 between Overworld and The Nether", () => {
  assert.deepEqual(convertNetherCoordinates(800, -1600, "Overworld"), {
    dimension: "The Nether",
    x: 100,
    z: -200
  });
  assert.deepEqual(convertNetherCoordinates(100, -200, "The Nether"), {
    dimension: "Overworld",
    x: 800,
    z: -1600
  });
  assert.throws(() => convertNetherCoordinates(0, 0, "The End"));
});

test("calculateDistance2D and calculateDistance3D compute exact block distances", () => {
  assert.equal(calculateDistance2D(0, 0, 30, 40), 50);
  assert.equal(calculateDistance3D(0, 64, 0, 3, 68, 0), 5);
});

test("calculateLevelProgress derives level 1 for 0 XP and higher levels accurately", () => {
  const emptyLvl = calculateLevelProgress(0);
  assert.equal(emptyLvl.level, 1);
  assert.equal(emptyLvl.currentLevelXp, 0);
  assert.equal(emptyLvl.progressPercent, 0);

  const lvl = calculateLevelProgress(13920);
  assert.equal(lvl.level, 12);
  assert.equal(lvl.currentLevelXp, 720);
  assert.equal(lvl.nextLevelXp, 1200);
  assert.equal(lvl.progressPercent, 60);
});

test("formatWorldExportTxt and parseWorldImportJson round-trip safely", () => {
  const sample = {
    title: "Мой Мир",
    mode: "Singleplayer",
    mcVersion: "1.21.4",
    coreType: "Fabric",
    seed: "44229911",
    coordinates: [{ name: "База", dimension: "Overworld", x: 100, y: 72, z: -200, category: "База" }],
    notes: [{ title: "Ферма железа", content: "Построить в спавн-чанках", done: false }],
    mods: [{ modName: "Sodium", modVersion: "0.6.5", side: "Client" }],
    players: [{ nickname: "Alex", role: "Владелец" }]
  };
  const txt = formatWorldExportTxt(sample);
  assert.ok(txt.includes("MINEVAULT: Мой Мир"));
  assert.ok(txt.includes("База [Overworld] -> X: 100, Y: 72, Z: -200"));
  assert.ok(txt.includes("Sodium v0.6.5"));
  assert.ok(!txt.includes("Переменные"));

  const parsed = parseWorldImportJson(JSON.stringify(sample));
  assert.equal(parsed.title, "Мой Мир");
  assert.equal(parsed.coordinates.length, 1);
  assert.throws(() => parseWorldImportJson("{invalid"));
});
