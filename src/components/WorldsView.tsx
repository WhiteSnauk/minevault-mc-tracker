import React, { useMemo, useState } from "react";
import { GrassBlockIcon } from "./PixelIcons";
import { MC_LOADERS, MC_VERSIONS, MC_VERSION_GROUPS } from "../constants/assets";
import type { CoordinatePoint, NavSection, WorldCard, WorldMod, WorldNote } from "../types/minevault";

interface WorldsViewProps {
  worlds: WorldCard[];
  coordinates: CoordinatePoint[];
  notes: WorldNote[];
  mods: WorldMod[];
  selectedWorldId: string;
  onSelectWorld: (worldId: string) => void;
  onOpenSection: (tab: NavSection) => void;
  onCreateWorld: (payload: {
    title: string;
    mcVersion: string;
    coreType: string;
    seed: string;
  }) => Promise<{ ok: boolean; errorMessage?: string }>;
  onUpdateWorld: (
    worldId: string,
    updates: { title?: string }
  ) => Promise<{ ok: boolean; errorMessage?: string }>;
  onDeleteWorld: (worldId: string) => Promise<void>;
  onCopyText: (label: string, value: string) => void;
}

export const WorldsView: React.FC<WorldsViewProps> = ({
  worlds,
  coordinates,
  notes,
  mods,
  selectedWorldId,
  onSelectWorld,
  onOpenSection,
  onCreateWorld,
  onUpdateWorld,
  onDeleteWorld,
  onCopyText
}) => {
  const [search, setSearch] = useState("");
  const [loaderFilter, setLoaderFilter] = useState<string>("ALL");
  const [showCreate, setShowCreate] = useState(false);

  // Create form state
  const [title, setTitle] = useState("");
  const [mcVersion, setMcVersion] = useState(MC_VERSIONS[0] || "1.21.5");
  const [coreType, setCoreType] = useState("Vanilla");
  const [seed, setSeed] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edit inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editError, setEditError] = useState("");

  const filteredWorlds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return worlds.filter((w) => {
      if (loaderFilter !== "ALL" && w.coreType !== loaderFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.seed.toLowerCase().includes(q) ||
        w.coreType.toLowerCase().includes(q) ||
        w.mcVersion.toLowerCase().includes(q)
      );
    });
  }, [worlds, search, loaderFilter]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    const res = await onCreateWorld({
      title,
      mcVersion,
      coreType,
      seed: seed.trim() || "Не указан"
    });
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.errorMessage || "Не удалось создать мир.");
      return;
    }
    setTitle("");
    setSeed("");
    setShowCreate(false);
  };

  const startEdit = (w: WorldCard) => {
    setEditingId(w.id);
    setEditTitle(w.title);
    setEditError("");
  };

  const handleEditSubmit = async (e: React.FormEvent, world: WorldCard) => {
    e.preventDefault();
    setEditError("");
    const res = await onUpdateWorld(world.id, { title: editTitle });
    if (!res.ok) {
      setEditError(res.errorMessage || "Не удалось обновить карточку.");
      return;
    }
    setEditingId(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header Bar */}
      <div className="mv-panel p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GrassBlockIcon className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white" style={{ textWrap: "balance" }}>
              Мои миры Minecraft
            </h1>
            <p className="text-xs sm:text-sm text-[#b0aac8] mt-0.5">
              Личный каталог ваших миров — все миры сохраняются локально на вашем ПК
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowCreate((v) => !v);
            setFormError("");
          }}
          className="mv-btn-green px-5 py-2.5 text-sm font-bold cursor-pointer whitespace-nowrap self-start lg:self-auto"
        >
          {showCreate ? "✕ Закрыть форму" : "+ Создать мир"}
        </button>
      </div>

      {/* Create World Panel */}
      {showCreate && (
        <form onSubmit={handleCreateSubmit} className="mv-panel p-5 flex flex-col gap-4" aria-label="Создание мира">
          <h2 className="text-base font-bold text-white border-b border-[#3a3354] pb-2">
            Новый личный мир
          </h2>

          {formError && (
            <div role="alert" className="bg-[#421822] border-2 border-[#ef4444] text-[#fecaca] px-3.5 py-2.5 text-xs sm:text-sm rounded-[3px]">
              Ошибка: {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="world-title" className="text-xs font-semibold text-[#d2cde6]">
                Название мира *
              </label>
              <input
                id="world-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например: Уютный лес"
                className="mv-input px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="world-version" className="text-xs font-semibold text-[#d2cde6]">
                Версия Minecraft
              </label>
              <select
                id="world-version"
                value={mcVersion}
                onChange={(e) => setMcVersion(e.target.value)}
                className="mv-input px-3 py-2 text-sm font-mono-data"
              >
                {MC_VERSION_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.versions.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="world-loader" className="text-xs font-semibold text-[#d2cde6]">
                Ядро / Загрузчик
              </label>
              <select
                id="world-loader"
                value={coreType}
                onChange={(e) => setCoreType(e.target.value)}
                className="mv-input px-3 py-2 text-sm"
              >
                {MC_LOADERS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="world-seed" className="text-xs font-semibold text-[#d2cde6]">
                Сид мира (Seed)
              </label>
              <input
                id="world-seed"
                type="text"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder="Например: -8420917420"
                className="mv-input px-3 py-2 text-sm font-mono-data"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#3a3354]">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="mv-btn-stone px-4 py-2 text-xs sm:text-sm cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="mv-btn-green px-5 py-2 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Сохранение..." : "Сохранить мир"}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="mv-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1">
          <label htmlFor="world-search" className="sr-only">
            Поиск по названию, версии или сиду
          </label>
          <input
            id="world-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию, версии или сиду..."
            className="mv-input px-3.5 py-2 text-sm w-full"
          />
        </div>

        <select
          aria-label="Фильтр по загрузчику"
          value={loaderFilter}
          onChange={(e) => setLoaderFilter(e.target.value)}
          className="mv-input px-3 py-2 text-xs font-semibold"
        >
          <option value="ALL">Все загрузчики</option>
          {MC_LOADERS.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      {/* Worlds Grid */}
      {filteredWorlds.length === 0 ? (
        <div className="mv-panel p-8 text-center flex flex-col items-center gap-3">
          <GrassBlockIcon className="w-12 h-12 opacity-80" />
          <h3 className="text-base font-bold text-white">
            {worlds.length === 0 ? "У вас пока нет сохранённых миров" : "Миры не найдены"}
          </h3>
          <p className="text-xs sm:text-sm text-[#b0aac8] max-w-md">
            {worlds.length === 0
              ? "Создайте свой первый личный мир, чтобы записывать координаты, заметки, моды и игроков."
              : "Попробуйте изменить параметры поиска или выберите другой загрузчик."}
          </p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="mv-btn-green px-4 py-2 text-xs font-bold cursor-pointer mt-1"
          >
            + Создать первый мир
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredWorlds.map((world) => {
            const worldCoords = coordinates.filter((c) => c.worldId === world.id).length;
            const worldNotes = notes.filter((n) => n.worldId === world.id).length;
            const worldMods = mods.filter((m) => m.worldId === world.id).length;
            const isSelected = selectedWorldId === world.id;
            const isEditing = editingId === world.id;

            return (
              <article
                key={world.id}
                className={`mv-card p-5 flex flex-col justify-between gap-4 ${
                  isSelected ? "ring-2 ring-[#8b5cf6]" : ""
                }`}
              >
                {isEditing ? (
                  <form onSubmit={(e) => handleEditSubmit(e, world)} className="flex flex-col gap-3">
                    <div className="text-sm font-bold text-white">Переименование мира</div>
                    {editError && (
                      <div role="alert" className="bg-[#421822] border border-[#ef4444] text-[#fecaca] px-3 py-2 text-xs rounded">
                        {editError}
                      </div>
                    )}
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label="Название мира"
                      className="mv-input px-3 py-2 text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="mv-btn-stone px-3 py-1.5 text-xs cursor-pointer"
                      >
                        Отмена
                      </button>
                      <button type="submit" className="mv-btn-green px-3.5 py-1.5 text-xs font-bold cursor-pointer">
                        Сохранить
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-11 h-11 shrink-0 bg-[#171424] border border-[#3a3354] flex items-center justify-center rounded-[3px]">
                            <GrassBlockIcon className="w-8 h-8" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-extrabold text-white truncate">{world.title}</h3>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#b0aac8] mt-1">
                              <span>Личный мир</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-data">{world.mcVersion}</span>
                              <span aria-hidden="true">·</span>
                              <span>{world.coreType}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectWorld(world.id)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-[3px] cursor-pointer whitespace-nowrap shrink-0 ${
                            isSelected ? "mv-nav-active text-white" : "mv-btn-stone"
                          }`}
                        >
                          {isSelected ? "Активный" : "Выбрать"}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4 text-xs">
                        <div className="bg-[#161322] border border-[#2f2945] px-3 py-2 rounded-[3px] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] text-[#8f88ad]">Сид (Seed)</div>
                            <div className="font-mono-data text-[#e9e5f5] truncate">{world.seed}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onCopyText("Сид мира", world.seed)}
                            className="text-xs text-[#a58cff] hover:text-white cursor-pointer shrink-0"
                          >
                            Копия
                          </button>
                        </div>

                        <div className="bg-[#161322] border border-[#2f2945] px-3 py-2 rounded-[3px]">
                          <div className="text-[11px] text-[#8f88ad]">Профиль</div>
                          <div className="text-[#e9e5f5] truncate">{world.ownerName || "Локальный профиль"}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#3a3354]">
                      <div className="flex items-center gap-3 text-xs text-[#b0aac8] font-mono-data">
                        <span>Точек: {worldCoords}</span>
                        <span aria-hidden="true">·</span>
                        <span>Заметок: {worldNotes}</span>
                        <span aria-hidden="true">·</span>
                        <span>Модов: {worldMods}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectWorld(world.id);
                            onOpenSection("coordinates");
                          }}
                          className="mv-btn-stone px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Координаты
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(world)}
                          className="mv-btn-stone px-3 py-1.5 text-xs cursor-pointer"
                        >
                          Изменить
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWorld(world.id)}
                          aria-label={`Удалить мир ${world.title}`}
                          className="px-2.5 py-1.5 text-xs bg-[#3c1b25] border border-[#7f2b3f] text-[#fca5a5] hover:bg-[#522130] rounded-[3px] cursor-pointer"
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
