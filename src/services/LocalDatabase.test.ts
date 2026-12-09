import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { LOCAL_PROFILE_ID, LocalDatabase, createEmptySnapshot } from "./LocalDatabase";

test("LocalDatabase initializes empty profile and persists database plus settings file", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "minevault-db-"));
  const dbFile = path.join(tmpDir, "minevault.db.json");
  const settingsFile = path.join(tmpDir, "profile-settings.json");

  try {
    const db = new LocalDatabase(dbFile);
    const initial = db.load();
    assert.equal(initial.localProfile.username, "");
    assert.equal(initial.localProfile.motto, "");
    assert.equal(initial.localProfile.avatarId, "empty");
    assert.equal(initial.worlds.length, 0);
    assert.ok(fs.existsSync(dbFile));
    assert.ok(fs.existsSync(settingsFile));

    const next = createEmptySnapshot();
    next.localProfile.username = "AlexBuilder";
    next.localProfile.motto = "Копаю глубже";
    next.localProfile.avatarId = "knight";
    next.worlds.push({
      id: "w1",
      ownerId: LOCAL_PROFILE_ID,
      ownerName: "AlexBuilder",
      title: "Мой Выживальщик",
      mode: "Singleplayer",
      mcVersion: "1.21.4",
      coreType: "Fabric",
      seed: "123456",
      serverIp: null,
      isPublic: false,
      createdAt: "2026-12-09T00:00:00.000Z"
    });
    db.save(next);

    const db2 = new LocalDatabase(dbFile);
    const loaded = db2.load();
    assert.equal(loaded.localProfile.username, "AlexBuilder");
    assert.equal(loaded.localProfile.avatarId, "knight");
    assert.equal(loaded.worlds.length, 1);
    assert.equal(loaded.worlds[0].title, "Мой Выживальщик");

    const parsedSettings = JSON.parse(fs.readFileSync(settingsFile, "utf8"));
    assert.equal(parsedSettings.username, "AlexBuilder");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
