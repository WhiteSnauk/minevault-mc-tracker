import React, { useEffect, useRef, useState } from "react";
import { PaletteIcon } from "./PixelIcons";
import { FrameSwatch, PixelAvatarPortrait, UserAvatar } from "./PixelAvatars";
import { AVATAR_FRAMES, AVATAR_PRESETS, PANORAMAS } from "../constants/assets";
import { AMBIENT_TRACKS } from "../utils/ambientAudio";
import { calculateLevelProgress } from "../utils/minecraftMath";
import type { UserProfile } from "../types/minevault";

interface ProfileSettingsViewProps {
  user: UserProfile;
  isPlaying: boolean;
  onUpdateProfile: (updates: {
    username?: string;
    motto?: string;
    avatarId?: string;
    avatarFrame?: string;
    customAvatarDataUrl?: string | null;
    themeSettings?: Partial<UserProfile["themeSettings"]>;
  }) => Promise<{ ok: boolean; errorMessage?: string }>;
  onResetProfile: () => Promise<void>;
  onSelectTrack: (idx: number) => void;
  onTogglePlay: () => void;
}

async function resizeImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Не удалось прочитать файл изображения."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Файл не является корректным изображением."));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas недоступен."));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  user,
  isPlaying,
  onUpdateProfile,
  onResetProfile,
  onSelectTrack,
  onTogglePlay
}) => {
  const [username, setUsername] = useState(user.username);
  const [motto, setMotto] = useState(user.motto);
  const [saveMsg, setSaveMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setUsername(user.username);
    setMotto(user.motto);
  }, [user.id, user.username, user.motto]);

  const lvl = calculateLevelProgress(user.xp);

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMsg("");
    setErrorMsg("");
    const res = await onUpdateProfile({ username, motto });
    if (!res.ok) {
      setErrorMsg(res.errorMessage || "Не удалось обновить профиль.");
      return;
    }
    setSaveMsg("Профиль и девиз сохранены в локальную базу!");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setSaveMsg("");
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      const res = await onUpdateProfile({ customAvatarDataUrl: dataUrl });
      if (!res.ok) {
        setErrorMsg(res.errorMessage || "Не удалось загрузить аватарку.");
      } else {
        setSaveMsg("Собственная аватарка сохранена!");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка загрузки файла.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="mv-panel p-5 flex items-center gap-3.5">
        <PaletteIcon className="w-10 h-10 shrink-0" />
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white" style={{ textWrap: "balance" }}>
            Настройки профиля и персонализация
          </h1>
          <p className="text-xs sm:text-sm text-[#b7b1cf] mt-0.5">
            Настраивайте пустой профиль под себя — все изменения сразу сохраняются на вашем ПК (data/minevault.db.json и data/profile-settings.json)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.05fr_1.15fr] gap-5 items-start">
        {/* Profile, Avatar & Frame Settings */}
        <form onSubmit={handleSaveIdentity} className="mv-panel p-5 flex flex-col gap-4">
          <h2 className="text-base font-bold text-white border-b border-[#3a3354] pb-2">
            Локальный профиль и аватар
          </h2>

          {errorMsg && (
            <div role="alert" className="bg-[#421822] border border-[#ef4444] text-[#fecaca] px-3 py-2 text-xs rounded">
              {errorMsg}
            </div>
          )}
          {saveMsg && (
            <div className="bg-[#16381b] border border-[#4bc457] text-[#bbf7d0] px-3 py-2 text-xs rounded">
              {saveMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <UserAvatar
              avatarId={user.avatarId}
              customAvatarDataUrl={user.customAvatarDataUrl}
              frameId={user.avatarFrame}
              alt={user.username || "Пустой профиль"}
              className="w-20 h-20"
            />
            <div className="flex-1 min-w-[200px]">
              <div className="text-base font-bold text-white leading-tight">
                {user.username || "Пустой профиль"}
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#cbb8ff] mt-1.5 font-mono-data">
                <span>Уровень {lvl.level}</span>
                <span>
                  {lvl.currentLevelXp} / {lvl.nextLevelXp} XP
                </span>
              </div>
              <div
                className="w-full h-3.5 bg-[#110e1b] border border-[#3c345a] rounded-[3px] overflow-hidden mt-1 p-[1px]"
                role="progressbar"
                aria-valuenow={lvl.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Шкала опыта профиля"
              >
                <div
                  className="h-full mv-xp-fill rounded-[2px] transition-all duration-300"
                  style={{ width: `${Math.max(4, lvl.progressPercent)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-3">
                <label className="mv-btn-stone px-3 py-1.5 text-xs font-semibold cursor-pointer inline-block">
                  Загрузить фото с ПК
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                </label>
                {user.customAvatarDataUrl && (
                  <button
                    type="button"
                    onClick={async () => {
                      await onUpdateProfile({ customAvatarDataUrl: null });
                      setSaveMsg("Возвращён пиксельный аватар.");
                    }}
                    className="px-2.5 py-1.5 text-xs bg-[#3c1b25] border border-[#7f2b3f] text-[#fca5a5] rounded-[3px] cursor-pointer"
                  >
                    Сбросить фото
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Preset Pixel Avatars with Role Tints & Crisp Selected State */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[#d2cde6]">Выбор аватара</span>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {AVATAR_PRESETS.map((preset) => {
                const isSelected = !user.customAvatarDataUrl && user.avatarId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={async () => {
                      await onUpdateProfile({ avatarId: preset.id, customAvatarDataUrl: null });
                      setSaveMsg(`Выбран аватар «${preset.label}»`);
                    }}
                    className={`relative p-2 rounded-[4px] flex flex-col items-center gap-1 cursor-pointer border transition-all duration-150 ${
                      isSelected
                        ? "mv-nav-active border-[#d8b4fe] ring-1 ring-inset ring-white/40 shadow-[0_0_16px_rgba(148,104,255,0.48)] text-white"
                        : `${preset.tileBgClass} text-[#d2cde6] hover:border-[#8b78cc] hover:brightness-110`
                    }`}
                  >
                    {isSelected && (
                      <span
                        className="absolute top-1 right-1 w-4 h-4 rounded-[2px] bg-[#56c746] border border-[#0b1f0d] text-[#071508] text-[10px] font-extrabold flex items-center justify-center leading-none shadow"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                    )}
                    <div className="w-11 h-11 rounded-[3px] overflow-hidden border border-[#0c0a14] bg-[#110e1a] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                      <PixelAvatarPortrait avatarId={preset.id} className="w-full h-full" />
                    </div>
                    <span className="text-[11px] font-bold truncate w-full text-center leading-tight mt-0.5">
                      {preset.label}
                    </span>
                    <span
                      className={`text-[10px] font-medium leading-none ${
                        isSelected ? "text-[#ede9fe]" : preset.badgeTextClass
                      }`}
                    >
                      {preset.roleLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="profile-username" className="text-xs font-semibold text-[#d2cde6]">
              Имя / Никнейм (можно оставить пустым)
            </label>
            <input
              id="profile-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Укажите желаемое имя..."
              className="mv-input px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="profile-motto" className="text-xs font-semibold text-[#d2cde6]">
                Цитата / Девиз (необязательно)
              </label>
              <span className="text-[11px] font-mono-data text-[#a9a2c4]">
                {motto.length} / 100
              </span>
            </div>
            <textarea
              id="profile-motto"
              rows={2}
              value={motto}
              onChange={(e) => setMotto(e.target.value)}
              maxLength={100}
              placeholder="Ваш статус или девиз..."
              className="mv-input px-3 py-2 text-sm leading-relaxed resize-none break-words"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[#d2cde6]">Рамка аватара</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {AVATAR_FRAMES.map((frame) => {
                const active = user.avatarFrame === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    aria-pressed={active}
                    onClick={async () => {
                      await onUpdateProfile({ avatarFrame: frame.id });
                      setSaveMsg(`Применена рамка «${frame.label}»`);
                    }}
                    className={`px-3 py-2 text-xs font-semibold text-left rounded-[4px] cursor-pointer flex items-center justify-between gap-2.5 transition-all ${
                      active
                        ? "mv-nav-active ring-1 ring-inset ring-white/30 text-white"
                        : "mv-btn-stone"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <FrameSwatch frameId={frame.id} className="w-5 h-5" />
                      <span className="truncate">{frame.label}</span>
                    </span>
                    {active && (
                      <span className="text-[11px] font-extrabold text-[#bbf7d0] shrink-0">✓</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3a3354]">
            <button
              type="button"
              onClick={async () => {
                await onResetProfile();
                setSaveMsg("Профиль очищен до пустого состояния.");
              }}
              className="px-3.5 py-2 text-xs bg-[#3c1b25] border border-[#7f2b3f] text-[#fca5a5] hover:bg-[#522130] rounded-[3px] cursor-pointer"
            >
              Очистить профиль
            </button>
            <button type="submit" className="mv-btn-green px-5 py-2 text-sm font-bold cursor-pointer">
              Сохранить изменения
            </button>
          </div>
        </form>

        {/* Panorama & Atmosphere Switcher */}
        <div className="flex flex-col gap-4">
          <section className="mv-panel p-5 flex flex-col gap-3.5" aria-label="Выбор фоновой панорамы">
            <div className="flex items-center justify-between border-b border-[#3a3354] pb-2">
              <h2 className="text-base font-bold text-white">Фоновая панорама</h2>
              <span className="text-[11px] text-[#b0aac8] font-mono-data">{PANORAMAS.length} тем</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-stretch">
              {PANORAMAS.map((pan) => {
                const active = user.themeSettings.panoramaId === pan.id;
                return (
                  <button
                    key={pan.id}
                    type="button"
                    aria-pressed={active}
                    onClick={async () => {
                      await onUpdateProfile({ themeSettings: { panoramaId: pan.id } });
                      setSaveMsg(`Активирован фон «${pan.title}»`);
                    }}
                    className={`mv-card p-2.5 text-left flex flex-col justify-between gap-2.5 h-full cursor-pointer transition-all ${
                      active
                        ? "ring-2 ring-[#6ee05c] border-[#4bc457] bg-[#2a2342]/95 shadow-[0_0_16px_rgba(110,224,92,0.22)]"
                        : "opacity-90 hover:opacity-100 hover:border-[#7c5fd6]"
                    }`}
                  >
                    <div className="flex flex-col gap-2 w-full">
                      <div className="relative aspect-video w-full overflow-hidden rounded-[3px] border border-[#0e0c16]">
                        <img
                          src={pan.imageUrl}
                          alt={pan.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {active && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[10px] font-bold bg-[#142e18]/90 border border-[#56c746] text-[#bbf7d0] rounded-[2px]">
                            ✓ Активен
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="text-xs sm:text-[13px] font-bold text-white leading-snug">
                          {pan.title}
                        </div>
                        <div className="text-[11px] text-[#b0aac8] leading-snug mt-1">
                          {pan.subtitle}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mv-panel p-5 flex flex-col gap-3.5" aria-label="Настройки атмосферы и звука">
            <h2 className="text-base font-bold text-white border-b border-[#3a3354] pb-2">
              Атмосфера и фоновая музыка
            </h2>

            <label className="flex items-center justify-between gap-3 text-sm text-[#e9e5f5] cursor-pointer">
              <span>Плавающие световые частицы на фоне</span>
              <input
                type="checkbox"
                checked={user.themeSettings.particlesEnabled}
                onChange={(e) =>
                  onUpdateProfile({ themeSettings: { particlesEnabled: e.target.checked } })
                }
                className="w-4 h-4 accent-[#8b5cf6]"
              />
            </label>

            <div className="flex flex-col gap-2 pt-2 border-t border-[#3a3354]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#d2cde6]">Выбор фонового трека</span>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="mv-btn-stone px-3 py-1 text-xs cursor-pointer"
                >
                  {isPlaying ? "❚❚ Пауза" : "▶ Включить звук"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AMBIENT_TRACKS.map((track, idx) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTrack(idx)}
                    className={`px-3 py-2 text-left rounded-[3px] cursor-pointer ${
                      user.themeSettings.musicTrackIndex === idx
                        ? "mv-nav-active text-white"
                        : "mv-btn-stone"
                    }`}
                  >
                    <div className="text-xs font-bold">{track.title}</div>
                    <div className="text-[11px] opacity-80">{track.artist}</div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
