import React, { useMemo, useState } from "react";
import { ScrollIcon } from "./PixelIcons";
import type { WorldCard, WorldNote } from "../types/minevault";

interface NotesAndToolsViewProps {
  worlds: WorldCard[];
  notes: WorldNote[];
  selectedWorldId: string;
  onSelectWorld: (worldId: string) => void;
  onAddNote: (
    worldId: string,
    payload: { title: string; content: string; priority: "Обычная" | "Важная" | "Идея" }
  ) => Promise<{ ok: boolean; errorMessage?: string }>;
  onToggleNote: (noteId: string, done: boolean) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
}

export const NotesAndToolsView: React.FC<NotesAndToolsViewProps> = ({
  worlds,
  notes,
  selectedWorldId,
  onSelectWorld,
  onAddNote,
  onToggleNote,
  onDeleteNote
}) => {
  const activeWorld = worlds.find((w) => w.id === selectedWorldId) || worlds[0];
  const activeWorldId = activeWorld?.id || "";

  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [notePriority, setNotePriority] = useState<"Обычная" | "Важная" | "Идея">("Обычная");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | "Обычная" | "Важная" | "Идея">("ALL");
  const [noteError, setNoteError] = useState("");

  const worldNotes = useMemo(() => {
    return notes.filter((n) => {
      if (n.worldId !== activeWorldId) return false;
      if (priorityFilter !== "ALL" && n.priority !== priorityFilter) return false;
      return true;
    });
  }, [notes, activeWorldId, priorityFilter]);

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorldId) {
      setNoteError("Сначала создайте мир во вкладке «Мои миры».");
      return;
    }
    setNoteError("");
    const res = await onAddNote(activeWorldId, {
      title: noteTitle,
      content: noteContent,
      priority: notePriority
    });
    if (!res.ok) {
      setNoteError(res.errorMessage || "Не удалось добавить заметку.");
      return;
    }
    setNoteTitle("");
    setNoteContent("");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="mv-panel p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <ScrollIcon className="w-10 h-10 shrink-0" />
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white" style={{ textWrap: "balance" }}>
              Заметки и планы построек
            </h1>
            <p className="text-xs sm:text-sm text-[#b0aac8] mt-0.5">
              Записывайте идеи построек, списки ресурсов и задачи для каждого мира
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="notes-world-select" className="text-xs font-semibold text-[#c7c0df]">
            Мир:
          </label>
          <select
            id="notes-world-select"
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

      <div className="grid grid-cols-1 xl:grid-cols-[0.95fr_1.25fr] gap-5 items-start">
        <form onSubmit={handleNoteSubmit} className="mv-panel p-5 flex flex-col gap-3">
          <h2 className="text-base font-bold text-white border-b border-[#3a3354] pb-2">
            Добавить заметку или план постройки
          </h2>
          {noteError && (
            <div role="alert" className="bg-[#421822] border border-[#ef4444] text-[#fecaca] px-3 py-2 text-xs rounded">
              {noteError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-3">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              aria-label="Заголовок заметки"
              placeholder="Заголовок (например: Автоферма пороха)"
              className="mv-input px-3 py-2 text-sm"
            />
            <select
              aria-label="Приоритет заметки"
              value={notePriority}
              onChange={(e) => setNotePriority(e.target.value as "Обычная" | "Важная" | "Идея")}
              className="mv-input px-3 py-2 text-sm"
            >
              <option value="Обычная">Обычная</option>
              <option value="Важная">Важная</option>
              <option value="Идея">Идея</option>
            </select>
          </div>
          <textarea
            rows={4}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            aria-label="Текст заметки"
            placeholder="Детали постройки, необходимые ресурсы, инструкции..."
            className="mv-input px-3 py-2 text-sm resize-y"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!activeWorldId}
              className="mv-btn-green px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              + Сохранить заметку
            </button>
          </div>
        </form>

        <section className="mv-panel p-5 flex flex-col gap-3" aria-label="Список заметок">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3a3354] pb-2">
            <h2 className="text-base font-bold text-white">
              Заметки мира ({worldNotes.length})
            </h2>
            <div className="flex items-center gap-1 bg-[#14111f] p-1 border border-[#352f4d] rounded-[4px]">
              {(["ALL", "Важная", "Идея", "Обычная"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPriorityFilter(tab)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-[3px] cursor-pointer ${
                    priorityFilter === tab ? "mv-nav-active text-white" : "text-[#b0aac8]"
                  }`}
                >
                  {tab === "ALL" ? "Все" : tab}
                </button>
              ))}
            </div>
          </div>
          {worldNotes.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#b0aac8] py-6 text-center">
              {worlds.length === 0
                ? "Сначала создайте мир во вкладке «Мои миры», чтобы вести заметки."
                : "Для этого мира пока нет заметок. Добавьте план первой постройки слева."}
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {worldNotes.map((note) => (
                <div
                  key={note.id}
                  className={`bg-[#171424] border border-[#322c4a] p-3.5 rounded-[4px] flex items-start justify-between gap-3 ${
                    note.done ? "opacity-70" : ""
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={note.done}
                      onChange={(e) => onToggleNote(note.id, e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#52bc48] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm font-bold ${note.done ? "line-through text-[#9b94b8]" : "text-white"}`}>
                          {note.title}
                        </span>
                        <span className="text-[11px] text-[#b0aac8]">
                          · {note.priority} · <span className="font-mono-data">{note.createdAt}</span>
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#cbc5e3] mt-1 leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label={`Удалить заметку ${note.title}`}
                    className="px-2 py-1 text-xs bg-[#3c1b25] border border-[#7f2b3f] text-[#fca5a5] hover:bg-[#522130] rounded-[3px] cursor-pointer shrink-0"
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
