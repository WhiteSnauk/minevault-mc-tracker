import React, { useMemo, useState } from "react";
import { EnchantCubeIcon, FriendsIcon } from "./PixelIcons";
import type { WorldCard, WorldMod, WorldPlayer } from "../types/minevault";

interface ModsAndPlayersViewProps {
  worlds: WorldCard[];
  mods: WorldMod[];
  players: WorldPlayer[];
  selectedWorldId: string;
  onSelectWorld: (worldId: string) => void;
  onAddMod: (
    worldId: string,
    payload: { modName: string; modVersion: string; side: string }
  ) => Promise<{ ok: boolean; errorMessage?: string }>;
  onDeleteMod: (modId: string) => Promise<void>;
  onAddPlayer: (
    worldId: string,
    payload: { nickname: string; role: string; discord: string }
  ) => Promise<{ ok: boolean; errorMessage?: string }>;
  onDeletePlayer: (playerId: string) => Promise<void>;
  onCopyText: (label: string, value: string) => void;
}

export const ModsAndPlayersView: React.FC<ModsAndPlayersViewProps> = ({
  worlds,
  mods,
  players,
  selectedWorldId,
  onSelectWorld,
  onAddMod,
  onDeleteMod,
  onAddPlayer,
  onDeletePlayer,
  onCopyText
}) => {
  const activeWorld = worlds.find((w) => w.id === selectedWorldId) || worlds[0];
  const activeWorldId = activeWorld?.id || "";

  const [modName, setModName] = useState("");
  const [modVersion, setModVersion] = useState("");
  const [modSide, setModSide] = useState("Client/Server");
  const [modSearch, setModSearch] = useState("");
  const [modError, setModError] = useState("");

  const [nickname, setNickname] = useState("");
  const [role, setRole] = useState("Строитель");
  const [discord, setDiscord] = useState("");
  const [playerError, setPlayerError] = useState("");

  const worldMods = useMemo(() => {
    const q = modSearch.trim().toLowerCase();
    return mods.filter((m) => {
      if (m.worldId !== activeWorldId) return false;
      if (!q) return true;
      return m.modName.toLowerCase().includes(q) || m.side.toLowerCase().includes(q);
    });
  }, [mods, activeWorldId, modSearch]);

  const worldPlayers = useMemo(
    () => players.filter((p) => p.worldId === activeWorldId),
    [players, activeWorldId]
  );

  const handleModSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorldId) {
      setModError("Сначала создайте мир во вкладке «Мои миры».");
      return;
    }
    setModError("");
    const res = await onAddMod(activeWorldId, { modName, modVersion, side: modSide });
    if (!res.ok) {
      setModError(res.errorMessage || "Не удалось добавить мод.");
      return;
    }
    setModName("");
    setModVersion("");
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorldId) {
      setPlayerError("Сначала создайте мир во вкладке «Мои миры».");
      return;
    }
    setPlayerError("");
    const res = await onAddPlayer(activeWorldId, { nickname, role, discord });
    if (!res.ok) {
      setPlayerError(res.errorMessage || "Не удалось добавить игрока.");
      return;
    }
    setNickname("");
    setDiscord("");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="mv-panel p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <EnchantCubeIcon className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white" style={{ textWrap: "balance" }}>
              Реестр модов и игроков
            </h1>
            <p className="text-xs sm:text-sm text-[#b0aac8] mt-0.5">
              Фиксируйте версии модификаций и друзей, с которыми играете в этом мире
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="mods-world-select" className="text-xs font-semibold text-[#c7c0df]">
            Мир:
          </label>
          <select
            id="mods-world-select"
            value={activeWorldId}
            onChange={(e) => onSelectWorld(e.target.value)}
            disabled={worlds.length === 0}
            className="mv-input px-3 py-2 text-sm font-semibold min-w-[200px]"
          >
            {worlds.length === 0 ? (
              <option value="">Сначала создайте мир</option>
            ) : (
              worlds.map((w) => (
                <option key={w.id} value={w.id}>{w.title}</option>
              ))
            )}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        <section className="mv-panel p-5 flex flex-col gap-4" aria-label="Реестр модификаций">
          <div className="flex items-center justify-between border-b border-[#3a3354] pb-2">
            <h2 className="text-base font-bold text-white">Модификации ({worldMods.length})</h2>
            {worldMods.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    "Список модов",
                    worldMods.map((m) => `${m.modName} (${m.modVersion}) [${m.side}]`).join("\n")
                  )
                }
                className="mv-btn-stone px-3 py-1 text-xs cursor-pointer"
              >
                Копировать список
              </button>
            )}
          </div>

          {modError && (
            <div role="alert" className="bg-[#421822] border border-[#ef4444] text-[#fecaca] px-3 py-2 text-xs rounded">
              {modError}
            </div>
          )}

          <form onSubmit={handleModSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={modName}
              onChange={(e) => setModName(e.target.value)}
              aria-label="Название мода"
              placeholder="Название мода (напр. Sodium)"
              className="mv-input px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={modVersion}
              onChange={(e) => setModVersion(e.target.value)}
              aria-label="Версия мода"
              placeholder="Версия (напр. 0.6.5)"
              className="mv-input px-3 py-2 text-xs sm:text-sm font-mono-data"
            />
            <div className="flex gap-2">
              <select
                aria-label="Сторона мода"
                value={modSide}
                onChange={(e) => setModSide(e.target.value)}
                className="mv-input px-2.5 py-2 text-xs flex-1"
              >
                <option value="Client/Server">Client/Server</option>
                <option value="Client">Client</option>
                <option value="Server">Server</option>
              </select>
              <button
                type="submit"
                disabled={!activeWorldId}
                className="mv-btn-green px-3.5 py-2 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                +
              </button>
            </div>
          </form>

          <input
            type="search"
            value={modSearch}
            onChange={(e) => setModSearch(e.target.value)}
            aria-label="Фильтр модов"
            placeholder="Поиск по модам..."
            className="mv-input px-3 py-1.5 text-xs"
          />

          {worldMods.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#8f88ad] text-center py-6">
              {worlds.length === 0
                ? "Сначала создайте мир во вкладке «Мои миры»."
                : "В этом мире пока не добавлены моды."}
            </p>
          ) : (
            <div className="divide-y divide-[#2f2945]">
              {worldMods.map((mod) => (
                <div key={mod.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <span className="font-bold text-white">{mod.modName}</span>
                    <span className="text-xs text-[#a9a2c4] ml-2 font-mono-data">v{mod.modVersion}</span>
                    <span className="text-xs text-[#8f88ad] ml-2">· {mod.side}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMod(mod.id)}
                    aria-label={`Удалить мод ${mod.modName}`}
                    className="px-2 py-1 text-xs bg-[#3c1b25] border border-[#7f2b3f] text-[#fca5a5] rounded-[3px] cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mv-panel p-5 flex flex-col gap-4" aria-label="Игроки мира">
          <div className="flex items-center gap-2.5 border-b border-[#3a3354] pb-2">
            <FriendsIcon className="w-6 h-6" />
            <h2 className="text-base font-bold text-white">Игроки мира ({worldPlayers.length})</h2>
          </div>

          {playerError && (
            <div role="alert" className="bg-[#421822] border border-[#ef4444] text-[#fecaca] px-3 py-2 text-xs rounded">
              {playerError}
            </div>
          )}

          <form onSubmit={handlePlayerSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              aria-label="Никнейм Minecraft"
              placeholder="Ник Minecraft"
              className="mv-input px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              aria-label="Роль игрока"
              placeholder="Роль (напр. Редстоунер)"
              className="mv-input px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={discord}
              onChange={(e) => setDiscord(e.target.value)}
              aria-label="Discord участника"
              placeholder="Discord (необязательно)"
              className="mv-input px-3 py-2 text-xs sm:text-sm"
            />
            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={!activeWorldId}
                className="mv-btn-green w-full sm:w-auto px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                + Добавить игрока
              </button>
            </div>
          </form>

          {worldPlayers.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#8f88ad] text-center py-6">
              {worlds.length === 0
                ? "Сначала создайте мир во вкладке «Мои миры»."
                : "Список игроков пуст. Добавьте друзей, с которыми играете в этом мире."}
            </p>
          ) : (
            <div className="divide-y divide-[#2f2945]">
              {worldPlayers.map((pl) => (
                <div key={pl.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-white">{pl.nickname}</div>
                    <div className="text-xs text-[#b0aac8]">
                      {pl.role}
                      {pl.discord ? ` · ${pl.discord}` : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePlayer(pl.id)}
                    aria-label={`Удалить игрока ${pl.nickname}`}
                    className="px-2 py-1 text-xs bg-[#3c1b25] border border-[#7f2b3f] text-[#fca5a5] rounded-[3px] cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
