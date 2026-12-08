"use client";

import type { GameStatus, PlayerSymbol, ScoreTally } from "@/types/game";

interface ScoreBoardProps {
  playerXName: string;
  playerOName: string;
  scores: ScoreTally;
  currentTurn: PlayerSymbol;
  status: GameStatus;
  mySymbol?: PlayerSymbol | "spectator" | null;
}

export function ScoreBoard({
  playerXName,
  playerOName,
  scores,
  currentTurn,
  status,
  mySymbol,
}: ScoreBoardProps) {
  const isXTurn = status === "playing" && currentTurn === "X";
  const isOTurn = status === "playing" && currentTurn === "O";

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
      <div
        className={`theme-card flex flex-col justify-between p-3 sm:p-4 transition-all ${
          isXTurn ? "ring-2 ring-accent-x" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="font-display text-sm font-bold text-accent-x">
            X
          </span>
          {mySymbol === "X" && (
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              You
            </span>
          )}
        </div>
        <p
          className="mt-1 truncate text-xs font-medium text-ink-muted sm:text-sm"
          title={playerXName}
        >
          {playerXName}
        </p>
        <p className="mt-1 font-mono text-2xl font-bold text-ink sm:text-3xl">
          {scores.X}
        </p>
      </div>

      <div className="theme-card flex flex-col justify-between p-3 text-center sm:p-4">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
          Draws
        </span>
        <p className="mt-auto font-mono text-2xl font-bold text-ink sm:text-3xl">
          {scores.draws}
        </p>
      </div>

      <div
        className={`theme-card flex flex-col justify-between p-3 sm:p-4 transition-all ${
          isOTurn ? "ring-2 ring-accent-o" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="font-display text-sm font-bold text-accent-o">
            O
          </span>
          {mySymbol === "O" && (
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              You
            </span>
          )}
        </div>
        <p
          className="mt-1 truncate text-xs font-medium text-ink-muted sm:text-sm"
          title={playerOName}
        >
          {playerOName}
        </p>
        <p className="mt-1 font-mono text-2xl font-bold text-ink sm:text-3xl">
          {scores.O}
        </p>
      </div>
    </div>
  );
}
