import React, { useMemo, useState } from "react";
import { ChestIcon } from "./PixelIcons";
import { formatWorldExportTxt } from "../utils/minecraftMath";
import type {
  CoordinatePoint,
  WorldCard,
  WorldMod,
  WorldNote,
  WorldPlayer
} from "../types/minevault";

interface ExportDataViewProps {
  worlds: WorldCard[];
  coordinates: CoordinatePoint[];
  notes: WorldNote[];
  mods: WorldMod[];
  players: WorldPlayer[];
  selectedWorldId: string;
  onSelectWorld: (worldId: string) => void;
  onCopyText: (label: string, value: string) => void;
  onImportWorld: (rawJson: string) => Promise<{ ok: boolean; errorMessage?: string }>;
}

export const ExportDataView: React.FC<ExportDataViewProps> = ({
  worlds,
  coordinates,
  notes,
  mods,
  players,
  selectedWorldId,
  onSelectWorld,
  onCopyText,
  onImportWorld
}) => {
  const activeWorld = worlds.find((w) => w.id === selectedWorldId) || worlds[0];
  const [format, setFormat] = useState<"json" | "txt">("json");
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");

  const exportPayload = useMemo(() => {
    if (!activeWorld) return null;
    return {
      title: activeWorld.title,
      mode: activeWorld.mode,
      mcVersion: activeWorld.mcVersion,
      coreType: activeWorld.coreType,
      seed: activeWorld.seed,
      coordinates: coordinates.filter((c) => c.worldId === activeWorld.id),
      notes: notes.filter((n) => n.worldId === activeWorld.id),
      mods: mods.filter((m) => m.worldId === activeWorld.id),
      players: players.filter((p) => p.worldId === activeWorld.id)
    };
  }, [activeWorld, coordinates, notes, mods, players]);

  const previewText = useMemo(() => {
    if (!exportPayload) return "";
    if (format === "json") {
      return JSON.stringify(exportPayload, null, 2);
    }
    return formatWorldExportTxt(exportPayload);
  }, [exportPayload, format]);

  const handleDownload = () => {
    if (!activeWorld || !previewText) return;
    const blob = new Blob([previewText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeWorld.title.replace(/\s+/g, "_").toLowerCase()}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportError("");
    setImportSuccess("");
    const res = await onImportWorld(importJson);
    if (!res.ok) {
      setImportError(res.errorMessage || "Ошибка импорта.");
      return;
    }
    setImportJson("");
    setImportSuccess("Мир успешно импортирован в ваш каталог!");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="mv-panel p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <ChestIcon className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white" style={{ textWrap: "balance" }}>
              Экспорт и резервное копирование
            </h1>
            <p className="text-xs sm:text-sm text-[#b0aac8] mt-0.5">
              Выгружайте свои миры в JSON или TXT и импортируйте сохранённые архивы обратно
            </p>
          </div>
        </div>

        <select
          aria-label="Мир для экспорта"
          value={activeWorld?.id || ""}
          onChange={(e) => onSelectWorld(e.target.value)}
          disabled={worlds.length === 0}
          className="mv-input px-3 py-2 text-sm font-semibold min-w-[200px]"
        >
          {worlds.length === 0 ? (
            <option value="">Нет доступных миров</option>
          ) : (
            worlds.map((w) => (
              <option key={w.id} value={w.id}>{w.title}</option>
            ))
          )}
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_1fr] gap-5 items-start">
        <section className="mv-panel p-5 flex flex-col gap-3.5" aria-label="Предпросмотр экспорта">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3a3354] pb-2.5">
            <div className="flex items-center gap-1 bg-[#14111f] p-1 border border-[#352f4d] rounded-[4px]">
              <button
                type="button"
                onClick={() => setFormat("json")}
                className={`px-3 py-1 text-xs font-bold rounded-[3px] cursor-pointer ${
                  format === "json" ? "mv-nav-active text-white" : "text-[#b0aac8]"
                }`}
              >
                JSON
              </button>
              <button
                type="button"
                onClick={() => setFormat("txt")}
                className={`px-3 py-1 text-xs font-bold rounded-[3px] cursor-pointer ${
                  format === "txt" ? "mv-nav-active text-white" : "text-[#b0aac8]"
                }`}
              >
                TXT
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!previewText}
                onClick={() => onCopyText(`Экспорт (${format.toUpperCase()})`, previewText)}
                className="mv-btn-stone px-3.5 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Копировать
              </button>
              <button
                type="button"
                disabled={!previewText}
                onClick={handleDownload}
                className="mv-btn-green px-4 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Скачать .{format}
              </button>
            </div>
          </div>

          {!activeWorld ? (
            <div className="p-8 text-center text-xs sm:text-sm text-[#b0aac8] border border-dashed border-[#3a3354] rounded-[4px]">
              У вас пока нет миров для экспорта. Создайте мир во вкладке «Мои миры» или импортируйте JSON справа.
            </div>
          ) : (
            <pre className="bg-[#120f1c] border border-[#322c4a] p-3.5 rounded-[4px] text-xs font-mono-data text-[#dcd7f0] overflow-auto max-h-[380px] whitespace-pre-wrap">
              {previewText}
            </pre>
          )}
        </section>

        <form onSubmit={handleImportSubmit} className="mv-panel p-5 flex flex-col gap-3.5" aria-label="Импорт мира из JSON">
          <h2 className="text-base font-bold text-white border-b border-[#3a3354] pb-2">
            Импорт мира из JSON
          </h2>
          <p className="text-xs text-[#b0aac8]">
            Вставьте JSON-файл, ранее экспортированный из MineVault, чтобы восстановить мир со всеми точками, заметками и модами.
          </p>
          {importError && (
            <div role="alert" className="bg-[#421822] border border-[#ef4444] text-[#fecaca] px-3 py-2 text-xs rounded">
              {importError}
            </div>
          )}
          {importSuccess && (
            <div className="bg-[#16381b] border border-[#4bc457] text-[#bbf7d0] px-3 py-2 text-xs rounded">
              {importSuccess}
            </div>
          )}
          <textarea
            rows={10}
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            aria-label="JSON для импорта"
            placeholder='{"title": "Новый мир", "coordinates": []}'
            className="mv-input px-3 py-2 text-xs font-mono-data resize-y"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setImportJson(previewText)}
              disabled={format !== "json" || !previewText}
              className="mv-btn-stone px-3 py-2 text-xs cursor-pointer disabled:opacity-50"
            >
              Подставить текущий
            </button>
            <button type="submit" className="mv-btn-green px-4 py-2 text-xs font-bold cursor-pointer">
              Импортировать мир
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
