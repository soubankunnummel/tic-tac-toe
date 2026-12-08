"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, RefreshCw, Users } from "lucide-react";
import { GameBoard } from "@/components/GameBoard";
import { ScoreBoard } from "@/components/ScoreBoard";
import { useTheme } from "@/components/ThemeProvider";
import {
  checkWinner,
  createEmptyBoard,
  getBestAIMove,
  isBoardFull,
} from "@/lib/gameLogic";
import { playDrawSound, playMoveSound, playWinSound } from "@/lib/sound";
import type {
  AIDifficulty,
  Board,
  GameStatus,
  PlayerSymbol,
  ScoreTally,
} from "@/types/game";

export function LocalGame() {
  const { muted } = useTheme();
  const [mode, setMode] = useState<"ai" | "local">("ai");
  const [difficulty, setDifficulty] = useState<AIDifficulty>("unbeatable");
  const [board, setBoard] = useState<Board>(createEmptyBoard());
  const [currentTurn, setCurrentTurn] = useState<PlayerSymbol>("X");
  const [status, setStatus] = useState<GameStatus>("playing");
  const [winner, setWinner] = useState<PlayerSymbol | null>(null);
  const [winningLine, setWinningLine] = useState<[number, number, number] | null>(
    null
  );
  const [lastMoveIndex, setLastMoveIndex] = useState<number | null>(null);
  const [scores, setScores] = useState<ScoreTally>({ X: 0, O: 0, draws: 0 });
  const [aiThinking, setAiThinking] = useState(false);

  const applyMove = (index: number, symbol: PlayerSymbol, prevBoard: Board) => {
    
    const next = [...prevBoard] as Board;
    console.log('next',next);
    next[index] = symbol;
    setBoard(next);
    setLastMoveIndex(index);

    const win = checkWinner(next);
    if (win) {
      setStatus("won");
      setWinner(win.winner);
      setWinningLine(win.line);
      setScores((s) => ({ ...s, [win.winner]: s[win.winner] + 1 }));
      playWinSound(muted);
      return;
    }

    if (isBoardFull(next)) {
      setStatus("draw");
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
      playDrawSound(muted);
      return;
    }

    playMoveSound(symbol, muted);
    setCurrentTurn(symbol === "X" ? "O" : "X");
  };

  useEffect(() => {
    if (mode !== "ai" || status !== "playing" || currentTurn !== "O") return;

    setAiThinking(true);
    const timer = setTimeout(() => {
      const move = getBestAIMove(board, "O", difficulty);
      if (move !== -1) {
        applyMove(move, "O", board);
      }
      setAiThinking(false);
    }, 360);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, status, currentTurn, difficulty]);

  const handleCellClick = (index: number) => {    
    if (status !== "playing" || board[index] !== null || aiThinking) return;
    if (mode === "ai" && currentTurn !== "X") return;
    applyMove(index, currentTurn, board);
  };

  const resetRound = () => {
    setBoard(createEmptyBoard());
    setCurrentTurn("X");
    setStatus("playing");
    setWinner(null);
    setWinningLine(null);
    setLastMoveIndex(null);
    setAiThinking(false);
  };

  const switchMode = (nextMode: "ai" | "local") => {
    setMode(nextMode);
    setScores({ X: 0, O: 0, draws: 0 });
    resetRound();
  };
//  useEffect(() =>{
//    if(status=='draw'){
//     setBoard(createEmptyBoard())
//   }

//  },[status==='draw'])
  const headline =
    status === "won"
      ? winner === "X"
        ? mode === "ai"
          ? "You beat the AI!"
          : "Player X wins!"
        : mode === "ai"
        ? "AI takes this round"
        : "Player O wins!"
      : status === "draw"
      ? "Draw — well played"
      : aiThinking
      ? "AI is thinking..."
      : mode === "ai"
      ? "Your turn (X)"
      : `Player ${currentTurn}'s turn`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Multiplayer Lobby
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => switchMode("ai")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                mode === "ai"
                  ? "bg-surface-2 text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              vs AI
            </button>
            <button
              type="button"
              onClick={() => switchMode("local")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                mode === "local"
                  ? "bg-surface-2 text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Pass &amp; Play
            </button>
          </div>

          {mode === "ai" && (
            <select
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value as AIDifficulty);
                resetRound();
              }}
              aria-label="AI Difficulty"
              className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink focus:outline-none"
            >
              <option value="casual">Casual AI</option>
              <option value="unbeatable">Unbeatable AI</option>
            </select>
          )}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <div className="theme-card p-5 sm:p-8">
          <div className="mb-6 text-center">
            <span className="inline-block rounded-full bg-surface-2 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
              {mode === "ai" ? `Practice · ${difficulty} AI` : "Local 2-Player"}
            </span>
            <h1 className="mt-2.5 font-display text-xl font-bold text-ink sm:text-2xl">
              {headline}
            </h1>
          </div>

          <GameBoard
            board={board}
            currentTurn={currentTurn}
            winningLine={winningLine}
            lastMoveIndex={lastMoveIndex}
            canPlay={status === "playing" && !aiThinking}
            onCellClick={handleCellClick}
          />

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={resetRound}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-4 w-4" />
              {status === "playing" ? "Restart Board" : "Play Again"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <ScoreBoard
            playerXName={mode === "ai" ? "You" : "Player X"}
            playerOName={mode === "ai" ? "AI Bot" : "Player O"}
            scores={scores}
            currentTurn={currentTurn}
            status={status}
            mySymbol={mode === "ai" ? "X" : null}
          />
        </div>
      </div>
    </div>
  );
}
