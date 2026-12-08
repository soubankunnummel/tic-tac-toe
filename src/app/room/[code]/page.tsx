import { MultiplayerRoom } from "@/components/MultiplayerRoom";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <MultiplayerRoom roomCode={code.toUpperCase()} />;
}
