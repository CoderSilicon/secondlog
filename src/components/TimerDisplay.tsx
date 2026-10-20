"use client";

import { formatDuration, formatTime } from "@/lib/entries";

type TimerDisplayProps = {
  running: boolean;
  elapsedMs: number;
  startDate: string | null;
};

export default function TimerDisplay({
  running,
  elapsedMs,
  startDate,
}: TimerDisplayProps) {
  return (
    <div className="flex flex-col items-center gap-2 py-8">
      <span
        className={`font-mono text-6xl tabular-nums tracking-tight sm:text-7xl ${
          running ? "text-neutral-100" : "text-neutral-700"
        }`}
        aria-live="off"
      >
        {formatDuration(elapsedMs)}
      </span>
      {running && startDate ? (
        <span className="font-mono text-sm text-neutral-500">
          started {formatTime(startDate)}
        </span>
      ) : (
        <span className="text-sm text-neutral-600">idle</span>
      )}
    </div>
  );
}
