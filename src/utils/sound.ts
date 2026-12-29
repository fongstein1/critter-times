let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  delay = 0,
  type: OscillatorType = 'sine',
  gainPeak = 0.12
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 0, 'triangle', 0.14);
  playTone(659.25, 0.18, 0.07, 'triangle', 0.14);
  playTone(783.99, 0.22, 0.14, 'sine', 0.12);
}

export function playRetrySound(enabled: boolean): void {
  if (!enabled) return;
  playTone(310, 0.14, 0, 'sine', 0.09);
  playTone(260, 0.18, 0.08, 'sine', 0.08);
}

export function playFanfareSound(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.26, idx * 0.09, 'triangle', 0.14);
  });
}

export function playShopChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(698.46, 0.14, 0, 'sine', 0.12);
  playTone(880.0, 0.2, 0.08, 'triangle', 0.14);
  playTone(1174.66, 0.26, 0.16, 'sine', 0.12);
}

export function playTapSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 0.05, 0, 'sine', 0.05);
}
