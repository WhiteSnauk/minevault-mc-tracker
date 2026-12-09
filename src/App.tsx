import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BellIcon,
  ChestIcon,
  ExportBoxIcon,
  GearIcon,
  GlobeBlockIcon,
  HomeIcon,
  PickaxeIcon,
  PinBlockIcon,
  PuzzleModIcon,
  ScrollIcon
} from "./components/PixelIcons";
import { UserAvatar } from "./components/PixelAvatars";
import { HomeDashboard } from "./components/HomeDashboard";
import { WorldsView } from "./components/WorldsView";
import { CoordinatesView } from "./components/CoordinatesView";
import { NotesAndToolsView } from "./components/NotesAndToolsView";
import { ModsAndPlayersView } from "./components/ModsAndPlayersView";
import { ProfileSettingsView } from "./components/ProfileSettingsView";
import { ExportDataView } from "./components/PublicServersAndExportView";
import { AVATAR_FRAMES, AVATAR_PRESETS, PANORAMAS } from "./constants/assets";
import { AMBIENT_TRACKS, ambientAudio } from "./utils/ambientAudio";
import type {
  BootstrapPayload,
  Dimension,
  NavSection,
  UserProfile
} from "./types/minevault";

export function App() {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [activeTab, setActiveTab] = useState<NavSection>("home");
  const [selectedWorldId, setSelectedWorldId] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Popovers & Modals
  const [notifOpen, setNotifOpen] = useState(false);
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [toast, setToast] = useState<string>("");
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Music Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [trackProgress, setTrackProgress] = useState(32);
  const [volume, setVolume] = useState(0.6);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const loadBootstrap = useCallback(async () => {
    const res = await fetch("/api/bootstrap");
    const json = await res.json();
    if (json.ok && json.data) {
      const payload = json.data as BootstrapPayload;
      setData(payload);
      if (payload.user) {
        setTrackIndex(payload.user.themeSettings.musicTrackIndex || 0);
        setVolume(payload.user.themeSettings.volume ?? 0.6);
        ambientAudio.setVolume(payload.user.themeSettings.volume ?? 0.6);
      }
      setSelectedWorldId((prev) => {
        if (prev && payload.worlds.some((w) => w.id === prev)) return prev;
        return payload.worlds[0]?.id || "";
      });
    }
  }, []);

  useEffect(() => {
    loadBootstrap().catch(() => {});
  }, [loadBootstrap]);

  // Playback progress timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setTrackProgress((p) => (p >= 100 ? 0 : p + 1.5));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    return () => ambientAudio.stop();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen && !newsModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen, newsModalOpen]);

  useEffect(() => {
    if (!newsModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNewsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [newsModalOpen]);

  const handleTogglePlay = () => {
    const track = AMBIENT_TRACKS[trackIndex % AMBIENT_TRACKS.length];
    if (isPlaying) {
      ambientAudio.stop();
      setIsPlaying(false);
    } else {
      ambientAudio.setVolume(volume);
      ambientAudio.start(track);
      setIsPlaying(true);
    }
  };

  const handleSelectTrack = (nextIdx: number) => {
    const normalized = (nextIdx + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
    setTrackIndex(normalized);
    setTrackProgress(0);
    if (isPlaying) {
      ambientAudio.start(AMBIENT_TRACKS[normalized]);
    }
    handleUpdateProfile({ themeSettings: { musicTrackIndex: normalized } }).catch(() => {});
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    ambientAudio.setVolume(val);
  };

  const apiFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    const json = await res.json();
    return json;
  }, []);

  const handleCopyText = useCallback(
    async (label: string, value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${label} скопирован в буфер обмена`);
      } catch {
        showToast(`${label}: ${value}`);
      }
    },
    [showToast]
  );

  const handleUpdateProfile = async (updates: {
    username?: string;
    motto?: string;
    avatarId?: string;
    avatarFrame?: string;
    customAvatarDataUrl?: string | null;
    themeSettings?: Partial<UserProfile["themeSettings"]>;
  }) => {
    setData((prev) => {
      if (!prev) return prev;
      const nextCustomAvatar =
        updates.customAvatarDataUrl === null
          ? undefined
          : updates.customAvatarDataUrl !== undefined
            ? updates.customAvatarDataUrl
            : prev.user.customAvatarDataUrl;
      return {
        ...prev,
        user: {
          ...prev.user,
          ...(updates.username !== undefined ? { username: updates.username } : {}),
          ...(updates.motto !== undefined ? { motto: updates.motto } : {}),
          ...(updates.avatarId !== undefined ? { avatarId: updates.avatarId } : {}),
          ...(updates.avatarFrame !== undefined ? { avatarFrame: updates.avatarFrame } : {}),
          customAvatarDataUrl: nextCustomAvatar,
          themeSettings: updates.themeSettings
            ? { ...prev.user.themeSettings, ...updates.themeSettings }
            : prev.user.themeSettings
        }
      };
    });
    const json = await apiFetch("/api/profile", {
      method: "PATCH",
      body: JSON.stringify(updates)
    });
    if (!json.ok) {
      return { ok: false, errorMessage: json.error?.message };
    }
    setData((prev) => (prev ? { ...prev, user: json.data } : prev));

    if (updates.avatarFrame) {
      const frameMeta = AVATAR_FRAMES.find((f) => f.id === updates.avatarFrame);
      showToast(`Рамка аватара: ${frameMeta?.label || updates.avatarFrame}`);
    } else if (updates.themeSettings?.panoramaId) {
      const panMeta = PANORAMAS.find((p) => p.id === updates.themeSettings?.panoramaId);
      showToast(`Фоновая тема: ${panMeta?.title || updates.themeSettings.panoramaId}`);
    } else if (updates.avatarId) {
      const avatarMeta = AVATAR_PRESETS.find((a) => a.id === updates.avatarId);
      showToast(`Аватар изменён: ${avatarMeta?.label || updates.avatarId}`);
    } else if (updates.customAvatarDataUrl) {
      showToast("Собственный аватар сохранён");
    } else if (typeof updates.themeSettings?.particlesEnabled === "boolean") {
      showToast(
        updates.themeSettings.particlesEnabled
          ? "Световые частицы включены"
          : "Световые частицы скрыты"
      );
    } else if (updates.username !== undefined) {
      showToast("Профиль и девиз сохранены");
    }

    return { ok: true };
  };

  const handleResetProfile = async () => {
    const json = await apiFetch("/api/profile/reset", { method: "POST" });
    if (json.ok && json.data) {
      setData((prev) => (prev ? { ...prev, user: json.data } : prev));
      showToast("Профиль очищен");
    }
  };

  const handleCreateWorld = async (payload: {
    title: string;
    mcVersion: string;
    coreType: string;
    seed: string;
  }) => {
    const json = await apiFetch("/api/worlds", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    if (!json.ok) {
      return { ok: false, errorMessage: json.error?.message };
    }
    setData((prev) =>
      prev
        ? {
            ...prev,
            worlds: [json.data, ...prev.worlds],
            user: json.user || prev.user
          }
        : prev
    );
    setSelectedWorldId(json.data.id);
    showToast(`Мир «${json.data.title}» добавлен (+150 XP)`);
    return { ok: true };
  };

  const handleUpdateWorld = async (worldId: string, updates: { title?: string }) => {
    const json = await apiFetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "PATCH",
      body: JSON.stringify(updates)
    });
    if (!json.ok) {
      return { ok: false, errorMessage: json.error?.message };
    }
    setData((prev) =>
      prev
        ? {
            ...prev,
            worlds: prev.worlds.map((w) => (w.id === worldId ? json.data : w))
          }
        : prev
    );
    showToast("Мир обновлён");
    return { ok: true };
  };

  const handleDeleteWorld = async (worldId: string) => {
    const json = await apiFetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "DELETE"
    });
    if (!json.ok) {
      showToast(json.error?.message || "Не удалось удалить мир");
      return;
    }
    setData((prev) => {
      if (!prev) return prev;
      const nextWorlds = prev.worlds.filter((w) => w.id !== worldId);
      if (selectedWorldId === worldId) {
        setSelectedWorldId(nextWorlds[0]?.id || "");
      }
      return {
        ...prev,
        worlds: nextWorlds,
        coordinates: prev.coordinates.filter((c) => c.worldId !== worldId),
        notes: prev.notes.filter((n) => n.worldId !== worldId),
        mods: prev.mods.filter((m) => m.worldId !== worldId),
        players: prev.players.filter((p) => p.worldId !== worldId)
      };
    });
    showToast("Мир удалён");
  };

  const handleAddCoordinate = async (
    worldId: string,
    payload: {
      name: string;
      dimension: Dimension;
      x: number;
      y: number;
      z: number;
      category: string;
      autoNetherPortal: boolean;
    }
  ) => {
    const json = await apiFetch(`/api/worlds/${encodeURIComponent(worldId)}/coordinates`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    if (!json.ok) {
      return { ok: false, errorMessage: json.error?.message };
    }
    const added = [json.data.mainPoint];
    if (json.data.linkedPortal) added.push(json.data.linkedPortal);
    setData((prev) =>
      prev
        ? {
            ...prev,
            coordinates: [...added, ...prev.coordinates],
            user: json.user || prev.user
          }
        : prev
    );
    showToast(json.data.linkedPortal ? "Точка и портал 1:8 сохранены" : "Координата сохранена");
    return { ok: true };
  };

  const handleDeleteCoordinate = async (coordId: string) => {
    const json = await apiFetch(`/api/coordinates/${encodeURIComponent(coordId)}`, {
      method: "DELETE"
    });
    if (json.ok) {
      setData((prev) =>
        prev ? { ...prev, coordinates: prev.coordinates.filter((c) => c.id !== coordId) } : prev
      );
      showToast("Координата удалена");
    }
  };

  const handleAddNote = async (
    worldId: string,
    payload: { title: string; content: string; priority: "Обычная" | "Важная" | "Идея" }
  ) => {
    const json = await apiFetch(`/api/worlds/${encodeURIComponent(worldId)}/notes`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    if (!json.ok) return { ok: false, errorMessage: json.error?.message };
    setData((prev) =>
      prev ? { ...prev, notes: [json.data, ...prev.notes], user: json.user || prev.user } : prev
    );
    showToast("Заметка сохранена (+40 XP)");
    return { ok: true };
  };

  const handleToggleNote = async (noteId: string, done: boolean) => {
    const json = await apiFetch(`/api/notes/${encodeURIComponent(noteId)}`, {
      method: "PATCH",
      body: JSON.stringify({ done })
    });
    if (json.ok) {
      setData((prev) =>
        prev ? { ...prev, notes: prev.notes.map((n) => (n.id === noteId ? json.data : n)) } : prev
      );
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    const json = await apiFetch(`/api/notes/${encodeURIComponent(noteId)}`, { method: "DELETE" });
    if (json.ok) {
      setData((prev) => (prev ? { ...prev, notes: prev.notes.filter((n) => n.id !== noteId) } : prev));
    }
  };

  const handleAddMod = async (
    worldId: string,
    payload: { modName: string; modVersion: string; side: string }
  ) => {
    const json = await apiFetch(`/api/worlds/${encodeURIComponent(worldId)}/mods`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    if (!json.ok) return { ok: false, errorMessage: json.error?.message };
    setData((prev) =>
      prev ? { ...prev, mods: [...prev.mods, json.data], user: json.user || prev.user } : prev
    );
    showToast("Мод добавлен в реестр");
    return { ok: true };
  };

  const handleDeleteMod = async (modId: string) => {
    const json = await apiFetch(`/api/mods/${encodeURIComponent(modId)}`, { method: "DELETE" });
    if (json.ok) {
      setData((prev) => (prev ? { ...prev, mods: prev.mods.filter((m) => m.id !== modId) } : prev));
    }
  };

  const handleAddPlayer = async (
    worldId: string,
    payload: { nickname: string; role: string; discord: string }
  ) => {
    const json = await apiFetch(`/api/worlds/${encodeURIComponent(worldId)}/players`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    if (!json.ok) return { ok: false, errorMessage: json.error?.message };
    setData((prev) =>
      prev ? { ...prev, players: [...prev.players, json.data], user: json.user || prev.user } : prev
    );
    showToast("Игрок добавлен");
    return { ok: true };
  };

  const handleDeletePlayer = async (playerId: string) => {
    const json = await apiFetch(`/api/players/${encodeURIComponent(playerId)}`, { method: "DELETE" });
    if (json.ok) {
      setData((prev) =>
        prev ? { ...prev, players: prev.players.filter((p) => p.id !== playerId) } : prev
      );
    }
  };

  const handleImportWorld = async (rawJson: string) => {
    const json = await apiFetch("/api/worlds/import", {
      method: "POST",
      body: JSON.stringify({ rawJson })
    });
    if (!json.ok) return { ok: false, errorMessage: json.error?.message };
    setData((prev) =>
      prev
        ? {
            ...prev,
            worlds: [json.data.world, ...prev.worlds],
            coordinates: [...json.data.coordinates, ...prev.coordinates],
            mods: [...json.data.mods, ...prev.mods],
            notes: [...json.data.notes, ...prev.notes],
            players: [...json.data.players, ...prev.players],
            user: json.user || prev.user
          }
        : prev
    );
    setSelectedWorldId(json.data.world.id);
    showToast(`Импортирован мир «${json.data.world.title}» (+200 XP)`);
    return { ok: true };
  };

  const handleReadAllNotifications = async () => {
    const json = await apiFetch("/api/notifications/read-all", { method: "POST" });
    if (json.ok) {
      setData((prev) => (prev ? { ...prev, notifications: json.data } : prev));
    }
  };

  const activePanorama = useMemo(() => {
    const pid = data?.user?.themeSettings?.panoramaId || "twilight_castle";
    return PANORAMAS.find((p) => p.id === pid) || PANORAMAS[0];
  }, [data]);

  const unreadCount = useMemo(
    () => (data?.notifications || []).filter((n) => !n.read).length,
    [data]
  );

  const navItems: Array<{ id: NavSection; label: string; icon: React.ReactNode }> = [
    { id: "home", label: "Главная", icon: <HomeIcon className="w-5 h-5 shrink-0" /> },
    { id: "worlds", label: "Мои миры", icon: <GlobeBlockIcon className="w-5 h-5 shrink-0" /> },
    { id: "coordinates", label: "Журнал координат", icon: <PinBlockIcon className="w-5 h-5 shrink-0" /> },
    { id: "notes", label: "Заметки", icon: <ScrollIcon className="w-5 h-5 shrink-0" /> },
    { id: "mods", label: "Моды и игроки", icon: <PuzzleModIcon className="w-5 h-5 shrink-0" /> },
    { id: "profile", label: "Настройки профиля", icon: <GearIcon className="w-5 h-5 shrink-0" /> },
    { id: "export", label: "Экспорт данных", icon: <ExportBoxIcon className="w-5 h-5 shrink-0" /> }
  ];

  const handleNavClick = (id: NavSection) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-[#13101c] flex items-center justify-center text-[#dcd7f0] text-sm">
        Загрузка MineVault...
      </div>
    );
  }

  const profileTitle = data.user.username || "Пустой профиль";

  return (
    <div
      className="min-h-screen flex flex-col bg-[#120f1c] text-[#f4f2fa] relative"
      onMouseMove={(e) => {
        if (window.innerWidth < 1024 || newsModalOpen) return;
        const nx = (e.clientX / window.innerWidth - 0.5) * -12;
        const ny = (e.clientY / window.innerHeight - 0.5) * -8;
        setParallax({ x: Number(nx.toFixed(1)), y: Number(ny.toFixed(1)) });
      }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 h-16 shrink-0 bg-[#1a1626] border-b-2 border-[#0c0a12] shadow-[inset_0_-1px_0_rgba(124,111,171,0.22)] px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 z-40">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Открыть меню навигации"
            className="lg:hidden mv-btn-stone w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-base cursor-pointer shrink-0"
          >
            ☰
          </button>

          <button
            type="button"
            onClick={() => handleNavClick("home")}
            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer min-w-0"
          >
            <ChestIcon className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
            <span className="font-pixel text-xs sm:text-xl mv-header-wordmark whitespace-nowrap truncate">
              MineVault
            </span>
          </button>

          <div className="hidden md:flex items-center gap-3 pl-3 border-l border-[#3a3354] min-w-0">
            <PickaxeIcon className="w-6 h-6 shrink-0" />
            <p className="text-xs text-[#d6d1eb] leading-tight max-w-[260px]">
              Личный органайзер и база знаний для твоих миров Minecraft
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label={`Уведомления (${unreadCount})`}
              className="mv-btn-stone w-10 h-10 flex items-center justify-center relative cursor-pointer"
            >
              <BellIcon className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#dc2626] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] border border-[#14111f] font-mono-data leading-none">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 mv-panel p-3.5 z-50 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-[#3a3354] pb-2">
                  <span className="text-xs font-bold text-white">Уведомления</span>
                  <button
                    type="button"
                    onClick={handleReadAllNotifications}
                    className="text-[11px] text-[#a58cff] hover:text-white cursor-pointer"
                  >
                    Прочитать все
                  </button>
                </div>
                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                  {data.notifications.length === 0 ? (
                    <div className="text-xs text-[#9b94b8] py-2 text-center">Уведомлений пока нет</div>
                  ) : (
                    data.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2 rounded-[3px] text-xs border ${
                          n.read
                            ? "bg-[#171424] border-[#2c2640] text-[#9b94b8]"
                            : "bg-[#241f38] border-[#5a429c] text-[#f4f2fa]"
                        }`}
                      >
                        <div className="leading-snug">{n.title}</div>
                        <div className="text-[10px] text-[#8f88ad] mt-1 font-mono-data">{n.time}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Local Profile Button */}
          <button
            type="button"
            onClick={() => handleNavClick("profile")}
            aria-label="Открыть настройки профиля"
            className="mv-btn-stone px-2.5 py-1.5 flex items-center gap-2.5 cursor-pointer"
          >
            <UserAvatar
              avatarId={data.user.avatarId}
              customAvatarDataUrl={data.user.customAvatarDataUrl}
              frameId={data.user.avatarFrame}
              alt={profileTitle}
              className="w-8 h-8"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-white leading-tight">{profileTitle}</div>
              <div className="text-[11px] text-[#6ee05c] leading-tight">
                {data.user.username ? "Локальный профиль" : "Настроить профиль"}
              </div>
            </div>
          </button>
        </div>
      </header>

      {/* Main Body Shell */}
      <div className="flex-1 flex relative overflow-x-clip">
        {/* Background Panoramic Backdrop with Subtle Parallax */}
        <div
          className="fixed inset-0 top-16 pointer-events-none z-0 bg-cover bg-center transition-all duration-700 ease-out"
          style={{
            backgroundImage: `url(${activePanorama.imageUrl})`,
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`
          }}
          aria-hidden="true"
        />
        {/* Consistent Semi-Transparent Dark Scrim for Text Contrast */}
        <div
          className="fixed inset-0 top-16 pointer-events-none z-0 transition-opacity duration-500"
          style={{
            background:
              "linear-gradient(180deg, rgba(20, 15, 38, 0.72) 0%, rgba(20, 15, 38, 0.78) 55%, rgba(15, 11, 28, 0.88) 100%)"
          }}
          aria-hidden="true"
        />

        {/* Ambient Floating Embers */}
        {data.user.themeSettings.particlesEnabled && (
          <div className="fixed inset-0 top-16 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
            {[
              { left: "24%", top: "28%", delay: "0s" },
              { left: "48%", top: "18%", delay: "1.2s" },
              { left: "66%", top: "36%", delay: "2.1s" },
              { left: "82%", top: "24%", delay: "0.8s" },
              { left: "38%", top: "58%", delay: "1.8s" }
            ].map((dot, idx) => (
              <span
                key={idx}
                className="mv-ember absolute w-1.5 h-1.5 bg-[#ffe066]/70"
                style={{ left: dot.left, top: dot.top, animationDelay: dot.delay }}
              />
            ))}
          </div>
        )}

        {/* Mobile Drawer Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 top-16 bg-black/65 backdrop-blur-[2px] z-30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Left Sidebar */}
        <aside
          className={`${
            mobileMenuOpen
              ? "fixed inset-y-0 top-16 left-0 flex z-40 shadow-[12px_0_32px_rgba(0,0,0,0.65)]"
              : "hidden lg:flex lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] z-20"
          } w-[232px] shrink-0 bg-[#1a1626]/95 border-r-2 border-[#0c0a12] shadow-[inset_-1px_0_0_rgba(124,111,171,0.18)] flex-col justify-between p-3 pb-20 lg:pb-3 overflow-y-auto`}
          aria-label="Главное меню"
        >
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full px-3 py-2.5 flex items-center gap-3 text-left text-xs sm:text-[13px] font-semibold cursor-pointer ${
                    active ? "mv-nav-active" : "mv-nav-item text-[#dcd7f0]"
                  }`}
                >
                  {item.icon}
                  <span className="leading-snug">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#322c4a] text-[11px] text-[#9b94b8] px-1.5 leading-relaxed">
            <div className="font-semibold text-[#d2cde6]">Локальное хранение</div>
            <div className="font-mono-data truncate mt-0.5">data/minevault.db.json</div>
          </div>
        </aside>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 relative z-10 p-4 pb-20 sm:p-6 overflow-y-auto">
          <div className="max-w-[1220px] mx-auto">
            {activeTab === "home" && (
              <HomeDashboard
                user={data.user}
                worldsCount={data.worlds.length}
                notesCount={data.notes.length}
                playersCount={data.players.length}
                coordinatesCount={data.coordinates.length}
                modsCount={data.mods.length}
                news={data.news}
                isPlaying={isPlaying}
                trackIndex={trackIndex}
                trackProgress={trackProgress}
                volume={volume}
                onNavigate={handleNavClick}
                onTogglePlay={handleTogglePlay}
                onPrevTrack={() => handleSelectTrack(trackIndex - 1)}
                onNextTrack={() => handleSelectTrack(trackIndex + 1)}
                onVolumeChange={handleVolumeChange}
                onUpdateMotto={async (motto) => {
                  await handleUpdateProfile({ motto });
                  showToast("Цитата профиля обновлена");
                }}
                onOpenNewsModal={() => setNewsModalOpen(true)}
                onWolfPet={() => showToast("Волк рад тебе! ♥")}
              />
            )}

            {activeTab === "worlds" && (
              <WorldsView
                worlds={data.worlds}
                coordinates={data.coordinates}
                notes={data.notes}
                mods={data.mods}
                selectedWorldId={selectedWorldId}
                onSelectWorld={setSelectedWorldId}
                onOpenSection={handleNavClick}
                onCreateWorld={handleCreateWorld}
                onUpdateWorld={handleUpdateWorld}
                onDeleteWorld={handleDeleteWorld}
                onCopyText={handleCopyText}
              />
            )}

            {activeTab === "coordinates" && (
              <CoordinatesView
                worlds={data.worlds}
                coordinates={data.coordinates}
                selectedWorldId={selectedWorldId}
                onSelectWorld={setSelectedWorldId}
                onAddCoordinate={handleAddCoordinate}
                onDeleteCoordinate={handleDeleteCoordinate}
                onCopyText={handleCopyText}
              />
            )}

            {activeTab === "notes" && (
              <NotesAndToolsView
                worlds={data.worlds}
                notes={data.notes}
                selectedWorldId={selectedWorldId}
                onSelectWorld={setSelectedWorldId}
                onAddNote={handleAddNote}
                onToggleNote={handleToggleNote}
                onDeleteNote={handleDeleteNote}
              />
            )}

            {activeTab === "mods" && (
              <ModsAndPlayersView
                worlds={data.worlds}
                mods={data.mods}
                players={data.players}
                selectedWorldId={selectedWorldId}
                onSelectWorld={setSelectedWorldId}
                onAddMod={handleAddMod}
                onDeleteMod={handleDeleteMod}
                onAddPlayer={handleAddPlayer}
                onDeletePlayer={handleDeletePlayer}
                onCopyText={handleCopyText}
              />
            )}

            {activeTab === "profile" && (
              <ProfileSettingsView
                user={data.user}
                isPlaying={isPlaying}
                onUpdateProfile={handleUpdateProfile}
                onResetProfile={handleResetProfile}
                onSelectTrack={handleSelectTrack}
                onTogglePlay={handleTogglePlay}
              />
            )}

            {activeTab === "export" && (
              <ExportDataView
                worlds={data.worlds}
                coordinates={data.coordinates}
                notes={data.notes}
                mods={data.mods}
                players={data.players}
                selectedWorldId={selectedWorldId}
                onSelectWorld={setSelectedWorldId}
                onCopyText={handleCopyText}
                onImportWorld={handleImportWorld}
              />
            )}
          </div>
        </main>
      </div>

      {/* News Modal */}
      {newsModalOpen && (
        <div
          onClick={() => setNewsModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overscroll-contain touch-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mv-panel w-full max-w-lg p-6 flex flex-col gap-4 touch-auto"
          >
            <div className="flex items-center justify-between border-b border-[#3a3354] pb-3">
              <h2 id="news-modal-title" className="text-base font-extrabold text-white">
                Новости и обновления MineVault
              </h2>
              <button
                type="button"
                onClick={() => setNewsModalOpen(false)}
                className="mv-btn-stone px-2.5 py-1 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col gap-3 max-h-96 overflow-y-auto">
              {data.news.map((item) => (
                <div key={item.id} className="bg-[#161322] border border-[#322c4a] p-3.5 rounded-[4px]">
                  <div className="text-[11px] text-[#a9a2c4] font-mono-data">{item.date}</div>
                  <div className="text-sm font-bold text-white mt-0.5">{item.title}</div>
                  <p className="text-xs text-[#cbc5e3] mt-1 leading-relaxed">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-16 sm:bottom-5 right-4 sm:right-5 z-50 mv-panel px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#d9f99d] border-[#4bc457] max-w-[calc(100vw-2rem)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
