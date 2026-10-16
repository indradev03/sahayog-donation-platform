// Ringtone and ringback generated with the Web Audio API, so no audio files
// are needed. Browsers may block sound until the user has interacted with
// the page; in that case the tone is silently skipped.

type Pattern = { freqs: number[]; onMs: number; offMs: number; gain: number };

const PATTERNS: Record<"ringtone" | "ringback", Pattern> = {
  // Incoming call: two-tone ring
  ringtone: { freqs: [880, 660], onMs: 1200, offMs: 1800, gain: 0.12 },
  // Outgoing call: the "it's ringing" tone the caller hears
  ringback: { freqs: [440, 480], onMs: 1000, offMs: 2000, gain: 0.06 },
};

export const playTone = (kind: keyof typeof PATTERNS): (() => void) => {
  const AudioCtx =
    typeof window !== "undefined"
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!AudioCtx) return () => undefined;

  let ctx: AudioContext;
  try {
    ctx = new AudioCtx();
  } catch {
    return () => undefined;
  }

  const { freqs, onMs, offMs, gain } = PATTERNS[kind];
  let stopped = false;

  const beep = () => {
    if (stopped || ctx.state === "closed") return;
    const out = ctx.createGain();
    out.gain.value = gain;
    out.connect(ctx.destination);
    const now = ctx.currentTime;
    const oscillators = freqs.map((f) => {
      const osc = ctx.createOscillator();
      osc.frequency.value = f;
      osc.connect(out);
      osc.start(now);
      osc.stop(now + onMs / 1000);
      return osc;
    });
    oscillators[0].onended = () => out.disconnect();
    if (kind === "ringtone" && typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([400, 200, 400]);
    }
  };

  beep();
  const timer = setInterval(beep, onMs + offMs);

  return () => {
    stopped = true;
    clearInterval(timer);
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(0);
    ctx.close().catch(() => undefined);
  };
};
