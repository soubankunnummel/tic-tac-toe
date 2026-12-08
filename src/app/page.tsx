"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Plus,
  Radio,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { THEMES } from "@/lib/themes";
import { useTheme } from "@/components/ThemeProvider";

function getOrCreatePlayerId(): string {
  const key = "xo_studio_player_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = `p_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export default function LobbyPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [nickname, setNickname] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pusherReady, setPusherReady] = useState<boolean | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("xo_studio_player_name");
    if (saved) setNickname(saved);

    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setPusherReady(Boolean(data.pusherConfigured)))
      .catch(() => setPusherReady(false));
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);

    const playerName = nickname.trim() || "Player X";
    localStorage.setItem("xo_studio_player_name", playerName);
    const playerId = getOrCreatePlayerId();

    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId, playerName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create room.");
        setCreating(false);
        return;
      }
      router.push(`/room/${data.room.code}`);
    } catch {
      setError("Unable to reach server.");
      setCreating(false);
    }
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError("Enter a valid 6-character room code.");
      return;
    }
    if (nickname.trim()) {
      localStorage.setItem("xo_studio_player_name", nickname.trim());
    }
    router.push(`/room/${cleaned}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Hero */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-medium text-ink-muted shadow-cell">
          <Radio className="h-3.5 w-3.5 text-accent-x" />
          Real-Time Multiplayer · Powered by Pusher Channels
        </span>

        <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Tic-Tac-Toe,{" "}
          <span className="font-serif font-normal italic text-accent-x">
            elevated.
          </span>
        </h1>
        <p className="mt-3 text-base text-ink-muted sm:text-lg">
          Create an instant room, share a 6-character code, and play live with
          animated strokes, reactions, and four switchable visual themes.
        </p>
      </div>

      {pusherReady === false && (
        <div className="mx-auto mt-6 flex max-w-2xl items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-ink sm:text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div>
            <span className="font-semibold">Pusher keys not detected yet.</span>{" "}
            Copy <code className="font-mono">.env.example</code> to{" "}
            <code className="font-mono">.env.local</code> and add your Pusher
            credentials for live online sync. You can still play{" "}
            <Link href="/play/local" className="underline font-semibold">
              Practice vs AI / Local 2P
            </Link>{" "}
            right now.
          </div>
        </div>
      )}

      {error && (
        <div className="mx-auto mt-5 max-w-2xl rounded-xl border border-accent-x/40 bg-accent-x/10 px-4 py-2.5 text-center text-sm text-ink">
          {error}
        </div>
      )}

      {/* Main Action Cards */}
      <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-2">
        {/* Create Room */}
        <form
          onSubmit={handleCreateRoom}
          className="theme-card flex flex-col justify-between p-6 sm:p-7"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-accent-x">
                <Plus className="h-5 w-5" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Host · Plays X
              </span>
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-ink">
              Create Online Room
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Start a private match and invite a friend with a room code or
              direct link.
            </p>

            <label className="mt-5 block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Your Nickname
              </span>
              <input
                type="text"
                maxLength={20}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. Alex"
                className="w-full rounded-xl border border-border bg-bg px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent-x focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-accent-x px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {creating ? "Creating Room..." : "Create Room"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Join Room */}
        <form
          onSubmit={handleJoinRoom}
          className="theme-card flex flex-col justify-between p-6 sm:p-7"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-accent-o">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Guest · Plays O
              </span>
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-ink">
              Join Existing Room
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Enter a friend&apos;s 6-character code to join their live match
              instantly.
            </p>

            <label className="mt-5 block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Room Code
              </span>
              <input
                type="text"
                maxLength={8}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g. K7P4M2"
                className="w-full rounded-xl border border-border bg-bg px-4 py-3 font-mono text-sm uppercase tracking-widest text-ink placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-muted focus:border-accent-o focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-accent-o px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Join Room
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Practice / Local Banner */}
      <div className="mx-auto mt-5 max-w-4xl">
        <Link
          href="/play/local"
          className="theme-card group flex flex-wrap items-center justify-between gap-4 p-5 transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-ink">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-ink">
                Solo vs AI &amp; Local Pass-and-Play
              </h3>
              <p className="text-xs text-ink-muted sm:text-sm">
                Warm up against an unbeatable Minimax bot or play on the same
                screen — no Pusher setup required.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:translate-x-0.5 transition-transform">
            Play Offline
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      </div>

      {/* Theme Showcase Strip */}
      <div className="mx-auto mt-10 max-w-4xl">
        <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-ink-muted">
          Pick Your Aesthetic
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEMES.map((item) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                className={`theme-card p-3.5 text-left transition-all hover:-translate-y-0.5 ${
                  active ? "ring-2 ring-accent-x" : ""
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {item.swatches.map((color, idx) => (
                    <span
                      key={idx}
                      className="h-4 w-4 rounded-full ring-1 ring-black/15"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <p className="mt-2.5 font-display text-sm font-bold text-ink">
                  {item.name}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  {item.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
