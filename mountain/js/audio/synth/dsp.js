/**
 * @file The building blocks of every sound of the hikes: noise, filters,
 * envelopes and echoes that work on plain arrays of samples. Nothing here
 * needs Web Audio, so the sounds can be made in a worker (see worker.js),
 * away from the game's frames.
 *
 * Every random choice comes from a seeded generator: a sound is the same on
 * every device and at every visit, and can be measured by the tests.
 */

/** Samples per second of every sound made here. Enough up to 15 kHz, and a third lighter than 48 kHz. */
export const RATE = 32000;
const TAU = Math.PI * 2;

/**
 * A seeded generator of numbers from 0 to 1 (mulberry32).
 * @param {number} seed
 */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** @param {number} seconds */
export const silence = seconds => new Float32Array(Math.round(seconds * RATE));

/** Frequency of a MIDI note number. @param {number} midi */
export const hertz = midi => 440 * 2 ** ((midi - 69) / 12);

/**
 * White noise.
 * @param {number} seconds
 * @param {() => number} rnd
 */
export function noise(seconds, rnd) {
  const d = silence(seconds);
  for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
  return d;
}

/**
 * A second-order filter, in place. Its frequency may follow a curve over the
 * sound (t from 0 to 1); it is then worked out again every 32 samples.
 * @param {Float32Array} d
 * @param {'low' | 'high' | 'band'} kind
 * @param {number | ((t: number) => number)} freq  Hz
 * @param {number} [q=0.7]
 */
export function filter(d, kind, freq, q = 0.7) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
  const set = (/** @type {number} */ f) => {
    const w = TAU * Math.min(f, RATE * 0.46) / RATE;
    const c = Math.cos(w);
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    if (kind === 'low') { b0 = b2 = (1 - c) / 2 / a0; b1 = (1 - c) / a0; }
    else if (kind === 'high') { b0 = b2 = (1 + c) / 2 / a0; b1 = -(1 + c) / a0; }
    else { b0 = alpha / a0; b1 = 0; b2 = -b0; }
    a1 = -2 * c / a0;
    a2 = (1 - alpha) / a0;
  };
  const moving = typeof freq === 'function';
  if (!moving) set(freq);
  for (let i = 0; i < d.length; i++) {
    if (moving && i % 32 === 0) set(freq(i / d.length));
    const x = d[i];
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    d[i] = y;
  }
  return d;
}

/**
 * Shapes the loudness of a sound, in place, by a function of the seconds.
 * @param {Float32Array} d
 * @param {(t: number) => number} level
 */
export function shape(d, level) {
  for (let i = 0; i < d.length; i++) d[i] *= level(i / RATE);
  return d;
}

/**
 * A quick rise, then an exponential fall.
 * @param {number} attack  seconds
 * @param {number} fall    seconds until about a third is left
 */
export const pluck = (attack, fall) => (/** @type {number} */ t) =>
  t < attack ? t / attack : Math.exp(-(t - attack) / fall);

/**
 * A rise, a steady middle and a fall, with soft corners.
 * @param {number} attack
 * @param {number} length  seconds of the whole
 * @param {number} release
 */
export const swell = (attack, length, release) => (/** @type {number} */ t) => {
  const k = Math.min(1, t / attack, Math.max(0, (length - t) / release));
  return k * k * (3 - 2 * k);
};

/**
 * Adds one sound to another.
 * @param {Float32Array} d
 * @param {Float32Array} other
 * @param {number} [at=0]     seconds
 * @param {number} [level=1]
 * @param {boolean} [wrap]    go on from the beginning (for loops)
 */
export function add(d, other, at = 0, level = 1, wrap = false) {
  const from = Math.round(at * RATE);
  for (let i = 0; i < other.length; i++) {
    const k = from + i;
    if (k >= d.length && !wrap) break;
    d[k % d.length] += other[i] * level;
  }
  return d;
}

/**
 * A voice made of harmonics whose pitch follows a curve. The harmonics may
 * change with time, and those too high to be played are left out.
 * @param {number} seconds
 * @param {(t: number) => number} pitch  Hz at a moment (seconds)
 * @param {number[]} harmonics           how strong each one is
 */
export function voice(seconds, pitch, harmonics) {
  const d = silence(seconds);
  let phase = 0;
  for (let i = 0; i < d.length; i++) {
    const f = pitch(i / RATE);
    phase += f / RATE;
    if (phase > 1) phase -= 1;
    let y = 0;
    for (let h = 0; h < harmonics.length; h++) {
      if (f * (h + 1) > RATE * 0.45) break;
      if (harmonics[h]) y += harmonics[h] * Math.sin(TAU * (h + 1) * phase);
    }
    d[i] = y;
  }
  return d;
}

