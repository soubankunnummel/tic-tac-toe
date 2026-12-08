import { NextResponse } from "next/server";
import { isPusherConfigured } from "@/lib/pusherServer";

export async function GET() {
  return NextResponse.json({
    ok: true,
    pusherConfigured: isPusherConfigured(),
  });
}
