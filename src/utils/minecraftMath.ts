export type Dimension = "Overworld" | "The Nether" | "The End";

export interface NetherConversionResult {
  dimension: "Overworld" | "The Nether";
  x: number;
  z: number;
}

export interface LevelProgress {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface WorldExportInput {
  title: string;
  mode: string;
  mcVersion: string;
  coreType: string;
  seed?: string;
  serverIp?: string | null;
  coordinates: Array<{
    name: string;
    dimension: string;
    x: number;
    y: number;
    z: number;
    category?: string;
  }>;
  notes?: Array<{
    title: string;
    content: string;
    priority?: string;
    done?: boolean;
  }>;
  mods?: Array<{
    modName: string;
    modVersion: string;
    side?: string;
  }>;
  players?: Array<{
    nickname: string;
    role: string;
    discord?: string;
  }>;
}

export function convertNetherCoordinates(
  x: number,
  z: number,
  fromDimension: Dimension
): NetherConversionResult {
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    throw new Error("Координаты X и Z должны быть конечными числами.");
  }
  if (fromDimension === "The End") {
    throw new Error("Конвертация 1:8 невозможна для измерения The End.");
  }
  if (fromDimension === "Overworld") {
    return {
      dimension: "The Nether",
      x: Math.round(x / 8),
      z: Math.round(z / 8)
    };
  }
  return {
    dimension: "Overworld",
    x: Math.round(x * 8),
    z: Math.round(z * 8)
  };
}

export function calculateDistance2D(x1: number, z1: number, x2: number, z2: number): number {
  const dx = x2 - x1;
  const dz = z2 - z1;
  return Math.round(Math.hypot(dx, dz) * 10) / 10;
}

export function calculateDistance3D(
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dz = z2 - z1;
  return Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz) * 10) / 10;
}

export function calculateLevelProgress(totalXpInput: number): LevelProgress {
  const totalXp = Math.max(0, Math.floor(Number.isFinite(totalXpInput) ? totalXpInput : 0));
  const xpPerLevel = 1200;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const currentLevelXp = totalXp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));

  return {
    level,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent
  };
}

export function formatWorldExportTxt(world: WorldExportInput): string {
  const lines: string[] = [
    `=== MINEVAULT: ${world.title} ===`,
    `Версия: ${world.mcVersion} | Ядро: ${world.coreType}`,
    `Сид: ${world.seed || "Не указан"}`
  ];
  lines.push("", "--- Координаты ---");
  if (world.coordinates.length === 0) {
    lines.push("Нет сохранённых точек");
  } else {
    for (const c of world.coordinates) {
      lines.push(
        `• ${c.name} [${c.dimension}] -> X: ${c.x}, Y: ${c.y}, Z: ${c.z} (${c.category || "Точка"})`
      );
    }
  }

  lines.push("", "--- Заметки ---");
  if (!world.notes || world.notes.length === 0) {
    lines.push("Нет заметок");
  } else {
    for (const n of world.notes) {
      const mark = n.done ? "[x]" : "[ ]";
      lines.push(`${mark} ${n.title}: ${n.content}`);
    }
  }

  lines.push("", "--- Модификации ---");
  if (!world.mods || world.mods.length === 0) {
    lines.push("Нет модов");
  } else {
    for (const m of world.mods) {
      lines.push(`• ${m.modName} v${m.modVersion} (${m.side || "Client/Server"})`);
    }
  }

  lines.push("", "--- Игроки ---");
  if (!world.players || world.players.length === 0) {
    lines.push("Нет игроков");
  } else {
    for (const p of world.players) {
      lines.push(`• ${p.nickname} — ${p.role}${p.discord ? ` (Discord: ${p.discord})` : ""}`);
    }
  }

  return lines.join("\n");
}

export function parseWorldImportJson(rawText: string): WorldExportInput {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Файл не является корректным JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Некорректная структура импортируемого мира.");
  }
  const obj = parsed as Record<string, unknown>;
  if (typeof obj.title !== "string" || obj.title.trim().length < 2) {
    throw new Error("В импортируемом файле отсутствует корректное название мира (title).");
  }
  return {
    title: obj.title.trim(),
    mode: "Singleplayer",
    mcVersion: typeof obj.mcVersion === "string" && obj.mcVersion ? obj.mcVersion : "1.21.4",
    coreType: typeof obj.coreType === "string" && obj.coreType ? obj.coreType : "Vanilla",
    seed: typeof obj.seed === "string" ? obj.seed : "Не указан",
    serverIp: null,
    coordinates: Array.isArray(obj.coordinates) ? (obj.coordinates as WorldExportInput["coordinates"]) : [],
    notes: Array.isArray(obj.notes) ? (obj.notes as WorldExportInput["notes"]) : [],
    mods: Array.isArray(obj.mods) ? (obj.mods as WorldExportInput["mods"]) : [],
    players: Array.isArray(obj.players) ? (obj.players as WorldExportInput["players"]) : []
  };
}
