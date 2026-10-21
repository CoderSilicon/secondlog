"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DownloadIcon } from "@/app/components/icons";
import { toCsv, type Entry } from "@/app/lib/entries";

export default function ExportMenu({ entries }: { entries: Entry[] }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) close();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  function download(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    download("secondlog.json", JSON.stringify(entries, null, 2), "application/json");
    close();
  }

  function exportCsv() {
    download("secondlog.csv", toCsv(entries), "text/csv");
    close();
  }

  if (entries.length === 0) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Export entries"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md border border-neutral-800 px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:border-neutral-600 hover:text-neutral-100"
      >
        <DownloadIcon className="h-3.5 w-3.5" />
        Export
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-2 w-40 rounded-lg border border-neutral-800 bg-neutral-950 p-1 text-sm shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={exportJson}
            className="block w-full rounded px-3 py-2 text-left text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100"
          >
            JSON
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={exportCsv}
            className="block w-full rounded px-3 py-2 text-left text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100"
          >
            CSV
          </button>
        </div>
      )}
    </div>
  );
}
