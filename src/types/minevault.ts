export type NavSection =
  | "home"
  | "worlds"
  | "coordinates"
  | "notes"
  | "mods"
  | "profile"
  | "export";

export type Dimension = "Overworld" | "The Nether" | "The End";

export interface UserProfile {
  id: string;
  username: string;
  xp: number;
  motto: string;
  avatarId: string;
  avatarFrame: string;
  customAvatarDataUrl?: string;
  themeSettings: {
    panoramaId: string;
    musicTrackIndex: number;
    volume: number;
    particlesEnabled: boolean;
  };
}

export interface WorldCard {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  mode: "Singleplayer" | "Multiplayer";
  mcVersion: string;
  coreType: string;
  seed: string;
  serverIp: string | null;
  isPublic: boolean;
  createdAt: string;
}

export interface CoordinatePoint {
  id: string;
  worldId: string;
  name: string;
  dimension: Dimension;
  x: number;
  y: number;
  z: number;
  category: string;
}

export interface WorldNote {
  id: string;
  worldId: string;
  title: string;
  content: string;
  priority: "Обычная" | "Важная" | "Идея";
  done: boolean;
  createdAt: string;
}

export interface WorldMod {
  id: string;
  worldId: string;
  modName: string;
  modVersion: string;
  side: string;
}

export interface WorldPlayer {
  id: string;
  worldId: string;
  nickname: string;
  role: string;
  discord: string;
}

export interface NewsItem {
  id: string;
  date: string;
  title: string;
  summary: string;
  icon: "grass" | "chest" | "portal";
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  time: string;
  read: boolean;
}

export interface BootstrapPayload {
  dbPath?: string;
  settingsPath?: string;
  user: UserProfile;
  worlds: WorldCard[];
  coordinates: CoordinatePoint[];
  notes: WorldNote[];
  mods: WorldMod[];
  players: WorldPlayer[];
  news: NewsItem[];
  notifications: NotificationItem[];
}
