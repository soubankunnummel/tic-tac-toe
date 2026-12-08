import Pusher from "pusher";

const globalForPusher = globalThis as unknown as {
  pusherServer?: Pusher;
};

export function isPusherConfigured(): boolean {
  return Boolean(
    process.env.PUSHER_APP_ID &&
      process.env.NEXT_PUBLIC_PUSHER_KEY &&
      process.env.PUSHER_SECRET &&
      process.env.NEXT_PUBLIC_PUSHER_CLUSTER
  );
}

export function getPusherServer(): Pusher {
  if (!isPusherConfigured()) {
    throw new Error(
      "Pusher credentials are not configured. Set PUSHER_APP_ID, PUSHER_SECRET, NEXT_PUBLIC_PUSHER_KEY, and NEXT_PUBLIC_PUSHER_CLUSTER in .env.local."
    );
  }

  if (!globalForPusher.pusherServer) {
    globalForPusher.pusherServer = new Pusher({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      useTLS: true,
    });
  }

  return globalForPusher.pusherServer;
}

export function getRoomChannel(code: string): string {
  return `room-${code.toUpperCase()}`;
}
