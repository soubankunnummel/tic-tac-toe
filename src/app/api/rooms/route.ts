import { NextRequest, NextResponse } from "next/server";
import { createRoom } from "@/lib/roomStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const playerId = String(body.playerId || "").trim();
    const playerName = String(body.playerName || "Player X").trim().slice(0, 20);

    if (!playerId) {
      return NextResponse.json(
        { error: "Missing playerId." },
        { status: 400 }
      );
    }

    const room = createRoom({ id: playerId, name: playerName || "Player X" });
    return NextResponse.json({ room }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
