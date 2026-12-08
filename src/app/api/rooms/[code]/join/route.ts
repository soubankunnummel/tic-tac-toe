import { NextRequest, NextResponse } from "next/server";
import { getPusherServer, getRoomChannel, isPusherConfigured } from "@/lib/pusherServer";
import { getRoom, saveRoom } from "@/lib/roomStore";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const room = getRoom(code);

  if (!room) {
    return NextResponse.json(
      { error: `Room "${code.toUpperCase()}" was not found.` },
      { status: 404 }
    );
  }

  const body = await req.json();
  const playerId = String(body.playerId || "").trim();
  const playerName = String(body.playerName || "Player O").trim().slice(0, 20);

  if (!playerId) {
    return NextResponse.json({ error: "Missing playerId." }, { status: 400 });
  }

  let changed = false;

  // Reconnect if already seated, otherwise take seat O if open
  if (room.players.X?.id === playerId) {
    if (playerName && room.players.X.name !== playerName) {
      room.players.X.name = playerName;
      changed = true;
    }
  } else if (room.players.O?.id === playerId) {
    if (playerName && room.players.O.name !== playerName) {
      room.players.O.name = playerName;
      changed = true;
    }
  } else if (room.players.O === null) {
    room.players.O = { id: playerId, name: playerName || "Player O" };
    if (room.status === "waiting") {
      room.status = "playing";
    }
    changed = true;
  }

  if (changed) {
    saveRoom(room);
    if (isPusherConfigured()) {
      await getPusherServer().trigger(getRoomChannel(room.code), "room-updated", {
        room,
      });
    }
  }

  return NextResponse.json({ room });
}
