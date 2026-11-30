/**
 * Единый сервис хранения данных MineVault (слой доступа к данным)
 */
export class StorageService {
  constructor() {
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
    return true;
  }

  getStats() {
    return {
      usersCount: this.users.length,
      activeSessions: this.sessions.size,
      worldsCount: this.worlds.length,
      coordinatesCount: this.coordinates.length,
      modsCount: this.mods.length
    };
  }
}

export const dbStorage = new StorageService();
