import crypto from "node:crypto";
import path from "node:path";
import express from "express";
import { createServer as createViteServer } from "vite";
import { dbStorage } from "./src/services/StorageService.js";
import {
  LOCAL_PROFILE_ID,
  LocalDatabase,
  createEmptyLocalProfile,
  type LocalDbSnapshot,
  type LocalProfileData
} from "./src/services/LocalDatabase.js";
import { AuthModule } from "./src/modules/authentication/AuthModule.js";
import { WorldModule } from "./src/modules/worlds/WorldModule.js";
import { CoordinateModule } from "./src/modules/coordinates/CoordinateModule.js";
import { ModPackModule } from "./src/modules/mods/ModPackModule.js";
import { DataValidator } from "./src/validators/DataValidator.js";
import { BaseAppException, NotFoundException } from "./src/errors/AppExceptions.js";
import { logger } from "./src/utils/Logger.js";
import { parseWorldImportJson } from "./src/utils/minecraftMath.js";

const LOCAL_SESSION_TOKEN = "minevault-local-session";

interface ExtendedStore {
  localProfile: LocalProfileData;
  notes: Array<{
    id: string;
    worldId: string;
    title: string;
    content: string;
    priority: "Обычная" | "Важная" | "Идея";
    done: boolean;
    createdAt: string;
  }>;
  players: Array<{
    id: string;
    worldId: string;
    nickname: string;
    role: string;
    discord: string;
  }>;
  notifications: Array<{
    id: string;
    userId?: string;
    title: string;
    time: string;
    read: boolean;
  }>;
}

const localDb = new LocalDatabase(
  process.env.MINEVAULT_DB_PATH ? path.resolve(process.env.MINEVAULT_DB_PATH) : undefined
);

dbStorage.init();
const authModule = new AuthModule();
const worldModule = new WorldModule(authModule);
const coordModule = new CoordinateModule(authModule);
const modModule = new ModPackModule(authModule);

const extStore: ExtendedStore = {
  localProfile: createEmptyLocalProfile(),
  notes: [],
  players: [],
  notifications: []
};

function syncLocalAuthContext() {
  const displayName = extStore.localProfile.username.trim() || "Локальный профиль";
  dbStorage.users = [
    {
      id: LOCAL_PROFILE_ID,
      username: displayName,
      email: "local@pc",
      passwordHash: "local",
      role: "Player"
    }
  ];
  dbStorage.sessions = new Map([
    [
      LOCAL_SESSION_TOKEN,
      {
        token: LOCAL_SESSION_TOKEN,
        userId: LOCAL_PROFILE_ID,
        username: displayName,
        role: "Player",
        createdAt: new Date().toISOString()
      }
    ]
  ]);
}

function hydrateFromLocalDb() {
  const snap = localDb.load();
  extStore.localProfile = snap.localProfile;
  dbStorage.worlds = (snap.worlds || []).map((w) => ({
    ...w,
    ownerId: LOCAL_PROFILE_ID,
    isPublic: false
  }));
  dbStorage.coordinates = snap.coordinates || [];
  dbStorage.mods = snap.mods || [];
  extStore.notes = snap.notes || [];
  extStore.players = (snap.players || []).map((p) => ({
    id: p.id,
    worldId: p.worldId,
    nickname: p.nickname,
    role: p.role,
    discord: p.discord || ""
  }));
  extStore.notifications = snap.notifications || [];
  syncLocalAuthContext();
}

function persistDb() {
  const snapshot: LocalDbSnapshot = {
    version: 2,
    localProfile: extStore.localProfile,
    worlds: dbStorage.worlds,
    coordinates: dbStorage.coordinates,
    mods: dbStorage.mods,
    notes: extStore.notes,
    players: extStore.players,
    notifications: extStore.notifications
  };
  localDb.save(snapshot);
}

hydrateFromLocalDb();

