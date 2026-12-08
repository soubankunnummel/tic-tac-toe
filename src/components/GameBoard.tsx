"use client";

import { getStrikeCoordinates } from "@/lib/gameLogic";
import type { Board, PlayerSymbol } from "@/types/game";

interface GameBoardProps {
  board: Board;
  currentTurn: PlayerSymbol;
  winningLine: [number, number, number] | null;
  lastMoveIndex: number | null;
  canPlay: boolean;
  onCellClick: (index: number) => void;
}

function MarkX({ ghost = false }: { ghost?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`h-12 w-12 sm:h-16 sm:w-16 ${
        ghost ? "opacity-20" : "svg-glow-x"
      }`}
      aria-hidden="true"
    >
      <line
        x1="22"
        y1="22"
        x2="78"
        y2="78"
        stroke="var(--accent-x)"
        strokeWidth="10"
        strokeLinecap="round"
        className={ghost ? "" : "animate-draw-x-1"}
      />
      <line
        x1="78"
        y1="22"
        x2="22"
        y2="78"
        stroke="var(--accent-x)"
        strokeWidth="10"
        strokeLinecap="round"
        className={ghost ? "" : "animate-draw-x-2"}
      />
    </svg>
  );
}

function MarkO({ ghost = false }: { ghost?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`h-12 w-12 sm:h-16 sm:w-16 ${
        ghost ? "opacity-20" : "svg-glow-o"
      }`}
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="30"
        fill="none"
        stroke="var(--accent-o)"
        strokeWidth="10"
        strokeLinecap="round"
        transform="rotate(-90 50 50)"
        className={ghost ? "" : "animate-draw-o"}
      />
    </svg>
  );
}

export function GameBoard({
  board,
  currentTurn,
  winningLine,
  lastMoveIndex,
  canPlay,
  onCellClick,
}: GameBoardProps) {
  const strike = winningLine ? getStrikeCoordinates(winningLine) : null;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[380px] sm:max-w-[420px]">
      <div
        className="grid h-full w-full grid-cols-3 grid-rows-3 gap-3 sm:gap-3.5"
        role="grid"
        aria-label="Tic-Tac-Toe Board"
      >
        {board.map((cell, index) => {
          const isWinningCell = winningLine?.includes(index) ?? false;
          const isLastMove = lastMoveIndex === index && !winningLine;
          const isDisabled = !canPlay || cell !== null;

          return (
            <button
              key={index}
              type="button"
              disabled={isDisabled}
              onClick={() => onCellClick(index)}
              aria-label={`Cell ${index + 1}${cell ? `, occupied by ${cell}` : ", empty"}`}
              className={`theme-cell group relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-x ${
                isDisabled ? "cursor-default" : "cursor-pointer"
              } ${
                isWinningCell
                  ? "ring-2 ring-accent-win bg-surface-2"
                  : isLastMove
                  ? "ring-1 ring-ink-muted/40"
                  : ""
              }`}
            >
              {cell === "X" && <MarkX />}
              {cell === "O" && <MarkO />}

              {cell === null && canPlay && (
                <span className="pointer-events-none opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  {currentTurn === "X" ? <MarkX ghost /> : <MarkO ghost />}
                </span>
              )}

              {isLastMove && (
                <span
                  className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full bg-ink-muted/60"
                  title="Latest move"
                />
              )}
            </button>
          );
        })}
      </div>

      {strike && (
        <svg
          viewBox="0 0 100 100"
          className="svg-glow-win pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <line
            x1={strike.x1}
            y1={strike.y1}
            x2={strike.x2}
            y2={strike.y2}
            stroke="var(--accent-win)"
            strokeWidth="2.8"
            strokeLinecap="round"
            className="animate-win-line"
          />
        </svg>
      )}
    </div>
  );
}