/** Harmonics that fall off like those of a buzzing source (a throat, a reed). @param {number} n @param {number} [slope=1] */
export const buzz = (n, slope = 1) => Array.from({ length: n }, (_, i) => 1 / (i + 1) ** slope);

/**
 * Struck things: tones that ring and fade, each at its own pace.
 * @param {number} seconds
 * @param {Array<[number, number, number]>} partials  [Hz, amount, seconds to fade to a third]
 * @param {number} [attack=0.001]
 */
export function ring(seconds, partials, attack = 0.001) {
  const d = silence(seconds);
  for (const [f, amount, fall] of partials) {
    if (f > RATE * 0.45) continue;
    // a turning point on a circle: one tone without a sine for every sample
    const w = TAU * f / RATE;
    const k = 2 * Math.cos(w);
    const drop = Math.exp(-1 / (fall * RATE));
    let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), level = amount;
    for (let i = 0; i < d.length && level > 1e-5; i++) {
      const y = k * y1 - y2;
      y2 = y1; y1 = y;
      d[i] += y * level * Math.min(1, i / (attack * RATE));
      level *= drop;
    }
  }
  return d;
}

/**
 * A vowel: the sound of a throat through the three hollows of a mouth. The
 * hollows may move from one vowel to another during the sound.
 * @param {Float32Array} d
 * @param {Array<[number, number, number]>} hollows  [Hz at the start, Hz at the end, how strong]
 * @param {number} [q=6]
 */
export function mouth(d, hollows, q = 6) {
  const out = new Float32Array(d.length);
  for (const [from, to, level] of hollows) {
    add(out, filter(d.slice(), 'band', t => from + (to - from) * t, q), 0, level);
  }
  return out;
}

/**
 * The echo of a place, worked into a sound: four delays that feed
 * themselves, darker at every turn, then two that blur them.
 * @param {Float32Array} d
 * @param {number} tail    seconds until the echo is gone
 * @param {number} amount  how much echo
 * @param {number} [dark=3200] Hz
 */
export function room(d, tail, amount, dark = 3200) {
  const wet = new Float32Array(d.length);
  const a = 1 - Math.exp(-TAU * dark / RATE);
  for (const time of [0.0297, 0.0371, 0.0411, 0.0437]) {
    const n = Math.round(time * RATE);
    const line = new Float32Array(n);
    const back = 10 ** (-3 * time / tail);
    let low = 0;
    for (let i = 0, k = 0; i < d.length; i++) {
      const y = line[k];
      low += a * (y - low);
      line[k] = d[i] + low * back;
      wet[i] += y * 0.25;
      if (++k === n) k = 0;
    }
  }
  for (const [time, g] of [[0.005, 0.7], [0.0017, 0.7]]) {
    const n = Math.round(time * RATE);
    const line = new Float32Array(n);
    for (let i = 0, k = 0; i < d.length; i++) {
      const held = line[k];
      const y = held - g * wet[i];
      line[k] = wet[i] + g * y;
      wet[i] = y;
      if (++k === n) k = 0;
    }
  }
  for (let i = 0; i < d.length; i++) d[i] += wet[i] * amount;
  return d;
}

/**
 * Joins the end of a sound to its beginning, so it can be repeated without a
 * seam. The sound gets shorter by the blend.
 * @param {Float32Array} d
 * @param {number} [blend=1]  seconds
 */
export function seamless(d, blend = 1) {
  const n = Math.round(blend * RATE);
  const out = d.slice(0, d.length - n);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    out[i] = d[i] * Math.sqrt(t) + d[out.length + i] * Math.sqrt(1 - t);
  }
  return out;
}

/**
 * Loudness as the ear judges a short sound: its strongest 100 ms, without
 * the deep notes that small speakers cannot play.
 * @param {Float32Array} d
 */
export function loudness(d) {
  const y = filter(filter(d.slice(), 'high', 200), 'high', 200);
  const n = Math.round(0.1 * RATE);
  let sum = 0, best = 0;
  for (let i = 0; i < y.length; i++) {
    sum += y[i] * y[i];
    if (i >= n) sum -= y[i - n] * y[i - n];
    if (sum > best) best = sum;
  }
  return Math.sqrt(best / n);
}

/**
 * Brings a sound to a common loudness, below the point of distortion, and
 * fades its last moments so that it never ends with a click.
 * @param {Float32Array} d
 * @param {number} [target=0.16]
 * @param {boolean} [loop]  a loop has no end to fade
 */
export function level(d, target = 0.16, loop = false) {
  let peak = 1e-6;
  for (const x of d) peak = Math.max(peak, Math.abs(x));
  const k = Math.min(target / Math.max(loudness(d), 1e-6), 0.95 / peak);
  const fade = loop ? 0 : Math.min(d.length, Math.round(0.012 * RATE));
  for (let i = 0; i < d.length; i++) d[i] *= k * Math.min(1, fade ? (d.length - 1 - i) / fade : 1);
  return d;
}
