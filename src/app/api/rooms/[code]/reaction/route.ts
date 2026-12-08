import { NextRequest, NextResponse } from "next/server";
import { getPusherServer, getRoomChannel, isPusherConfigured } from "@/lib/pusherServer";
import { getRoom } from "@/lib/roomStore";
import type { ReactionPayload } from "@/types/game";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const room = getRoom(code);

  if (!room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  const body = await req.json();
  const content = String(body.content || "").trim().slice(0, 24);
  const senderName = String(body.senderName || "Player").trim().slice(0, 20);
  const senderSymbol =
    body.senderSymbol === "X" || body.senderSymbol === "O"
      ? body.senderSymbol
      : "spectator";

  if (!content) {
    return NextResponse.json({ error: "Empty reaction." }, { status: 400 });
  }

  const payload: ReactionPayload = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    senderName,
    senderSymbol,
    content,
    createdAt: Date.now(),
  };

  if (isPusherConfigured()) {
    await getPusherServer().trigger(
      getRoomChannel(room.code),
      "reaction",
      payload
    );
  }

  return NextResponse.json({ ok: true, reaction: payload });
}
