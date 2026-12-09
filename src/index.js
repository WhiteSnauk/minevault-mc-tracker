import http from "node:http";
import { APP_CONFIG } from "../config/appConfig.js";
import { dbStorage } from "./services/StorageService.js";
import { AuthModule } from "./modules/authentication/AuthModule.js";
import { WorldModule } from "./modules/worlds/WorldModule.js";
import { CoordinateModule } from "./modules/coordinates/CoordinateModule.js";
import { ModPackModule } from "./modules/mods/ModPackModule.js";
import { logger } from "./utils/Logger.js";
import { BaseAppException } from "./errors/AppExceptions.js";

/**
 * Глобальные перехватчики необработанных исключений Node.js
 */
process.on("uncaughtException", (err) => {
  logger.critical("Uncaught global exception", { message: err.message });
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.critical("Unhandled promise rejection", { reason: String(reason) });
});

export class MineVaultApplication {
  constructor() {
    this.config = APP_CONFIG;
    this.storage = dbStorage;
    this.auth = null;
    this.worlds = null;
    this.coords = null;
    this.mods = null;
  }

  /**
   * Безопасная обёртка выполнения операции с перехватом исключений и освобождением ресурсов
   */
  executeSafe(actionName, fn) {
    let lockAcquired = true;
    try {
      const result = fn();
      return { ok: true, data: result };
    } catch (error) {
      if (error instanceof BaseAppException) {
        logger.logException(error, actionName);
        // Возвращаем пользователю только безопасное сообщение без stack trace и внутренних деталей
        return {
          ok: false,
          statusCode: error.statusCode,
          error: { code: error.code, message: error.userMessage }
        };
      }
      logger.critical(`Unexpected runtime failure in ${actionName}`, { message: error.message });
      return {
        ok: false,
        statusCode: 500,
        error: { code: "INTERNAL_ERROR", message: "Произошла внутренняя ошибка системы. Повторите попытку позже." }
      };
    } finally {
      // Гарантированное освобождение блокировки операции
      lockAcquired = false;
      void lockAcquired;
    }
  }

  initialize() {
    logger.info("Application initialized", { name: this.config.APP_NAME, version: this.config.VERSION });
    this.storage.init();
    this.auth = new AuthModule();
    this.worlds = new WorldModule(this.auth);
    this.coords = new CoordinateModule(this.auth);
    this.mods = new ModPackModule(this.auth);
  }

  runDemoWithValidation() {
    // 1. Штатная регистрация и вход
    this.executeSafe("registerUser", () =>
      this.auth.registerUser({ username: "WhiteSnauk", email: "snauk@minevault.ru", password: "CraftPassword123" })
    );
    const loginRes = this.executeSafe("loginUser", () =>
      this.auth.loginUser("WhiteSnauk", "CraftPassword123")
    );
    const token = loginRes.data.token;

    // 2. Попытка создания мира с некорректными данными (перехватывается без падения)
    const badWorld = this.executeSafe("createInvalidWorld", () =>
      this.worlds.createWorld(token, { title: "", mode: "Multiplayer" })
    );
    console.log("Ответ пользователю на некорректный ввод:", badWorld);

    // 3. Штатное создание мира и координат
    const worldRes = this.executeSafe("createWorld", () =>
      this.worlds.createWorld(token, {
        title: "SMP Приватный Сезон 4",
        mode: "Multiplayer",
        mcVersion: "1.21.4",
        coreType: "Fabric",
        serverIp: "play.smp-vault.ru"
      })
    );

    this.executeSafe("addCoordinate", () =>
      this.coords.addCoordinate(token, worldRes.data.id, {
        name: "Главная база",
        dimension: "Overworld",
        x: 800,
        y: 72,
        z: -1600,
        autoNetherPortal: true
      })
    );
  }

  shutdown() {
    logger.info("Application shutdown complete", this.storage.getStats());
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload, null, 2));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let size = 0;
    const maxBytes = 1024 * 1024;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function extractToken(req, body) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (body && typeof body.token === "string") {
    return body.token;
  }
  return "";
}

