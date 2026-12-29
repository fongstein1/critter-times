/**
 * Critter Times Audio Engine
 * Warm, modern marimba/kalimba-inspired Web Audio synthesis with soft low-pass
 * filtering, dynamic pentatonic streak climbs, and tailored micro-feedback cues.
 * Zero external audio files required — works smoothly on desktop & mobile browsers.
 */

let audioCtx: AudioContext | null = null;
let masterBus: GainNode | null = null;

function getAudioEngine(): { ctx: AudioContext; bus: GainNode } | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();

    // Gentle low-pass filter removes harsh high-frequency buzz on phone speakers
    const warmFilter = audioCtx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 3400;
    warmFilter.Q.value = 0.65;

    // Master gain keeps levels consistent and comfortable for kids' ears
    const gain = audioCtx.createGain();
    gain.gain.value = 0.85;

    warmFilter.connect(gain);
    gain.connect(audioCtx.destination);
    masterBus = warmFilter as unknown as GainNode;
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  return masterBus ? { ctx: audioCtx, bus: masterBus } : null;
}

/**
 * Plays a warm marimba/kalimba note with a soft harmonic overtone and percussive pluck envelope.
 */
function playMarimbaNote(
  freq: number,
  delaySec: number,
  durationSec: number,
  volume = 0.14,
  overtoneRatio = 2.0,
  overtoneMix = 0.24
): void {
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, bus } = engine;
  const start = ctx.currentTime + delaySec;

  // Fundamental body (warm sine)
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, start);

  gain1.gain.setValueAtTime(0.0001, start);
  gain1.gain.linearRampToValueAtTime(volume, start + 0.007);
  gain1.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc1.connect(gain1);
  gain1.connect(bus);
  osc1.start(start);
  osc1.stop(start + durationSec + 0.02);

  // Soft woody overtone (decays faster than fundamental like a real marimba bar)
  if (overtoneMix > 0) {
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * overtoneRatio, start);

    gain2.gain.setValueAtTime(0.0001, start);
    gain2.gain.linearRampToValueAtTime(volume * overtoneMix, start + 0.004);
    gain2.gain.exponentialRampToValueAtTime(0.0001, start + durationSec * 0.48);

    osc2.connect(gain2);
    gain2.connect(bus);
    osc2.start(start);
    osc2.stop(start + durationSec * 0.52 + 0.02);
  }
}

/**
 * Plays a silky bell sparkle with subtle pitch shimmer.
 */
function playSparkleBell(
  freq: number,
  delaySec: number,
  durationSec: number,
  volume = 0.09
): void {
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, bus } = engine;
  const start = ctx.currentTime + delaySec;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.004, start + durationSec);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(bus);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

// Bright C-major pentatonic climb for consecutive streaks:
// C5, D5, E5, G5, A5, C6, D6, E6
const STREAK_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/**
 * Dynamic pitch-climbing chime for correct answers.
 * Higher streaks climb a joyful pentatonic melody with extra sparkle!
 */
export function playCorrectSound(enabled: boolean, streak = 1): void {
  if (!enabled) return;
  const step = Math.max(0, Math.min(STREAK_SCALE.length - 1, streak - 1));
  const root = STREAK_SCALE[step];
  const fifth = root * 1.25; // Warm major third / bright lift

  playMarimbaNote(root, 0, 0.22, 0.14, 2.0, 0.22);
  playMarimbaNote(fifth, 0.065, 0.28, 0.13, 2.0, 0.2);

  if (streak >= 3) {
    // Extra shimmer on 3+ streaks!
    playSparkleBell(root * 2, 0.12, 0.32, 0.065);
  }
}

/**
 * Gentle, encouraging soft wood-thud for wrong answers (never harsh or buzzing).
 */
export function playRetrySound(enabled: boolean): void {
  if (!enabled) return;
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, bus } = engine;
  const start = ctx.currentTime;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(255, start);
  osc.frequency.exponentialRampToValueAtTime(182, start + 0.16);

  filter.type = 'lowpass';
  filter.frequency.value = 620;

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.11, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(bus);

  osc.start(start);
  osc.stop(start + 0.2);
}

/**
 * Crisp, soft wooden tactile tap for keypad buttons and table chips.
 */
