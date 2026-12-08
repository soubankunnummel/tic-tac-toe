# XO Studio — Real-Time Multiplayer Tic-Tac-Toe (Next.js + Pusher)

A real-time multiplayer Tic-Tac-Toe web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Pusher Channels**, featuring four distinct themes, animated SVG strokes, live reactions, Web Audio sound effects, and a local vs-AI practice mode.

## Features

- **Real-Time Multiplayer via Pusher Channels**: Instant move synchronization, room join updates, rematch coordination, and live emoji/text reactions over dedicated `room-<CODE>` channels.
- **Server-Authoritative Game Logic**: All moves, turn checks, win/draw states, and score tallies are validated in Next.js API routes before broadcasting via Pusher.
- **Shareable Room Codes & Links**: Create a 6-character room code, copy an invite link in one click, and support live spectators if a third player joins.
- **Four Hand-Crafted Themes** (switchable live without interrupting a match):
  - **Zen Ink** — Warm Japanese washi paper, vermilion stamp red, and indigo ink.
  - **Synthwave Neon** — Deep obsidian grid with electric magenta & cyber cyan glow.
  - **Matcha Ceramic** — Soft porcelain stoneware with sage green & terracotta clay.
  - **Midnight Glass** — Frosted glassmorphism over a deep twilight aurora backdrop.
- **Built-in Local & AI Practice Modes**: Play pass-and-play or challenge an unbeatable Minimax AI directly, even before configuring Pusher.
- **Synthesized Sound Effects**: Pure Web Audio API chimes and tactile clicks with a one-click mute toggle.

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Pusher Channels

1. Create a free Channels app at [https://dashboard.pusher.com](https://dashboard.pusher.com).
2. Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

3. Fill in your Pusher App Keys in `.env.local`:

```env
PUSHER_APP_ID=1234567
PUSHER_SECRET=your_secret_here
NEXT_PUBLIC_PUSHER_KEY=your_key_here
NEXT_PUBLIC_PUSHER_CLUSTER=ap2
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in two browser windows (or share your room link with a friend) to play in real time.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── health/route.ts                 # Checks Pusher configuration status
│   │   └── rooms/
│   │       ├── route.ts                    # POST: create a new room
│   │       └── [code]/
│   │           ├── route.ts                # GET: fetch current room snapshot
│   │           ├── join/route.ts           # POST: join/reconnect & broadcast
│   │           ├── move/route.ts           # POST: validate move & broadcast
│   │           ├── rematch/route.ts        # POST: coordinate rematch & swap starter
│   │           └── reaction/route.ts       # POST: broadcast live emoji/message
│   ├── play/local/page.tsx                 # Local 2-player & vs AI mode
│   ├── room/[code]/page.tsx                # Real-time multiplayer room page
│   ├── globals.css                         # Theme CSS variables & SVG animations
│   ├── layout.tsx                          # Root layout, fonts, ThemeProvider
│   └── page.tsx                            # Lobby (Create / Join / Practice)
├── components/
│   ├── GameBoard.tsx                       # Interactive 3x3 board + winning strike SVG
│   ├── LocalGame.tsx                       # Local 2P & Minimax AI controller
│   ├── MultiplayerRoom.tsx                 # Pusher-subscribed real-time room UI
│   ├── Navbar.tsx                          # Header with theme switcher & sound toggle
│   ├── ScoreBoard.tsx                      # Live X / Draws / O scorecards
│   └── ThemeProvider.tsx                   # Theme & audio state context
├── lib/
│   ├── gameLogic.ts                        # Win/draw detection, strike geometry, AI
│   ├── pusherClient.ts                     # Client-side pusher-js singleton
│   ├── pusherServer.ts                     # Server-side Pusher SDK singleton
│   ├── roomStore.ts                        # In-memory room store (TTL cleanup)
│   ├── sound.ts                            # Web Audio API sound effects
│   └── themes.ts                           # Theme metadata & swatches
└── types/
    └── game.ts                             # Shared TypeScript definitions
```

## Production Deployment Note

The default room store (`src/lib/roomStore.ts`) uses an in-memory `Map` (ideal for local development and single-instance Node servers). If you deploy to multi-instance serverless platforms like Vercel, replace the `Map` calls in `src/lib/roomStore.ts` with Redis (such as Upstash Redis) so all serverless invocations share room state.
