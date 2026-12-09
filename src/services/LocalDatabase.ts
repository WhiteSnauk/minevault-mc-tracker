import fs from "node:fs";
import path from "node:path";

export interface LocalProfileData {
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

export interface LocalDbSnapshot {
  version: number;
  localProfile: LocalProfileData;
  worlds: Array<{
    id: string;
    ownerId: string;
    ownerName: string;
    title: string;
    mode: string;
    mcVersion: string;
    coreType: string;
    seed: string;
    serverIp: string | null;
    isPublic: boolean;
    createdAt: string;
  }>;
  coordinates: Array<{
    id: string;
    worldId: string;
    name: string;
    dimension: string;
    x: number;
    y: number;
    z: number;
    category: string;
  }>;
  mods: Array<{
    id: string;
    worldId: string;
    modName: string;
    modVersion: string;
    side: string;
  }>;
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

export const LOCAL_PROFILE_ID = "local-player";

export function createEmptyLocalProfile(): LocalProfileData {
  return {
    id: LOCAL_PROFILE_ID,
    username: "",
    xp: 0,
    motto: "",
    avatarId: "empty",
    avatarFrame: "main",
    themeSettings: {
      panoramaId: "twilight_castle",
      musicTrackIndex: 0,
      volume: 0.6,
      particlesEnabled: true
    }
  };
}

export function createEmptySnapshot(): LocalDbSnapshot {
  return {
    version: 2,
    localProfile: createEmptyLocalProfile(),
    worlds: [],
    coordinates: [],
    mods: [],
    notes: [],
    players: [],
    notifications: []
  };
}

function normalizeProfile(raw: Partial<LocalProfileData> | undefined): LocalProfileData {
  const base = createEmptyLocalProfile();
  if (!raw || typeof raw !== "object") return base;
  return {
    id: LOCAL_PROFILE_ID,
    username: typeof raw.username === "string" ? raw.username : "",
    xp: typeof raw.xp === "number" && Number.isFinite(raw.xp) ? raw.xp : 0,
    motto: typeof raw.motto === "string" ? raw.motto : "",
    avatarId: typeof raw.avatarId === "string" && raw.avatarId.trim() ? raw.avatarId : "empty",
    avatarFrame:
      typeof raw.avatarFrame === "string" && raw.avatarFrame.trim() ? raw.avatarFrame : "main",
    customAvatarDataUrl:
      typeof raw.customAvatarDataUrl === "string" && raw.customAvatarDataUrl.startsWith("data:image/")
        ? raw.customAvatarDataUrl
        : undefined,
    themeSettings: {
      panoramaId: raw.themeSettings?.panoramaId || "twilight_castle",
      musicTrackIndex:
        typeof raw.themeSettings?.musicTrackIndex === "number"
          ? raw.themeSettings.musicTrackIndex
          : 0,
      volume: typeof raw.themeSettings?.volume === "number" ? raw.themeSettings.volume : 0.6,
      particlesEnabled:
        typeof raw.themeSettings?.particlesEnabled === "boolean"
          ? raw.themeSettings.particlesEnabled
          : true
    }
  };
}

export class LocalDatabase {
  private readonly filePath: string;
  private readonly settingsPath: string;

  constructor(filePath = path.resolve(process.cwd(), "data", "minevault.db.json")) {
    this.filePath = filePath;
    this.settingsPath = path.join(path.dirname(filePath), "profile-settings.json");
  }

  getFilePath(): string {
    return this.filePath;
  }

  getSettingsFilePath(): string {
    return this.settingsPath;
  }

  load(): LocalDbSnapshot {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });

    if (!fs.existsSync(this.filePath)) {
      const empty = createEmptySnapshot();
      if (fs.existsSync(this.settingsPath)) {
        try {
          const settingsRaw = JSON.parse(fs.readFileSync(this.settingsPath, "utf8")) as Partial<LocalProfileData>;
          empty.localProfile = normalizeProfile(settingsRaw);
        } catch {
          // Ignore malformed settings override
        }
      }
      this.save(empty);
      return empty;
    }

    try {
      const raw = fs.readFileSync(this.filePath, "utf8");
      if (!raw.trim()) {
        const empty = createEmptySnapshot();
        this.save(empty);
        return empty;
      }
      const parsed = JSON.parse(raw) as Partial<LocalDbSnapshot> & {
        users?: Array<{ id: string; username: string }>;
        userMeta?: Array<[string, Partial<LocalProfileData>]>;
      };
      const base = createEmptySnapshot();

      let profile: LocalProfileData = base.localProfile;
      if (parsed.localProfile) {
        profile = normalizeProfile(parsed.localProfile);
      } else if (Array.isArray(parsed.users) && parsed.users.length > 0) {
        const firstUser = parsed.users[0];
        const metaEntry = Array.isArray(parsed.userMeta)
          ? parsed.userMeta.find(([uid]) => uid === firstUser.id)?.[1]
          : undefined;
        profile = normalizeProfile({
          ...metaEntry,
          username: firstUser.username || ""
        });
      }

      if (fs.existsSync(this.settingsPath)) {
        try {
          const settingsRaw = JSON.parse(
            fs.readFileSync(this.settingsPath, "utf8")
          ) as Partial<LocalProfileData>;
          profile = normalizeProfile({ ...profile, ...settingsRaw });
        } catch {
          // Ignore malformed settings file
        }
      }

      return {
        version: 2,
        localProfile: profile,
        worlds: Array.isArray(parsed.worlds)
          ? parsed.worlds.map((w) => ({ ...w, ownerId: LOCAL_PROFILE_ID, isPublic: false }))
          : base.worlds,
        coordinates: Array.isArray(parsed.coordinates) ? parsed.coordinates : base.coordinates,
        mods: Array.isArray(parsed.mods) ? parsed.mods : base.mods,
        notes: Array.isArray(parsed.notes) ? parsed.notes : base.notes,
        players: Array.isArray(parsed.players)
          ? parsed.players.map((p) => ({
              id: p.id,
              worldId: p.worldId,
              nickname: p.nickname,
              role: p.role,
              discord: p.discord || ""
            }))
          : base.players,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications
      };
    } catch {
      const backupPath = `${this.filePath}.corrupt.${Date.now()}.bak`;
      try {
        fs.copyFileSync(this.filePath, backupPath);
      } catch {
        // Ignore backup failure
      }
      const empty = createEmptySnapshot();
      this.save(empty);
      return empty;
    }
  }

  save(snapshot: LocalDbSnapshot): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });

    const dbTmp = `${this.filePath}.tmp`;
    fs.writeFileSync(dbTmp, JSON.stringify(snapshot, null, 2), "utf8");
    fs.renameSync(dbTmp, this.filePath);

    const settingsTmp = `${this.settingsPath}.tmp`;
    fs.writeFileSync(settingsTmp, JSON.stringify(snapshot.localProfile, null, 2), "utf8");
    fs.renameSync(settingsTmp, this.settingsPath);
  }
}