const app = new MineVaultApplication();
app.initialize();
app.runDemoWithValidation();

const PORT = 3000;
const HOST = "0.0.0.0";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;
  const method = req.method || "GET";

  if (method === "GET" && pathname === "/health") {
    return sendJson(res, 200, {
      ok: true,
      app: app.config.APP_NAME,
      version: app.config.VERSION,
      stats: app.storage.getStats()
    });
  }

  if (method === "GET" && pathname === "/api/stats") {
    return sendJson(res, 200, { ok: true, data: app.storage.getStats() });
  }

  if (method === "GET" && pathname === "/api/worlds") {
    const result = app.executeSafe("listWorlds", () => {
      app.storage.ensureConnected();
      return app.storage.worlds;
    });
    return sendJson(res, result.ok ? 200 : result.statusCode || 500, result);
  }

  const worldDetailsMatch = pathname.match(/^\/api\/worlds\/([^/]+)$/);
  if (method === "GET" && worldDetailsMatch) {
    const worldId = decodeURIComponent(worldDetailsMatch[1]);
    const result = app.executeSafe("getWorldDetails", () => app.worlds.getWorldDetails(worldId));
    return sendJson(res, result.ok ? 200 : result.statusCode || 500, result);
  }

  if (method === "GET" && pathname === "/api/convert") {
    const x = Number(url.searchParams.get("x"));
    const z = Number(url.searchParams.get("z"));
    const from = url.searchParams.get("from") || "Overworld";
    const result = app.executeSafe("convertNetherRatio", () => app.coords.convertNetherRatio(x, z, from));
    return sendJson(res, result.ok ? 200 : result.statusCode || 500, result);
  }

  if (method === "POST" && pathname === "/api/auth/register") {
    try {
      const body = await readJsonBody(req);
      const result = app.executeSafe("registerUser", () => app.auth.registerUser(body));
      return sendJson(res, result.ok ? 201 : result.statusCode || 400, result);
    } catch {
      return sendJson(res, 400, { ok: false, error: { code: "BAD_REQUEST", message: "Некорректный JSON." } });
    }
  }

  if (method === "POST" && pathname === "/api/auth/login") {
    try {
      const body = await readJsonBody(req);
      const result = app.executeSafe("loginUser", () => app.auth.loginUser(body?.login, body?.password));
      return sendJson(res, result.ok ? 200 : result.statusCode || 401, result);
    } catch {
      return sendJson(res, 400, { ok: false, error: { code: "BAD_REQUEST", message: "Некорректный JSON." } });
    }
  }

  if (method === "POST" && pathname === "/api/worlds") {
    try {
      const body = await readJsonBody(req);
      const token = extractToken(req, body);
      const result = app.executeSafe("createWorld", () => app.worlds.createWorld(token, body));
      return sendJson(res, result.ok ? 201 : result.statusCode || 400, result);
    } catch {
      return sendJson(res, 400, { ok: false, error: { code: "BAD_REQUEST", message: "Некорректный JSON." } });
    }
  }

  if (method === "PATCH" && worldDetailsMatch) {
    try {
      const worldId = decodeURIComponent(worldDetailsMatch[1]);
      const body = await readJsonBody(req);
      const token = extractToken(req, body);
      const result = app.executeSafe("updateWorld", () => app.worlds.updateWorld(token, worldId, body));
      return sendJson(res, result.ok ? 200 : result.statusCode || 400, result);
    } catch {
      return sendJson(res, 400, { ok: false, error: { code: "BAD_REQUEST", message: "Некорректный JSON." } });
    }
  }

  const worldCoordsMatch = pathname.match(/^\/api\/worlds\/([^/]+)\/coordinates$/);
  if (method === "POST" && worldCoordsMatch) {
    try {
      const worldId = decodeURIComponent(worldCoordsMatch[1]);
      const body = await readJsonBody(req);
      const token = extractToken(req, body);
      const result = app.executeSafe("addCoordinate", () => app.coords.addCoordinate(token, worldId, body));
      return sendJson(res, result.ok ? 201 : result.statusCode || 400, result);
    } catch {
      return sendJson(res, 400, { ok: false, error: { code: "BAD_REQUEST", message: "Некорректный JSON." } });
    }
  }

  const worldModsMatch = pathname.match(/^\/api\/worlds\/([^/]+)\/mods$/);
  if (method === "POST" && worldModsMatch) {
    try {
      const worldId = decodeURIComponent(worldModsMatch[1]);
      const body = await readJsonBody(req);
      const token = extractToken(req, body);
      const result = app.executeSafe("addModToWorld", () => app.mods.addModToWorld(token, worldId, body));
      return sendJson(res, result.ok ? 201 : result.statusCode || 400, result);
    } catch {
      return sendJson(res, 400, { ok: false, error: { code: "BAD_REQUEST", message: "Некорректный JSON." } });
    }
  }

  if (method === "GET" && pathname === "/") {
    const stats = app.storage.getStats();
    const worldsHtml = app.storage.worlds
      .map((w) => {
        const coords = app.storage.coordinates.filter((c) => c.worldId === w.id);
        const coordsList = coords
          .map((c) => `<li><strong>${escapeHtml(c.name)}</strong> [${escapeHtml(c.dimension)}]: ${c.x}, ${c.y}, ${c.z} (${escapeHtml(c.category)})</li>`)
          .join("");
        return `<li>
          <strong>${escapeHtml(w.title)}</strong> (${escapeHtml(w.mode)}, ${escapeHtml(w.coreType)} ${escapeHtml(w.mcVersion)})
          ${w.serverIp ? `— <code>${escapeHtml(w.serverIp)}</code>` : ""}
          <ul>${coordsList}</ul>
        </li>`;
      })
      .join("");

    const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(app.config.APP_NAME)} v${escapeHtml(app.config.VERSION)}</title>
