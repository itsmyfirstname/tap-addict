/** Procedural sound effects. No audio files; every sound is synthesized on demand. */

const MUTE_KEY = 'tap-addict:muted';
const MASTER_VOLUME = 0.35;
// Major pentatonic, so merges at any level sound consonant when chained quickly.
const PENTATONIC = [0, 2, 4, 7, 9];

interface Tone {
  freq: number;
  /** Frequency to glide to by the end of the tone. */
  to?: number;
  type?: OscillatorType;
  /** Seconds from now. */
  at?: number;
  duration: number;
  gain?: number;
}

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

let muted = readMuted();
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function play(tones: Tone[]): void {
  if (muted || typeof AudioContext === 'undefined') return;
  if (!ctx || !master) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(ctx.destination);
  }
  // Browsers suspend audio until a user gesture; sfx are triggered by gestures.
  if (ctx.state === 'suspended') void ctx.resume();

  for (const { freq, to, type = 'sine', at = 0, duration, gain = 0.5 } of tones) {
    const start = ctx.currentTime + at;
    const end = start + duration;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, end);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(gain, start + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(env).connect(master);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}

function pentatonic(step: number): number {
  const octave = Math.floor(step / PENTATONIC.length);
  return 392 * 2 ** (octave + PENTATONIC[step % PENTATONIC.length] / 12);
}

export const sfx = {
  /** Generator tap. Pitch varies slightly so rapid tapping doesn't sound mechanical. */
  pop(): void {
    const freq = 300 + Math.random() * 60;
    play([{ freq, to: freq * 2.1, duration: 0.09, gain: 0.45 }]);
  },
  /** Merge chime; rises in pitch with the level of the item created. */
  merge(level: number): void {
    const step = Math.max(0, Math.floor(level) - 1);
    play([
      { freq: pentatonic(step), type: 'triangle', duration: 0.22, gain: 0.5 },
      { freq: pentatonic(step + 2), type: 'triangle', at: 0.06, duration: 0.3, gain: 0.4 },
      { freq: pentatonic(step + 4), at: 0.12, duration: 0.4, gain: 0.25 },
    ]);
  },
  coin(): void {
    play([
      { freq: 988, type: 'square', duration: 0.07, gain: 0.14 },
      { freq: 1319, type: 'square', at: 0.07, duration: 0.24, gain: 0.14 },
    ]);
  },
  /** Service bell: a fundamental plus an inharmonic partial, struck twice. */
  order(): void {
    play(
      [0, 0.16].flatMap((at) => [
        { freq: 1568, at, duration: 0.6, gain: 0.35 },
        { freq: 4220, at, duration: 0.25, gain: 0.08 },
      ]),
    );
  },
  unlock(): void {
    play(
      [0, 2, 3, 5, 7].map((step, i) => ({
        freq: pentatonic(step),
        type: 'triangle' as const,
        at: i * 0.09,
        duration: 0.4,
        gain: 0.4,
      })),
    );
  },
  /** Rising flourish, then a held chord. Bigger moments climb higher and ring longer. */
  fanfare(size: 'small' | 'medium' | 'grand'): void {
    const run = { small: [0, 2, 3], medium: [0, 2, 3, 5], grand: [0, 2, 3, 5, 3, 5, 7] }[size];
    const beat = 0.12;
    const chordAt = run.length * beat;
    const hold = { small: 0.6, medium: 1.1, grand: 2 }[size];
    play([
      ...run.map((step, i) => ({ freq: pentatonic(step), type: 'triangle' as const, at: i * beat, duration: 0.2, gain: 0.4 })),
      ...[0, 2, 3, 5].map((step) => ({ freq: pentatonic(step), type: 'triangle' as const, at: chordAt, duration: hold, gain: 0.22 })),
      { freq: 98, at: chordAt, duration: hold, gain: 0.35 },
    ]);
  },
  error(): void {
    play([
      { freq: 196, to: 165, type: 'triangle', duration: 0.12, gain: 0.45 },
      { freq: 156, to: 131, type: 'triangle', at: 0.11, duration: 0.16, gain: 0.45 },
    ]);
  },
  setMuted(value: boolean): void {
    muted = value;
    try {
      localStorage.setItem(MUTE_KEY, value ? '1' : '0');
    } catch {
      // Storage can be blocked; muting still applies for this session.
    }
  },
  isMuted(): boolean {
    return muted;
  },
};
