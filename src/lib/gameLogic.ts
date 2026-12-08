import type { AIDifficulty, Board, PlayerSymbol, WinResult } from "@/types/game";

export const WINNING_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): Board {
  return [null, null, null, null, null, null, null, null, null];
}

export function checkWinner(board: Board): WinResult | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    const cell = board[a];
    if (cell && cell === board[b] && cell === board[c]) {
      return { winner: cell, line };
    }
  }
  return null;
}

export function isBoardFull(board: Board): boolean {
  return board.every((cell) => cell !== null);
}

/**
 * Returns start/end percentage coordinates (0..100) for rendering the
 * animated SVG strike-through line across the 3x3 grid.
 */
export function getStrikeCoordinates(line: [number, number, number]): {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
} {
  const cellCenter = (index: number) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return {
      x: col * 33.333 + 16.667,
      y: row * 33.333 + 16.667,
    };
  };

  const start = cellCenter(line[0]);
  const end = cellCenter(line[2]);

  // Extend slightly past cell centers for crisp visual balance
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const extend = 8;

  return {
    x1: start.x - (dx / len) * extend,
    y1: start.y - (dy / len) * extend,
    x2: end.x + (dx / len) * extend,
    y2: end.y + (dy / len) * extend,
  };
}

const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
  }
  return code;
}

export function getBestAIMove(
  board: Board,
  aiSymbol: PlayerSymbol,
  difficulty: AIDifficulty
): number {
  console.log(board)
  const available = board
    .map((cell, idx) => (cell === null ? idx : -1))
    .filter((idx) => idx !== -1);

  if (available.length === 0) return -1;

  // In casual mode, pick a random valid move 45% of the time
  if (difficulty === "casual" && Math.random() < 0.45) {
    return available[Math.floor(Math.random() * available.length)];
  }

  const humanSymbol: PlayerSymbol = aiSymbol === "X" ? "O" : "X";

  function minimax(current: Board, isMaximizing: boolean, depth: number): number {
    const win = checkWinner(current);
    if (win) {
      return win.winner === aiSymbol ? 10 - depth : depth - 10;
    }
    if (isBoardFull(current)) return 0;

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (current[i] === null) {
          current[i] = aiSymbol;
          best = Math.max(best, minimax(current, false, depth + 1));
          current[i] = null;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (current[i] === null) {
          current[i] = humanSymbol;
          best = Math.min(best, minimax(current, true, depth + 1));
          current[i] = null;
        }
      }
      return best;
    }
  }

  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  const copy = [...board] as Board;

  for (const idx of available) {
    copy[idx] = aiSymbol;
    const score = minimax(copy, false, 0);
    copy[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