export function playTapSound(enabled: boolean): void {
  if (!enabled) return;
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, bus } = engine;
  const start = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(540, start);
  osc.frequency.exponentialRampToValueAtTime(340, start + 0.036);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.065, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.042);

  osc.connect(gain);
  gain.connect(bus);
  osc.start(start);
  osc.stop(start + 0.05);
}

/**
 * Sleek UI pop for switching tabs or Multiplication/Addition mode.
 */
export function playSwitchSound(enabled: boolean): void {
  if (!enabled) return;
  playMarimbaNote(493.88, 0, 0.075, 0.065, 2.0, 0.14);
  playMarimbaNote(659.25, 0.035, 0.095, 0.06, 2.0, 0.14);
}

/**
 * Shimmering bell chord for Star Coin redemptions and feeding treats.
 */
export function playShopChime(enabled: boolean): void {
  if (!enabled) return;
  playMarimbaNote(783.99, 0, 0.24, 0.12, 2.0, 0.26); // G5
  playMarimbaNote(987.77, 0.065, 0.28, 0.11, 2.0, 0.22); // B5
  playSparkleBell(1174.66, 0.13, 0.36, 0.085); // D6
  playSparkleBell(1567.98, 0.19, 0.42, 0.07); // G6
}

/**
 * Warm celebratory arpeggio + sparkle chord for round completion & Giant Stars.
 */
export function playFanfareSound(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, idx) => {
    playMarimbaNote(freq, idx * 0.08, 0.34, 0.13, 2.0, 0.22);
  });
  playSparkleBell(1318.51, 0.32, 0.48, 0.075); // E6 shimmer
  playSparkleBell(1567.98, 0.37, 0.52, 0.06); // G6 shimmer
}

/**
 * Bright, sparkly ascending flourish for Critter Level-Ups & Mastery Level-Ups.
 */
export function playLevelUpSound(enabled: boolean): void {
  if (!enabled) return;
  const flourish = [587.33, 739.99, 880.0, 1174.66, 1479.98]; // D major sparkle
  flourish.forEach((freq, idx) => {
    playMarimbaNote(freq, idx * 0.065, 0.3, 0.12, 2.0, 0.26);
  });
  playSparkleBell(1760.0, 0.34, 0.52, 0.075);
}

/**
 * Cute playful chirp + soft heart-pop when petting a critter in the Petting Zoo.
 */
export function playPetSound(enabled: boolean): void {
  if (!enabled) return;
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, bus } = engine;
  const start = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(620, start);
  osc.frequency.exponentialRampToValueAtTime(980, start + 0.085);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.095, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);

  osc.connect(gain);
  gain.connect(bus);
  osc.start(start);
  osc.stop(start + 0.15);

  playSparkleBell(1174.66, 0.075, 0.22, 0.065);
}

/**
 * Joyful cascading chorus chime when clicking "Pet Everyone!" in the Petting Zoo.
 */
export function playZooChorusSound(enabled: boolean): void {
  if (!enabled) return;
  const cascade = [659.25, 783.99, 987.77, 1174.66, 1318.51];
  cascade.forEach((freq, idx) => {
    playMarimbaNote(freq, idx * 0.055, 0.26, 0.1, 2.0, 0.24);
  });
  playSparkleBell(1567.98, 0.28, 0.44, 0.075);
}

/**
 * Crisp athletic start cue for launching a 10-question Time Trial.
 */
export function playTrialStartSound(enabled: boolean): void {
  if (!enabled) return;
  playMarimbaNote(523.25, 0, 0.12, 0.11, 2.0, 0.2);
  playMarimbaNote(659.25, 0.09, 0.12, 0.11, 2.0, 0.2);
  playMarimbaNote(1046.5, 0.18, 0.3, 0.14, 2.0, 0.24);
}

/**
 * Grand podium fanfare for setting a New Personal Best in Time Trials.
 */
export function playPersonalBestSound(enabled: boolean): void {
  if (!enabled) return;
  const melody = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  melody.forEach((freq, idx) => {
    playMarimbaNote(freq, idx * 0.075, 0.38, 0.125, 2.0, 0.24);
  });
  playSparkleBell(2093.0, 0.46, 0.6, 0.07);
}
