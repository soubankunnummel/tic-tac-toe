import { NextRequest, NextResponse } from "next/server";
import { getRoom } from "@/lib/roomStore";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const room = getRoom(code);

  if (!room) {
    return NextResponse.json(
      { error: `Room "${code.toUpperCase()}" does not exist or has expired.` },
      { status: 404 }
    );
  }

  return NextResponse.json({ room });
}
