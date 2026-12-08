"use client";

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.08,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playMoveSound(symbol: "X" | "O", muted: boolean): void {
  if (muted) return;
  if (symbol === "X") {
    playTone(520, 0.11, "triangle", 0.09);
    playTone(780, 0.08, "sine", 0.05, 0.03);
  } else {
    playTone(392, 0.12, "sine", 0.09);
    playTone(587, 0.09, "triangle", 0.05, 0.03);
  }
}

export function playWinSound(muted: boolean): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.22, "triangle", 0.09, idx * 0.075);
  });
}

export function playDrawSound(muted: boolean): void {
  if (muted) return;
  playTone(349.23, 0.16, "sine", 0.07, 0);
  playTone(311.13, 0.24, "sine", 0.07, 0.14);
}

export function playReactionSound(muted: boolean): void {
  if (muted) return;
  playTone(880, 0.07, "sine", 0.05);
}
