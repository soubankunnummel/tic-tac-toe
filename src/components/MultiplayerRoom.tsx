"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Link2,
  RefreshCw,
  Radio,
  Sparkles,
  Users,
  AlertTriangle,
} from "lucide-react";
import { GameBoard } from "@/components/GameBoard";
import { ScoreBoard } from "@/components/ScoreBoard";
import { useTheme } from "@/components/ThemeProvider";
import { getPusherClient } from "@/lib/pusherClient";
import {
  playDrawSound,
  playMoveSound,
  playReactionSound,
  playWinSound,
} from "@/lib/sound";
import type { PlayerSymbol, ReactionPayload, RoomState } from "@/types/game";

const REACTIONS = ["👏", "🔥", "😅", "🎯", "GG!", "Nice move!"];

function getOrCreatePlayerId(): string {
  const key = "xo_studio_player_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = `p_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export function MultiplayerRoom({ roomCode }: { roomCode: string }) {
  const { muted } = useTheme();
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const [room, setRoom] = useState<RoomState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string>("");
  const [playerName, setPlayerName] = useState<string>("");
  const [needsJoinPrompt, setNeedsJoinPrompt] = useState(false);
  const [joining, setJoining] = useState(false);
  const [submittingMove, setSubmittingMove] = useState(false);
  const [copiedType, setCopiedType] = useState<"code" | "link" | null>(null);
  const [connectionState, setConnectionState] = useState<string>("connecting");
  const [reactions, setReactions] = useState<ReactionPayload[]>([]);

  const mySymbol: PlayerSymbol | "spectator" | null = !room || !playerId
    ? null
    : room.players.X?.id === playerId
    ? "X"
    : room.players.O?.id === playerId
    ? "O"
    : "spectator";

  const joinRoom = useCallback(
    async (id: string, name: string) => {
      setJoining(true);
      setError(null);
      try {
        const res = await fetch(`/api/rooms/${roomCode}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerId: id, playerName: name }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not join room.");
          return;
        }
        setRoom(data.room);
        setNeedsJoinPrompt(false);
      } catch {
        setError("Network error while joining room.");
      } finally {
        setJoining(false);
      }
    },
    [roomCode]
  );

  // Initial load: fetch room and auto-join if player already has a name or seat
  useEffect(() => {
    const id = getOrCreatePlayerId();
    const savedName = localStorage.getItem("xo_studio_player_name") || "";
    setPlayerId(id);
    setPlayerName(savedName);

    let cancelled = false;

    async function init() {
      try {
        const res = await fetch(`/api/rooms/${roomCode}`);
        const data = await res.json();
        if (cancelled) return;

        if (!res.ok) {
          setError(data.error || "Room not found.");
          setLoading(false);
          return;
        }

        const fetched: RoomState = data.room;
        setRoom(fetched);

        const alreadySeated =
          fetched.players.X?.id === id || fetched.players.O?.id === id;

        if (alreadySeated) {
          setLoading(false);
          return;
        }

        if (fetched.players.O === null) {
          if (savedName.trim()) {
            await joinRoom(id, savedName.trim());
          } else {
            setNeedsJoinPrompt(true);
          }
        }
      } catch {
        if (!cancelled) setError("Unable to reach server.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [roomCode, joinRoom]);

  // Subscribe to Pusher real-time channel
  useEffect(() => {
    const pusher = getPusherClient();
    if (!pusher) {
      setConnectionState("unconfigured");
      return;
    }

    const channelName = `room-${roomCode.toUpperCase()}`;
    const channel = pusher.subscribe(channelName);

    const handleStateChange = (states: { current: string }) => {
      setConnectionState(states.current);
    };
    setConnectionState(pusher.connection.state);
    pusher.connection.bind("state_change", handleStateChange);

    channel.bind("room-updated", (payload: { room: RoomState }) => {
      setRoom(payload.room);
    });

    channel.bind(
      "game-move",
      (payload: { room: RoomState; playedSymbol: PlayerSymbol }) => {
        setRoom(payload.room);
        if (payload.room.status === "won") {
          playWinSound(mutedRef.current);
        } else if (payload.room.status === "draw") {
          playDrawSound(mutedRef.current);
        } else {
          playMoveSound(payload.playedSymbol, mutedRef.current);
        }
      }
    );

    channel.bind("rematch-updated", (payload: { room: RoomState }) => {
      setRoom(payload.room);
    });

    channel.bind("reaction", (payload: ReactionPayload) => {
      playReactionSound(mutedRef.current);
      setReactions((prev) => [...prev.slice(-4), payload]);
      setTimeout(() => {
        setReactions((prev) => prev.filter((item) => item.id !== payload.id));
      }, 2800);
    });

    return () => {
      pusher.connection.unbind("state_change", handleStateChange);
      channel.unbind_all();
      pusher.unsubscribe(channelName);
    };
  }, [roomCode]);

  const handleCellClick = async (index: number) => {
    if (
      !room ||
      submittingMove ||
      room.status !== "playing" ||
      mySymbol !== room.currentTurn ||
      room.board[index] !== null
    ) {
      return;
    }

    setSubmittingMove(true);
    try {
      const res = await fetch(`/api/rooms/${roomCode}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId, index }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Move rejected.");
      } else {
        setRoom(data.room);
      }
    } catch {
      setError("Failed to submit move.");
    } finally {
      setSubmittingMove(false);
    }
  };

  const handleRematch = async () => {
    if (!room || (mySymbol !== "X" && mySymbol !== "O")) return;
    try {
      const res = await fetch(`/api/rooms/${roomCode}/rematch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId }),
      });
      const data = await res.json();
      if (res.ok) {
        setRoom(data.room);
      }
    } catch {
      setError("Could not request rematch.");
    }
  };

  const sendReaction = async (content: string) => {
    if (!room) return;
    const senderName =
      mySymbol === "X"
        ? room.players.X?.name || "Player X"
        : mySymbol === "O"
        ? room.players.O?.name || "Player O"
        : playerName || "Spectator";

    try {
      await fetch(`/api/rooms/${roomCode}/reaction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderSymbol: mySymbol || "spectator",
          content,
        }),
      });
    } catch {
      // Non-critical reaction failure
    }
  };

  const copyToClipboard = async (type: "code" | "link") => {
    const value =
      type === "code" ? roomCode : `${window.location.origin}/room/${roomCode}`;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-border border-t-accent-x" />
        <p className="mt-4 text-sm text-ink-muted">
          Connecting to room <span className="font-mono font-semibold text-ink">{roomCode}</span>...
        </p>
      </div>
    );
  }

  if (error && !room) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="theme-card p-8">
          <AlertTriangle className="mx-auto h-10 w-10 text-accent-x" />
          <h1 className="mt-4 font-display text-xl font-bold text-ink">
            Room Unavailable
          </h1>
          <p className="mt-2 text-sm text-ink-muted">{error}</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Lobby
          </Link>
        </div>
      </div>
    );
  }

  if (!room) return null;

  if (needsJoinPrompt) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="theme-card p-7">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ink-muted">
            Room {room.code}
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink">
            Join {room.players.X?.name ?? "Host"}&apos;s Match
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            You&apos;ll play as <span className="font-bold text-accent-o">O</span>. Pick a display name to begin.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = playerName.trim() || "Player O";
              localStorage.setItem("xo_studio_player_name", clean);
              joinRoom(playerId, clean);
            }}
            className="mt-5 space-y-4"
          >
            <input
              type="text"
              maxLength={20}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your nickname"
              autoFocus
              className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent-o focus:outline-none"
            />
            <button
              type="submit"
              disabled={joining}
              className="w-full rounded-xl bg-accent-o px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {joining ? "Joining..." : "Enter Arena"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const isMyTurn =
    room.status === "playing" &&
    (mySymbol === "X" || mySymbol === "O") &&
    room.currentTurn === mySymbol;

  const myRematchVote =
    mySymbol === "X"
      ? room.rematchVotes.X
      : mySymbol === "O"
      ? room.rematchVotes.O
      : false;

  const opponentRematchVote =
    mySymbol === "X"
      ? room.rematchVotes.O
      : mySymbol === "O"
      ? room.rematchVotes.X
      : false;

  let statusHeadline = "";
  if (room.status === "waiting") {
    statusHeadline = "Waiting for an opponent to join...";
  } else if (room.status === "playing") {
    if (mySymbol === "spectator") {
      const turnPlayer =
        room.currentTurn === "X" ? room.players.X?.name : room.players.O?.name;
      statusHeadline = `${turnPlayer}'s turn (${room.currentTurn})`;
    } else if (isMyTurn) {
      statusHeadline = "Your turn — make your move";
    } else {
      const oppName =
        mySymbol === "X" ? room.players.O?.name : room.players.X?.name;
      statusHeadline = `Waiting for ${oppName || "opponent"}...`;
    }
  } else if (room.status === "won") {
    const winnerName =
      room.winner === "X" ? room.players.X?.name : room.players.O?.name;
    statusHeadline =
      room.winner === mySymbol
        ? "Victory! You won this round"
        : `${winnerName || room.winner} wins the round`;
  } else {
    statusHeadline = "It's a draw — evenly matched";
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Top Room Utility Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Lobby
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium ${
              connectionState === "connected"
                ? "text-emerald-500"
                : "text-amber-500"
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            {connectionState === "connected"
              ? "Pusher Live"
              : connectionState === "unconfigured"
              ? "Pusher Keys Missing"
              : "Connecting..."}
          </span>

          <button
            type="button"
            onClick={() => copyToClipboard("code")}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs font-semibold text-ink transition-colors hover:bg-surface-2"
          >
            {copiedType === "code" ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-ink-muted" />
            )}
            {room.code}
          </button>

          <button
            type="button"
            onClick={() => copyToClipboard("link")}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
          >
            {copiedType === "link" ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Link2 className="h-3.5 w-3.5 text-ink-muted" />
            )}
            {copiedType === "link" ? "Link Copied!" : "Share Invite"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-accent-x/40 bg-accent-x/10 px-4 py-2.5 text-sm text-ink">
          {error}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main Arena */}
        <div className="theme-card relative overflow-hidden p-5 sm:p-8">
          {/* Floating Live Reactions */}
          <div className="pointer-events-none absolute right-4 top-4 z-20 flex flex-col items-end gap-2">
            {reactions.map((r) => (
              <div
                key={r.id}
                className="animate-reaction rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink shadow-theme"
              >
                <span className="mr-1.5 font-semibold text-ink-muted">
                  {r.senderName}:
                </span>
                <span>{r.content}</span>
              </div>
            ))}
          </div>

          {/* Round & Turn Banner */}
          <div className="mb-6 text-center">
            <span className="inline-block rounded-full bg-surface-2 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
              Round {room.round}
              {mySymbol === "spectator" ? " · Spectating" : ""}
            </span>
            <h1 className="mt-2.5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {statusHeadline}
            </h1>
          </div>

          <GameBoard
            board={room.board}
            currentTurn={room.currentTurn}
            winningLine={room.winningLine}
            lastMoveIndex={room.lastMoveIndex}
            canPlay={isMyTurn && !submittingMove}
            onCellClick={handleCellClick}
          />

          {/* Rematch Footer */}
          {(room.status === "won" || room.status === "draw") &&
            (mySymbol === "X" || mySymbol === "O") && (
              <div className="mt-6 flex flex-col items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleRematch}
                  disabled={myRematchVote}
                  className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-semibold text-bg transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <RefreshCw className="h-4 w-4" />
                  {myRematchVote
                    ? "Waiting for opponent..."
                    : opponentRematchVote
                    ? "Accept Rematch!"
                    : "Play Again"}
                </button>
                {opponentRematchVote && !myRematchVote && (
                  <p className="text-xs font-medium text-accent-win">
                    Your opponent wants a rematch!
                  </p>
                )}
              </div>
            )}
        </div>

        {/* Side Panel: Scoreboard, Invite Card, Quick Reactions */}
        <div className="space-y-4">
          <ScoreBoard
            playerXName={room.players.X?.name || "Waiting..."}
            playerOName={room.players.O?.name || "Open seat"}
            scores={room.scores}
            currentTurn={room.currentTurn}
            status={room.status}
            mySymbol={mySymbol}
          />

          {room.status === "waiting" && (
            <div className="theme-card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Users className="h-4 w-4 text-accent-o" />
                Invite a Friend
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Share the room code <span className="font-mono font-bold text-ink">{room.code}</span> or send the invite link. The game starts automatically when they join.
              </p>
              <button
                type="button"
                onClick={() => copyToClipboard("link")}
                className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-xs font-semibold text-ink transition-opacity hover:opacity-90"
              >
                {copiedType === "link" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Invite Link Copied
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    Copy Invite Link
                  </>
                )}
              </button>
            </div>
          )}

          {/* Live Reactions */}
          <div className="theme-card p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent-win" />
              Live Reactions
            </div>
            <div className="flex flex-wrap gap-2">
              {REACTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => sendReaction(item)}
                  className="rounded-full border border-border bg-bg px-3 py-1.5 text-xs font-medium text-ink transition-transform hover:-translate-y-0.5 hover:bg-surface-2 active:scale-95"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