const newsItems = [
  {
    id: "news-1",
    date: "09.12.2026",
    title: "Автономный локальный профиль",
    summary:
      "Вход и регистрация больше не нужны: профиль запускается сразу, полностью настраивается и хранится в папке с программой.",
    icon: "grass" as const
  },
  {
    id: "news-2",
    date: "08.12.2026",
    title: "Локальная база данных и аватары",
    summary:
      "Все ваши миры, точки, заметки и настройки сохраняются локально на ПК в data/minevault.db.json и data/profile-settings.json.",
    icon: "chest" as const
  },
  {
    id: "news-3",
    date: "20.11.2026",
    title: "Авторасчёт Незер-порталов 1:8",
    summary: "Отмечайте галочку при добавлении точки в Overworld, чтобы парный портал создавался сам.",
    icon: "portal" as const
  }
];

function awardXp(amount: number) {
  extStore.localProfile.xp += amount;
}

function requireLocalWorld(worldId: string) {
  const world = dbStorage.worlds.find((w) => w.id === worldId && w.ownerId === LOCAL_PROFILE_ID);
  if (!world) {
    throw new NotFoundException("Мир");
  }
  return world;
}

function buildBootstrap() {
  return {
    dbPath: localDb.getFilePath(),
    settingsPath: localDb.getSettingsFilePath(),
    user: extStore.localProfile,
    worlds: dbStorage.worlds,
    coordinates: dbStorage.coordinates,
    notes: extStore.notes,
    mods: dbStorage.mods,
    players: extStore.players,
    news: newsItems,
    notifications: extStore.notifications
  };
}

