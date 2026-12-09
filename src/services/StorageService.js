class StorageService {
  constructor() {
    this.connected = false;
    this.users = [];
    this.sessions = new Map();
    this.worlds = [];
    this.coordinates = [];
    this.mods = [];
  }

  init() {
    this.connected = true;
    this.users = [];
    this.sessions = new Map();
    this.worlds = [];
    this.coordinates = [];
    this.mods = [];
  }

  ensureConnected() {
    if (!this.connected) {
      this.init();
    }
  }

  getStats() {
    return {
      users: this.users.length,
      worlds: this.worlds.length,
      coordinates: this.coordinates.length,
      mods: this.mods.length
    };
  }
}

export const dbStorage = new StorageService();
