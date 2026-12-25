/**
 * @file The little band of the hikes, note by note: a guitar, a bass, a
 * shepherd's flute, a kalimba, small bells, a warm pad and a soft drum.
 *
 * The guitar and the bass are strings worked out the way a string moves: a
 * short scratch runs round a loop as long as the note, a little duller at
 * every turn. The others are built from their overtones.
 */

import { RATE, add, filter, hertz, level, noise, pluck, random, ring, room, shape, silence, swell } from './dsp.js';

const TAU = Math.PI * 2;

/**
 * A plucked string (Karplus and Strong's method, tuned between samples).
 * @param {number} midi
 * @param {number} seconds
 * @param {{bright: number, fall: number, soft: number}} o  bright: 0..1, how
 *        slowly the string grows dull; fall: seconds until it is silent;
 *        soft: Hz, how soft the finger is
 */
function string(midi, seconds, { bright, fall, soft }) {
  const f = hertz(midi);
  const period = RATE / f;
  const rnd = random(midi * 7919);
  const d = silence(seconds);
  // the scratch of the finger, taken at a fifth of the string
  const n = Math.floor(period);
  const start = filter(noise((n + 1) / RATE, rnd), 'low', soft, 0.6);
  const spot = Math.max(1, Math.round(n / 5));
  let mean = 0;
  for (let i = 0; i < n; i++) mean += start[i] / n;
  // the loop: a duller copy of itself comes back after one period
  const s = (1 - bright) / 2;
  const whole = Math.floor(period - 1 - 0.1);
  const part = period - 1 - whole;
  const c = (1 - part) / (1 + part);
  const back = 10 ** (-3 * period / RATE / fall);
  const line = new Float32Array(whole + 3);
  let k = 0, y1 = 0, y2 = 0, in1 = 0, out1 = 0;
  for (let i = 0; i < d.length; i++) {
    const x = i < n ? start[i] - mean - (i >= spot ? 0.7 * (start[i - spot] - mean) : 0) : 0;
    const old = line[(k + line.length - whole) % line.length];
    // a filter that is the same forwards and backwards takes exactly one sample
    const dull = back * (s * old + (1 - 2 * s) * y1 + s * y2);
    y2 = y1; y1 = old;
    const tuned = c * dull + in1 - c * out1;
    in1 = dull; out1 = tuned;
    line[k] = x + tuned;
    d[i] = line[k];
    k = (k + 1) % line.length;
  }
  return d;
}

/** The hollow wooden body of a guitar: it answers a few low notes. @param {Float32Array} d */
function body(d) {
  const out = d.slice();
  for (const [f, q, amount] of [[108, 5, 0.9], [205, 6, 0.6], [410, 4, 0.35]]) add(out, filter(d.slice(), 'band', f, q), 0, amount);
  return filter(out, 'low', 5200, 0.6);
}