function handleApiError(res: express.Response, err: unknown) {
  if (err instanceof BaseAppException) {
    return res.status(err.statusCode).json({
      ok: false,
      error: { code: err.code, message: err.userMessage }
    });
  }
  const message = err instanceof Error ? err.message : "Внутренняя ошибка сервера.";
  return res.status(400).json({
    ok: false,
    error: { code: "BAD_REQUEST", message }
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      dbPath: localDb.getFilePath(),
      settingsPath: localDb.getSettingsFilePath(),
      stats: dbStorage.getStats()
    });
  });

  app.get("/api/bootstrap", (_req, res) => {
    try {
      res.json({ ok: true, data: buildBootstrap() });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.patch("/api/profile", (req, res) => {
    try {
      if (typeof req.body?.username === "string") {
        const trimmed = req.body.username.trim().slice(0, 50);
        extStore.localProfile.username = trimmed;
        const ownerDisplay = trimmed || "Локальный профиль";
        for (const w of dbStorage.worlds) {
          w.ownerName = ownerDisplay;
        }
        syncLocalAuthContext();
      }
      if (typeof req.body?.motto === "string") {
        extStore.localProfile.motto = req.body.motto.trim().slice(0, 120);
      }
      if (typeof req.body?.avatarId === "string" && req.body.avatarId.trim()) {
        extStore.localProfile.avatarId = req.body.avatarId.trim().slice(0, 40);
      }
      if (typeof req.body?.avatarFrame === "string" && req.body.avatarFrame.trim()) {
        extStore.localProfile.avatarFrame = req.body.avatarFrame.trim().slice(0, 40);
      }
      if (req.body?.customAvatarDataUrl === null || req.body?.customAvatarDataUrl === "") {
        extStore.localProfile.customAvatarDataUrl = undefined;
      } else if (typeof req.body?.customAvatarDataUrl === "string") {
        const rawUrl = req.body.customAvatarDataUrl.trim();
        if (!rawUrl.startsWith("data:image/")) {
          throw new Error("Некорректный формат изображения для аватара.");
        }
        if (rawUrl.length > 420_000) {
          throw new Error("Изображение слишком велико. Выберите файл меньшего размера.");
        }
        extStore.localProfile.customAvatarDataUrl = rawUrl;
      }
      if (req.body?.themeSettings && typeof req.body.themeSettings === "object") {
        extStore.localProfile.themeSettings = {
          ...extStore.localProfile.themeSettings,
          ...req.body.themeSettings
        };
      }
      persistDb();
      res.json({ ok: true, data: extStore.localProfile });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post("/api/profile/reset", (_req, res) => {
    const currentXp = extStore.localProfile.xp;
    extStore.localProfile = {
      ...createEmptyLocalProfile(),
      xp: currentXp
    };
    for (const w of dbStorage.worlds) {
      w.ownerName = "Локальный профиль";
    }
    syncLocalAuthContext();
    persistDb();
    res.json({ ok: true, data: extStore.localProfile });
  });

  app.post("/api/notifications/read-all", (_req, res) => {
    for (const n of extStore.notifications) {
      n.read = true;
    }
    persistDb();
    res.json({ ok: true, data: extStore.notifications });
  });

  app.post("/api/worlds", (req, res) => {
    try {
      const world = worldModule.createWorld(LOCAL_SESSION_TOKEN, {
        ...req.body,
        mode: "Singleplayer",
        serverIp: undefined,
        isPublic: false
      });
      awardXp(150);
      persistDb();
      res.status(201).json({ ok: true, data: world, user: extStore.localProfile });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.patch("/api/worlds/:id", (req, res) => {
    try {
      const updated = worldModule.updateWorld(LOCAL_SESSION_TOKEN, req.params.id, {
        title: req.body?.title,
        isPublic: false
      });
      persistDb();
      res.json({ ok: true, data: updated });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.delete("/api/worlds/:id", (req, res) => {
    try {
      requireLocalWorld(req.params.id);
      const idx = dbStorage.worlds.findIndex((w) => w.id === req.params.id);
      if (idx >= 0) dbStorage.worlds.splice(idx, 1);
      dbStorage.coordinates = dbStorage.coordinates.filter((c) => c.worldId !== req.params.id);
      dbStorage.mods = dbStorage.mods.filter((m) => m.worldId !== req.params.id);
      extStore.notes = extStore.notes.filter((n) => n.worldId !== req.params.id);
      extStore.players = extStore.players.filter((p) => p.worldId !== req.params.id);
      persistDb();
      res.json({ ok: true });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post("/api/worlds/import", (req, res) => {
    try {
      const parsed = parseWorldImportJson(String(req.body?.rawJson || ""));
      const world = worldModule.createWorld(LOCAL_SESSION_TOKEN, {
        title: parsed.title,
        mode: "Singleplayer",
        mcVersion: parsed.mcVersion,
        coreType: parsed.coreType,
        seed: parsed.seed,
        isPublic: false
      });

      const createdCoords = [];
      for (const c of parsed.coordinates) {
        const resCoord = coordModule.addCoordinate(LOCAL_SESSION_TOKEN, world.id, {
          name: c.name,
          dimension: c.dimension,
          x: Number(c.x),
          y: Number(c.y),
          z: Number(c.z),
          category: c.category
        });
        createdCoords.push(resCoord.mainPoint);
      }

      const createdMods = [];
      for (const m of parsed.mods || []) {
        createdMods.push(modModule.addModToWorld(LOCAL_SESSION_TOKEN, world.id, m));
      }

      const createdNotes = (parsed.notes || []).map((n) => {
        const item = {
          id: crypto.randomUUID(),
          worldId: world.id,
          title: String(n.title || "Заметка").slice(0, 80),
          content: String(n.content || ""),
          priority: (n.priority === "Важная" || n.priority === "Идея" ? n.priority : "Обычная") as
            | "Обычная"
            | "Важная"
            | "Идея",
          done: Boolean(n.done),
          createdAt: new Date().toLocaleDateString("ru-RU")
        };
        extStore.notes.push(item);
        return item;
      });

      const createdPlayers = (parsed.players || []).map((p) => {
        const item = {
          id: crypto.randomUUID(),
          worldId: world.id,
          nickname: String(p.nickname || "Player").slice(0, 40),
          role: String(p.role || "Участник").slice(0, 40),
          discord: String(p.discord || "")
        };
        extStore.players.push(item);
        return item;
      });

      awardXp(200);
      persistDb();
      res.status(201).json({
        ok: true,
        data: {
          world,
          coordinates: createdCoords,
          mods: createdMods,
          notes: createdNotes,
          players: createdPlayers
        },
        user: extStore.localProfile
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.get("/api/convert", (req, res) => {
    try {
      const x = Number(req.query.x);
      const z = Number(req.query.z);
      const from = String(req.query.from || "Overworld");
      const result = coordModule.convertNetherRatio(x, z, from);
      res.json({ ok: true, data: result });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post("/api/worlds/:id/coordinates", (req, res) => {
    try {
      const result = coordModule.addCoordinate(LOCAL_SESSION_TOKEN, req.params.id, req.body);
      awardXp(result.linkedPortal ? 90 : 50);
      persistDb();
      res.status(201).json({ ok: true, data: result, user: extStore.localProfile });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.delete("/api/coordinates/:id", (req, res) => {
    try {
      const coord = dbStorage.coordinates.find((c) => c.id === req.params.id);
      if (!coord) throw new NotFoundException("Координата");
      requireLocalWorld(coord.worldId);
      dbStorage.coordinates = dbStorage.coordinates.filter((c) => c.id !== req.params.id);
      persistDb();
      res.json({ ok: true });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post("/api/worlds/:id/notes", (req, res) => {
    try {
      requireLocalWorld(req.params.id);
      const title = DataValidator.requireString(req.body?.title, "Заголовок заметки", 2, 80);
      const content = DataValidator.requireString(req.body?.content, "Текст заметки", 1, 800);
      const priority =
        req.body?.priority === "Важная" || req.body?.priority === "Идея" ? req.body.priority : "Обычная";
      const note = {
        id: crypto.randomUUID(),
        worldId: req.params.id,
        title,
        content,
        priority,
        done: false,
        createdAt: new Date().toLocaleDateString("ru-RU")
      };
      extStore.notes.unshift(note);
      awardXp(40);
      persistDb();
      res.status(201).json({ ok: true, data: note, user: extStore.localProfile });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.patch("/api/notes/:id", (req, res) => {
    try {
      const note = extStore.notes.find((n) => n.id === req.params.id);
      if (!note) throw new NotFoundException("Заметка");
      requireLocalWorld(note.worldId);
      if (typeof req.body?.done === "boolean") {
        note.done = req.body.done;
      }
      persistDb();
      res.json({ ok: true, data: note });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.delete("/api/notes/:id", (req, res) => {
    try {
      const note = extStore.notes.find((n) => n.id === req.params.id);
      if (!note) throw new NotFoundException("Заметка");
      requireLocalWorld(note.worldId);
      extStore.notes = extStore.notes.filter((n) => n.id !== req.params.id);
      persistDb();
      res.json({ ok: true });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post("/api/worlds/:id/mods", (req, res) => {
    try {
      const modItem = modModule.addModToWorld(LOCAL_SESSION_TOKEN, req.params.id, req.body);
      awardXp(35);
      persistDb();
      res.status(201).json({ ok: true, data: modItem, user: extStore.localProfile });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.delete("/api/mods/:id", (req, res) => {
    try {
      const item = dbStorage.mods.find((m) => m.id === req.params.id);
      if (!item) throw new NotFoundException("Модификация");
      requireLocalWorld(item.worldId);
      dbStorage.mods = dbStorage.mods.filter((m) => m.id !== req.params.id);
      persistDb();
      res.json({ ok: true });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post("/api/worlds/:id/players", (req, res) => {
    try {
      requireLocalWorld(req.params.id);
      const nickname = DataValidator.requireString(req.body?.nickname, "Никнейм игрока", 2, 32);
      const role = DataValidator.requireString(req.body?.role || "Участник", "Роль игрока", 2, 40);
      const discord = typeof req.body?.discord === "string" ? req.body.discord.trim().slice(0, 50) : "";
      const player = {
        id: crypto.randomUUID(),
        worldId: req.params.id,
        nickname,
        role,
        discord
      };
      extStore.players.push(player);
      awardXp(40);
      persistDb();
      res.status(201).json({ ok: true, data: player, user: extStore.localProfile });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.delete("/api/players/:id", (req, res) => {
    try {
      const item = extStore.players.find((p) => p.id === req.params.id);
      if (!item) throw new NotFoundException("Игрок");
      requireLocalWorld(item.worldId);
      extStore.players = extStore.players.filter((p) => p.id !== req.params.id);
      persistDb();
      res.json({ ok: true });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  const isProd = process.env.NODE_ENV === "production" || process.argv.includes("--prod");
  if (isProd) {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    logger.info(`MineVault server listening on http://localhost:${PORT}`);
    logger.info(`Local PC database file: ${localDb.getFilePath()}`);
    logger.info(`Local PC settings file: ${localDb.getSettingsFilePath()}`);
  });
}

startServer();
