// Tiny synthesized sound effects using the Web Audio API (no asset files needed).

let ctx: AudioContext | null = null;
let volume: GainNode | null = null;
let enabled = true;

export function output(c: AudioContext) {
  if (!volume) {
    volume = c.createGain();
    volume.gain.value = enabled ? 1 : 0;
    volume.connect(c.destination);
  }
  return volume;
}

export function setSound(on: boolean) {
  enabled = on;
  if (volume && ctx) volume.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.01);
}

export function audio(): AudioContext | null {
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.06, slide = 0) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(output(c));
  o.start(t);
  o.stop(t + dur + 0.02);
}

const later = (ms: number, fn: () => void) => window.setTimeout(fn, ms);

export const sfx = {
  unlock() {
    void audio()?.resume();
  },
  select() {
    tone(620, 0.12, 'triangle', 0.09, 260);
  },
  powerup() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => later(i * 60, () => tone(f, 0.12, 'square', 0.06)));
  },
  jump(pitch = 1) {
    tone(330 * pitch, 0.18, 'square', 0.05, 330);
  },
  coin() {
    tone(988, 0.08, 'square', 0.05);
    later(70, () => tone(1319, 0.14, 'square', 0.05));
  },
  stomp(multi: number) {
    tone(220 + multi * 40, 0.12, 'triangle', 0.12);
  },
  hurt() {
    tone(300, 0.45, 'sawtooth', 0.08, -260);
  },
  checkpoint() {
    [660, 880, 1100].forEach((f, i) => later(i * 90, () => tone(f, 0.15, 'triangle', 0.08)));
  },
  clear() {
    [523, 659, 784, 1047].forEach((f, i) => later(i * 120, () => tone(f, 0.22, 'triangle', 0.1)));
  },
  over() {
    [392, 330, 262, 196].forEach((f, i) => later(i * 200, () => tone(f, 0.3, 'triangle', 0.1)));
  },
};
