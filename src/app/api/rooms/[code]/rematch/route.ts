import { NextRequest, NextResponse } from "next/server";
import { createEmptyBoard } from "@/lib/gameLogic";
import { getPusherServer, getRoomChannel, isPusherConfigured } from "@/lib/pusherServer";
import { getRoom, saveRoom } from "@/lib/roomStore";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const room = getRoom(code);

  if (!room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  if (room.status !== "won" && room.status !== "draw") {
    return NextResponse.json(
      { error: "Round is still in progress." },
      { status: 400 }
    );
  }

  const body = await req.json();
  const playerId = String(body.playerId || "");

  if (room.players.X?.id === playerId) {
    room.rematchVotes.X = true;
  } else if (room.players.O?.id === playerId) {
    room.rematchVotes.O = true;
  } else {
    return NextResponse.json(
      { error: "Only seated players can request a rematch." },
      { status: 403 }
    );
  }

  if (room.rematchVotes.X && room.rematchVotes.O) {
    const nextStarter = room.startingTurn === "X" ? "O" : "X";
    room.board = createEmptyBoard();
    room.startingTurn = nextStarter;
    room.currentTurn = nextStarter;
    room.status = "playing";
    room.winner = null;
    room.winningLine = null;
    room.lastMoveIndex = null;
    room.rematchVotes = { X: false, O: false };
    room.round += 1;
  }

  saveRoom(room);

  if (isPusherConfigured()) {
    await getPusherServer().trigger(
      getRoomChannel(room.code),
      "rematch-updated",
      { room }
    );
  }

  return NextResponse.json({ room });
}
