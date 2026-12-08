import { NextRequest, NextResponse } from "next/server";
import { checkWinner, isBoardFull } from "@/lib/gameLogic";
import { getPusherServer, getRoomChannel, isPusherConfigured } from "@/lib/pusherServer";
import { getRoom, saveRoom } from "@/lib/roomStore";
import type { PlayerSymbol } from "@/types/game";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const room = getRoom(code);

  if (!room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  if (room.status !== "playing") {
    return NextResponse.json(
      { error: "Match is not currently active." },
      { status: 400 }
    );
  }

  const body = await req.json();
  const playerId = String(body.playerId || "");
  const index = Number(body.index);

  if (!Number.isInteger(index) || index < 0 || index > 8) {
    return NextResponse.json({ error: "Invalid cell index." }, { status: 400 });
  }

  let playerSymbol: PlayerSymbol | null = null;
  if (room.players.X?.id === playerId) playerSymbol = "X";
  else if (room.players.O?.id === playerId) playerSymbol = "O";

  if (!playerSymbol) {
    return NextResponse.json(
      { error: "Spectators cannot make moves." },
      { status: 403 }
    );
  }

  if (room.currentTurn !== playerSymbol) {
    return NextResponse.json(
      { error: "It is not your turn." },
      { status: 409 }
    );
  }

  if (room.board[index] !== null) {
    return NextResponse.json(
      { error: "That cell is already taken." },
      { status: 409 }
    );
  }

  room.board[index] = playerSymbol;
  room.lastMoveIndex = index;

  const win = checkWinner(room.board);
  if (win) {
    room.status = "won";
    room.winner = win.winner;
    room.winningLine = win.line;
    room.scores[win.winner] += 1;
  } else if (isBoardFull(room.board)) {
    room.status = "draw";
    room.scores.draws += 1;
  } else {
    room.currentTurn = playerSymbol === "X" ? "O" : "X";
  }

  saveRoom(room);

  if (isPusherConfigured()) {
    await getPusherServer().trigger(getRoomChannel(room.code), "game-move", {
      room,
      playedSymbol: playerSymbol,
    });
  }

  return NextResponse.json({ room });
}
