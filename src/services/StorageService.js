import { StorageException } from "../errors/AppExceptions.js";

export class StorageService {
  constructor() {
    this.isConnected = false;
    this.users = [];
    this.sessions = new Map();
    this.worlds = [];
    this.coordinates = [];
    this.mods = [];
  }

  init() {
    this.users = [];
    this.sessions.clear();
    this.worlds = [];
    this.coordinates = [];
    this.mods = [];
    this.isConnected = true;
    return true;
  }

  ensureConnected() {
    if (!this.isConnected) {
      throw new StorageException("Хранилище данных временно недоступно.", { reason: "DB_DISCONNECTED" });
    }
  }

  getStats() {
    return {
      isConnected: this.isConnected,
      usersCount: this.users.length,
      activeSessions: this.sessions.size,
      worldsCount: this.worlds.length,
      coordinatesCount: this.coordinates.length,
      modsCount: this.mods.length
    };
  }
}

export const dbStorage = new StorageService();
