export type PlayerSymbol = "X" | "O";
export type CellValue = PlayerSymbol | null;
export type Board = [
  CellValue, CellValue, CellValue,
  CellValue, CellValue, CellValue,
  CellValue, CellValue, CellValue
];

export type ThemeId = "zen" | "neon" | "matcha" | "glass";

export type GameStatus = "waiting" | "playing" | "won" | "draw";

export interface PlayerInfo {
  id: string;
  name: string;
}

export interface WinResult {
  winner: PlayerSymbol;
  line: [number, number, number];
}

export interface ScoreTally {
  X: number;
  O: number;
  draws: number;
}

export interface RoomState {
  code: string;
  board: Board;
  currentTurn: PlayerSymbol;
  startingTurn: PlayerSymbol;
  status: GameStatus;
  winner: PlayerSymbol | null;
  winningLine: [number, number, number] | null;
  lastMoveIndex: number | null;
  players: {
    X: PlayerInfo | null;
    O: PlayerInfo | null;
  };
  scores: ScoreTally;
  rematchVotes: {
    X: boolean;
    O: boolean;
  };
  round: number;
  updatedAt: number;
}

export interface ReactionPayload {
  id: string;
  senderName: string;
  senderSymbol: PlayerSymbol | "spectator";
  content: string;
  createdAt: number;
}

export type AIDifficulty = "casual" | "unbeatable";