/** @type {Record<string, (midi: number) => Float32Array>} */
export const INSTRUMENTS = {
  guitar: midi => level(room(body(string(midi, 2.4, { bright: 0.55, fall: 3.2 - (midi - 40) * 0.035, soft: 3200 })), 1.1, 0.22), 0.13),
  bass(midi) {
    const d = filter(string(midi, 2, { bright: 0.3, fall: 2.6, soft: 900 }), 'low', 900, 0.7);
    // its octave, so that a phone's small speaker still plays the line
    add(d, ring(1.2, [[hertz(midi + 12), 0.12, 0.35], [hertz(midi + 19), 0.05, 0.2]], 0.006));
    return level(d, 0.09);
  },
  /** A wooden flute: a round tone, breath round it, and a vibrato that comes late. */
  flute(midi) {
    const seconds = 3;
    const f = hertz(midi);
    const rnd = random(midi * 31 + 5);
    const d = silence(seconds);
    const breath = filter(noise(seconds, rnd), 'band', f * 1.01, 9);
    const air = filter(noise(seconds, rnd), 'band', Math.min(6500, f * 5), 0.8);
    let phase = 0, drift = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / RATE;
      const late = Math.min(1, Math.max(0, (t - 0.28) / 0.5));
      const wave = Math.sin(TAU * 4.9 * t);
      drift += (rnd() - 0.5) * 0.00002 - drift * 0.0003;
      phase += f * (1 + drift + late * wave * 0.0048 - 0.018 * Math.exp(-t / 0.022)) / RATE;
      const p = TAU * phase;
      const push = 1 + late * wave * 0.07;
      const bloom = 1 - 0.35 * Math.exp(-t / 0.12);
      d[i] = push * (Math.sin(p) + (0.2 * Math.sin(2 * p) + 0.13 * Math.sin(3 * p) + 0.03 * Math.sin(4 * p)) * bloom)
        + breath[i] * (0.32 + 1.1 * Math.exp(-t / 0.03)) + air[i] * (0.02 + 0.16 * Math.exp(-t / 0.018));
    }
    return level(shape(d, swell(0.035, seconds, 0.3)), 0.13);
  },
  /** Metal tongues on a wooden box, played with the thumbs. */
  kalimba(midi) {
    const f = hertz(midi);
    const d = ring(1.9, [[f, 1, 0.42], [f * 1.003, 0.35, 0.5], [f * 2, 0.06, 0.2], [f * 5.4, 0.1, 0.035], [f * 6.3, 0.05, 0.02]], 0.002);
    add(d, shape(filter(noise(0.05, random(midi)), 'band', 900, 1.5), pluck(0.001, 0.008)), 0, 0.5);
    return level(room(d, 1.3, 0.25), 0.13);
  },
  /** A row of small steel bars. */
  bells(midi) {
    const f = hertz(midi);
    return level(room(ring(2.6, [[f, 1, 0.75], [f * 1.002, 0.4, 0.8], [f * 2.76, 0.28, 0.22], [f * 5.4, 0.1, 0.08]], 0.001), 1.8, 0.4, 5000), 0.1);
  },
  /** Many soft voices holding one note, made to be repeated without a seam. */
  pad(midi) {
    const seconds = 4;
    const d = silence(seconds);
    const rnd = random(midi * 13);
    for (let h = 1; h <= 6; h++) {
      for (const off of [-1, 0, 1]) {
        // whole turns in the loop, so its end meets its beginning
        const turns = Math.round((hertz(midi) * h * (1 + off * 0.0022)) * seconds);
        const step = TAU * turns / d.length;
        const at = rnd() * TAU;
        const amount = (h === 1 ? 1 : 0.42 / h) * (off ? 0.6 : 1);
        for (let i = 0; i < d.length; i++) d[i] += amount * Math.sin(at + step * i);
      }
    }
    // evenly loud from the lowest to the highest: it stays under all the others
    let sum = 0;
    for (const x of d) sum += x * x;
    const k = 0.1 / Math.sqrt(sum / d.length);
    return d.map(x => x * k);
  },
  /** A hand drum with a skin, struck softly. */
  drum: () => {
    const d = silence(0.5);
    let phase = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / RATE;
      phase += (92 + 70 * Math.exp(-t / 0.02)) / RATE;
      d[i] = Math.sin(TAU * phase) * Math.exp(-t / 0.11) + 0.35 * Math.sin(TAU * phase * 2.3) * Math.exp(-t / 0.05);
    }
    add(d, shape(filter(noise(0.08, random(3)), 'band', 700, 0.8), pluck(0.001, 0.015)), 0, 0.7);
    return level(d, 0.1);
  },
  /** Seeds in a gourd. */
  shaker: () => level(shape(filter(noise(0.14, random(9)), 'high', 5200), t => Math.min(1, t / 0.025) * Math.exp(-Math.max(0, t - 0.025) / 0.022)), 0.05),
};
