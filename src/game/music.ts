// Simple original chiptune loop, generated procedurally per level with the Web Audio API.
import { audio, output } from './sfx';

let timer = 0;
let nextTime = 0;
let step = 0;
let stepDur = 0.2;
let melody: number[] = [];
let bassLine: number[] = [];
let root = 110;
let fortress = false;
let master: GainNode | null = null;

function rng(seed: number) {
  let s = (seed % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function note(c: AudioContext, freq: number, t: number, dur: number, type: OscillatorType, vol: number) {
  if (!master) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function playStep(c: AudioContext, i: number, t: number) {
  const m = melody[i % melody.length];
  if (m >= 0) note(c, root * 4 * 2 ** (m / 12), t, stepDur * 0.9, 'square', 0.03);
  if (fortress && i % 2 === 1) {
    note(c, root * (i % 4 === 1 ? 2 : 3), t, stepDur * .9, 'triangle', .044);
  }
  if (i % 4 === 0) {
    const b = bassLine[(i >> 2) % bassLine.length];
    note(c, root * 2 ** (b / 12), t, stepDur * 3.5, 'triangle', 0.07);
  }
}

function schedule() {
  const c = audio();
  if (!c || !master || c.state !== 'running') return;
  // Do not play a backlog of notes when the tab returns from sleep.
  if (nextTime < c.currentTime - stepDur) nextTime = c.currentTime;
  while (nextTime < c.currentTime + 0.25) {
    playStep(c, step, nextTime);
    nextTime += stepDur;
    step++;
  }
}

export function stopMusic() {
  if (timer) window.clearInterval(timer);
  timer = 0;
  master?.disconnect();
  master = null;
}

export function startMusic(seed: number, bpm: number, castle = false) {
  const c = audio();
  if (!c) return;
  stopMusic();
  master = c.createGain();
  master.gain.value = 0.5;
  master.connect(output(c));
  const rnd = rng(seed);
  fortress = castle;
  const scale = castle ? [0, 2, 3, 7, 8] : [0, 2, 4, 7, 9];
  melody = Array.from({ length: 32 }, () =>
    rnd() < 0.3 ? -1 : scale[Math.floor(rnd() * 5)] + (rnd() < 0.25 ? 12 : 0)
  );
  const bassNotes = castle ? [0, 0, 0, 7, 8, 5, 3, 0] : [0, 0, 5, 7, 9, 7, 5, 3];
  bassLine = Array.from({ length: 8 }, () => bassNotes[Math.floor(rnd() * bassNotes.length)]);
  root = (castle ? 82 : 110) * 2 ** (Math.floor(rnd() * 5) / 12);
  stepDur = 60 / bpm / 2;
  step = 0;
  nextTime = c.currentTime + 0.1;
  timer = window.setInterval(schedule, 40);
}

export function pauseMusic() {
  audio()?.suspend();
}

export function resumeMusic() {
  audio()?.resume();
}