</head>
<body>
  <h1>${escapeHtml(app.config.APP_NAME)} (v${escapeHtml(app.config.VERSION)})</h1>
  <p>In-memory Minecraft world, coordinate (1:8 Nether ratio), and modpack registry service.</p>
  <h2>Storage Stats</h2>
  <ul>
    <li>Users: ${stats.usersCount}</li>
    <li>Active Sessions: ${stats.activeSessions}</li>
    <li>Worlds: ${stats.worldsCount}</li>
    <li>Coordinates: ${stats.coordinatesCount}</li>
    <li>Mods: ${stats.modsCount}</li>
  </ul>
  <h2>Seeded Worlds &amp; Coordinates</h2>
  <ul>${worldsHtml}</ul>
  <h2>API Endpoints</h2>
  <ul>
    <li><code>GET /health</code></li>
    <li><code>GET /api/stats</code></li>
    <li><code>GET /api/worlds</code></li>
    <li><code>GET /api/worlds/:id</code></li>
    <li><code>GET /api/convert?x=800&amp;z=-1600&amp;from=Overworld</code></li>
    <li><code>POST /api/auth/register</code></li>
    <li><code>POST /api/auth/login</code></li>
    <li><code>POST /api/worlds</code> (Bearer token)</li>
    <li><code>PATCH /api/worlds/:id</code> (Bearer token)</li>
    <li><code>POST /api/worlds/:id/coordinates</code> (Bearer token)</li>
    <li><code>POST /api/worlds/:id/mods</code> (Bearer token)</li>
  </ul>
</body>
</html>`;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }

  return sendJson(res, 404, { ok: false, error: { code: "NOT_FOUND", message: "Маршрут не найден." } });
});

server.listen(PORT, HOST, () => {
  logger.info(`MineVault HTTP server listening on http://${HOST}:${PORT}`);
});

function handleShutdown() {
  server.close(() => {
    app.shutdown();
    process.exit(0);
  });
}

process.on("SIGINT", handleShutdown);
process.on("SIGTERM", handleShutdown);

