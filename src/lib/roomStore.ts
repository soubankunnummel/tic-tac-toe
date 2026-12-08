import { createEmptyBoard, generateRoomCode } from "@/lib/gameLogic";
import type { PlayerInfo, RoomState } from "@/types/game";

const ROOM_TTL_MS = 1000 * 60 * 60 * 2; // 2 hours

const globalForRooms = globalThis as unknown as {
  __tttRooms?: Map<string, RoomState>;
};

function getMap(): Map<string, RoomState> {
  if (!globalForRooms.__tttRooms) {
    globalForRooms.__tttRooms = new Map<string, RoomState>();
  }
  return globalForRooms.__tttRooms;
}

function pruneExpiredRooms(): void {
  const now = Date.now();
  const rooms = getMap();
  for (const [code, room] of rooms.entries()) {
    if (now - room.updatedAt > ROOM_TTL_MS) {
      rooms.delete(code);
    }
  }
}

export function createRoom(host: PlayerInfo): RoomState {
  pruneExpiredRooms();
  const rooms = getMap();

  let code = generateRoomCode();
  while (rooms.has(code)) {
    code = generateRoomCode();
  }

  const room: RoomState = {
    code,
    board: createEmptyBoard(),
    currentTurn: "X",
    startingTurn: "X",
    status: "waiting",
    winner: null,
    winningLine: null,
    lastMoveIndex: null,
    players: {
      X: host,
      O: null,
    },
    scores: {
      X: 0,
      O: 0,
      draws: 0,
    },
    rematchVotes: {
      X: false,
      O: false,
    },
    round: 1,
    updatedAt: Date.now(),
  };

  rooms.set(code, room);
  return room;
}

export function getRoom(code: string): RoomState | undefined {
  pruneExpiredRooms();
  return getMap().get(code.toUpperCase());
}

export function saveRoom(room: RoomState): RoomState {
  room.updatedAt = Date.now();
  getMap().set(room.code.toUpperCase(), room);
  return room;
}
