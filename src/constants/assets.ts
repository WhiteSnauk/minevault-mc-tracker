import heroTwilightCastle from "../assets/images/hero_twilight_castle_1796720990779.jpg";
import panoramaCherryGrove from "../assets/images/panorama_cherry_grove_1796720991545.jpg";
import panoramaNetherBastion from "../assets/images/panorama_nether_bastion_1796720992039.jpg";
import panoramaSnowTaiga from "../assets/images/panorama_snow_taiga_1796814844435.jpg";
import panoramaOceanRuins from "../assets/images/panorama_ocean_ruins_1796814845368.jpg";
import panoramaMushroomCoast from "../assets/images/panorama_mushroom_coast_1796814845353.jpg";
import avatarPlayerMain from "../assets/images/avatar_player_main_1796720992383.jpg";
import companionWolfGrass from "../assets/images/companion_wolf_grass_1796720992389.jpg";
import albumMinecraftLofi from "../assets/images/album_minecraft_lofi_1796721005631.jpg";

export interface PanoramaOption {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  accentColor: string;
}

export const PANORAMAS: PanoramaOption[] = [
  {
    id: "twilight_castle",
    title: "Сумеречный замок",
    subtitle: "Закатный замок с порталом Незера у реки",
    imageUrl: heroTwilightCastle,
    accentColor: "#8b5cf6"
  },
  {
    id: "cherry_grove",
    title: "Вишнёвая роща ночью",
    subtitle: "Фонари, лепестки сакуры и лунное озеро",
    imageUrl: panoramaCherryGrove,
    accentColor: "#ec4899"
  },
  {
    id: "nether_bastion",
    title: "Бастион Незера",
    subtitle: "Багровый лес, лавовые водопады и чернит",
    imageUrl: panoramaNetherBastion,
    accentColor: "#f97316"
  },
  {
    id: "snow_taiga",
    title: "Зимняя тайга ночью",
    subtitle: "Заснеженная деревня, фонари и северное сияние",
    imageUrl: panoramaSnowTaiga,
    accentColor: "#38bdf8"
  },
  {
    id: "ocean_ruins",
    title: "Подводный храм",
    subtitle: "Затопленные руины призмарина и морские фонари",
    imageUrl: panoramaOceanRuins,
    accentColor: "#2dd4bf"
  },
  {
    id: "mushroom_coast",
    title: "Грибной остров",
    subtitle: "Побережье с гигантскими грибами на закате",
    imageUrl: panoramaMushroomCoast,
    accentColor: "#f472b6"
  }
];

export const AVATAR_URL = avatarPlayerMain;
export const WOLF_COMPANION_URL = companionWolfGrass;
export const ALBUM_COVER_URL = albumMinecraftLofi;

export interface AvatarFrameMeta {
  id: string;
  label: string;
  shortLabel: string;
  ring: string;
  frameClass: string;
  accentColor: string;
}

export const AVATAR_FRAMES: AvatarFrameMeta[] = [
  {
    id: "main",
    label: "Аметист (Классика)",
    shortLabel: "Аметист",
    ring: "border-[#7c56d9]",
    frameClass: "mv-frame-main",
    accentColor: "#9d7cff"
  },
  {
    id: "emerald",
    label: "Изумрудная рамка",
    shortLabel: "Изумруд",
    ring: "border-[#4bc457]",
    frameClass: "mv-frame-emerald",
    accentColor: "#4bc457"
  },
  {
    id: "gold",
    label: "Золотая рамка",
    shortLabel: "Золото",
    ring: "border-[#f5b938]",
    frameClass: "mv-frame-gold",
    accentColor: "#f5b938"
  },
  {
    id: "nether",
    label: "Незеритовая рамка",
    shortLabel: "Незерит",
    ring: "border-[#a855f7]",
    frameClass: "mv-frame-nether",
    accentColor: "#a855f7"
  }
];

export interface AvatarPresetMeta {
  id: string;
  label: string;
  roleLabel: string;
  tileBgClass: string;
  badgeTextClass: string;
}

export const AVATAR_PRESETS: AvatarPresetMeta[] = [
  {
    id: "empty",
    label: "Пустой",
    roleLabel: "Слот",
    tileBgClass: "bg-[#151221] border-[#322c4a]",
    badgeTextClass: "text-[#8e86ad]"
  },
  {
    id: "main",
    label: "Искатель",
    roleLabel: "Редкий",
    tileBgClass: "bg-[#1d1833] border-[#4e3b8a]",
    badgeTextClass: "text-[#c4b5fd]"
  },
  {
    id: "steve",
    label: "Стив",
    roleLabel: "Базовый",
    tileBgClass: "bg-[#142030] border-[#2e527a]",
    badgeTextClass: "text-[#93c5fd]"
  },
  {
    id: "alex",
    label: "Алекс",
    roleLabel: "Следопыт",
    tileBgClass: "bg-[#15261b] border-[#33693f]",
    badgeTextClass: "text-[#86efac]"
  },
  {
    id: "knight",
    label: "Рыцарь",
    roleLabel: "Эпик",
    tileBgClass: "bg-[#1b1f33] border-[#475580]",
    badgeTextClass: "text-[#cbd5e1]"
  },
  {
    id: "mage",
    label: "Маг Энда",
    roleLabel: "Мистик",
    tileBgClass: "bg-[#221538] border-[#6636a8]",
    badgeTextClass: "text-[#e9d5ff]"
  },
  {
    id: "creeper",
    label: "Крипер",
    roleLabel: "Моб",
    tileBgClass: "bg-[#162816] border-[#397332]",
    badgeTextClass: "text-[#a3e635]"
  },
  {
    id: "enderman",
    label: "Эндермен",
    roleLabel: "Энд",
    tileBgClass: "bg-[#1b1229] border-[#5b2a82]",
    badgeTextClass: "text-[#f0abfc]"
  },
  {
    id: "fox",
    label: "Лисица",
    roleLabel: "Лесной",
    tileBgClass: "bg-[#291b14] border-[#784323]",
    badgeTextClass: "text-[#fdba74]"
  }
];

export interface McVersionGroup {
  label: string;
  versions: string[];
}

export const MC_VERSION_GROUPS: McVersionGroup[] = [
  {
    label: "Новейшие (1.21+)",
    versions: ["1.21.5", "1.21.4", "1.21.3", "1.21.2", "1.21.1", "1.21"]
  },
  {
    label: "Современные (1.17 – 1.20)",
    versions: ["1.20.6", "1.20.4", "1.20.2", "1.20.1", "1.19.4", "1.19.2", "1.18.2", "1.17.1"]
  },
  {
    label: "Популярные релизы (1.13 – 1.16)",
    versions: ["1.16.5", "1.15.2", "1.14.4", "1.13.2"]
  },
  {
    label: "Классика и ретро (Alpha – 1.12.2)",
    versions: [
      "1.12.2",
      "1.11.2",
      "1.10.2",
      "1.9.4",
      "1.8.9",
      "1.7.10",
      "1.6.4",
      "1.5.2",
      "1.4.7",
      "1.2.5",
      "1.0",
      "Beta 1.7.3",
      "Alpha 1.2.6"
    ]
  }
];

export const MC_VERSIONS: string[] = MC_VERSION_GROUPS.flatMap((g) => g.versions);
export const MC_LOADERS = ["Vanilla", "Fabric", "Forge", "NeoForge", "OptiFine", "Quilt"];
export const COORD_CATEGORIES = ["База", "Портал", "Ферма", "Крепость", "Данж", "Биом", "Торговец"];
