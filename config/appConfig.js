export const APP_CONFIG = {
  APP_NAME: "MineVault",
  VERSION: "0.7.0",
  NETHER_RATIO: 8,
  MIN_PASSWORD_LENGTH: 6,
  MAX_PASSWORD_LENGTH: 64,
  MIN_COORD: -30000000,
  MAX_COORD: 30000000,
  MIN_Y: -64,
  MAX_Y: 320,
  SUPPORTED_DIMENSIONS: ["Overworld", "The Nether", "The End"],
  SUPPORTED_LOADERS: ["Vanilla", "Fabric", "Forge", "NeoForge", "Paper", "Purpur"],
  LOG_FILE_PATH: "logs/application.log",
  DEFAULT_THEME: {
    backgroundUrl: "/assets/panoramas/cherry_grove_night.png",
    musicTrack: "C418 - Subwoofer Lullaby (Ambient)",
    volume: 0.5
  }
};
