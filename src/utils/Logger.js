import fs from "node:fs";
import path from "node:path";
import { APP_CONFIG } from "../../config/appConfig.js";

const LEVELS = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"];

export class Logger {
  constructor(logFilePath = APP_CONFIG.LOG_FILE_PATH) {
    this.logFilePath = logFilePath;
    const dir = path.dirname(this.logFilePath);
    if (dir && dir !== ".") {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  _formatTimestamp(date = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
           `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  _sanitizeMessage(message) {
    if (typeof message !== "string") return String(message);
    return message
      .replace(/(password\s*[:=]\s*)([^\s,;]+)/gi, "$1***")
      .replace(/(mv_jwt_[a-zA-Z0-9_-]+)/g, "mv_jwt_***REDACTED***")
      .replace(/(token\s*[:=]\s*)([^\s,;]+)/gi, "$1***");
  }

  log(level, message, meta = null) {
    const upperLevel = LEVELS.includes(level) ? level : "INFO";
    const ts = this._formatTimestamp();
    const safeMsg = this._sanitizeMessage(message);
    const metaPart = meta ? ` | ${this._sanitizeMessage(JSON.stringify(meta))}` : "";
    const line = `${ts} ${upperLevel} ${safeMsg}${metaPart}`;

    if (upperLevel === "ERROR" || upperLevel === "CRITICAL") {
      console.error(line);
    } else if (upperLevel === "WARNING") {
      console.warn(line);
    } else {
      console.log(line);
    }

    try {
      fs.appendFileSync(this.logFilePath, `${line}
`, "utf8");
    } catch (err) {
      console.error(`${ts} CRITICAL Failed to write log file: ${err.message}`);
    }
    return line;
  }

  debug(msg, meta) { return this.log("DEBUG", msg, meta); }
  info(msg, meta) { return this.log("INFO", msg, meta); }
  warn(msg, meta) { return this.log("WARNING", msg, meta); }
  error(msg, meta) { return this.log("ERROR", msg, meta); }
  critical(msg, meta) { return this.log("CRITICAL", msg, meta); }

  logException(err, context = "") {
    const code = err.code || "UNHANDLED_EXCEPTION";
    const level = err.statusCode && err.statusCode < 500 ? "WARNING" : "ERROR";
    this.log(level, `[${code}] ${context ? context + ": " : ""}${err.message}`, {
      exceptionClass: err.name,
      internalDetails: err.internalDetails || null
    });
  }
}

export const logger = new Logger();
