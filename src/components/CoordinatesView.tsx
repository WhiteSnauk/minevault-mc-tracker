import React, { useMemo, useState } from "react";
import { PinBlockIcon } from "./PixelIcons";
import { COORD_CATEGORIES } from "../constants/assets";
import { calculateDistance2D, calculateDistance3D } from "../utils/minecraftMath";
import type { CoordinatePoint, Dimension, WorldCard } from "../types/minevault";

interface CoordinatesViewProps {
  worlds: WorldCard[];
  coordinates: CoordinatePoint[];
  selectedWorldId: string;
  onSelectWorld: (worldId: string) => void;
  onAddCoordinate: (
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
  ) => Promise<{ ok: boolean; errorMessage?: string }>;
  onDeleteCoordinate: (coordId: string) => Promise<void>;
  onCopyText: (label: string, value: string) => void;
}

export const CoordinatesView: React.FC<CoordinatesViewProps> = ({
  worlds,
  coordinates,
  selectedWorldId,
  onSelectWorld,
  onAddCoordinate,
  onDeleteCoordinate,
  onCopyText
}) => {
  const activeWorld = worlds.find((w) => w.id === selectedWorldId) || worlds[0];
  const activeWorldId = activeWorld?.id || "";

  const [dimFilter, setDimFilter] = useState<"ALL" | Dimension>("ALL");
  const [catFilter, setCatFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [dimension, setDimension] = useState<Dimension>("Overworld");
  const [xInput, setXInput] = useState("0");
  const [yInput, setYInput] = useState("64");
  const [zInput, setZInput] = useState("0");
  const [category, setCategory] = useState("База");
  const [autoNetherPortal, setAutoNetherPortal] = useState(true);
  const [formError, setFormError] = useState("");

  const [pointAId, setPointAId] = useState<string>("");
  const [pointBId, setPointBId] = useState<string>("");

  const worldCoords = useMemo(() => {
    return coordinates.filter((c) => c.worldId === activeWorldId);
  }, [coordinates, activeWorldId]);

  const filteredCoords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return worldCoords.filter((c) => {
      if (dimFilter !== "ALL" && c.dimension !== dimFilter) return false;
      if (catFilter !== "ALL" && c.category !== catFilter) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    });
  }, [worldCoords, dimFilter, catFilter, search]);

  const pointA = worldCoords.find((c) => c.id === pointAId) || worldCoords[0];
  const pointB = worldCoords.find((c) => c.id === pointBId) || worldCoords[1];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorldId) {
      setFormError("Сначала создайте мир во вкладке «Мои миры».");
      return;
    }
    setFormError("");
    const res = await onAddCoordinate(activeWorldId, {
      name,
      dimension,
      x: Number(xInput),
      y: Number(yInput),
      z: Number(zInput),
      category,
      autoNetherPortal: dimension !== "The End" ? autoNetherPortal : false
    });
    if (!res.ok) {
      setFormError(res.errorMessage || "Не удалось сохранить координату.");
      return;
    }
    setName("");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="mv-panel p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <PinBlockIcon className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white" style={{ textWrap: "balance" }}>
              Навигационный журнал координат
            </h1>
            <p className="text-xs sm:text-sm text-[#b0aac8] mt-0.5">
              Сохраняйте важные точки по измерениям и копируйте команды телепортации в один клик
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="coord-world-select" className="text-xs font-semibold text-[#c7c0df] whitespace-nowrap">
            Мир:
          </label>
          <select
            id="coord-world-select"
            value={activeWorldId}
            onChange={(e) => onSelectWorld(e.target.value)}
            disabled={worlds.length === 0}
            className="mv-input px-3 py-2 text-sm font-semibold min-w-[200px]"
          >
            {worlds.length === 0 ? (
              <option value="">Сначала создайте мир</option>
            ) : (
              worlds.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Add Coordinate Form + Distance Between Points */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-4 items-start">
        <form onSubmit={handleSubmit} className="mv-panel p-5 flex flex-col gap-3.5" aria-label="Добавить координату">
          <h2 className="text-base font-bold text-white border-b border-[#3a3354] pb-2">
            Новая навигационная точка
          </h2>
          {formError && (
            <div role="alert" className="bg-[#421822] border-2 border-[#ef4444] text-[#fecaca] px-3 py-2 text-xs rounded-[3px]">
              Ошибка: {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="coord-name" className="text-xs text-[#c7c0df]">
                Название точки *
              </label>
              <input
                id="coord-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например: Портал в крепость"
                className="mv-input px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="coord-cat" className="text-xs text-[#c7c0df]">
                Категория
              </label>
              <select
                id="coord-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mv-input px-3 py-2 text-sm"
              >
                {COORD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="coord-dim" className="text-xs text-[#c7c0df]">
                Измерение
              </label>
              <select
                id="coord-dim"
                value={dimension}
                onChange={(e) => setDimension(e.target.value as Dimension)}
                className="mv-input px-3 py-2 text-sm"
              >
                <option value="Overworld">Overworld</option>
                <option value="The Nether">The Nether</option>
                <option value="The End">The End</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="coord-x" className="text-xs text-[#c7c0df]">X</label>
              <input
                id="coord-x"
                type="number"
                value={xInput}
                onChange={(e) => setXInput(e.target.value)}
                className="mv-input px-3 py-2 text-sm font-mono-data"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="coord-y" className="text-xs text-[#c7c0df]">Y (-64..320)</label>
              <input
                id="coord-y"
                type="number"
                value={yInput}
                onChange={(e) => setYInput(e.target.value)}
                className="mv-input px-3 py-2 text-sm font-mono-data"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="coord-z" className="text-xs text-[#c7c0df]">Z</label>
              <input
                id="coord-z"
                type="number"
                value={zInput}
                onChange={(e) => setZInput(e.target.value)}
                className="mv-input px-3 py-2 text-sm font-mono-data"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {dimension !== "The End" ? (
              <label className="inline-flex items-center gap-2 text-xs text-[#d2cde6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoNetherPortal}
                  onChange={(e) => setAutoNetherPortal(e.target.checked)}
                  className="w-4 h-4 accent-[#8b5cf6]"
                />
                <span>Автоматически создать парный портал 1:8</span>
              </label>
            ) : (
              <span className="text-xs text-[#8f88ad]">Для The End парный портал не создаётся</span>
            )}

            <button
              type="submit"
              disabled={!activeWorldId}
              className="mv-btn-green px-5 py-2 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              + Сохранить точку
            </button>
          </div>
        </form>

        <section className="mv-panel p-5 flex flex-col gap-3" aria-label="Расстояние между точками">
          <h2 className="text-base font-bold text-white border-b border-[#3a3354] pb-2">
            Расстояние между точками
          </h2>
          {worldCoords.length >= 2 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="dist-a" className="text-xs text-[#c7c0df]">Точка А</label>
                  <select
                    id="dist-a"
                    aria-label="Точка А"
                    value={pointA?.id || ""}
                    onChange={(e) => setPointAId(e.target.value)}
                    className="mv-input px-2.5 py-2 text-xs"
                  >
                    {worldCoords.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="dist-b" className="text-xs text-[#c7c0df]">Точка Б</label>
                  <select
                    id="dist-b"
                    aria-label="Точка Б"
                    value={pointB?.id || ""}
                    onChange={(e) => setPointBId(e.target.value)}
                    className="mv-input px-2.5 py-2 text-xs"
                  >
                    {worldCoords.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              {pointA && pointB && (
                <div className="bg-[#151221] border border-[#322c4a] p-3.5 rounded-[4px] flex items-center justify-between text-xs text-[#d2cde6] font-mono-data">
                  <span>По XZ: <strong className="text-white">{calculateDistance2D(pointA.x, pointA.z, pointB.x, pointB.z)} бл.</strong></span>
                  <span>По XYZ: <strong className="text-white">{calculateDistance3D(pointA.x, pointA.y, pointA.z, pointB.x, pointB.y, pointB.z)} бл.</strong></span>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[#8f88ad] leading-relaxed">
              Сохраните минимум 2 точки в выбранном мире, чтобы мгновенно измерять дистанцию в блоках.
            </p>
          )}
        </section>
      </div>

      {/* Coordinates Table */}
      <section className="mv-panel p-5 flex flex-col gap-3.5" aria-label="Список координат">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1 bg-[#14111f] p-1 border border-[#352f4d] rounded-[4px]">
            {(["ALL", "Overworld", "The Nether", "The End"] as const).map((dim) => (
              <button
                key={dim}
                type="button"
                onClick={() => setDimFilter(dim)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-[3px] cursor-pointer whitespace-nowrap ${
                  dimFilter === dim ? "mv-nav-active text-white" : "text-[#b0aac8] hover:text-white"
                }`}
              >
                {dim === "ALL" ? "Все" : dim}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Фильтр по категории"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="mv-input px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">Все категории</option>
              {COORD_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Поиск координат"
              placeholder="Поиск точки..."
              className="mv-input px-3 py-1.5 text-xs w-40 sm:w-48"
            />
          </div>
        </div>

        {filteredCoords.length === 0 ? (
          <div className="p-8 text-center text-xs sm:text-sm text-[#b0aac8] border border-dashed border-[#3a3354] rounded-[4px]">
            {worlds.length === 0
              ? "Сначала создайте мир во вкладке «Мои миры», чтобы сохранять координаты."
              : "Нет координат для выбранных фильтров."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#3a3354] text-[11px] text-[#a9a2c4]">
                  <th className="py-2 pr-3 font-semibold">Точка</th>
                  <th className="py-2 pr-3 font-semibold">Измерение</th>
                  <th className="py-2 pr-3 font-semibold text-right">X</th>
                  <th className="py-2 pr-3 font-semibold text-right">Y</th>
                  <th className="py-2 pr-3 font-semibold text-right">Z</th>
                  <th className="py-2 text-right font-semibold">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2c2640] text-xs sm:text-sm">
                {filteredCoords.map((pt) => (
                  <tr key={pt.id} className="hover:bg-[#2b2540]/60">
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-white">{pt.name}</div>
                      <div className="text-[11px] text-[#9b94b8]">{pt.category}</div>
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={
                          pt.dimension === "Overworld"
                            ? "text-[#6ee05c]"
                            : pt.dimension === "The Nether"
                              ? "text-[#f87171]"
                              : "text-[#c084fc]"
                        }
                      >
                        {pt.dimension}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono-data text-[#f4f2fa]">{pt.x}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-data text-[#f4f2fa]">{pt.y}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-data text-[#f4f2fa]">{pt.z}</td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onCopyText("Команда /tp", `/tp @s ${pt.x} ${pt.y} ${pt.z}`)}
                          className="mv-btn-stone px-2.5 py-1 text-xs cursor-pointer"
                          title="Скопировать команду телепорта"
                        >
                          /tp
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCoordinate(pt.id)}
                          aria-label={`Удалить точку ${pt.name}`}
                          className="px-2 py-1 text-xs bg-[#3c1b25] border border-[#7f2b3f] text-[#fca5a5] hover:bg-[#522130] rounded-[3px] cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
