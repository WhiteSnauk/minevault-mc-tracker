import React, { useState } from "react";
import {
  BannerIcon,
  ChestIcon,
  EnchantCubeIcon,
  FriendsIcon,
  GlobeBlockIcon,
  GrassBlockIcon,
  MusicNoteIcon,
  PaletteIcon,
  PinBlockIcon,
  PortalIcon,
  ScrollIcon
} from "./PixelIcons";
import { UserAvatar } from "./PixelAvatars";
import { ALBUM_COVER_URL, WOLF_COMPANION_URL } from "../constants/assets";
import { AMBIENT_TRACKS } from "../utils/ambientAudio";
import { calculateLevelProgress } from "../utils/minecraftMath";
import type { NavSection, NewsItem, UserProfile } from "../types/minevault";

interface HomeDashboardProps {
  user: UserProfile;
  worldsCount: number;
  notesCount: number;
  playersCount: number;
  coordinatesCount: number;
  modsCount: number;
  news: NewsItem[];
  isPlaying: boolean;
  trackIndex: number;
  trackProgress: number;
  volume: number;
  onNavigate: (tab: NavSection) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onVolumeChange: (val: number) => void;
  onUpdateMotto: (motto: string) => Promise<void>;
  onOpenNewsModal: () => void;
  onWolfPet: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  worldsCount,
  notesCount,
  playersCount,
  coordinatesCount,
  modsCount,
  news,
  isPlaying,
  trackIndex,
  trackProgress,
  volume,
  onNavigate,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onVolumeChange,
  onUpdateMotto,
  onOpenNewsModal,
  onWolfPet
}) => {
  const [editingMotto, setEditingMotto] = useState(false);
  const [mottoDraft, setMottoDraft] = useState(user.motto);
  const [wolfHearts, setWolfHearts] = useState(false);

  const lvl = calculateLevelProgress(user.xp);
  const currentTrack = AMBIENT_TRACKS[trackIndex % AMBIENT_TRACKS.length];

  const featureCards: Array<{
    id: NavSection;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "worlds",
      title: "Каталог моих миров",
      desc: "Храни свои миры и их сиды в одном месте",
      icon: <GlobeBlockIcon className="w-10 h-10 shrink-0" />
    },
    {
      id: "coordinates",
      title: "Навигационный журнал",
      desc: "Сохраняй координаты по измерениям",
      icon: <PinBlockIcon className="w-10 h-10 shrink-0" />
    },
    {
      id: "notes",
      title: "Заметки",
      desc: "Планируй постройки и храни идеи",
      icon: <ScrollIcon className="w-10 h-10 shrink-0" />
    },
    {
      id: "mods",
      title: "Реестр модов и игроков",
      desc: "Контроль модов и друзей в мире",
      icon: <EnchantCubeIcon className="w-10 h-10 shrink-0" />
    },
    {
      id: "profile",
      title: "Персонализация",
      desc: "Меняй аватар, фон, профиль и музыку",
      icon: <PaletteIcon className="w-10 h-10 shrink-0" />
    },
    {
      id: "export",
      title: "Экспорт и бэкап",
      desc: "Выгружай и восстанавливай свои миры",
      icon: <ChestIcon className="w-10 h-10 shrink-0" />
    }
  ];

  const handleSaveMotto = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateMotto(mottoDraft);
    setEditingMotto(false);
  };

  const handlePetWolf = () => {
    setWolfHearts(true);
    onWolfPet();
    window.setTimeout(() => setWolfHearts(false), 1200);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Main Hero + Right Widgets Split */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_290px] gap-5 items-start">
        {/* Center Hero + 3x2 Cards */}
        <div className="flex flex-col items-center gap-6 pt-2">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-3.5 mb-2">
              <GrassBlockIcon className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)]" />
              <h1
                className="font-pixel text-3xl sm:text-5xl tracking-tight mv-hero-wordmark select-none"
                style={{ textWrap: "balance" }}
              >
                MineVault
              </h1>
            </div>
            <p className="text-sm sm:text-base font-medium text-[#f5effc] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] max-w-xl mb-4">
              — Сохраняй важное. Находи быстро. Играй с комфортом! —
            </p>
            <button
              type="button"
              onClick={() => onNavigate("worlds")}
              className="mv-btn-green px-7 py-3 text-sm sm:text-base font-bold inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
            >
              <span aria-hidden="true" className="text-xs">▶</span>
              <span>Перейти к своим мирам</span>
            </button>
          </div>

          {/* 3x2 Feature Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 w-full mt-1">
            {featureCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="mv-card mv-card-interactive p-4 text-left flex items-start gap-3.5 cursor-pointer group"
              >
                <div className="mt-0.5 transition-transform duration-150 group-hover:scale-105">
                  {card.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#f4f2fa] leading-snug mb-1">
                    {card.title}
                  </h2>
                  <p className="text-xs text-[#b0aac8] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Sidebar Stack: Profile + Music Player */}
        <div className="flex flex-col gap-4">
          {/* Profile Card */}
          <section className="mv-panel p-4" aria-label="Профиль игрока">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#3a3354]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#9d7cff] inline-block" aria-hidden="true" />
                <h2 className="text-sm font-bold text-[#f4f2fa]">Профиль</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("profile")}
                className="text-[11px] font-semibold text-[#a58cff] hover:text-white cursor-pointer"
              >
                Аватар →
              </button>
            </div>

            <div className="flex items-center gap-3 mb-3">
              <button
                type="button"
                onClick={() => onNavigate("profile")}
                aria-label="Изменить аватар профиля"
                className="cursor-pointer hover:opacity-95 transition-opacity"
                title="Нажми, чтобы изменить аватар"
              >
                <UserAvatar
                  avatarId={user.avatarId}
                  customAvatarDataUrl={user.customAvatarDataUrl}
                  frameId={user.avatarFrame}
                  alt={user.username ? `Аватар игрока ${user.username}` : "Пустой профиль"}
                  className="w-16 h-16"
                />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#f4f2fa] truncate">
                    {user.username || "Пустой профиль"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMottoDraft(user.motto);
                      setEditingMotto((v) => !v);
                    }}
                    aria-label="Редактировать статус профиля"
                    className="text-xs text-[#b0aac8] hover:text-white px-1.5 py-1 rounded hover:bg-[#3a3354] cursor-pointer"
                    title="Изменить цитату"
                  >
                    ✎
                  </button>
                </div>
                <div className="text-xs text-[#c7c0df] mt-0.5 mb-1.5">
                  Уровень: <span className="font-bold text-white font-mono-data">{lvl.level}</span>
                </div>
                <div className="w-full h-3.5 bg-[#110e1b] border border-[#3c345a] rounded-[3px] overflow-hidden p-[1px]">
                  <div
                    className="h-full mv-xp-fill rounded-[2px] transition-all duration-300"
                    style={{ width: `${Math.max(4, lvl.progressPercent)}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#b0aac8] text-right mt-1 font-mono-data">
                  {lvl.currentLevelXp} / {lvl.nextLevelXp} XP
                </div>
              </div>
            </div>

            {editingMotto ? (
              <form onSubmit={handleSaveMotto} className="flex flex-col gap-2 pt-2 border-t border-[#3a3354]">
                <label htmlFor="motto-input" className="text-xs text-[#b0aac8]">
                  Цитата профиля ({mottoDraft.length}/100)
                </label>
                <textarea
                  id="motto-input"
                  rows={2}
                  value={mottoDraft}
                  onChange={(e) => setMottoDraft(e.target.value)}
                  maxLength={100}
                  placeholder="Ваш девиз или статус..."
                  className="mv-input px-2.5 py-1.5 text-xs w-full resize-none leading-relaxed"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMotto(false)}
                    className="mv-btn-stone px-2.5 py-1 text-xs cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button type="submit" className="mv-btn-green px-3 py-1 text-xs font-semibold cursor-pointer">
                    Сохранить
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-xs italic text-[#cbc5e3] text-center pt-2 border-t border-[#3a3354] break-words leading-relaxed">
                {user.motto || "Нажмите «Аватар →» для настройки"}
              </p>
            )}
          </section>

          {/* Music Player Card */}
          <section className="mv-panel p-4" aria-label="Музыкальный плеер">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#3a3354]">
              <div className="flex items-center gap-2">
                <MusicNoteIcon className="w-4 h-4" />
                <h2 className="text-sm font-bold text-[#f4f2fa]">Музыкальный плеер</h2>
              </div>
              <span className="text-[11px] text-[#a9a2c4] font-mono-data">
                {trackIndex + 1}/{AMBIENT_TRACKS.length}
              </span>
            </div>

            <div className="flex items-center gap-3 mb-3.5">
              <div className="w-16 h-16 shrink-0 border-2 border-[#3a3354] bg-[#14111f] overflow-hidden rounded-[3px]">
                <img
                  src={ALBUM_COVER_URL}
                  alt="Обложка альбома Minecraft Lofi"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[#f4f2fa] truncate">{currentTrack.title}</div>
                <div className="text-xs text-[#b0aac8] truncate mt-0.5">{currentTrack.artist}</div>
                <div className="w-full h-1.5 bg-[#120f1c] rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-[#9d6bff] transition-all duration-300"
                    style={{ width: `${Math.min(100, trackProgress)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-5 mb-3">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Предыдущий трек"
                className="mv-btn-stone w-9 h-9 flex items-center justify-center text-sm cursor-pointer"
              >
                ⏮
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? "Пауза" : "Воспроизвести"}
                className="mv-btn-stone w-11 h-10 flex items-center justify-center text-base font-bold cursor-pointer"
              >
                {isPlaying ? "❚❚" : "▶"}
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                aria-label="Следующий трек"
                className="mv-btn-stone w-9 h-9 flex items-center justify-center text-sm cursor-pointer"
              >
                ⏭
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="player-volume" className="text-xs text-[#c7c0df]" aria-label="Громкость">
                🔊
              </label>
              <input
                id="player-volume"
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                className="w-full accent-[#9d6bff] cursor-pointer h-1.5"
              />
              <span className="text-[11px] font-mono-data text-[#b0aac8] w-8 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom 2-Column Layout: [News + Local Vault stacked] on Left + Wide Statistics on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,1fr)] gap-4 items-start">
        {/* Left Column: News + Local Vault directly underneath */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* News Panel */}
          <section className="mv-panel p-4 flex flex-col justify-between min-w-0" aria-label="Новости MineVault">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#3a3354]">
              <div className="flex items-center gap-2">
                <span className="text-sm" aria-hidden="true">📣</span>
                <h2 className="text-sm font-bold text-[#f4f2fa]">Новости MineVault</h2>
              </div>
              <button
                type="button"
                onClick={onOpenNewsModal}
                className="text-xs font-semibold text-[#a58cff] hover:text-white cursor-pointer whitespace-nowrap"
              >
                Все новости →
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {news.slice(0, 2).map((item) => (
                <div key={item.id} className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 shrink-0 bg-[#171424] border border-[#3a3354] flex items-center justify-center rounded-[3px]">
                    {item.icon === "grass" && <GrassBlockIcon className="w-7 h-7" />}
                    {item.icon === "chest" && <ChestIcon className="w-7 h-7" />}
                    {item.icon === "portal" && <PortalIcon className="w-7 h-7" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] text-[#a9a2c4] font-mono-data">{item.date}</div>
                    <div className="text-sm font-bold text-[#f4f2fa] leading-tight">{item.title}</div>
                    <div className="text-xs text-[#b0aac8] line-clamp-2 mt-0.5 leading-snug">{item.summary}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Local Vault Progress + Wolf Companion Panel directly under News */}
          <section className="mv-panel p-4 relative overflow-hidden flex flex-col justify-between min-w-0" aria-label="Локальный сейф">
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-[#3a3354]">
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#56c746]" aria-hidden="true">💾</span>
                <h2 className="text-sm font-bold text-[#f4f2fa]">Локальный сейф</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("coordinates")}
                className="text-xs font-semibold text-[#6ee05c] hover:underline cursor-pointer whitespace-nowrap"
              >
                Открыть журнал →
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 relative z-10">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
                <span className="text-3xl font-extrabold text-white font-mono-data tracking-tight">
                  {coordinatesCount}
                </span>
                <span className="text-xs sm:text-sm text-[#b0aac8]">
                  сохранённых точек · модов: <span className="font-mono-data text-white font-semibold">{modsCount}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={handlePetWolf}
                aria-label="Погладить волка-компаньона"
                className="relative w-20 h-20 -mr-1 -mb-1 shrink-0 overflow-hidden cursor-pointer group"
                title="Нажми, чтобы погладить волка"
              >
                <img
                  src={WOLF_COMPANION_URL}
                  alt="Волк-компаньон на блоках травы"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover mix-blend-lighten transition-transform duration-150 group-hover:scale-105"
                />
                {wolfHearts && (
                  <span className="absolute top-1 right-1 text-sm bg-[#161322]/90 px-1.5 py-0.5 rounded text-[#ff5c7c] font-bold">
                    ♥
                  </span>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Wide Statistics Panel */}
        <section className="mv-panel p-4 flex flex-col justify-between min-w-0" aria-label="Статистика">
          <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-[#3a3354]">
            <span className="text-sm text-[#9d7cff]" aria-hidden="true">📊</span>
            <h2 className="text-sm font-bold text-[#f4f2fa]">Статистика</h2>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 items-stretch">
            <button
              type="button"
              onClick={() => onNavigate("worlds")}
              className="bg-[#161322]/90 border border-[#322c4a] hover:border-[#7c5fd6] rounded-[4px] flex flex-col items-center justify-center gap-2 px-3 py-5 cursor-pointer min-w-0 transition-colors"
            >
              <GrassBlockIcon className="w-10 h-10 shrink-0" />
              <span className="text-xs font-medium text-[#c7c0df] text-center leading-tight whitespace-nowrap">Миры</span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono-data">{worldsCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("notes")}
              className="bg-[#161322]/90 border border-[#322c4a] hover:border-[#7c5fd6] rounded-[4px] flex flex-col items-center justify-center gap-2 px-3 py-5 cursor-pointer min-w-0 transition-colors"
            >
              <BannerIcon className="w-10 h-10 shrink-0" />
              <span className="text-xs font-medium text-[#c7c0df] text-center leading-tight whitespace-nowrap">Заметки</span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono-data">{notesCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("mods")}
              className="bg-[#161322]/90 border border-[#322c4a] hover:border-[#7c5fd6] rounded-[4px] flex flex-col items-center justify-center gap-2 px-3 py-5 cursor-pointer min-w-0 transition-colors"
            >
              <FriendsIcon className="w-10 h-10 shrink-0" />
              <span className="text-xs font-medium text-[#c7c0df] text-center leading-tight whitespace-nowrap">Игроки</span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono-data">{playersCount}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
