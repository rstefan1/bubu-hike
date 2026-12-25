/**
 * @file The mountain itself: the wind, the brook, the crickets, the birds of
 * every forest and height, and the animals met on the trail.
 *
 * The loops (loop-…) are repeated without a seam under everything else; the
 * others are heard now and then, near or far.
 */

import { add, buzz, filter, mouth, noise, pluck, ring, room, seamless, shape, silence, swell, voice } from './dsp.js';
import { puff, slide } from './effects.js';

/** @typedef {() => number} Rnd */

/**
 * A bird's phrase, whistled note by note.
 * @param {number} seconds
 * @param {Array<[number, number, number, number, number?]>} notes  [start, length, Hz at the start, Hz at the end, loudness]
 * @param {{flutter?: [number, number], harmonics?: number[], echo?: number}} [o]  flutter: how fast and how deep the pitch trembles
 */
function song(seconds, notes, { flutter, harmonics = [1, 0.06], echo = 0.25 } = {}) {
  const d = silence(seconds + 0.5);
  for (const [at, length, from, to, loud = 1] of notes) {
    const v = voice(length, t => from * (to / from) ** (t / length) * (flutter ? 1 + flutter[1] * Math.sin(Math.PI * 2 * flutter[0] * t) : 1), harmonics);
    add(d, shape(v, swell(Math.min(0.02, length / 3), length, length * 0.45)), at, loud);
  }
  return echo ? room(d, 1, echo, 5000) : d;
}

/**
 * An animal's throat: a buzzing voice, rough with breath, through its mouth.
 * @param {Rnd} rnd
 * @param {number} seconds
 * @param {(t: number) => number} pitch       Hz, t in seconds
 * @param {Array<[number, number, number]>} hollows
 * @param {(t: number) => number} loud
 * @param {{rough?: number, breath?: number, q?: number, slope?: number}} [o]
 */
function throat(rnd, seconds, pitch, hollows, loud, { rough = 0, breath = 0.3, q = 4, slope = 0.8 } = {}) {
  let shake = 0;
  const v = voice(seconds, t => {
    shake += (rnd() - 0.5) * rough - shake * 0.01;
    return pitch(t) * (1 + shake);
  }, buzz(26, slope));
  for (let i = 0; i < v.length; i++) v[i] += (rnd() - 0.5) * 2 * breath;
  return shape(mouth(v, hollows, q), loud);
}

/** @type {Record<string, (rnd: Rnd) => Float32Array>} */
export const NATURE = {
  // ------------------------------------------------------------ places
  /** Air through leaves and needles: it comes and goes, never quite the same. */
  'loop-forest'(rnd) {
    const seconds = 13;
    const waves = [0.31, 0.53, 0.83].map(w => [w, rnd() * 6]);
    const swing = (/** @type {number} */ t) => waves.reduce((sum, [w, at]) => sum + Math.sin(w * t + at), 0) / 3;
    const d = filter(noise(seconds, rnd), 'band', t => 900 + 350 * swing(t * seconds), 0.45);
    filter(shape(d, t => 0.6 + 0.4 * swing(t)), 'low', 2600, 0.5);
    return seamless(add(d, shape(filter(noise(seconds, rnd), 'high', 4200), t => Math.max(0, swing(t)) ** 2), 0, 0.18), 1.5);
  },
  /** The wind on the bare ridge, with a low howl in it. */
  'loop-ridge'(rnd) {
    const seconds = 14;
    const at = [rnd() * 6, rnd() * 6, rnd() * 6];
    const swing = (/** @type {number} */ t) => (Math.sin(0.43 * t + at[0]) + Math.sin(0.71 * t + at[1]) + 0.6 * Math.sin(1.7 * t + at[2])) / 2.6;
    const d = filter(noise(seconds, rnd), 'band', t => 420 + 190 * swing(t * seconds), 2.4);
    shape(d, t => 0.55 + 0.45 * swing(t));
    add(d, shape(filter(noise(seconds, rnd), 'band', 1100, 0.5), t => 0.5 + 0.5 * swing(t)), 0, 0.3);
    return seamless(filter(d, 'low', 1700, 0.5), 1.5);
  },
  /** A brook: soft rushing, and the bubbles that make water sound like water. */
  'loop-brook'(rnd) {
    const seconds = 9;
    const d = filter(filter(noise(seconds, rnd), 'low', 1000, 0.5), 'high', 260, 0.5);
    for (let i = 0; i < seconds * 42; i++) {
      const f = 330 * 5 ** rnd();
      const fall = 5 / f + 0.004;
      add(d, slide(fall * 6, t => f * (1 + 0.5 * t), pluck(0.0015, fall), [1]), seconds * rnd(), 0.1 + 0.22 * rnd(), true);
    }
    return seamless(d, 1);
  },
  'loop-waterfall'(rnd) {
    const d = filter(filter(noise(9, rnd), 'low', 2600, 0.4), 'high', 180, 0.5);
    add(d, filter(noise(9, rnd), 'band', 420, 0.8), 0, 0.8);
    return seamless(shape(d, t => 0.9 + 0.1 * Math.sin(t * 2.1)), 1);
  },
  /** Crickets on a summer night: three of them, each with a pace of its own. */
  'loop-crickets'(rnd) {
    const seconds = 8;
    const d = silence(seconds);
    for (const [f, chirps, loud] of [[4150, 11, 1], [4420, 9, 0.6], [3900, 14, 0.4]]) {
      const start = rnd();
      for (let k = 0; k < chirps; k++) {
        for (let j = 0; j < 3; j++) {
          add(d, slide(0.032, () => f, swell(0.008, 0.03, 0.014), [1]), (start + k) * seconds / chirps + j * 0.043, loud * (0.8 + 0.2 * rnd()), true);
        }
      }
    }
    return d;
  },
  /** Grasshoppers in a warm meadow. */
  'loop-meadow'(rnd) {
    const seconds = 10;
    const d = silence(seconds);
    for (let k = 0; k < 9; k++) {
      const length = 0.5 + 0.8 * rnd();
      const f = 6200 + 1800 * rnd();
      const beat = 24 + 10 * rnd();
      const v = shape(filter(noise(length, rnd), 'band', f, 5), swell(0.15, length, 0.25));
      add(d, shape(v, t => Math.max(0, Math.sin(Math.PI * beat * t)) ** 3), seconds * (k + rnd()) / 9, 0.4 + 0.6 * rnd(), true);
    }
    return d;
  },
  'loop-fire'(rnd) {
    const seconds = 8;
    const d = shape(filter(noise(seconds, rnd), 'band', 420, 0.6), t => 0.35 + 0.1 * Math.sin(t * 7.1) + 0.08 * Math.sin(t * 11.7));
    for (let i = 0; i < 60; i++) add(d, puff(rnd, 0.03, 1200 + 3200 * rnd(), 1.2, pluck(0.0005, 0.003 + 0.004 * rnd())), (seconds - 0.1) * rnd(), 0.6 + 2.2 * rnd() ** 3);
    return seamless(d, 0.8);
  },

  // ------------------------------------------------------------ birds
  /** "Ți-ți-pu, ți-ți-pu". */
  'great-tit': () => song(2, [0, 0.58, 1.16].flatMap(t => [[t, 0.09, 5300, 5150], [t + 0.14, 0.09, 5300, 5150], [t + 0.3, 0.16, 3750, 3600]])),
  /** It says its own name, high and low in no order. */
  chiffchaff: () => song(1.9, [5200, 4300, 5150, 4350, 4300, 5200, 4300].flatMap((f, k) => [[k * 0.24, 0.05, f * 1.25, f], [k * 0.24 + 0.05, 0.05, f, f * 0.95, 0.6]])),
  chaffinch(rnd) {
    const notes = [];
    let t = 0;
    for (let k = 0; k < 11; k++) {
      const f = 4700 - 190 * k;
      notes.push([t, 0.06, f * 1.15, f * 0.85, 0.5 + 0.05 * k]);
      t += 0.12 - 0.004 * k;
    }
    notes.push([t, 0.12, 2600, 4200, 1], [t + 0.14, 0.13, 4000, 2500 + 200 * rnd(), 0.9]);
    return song(1.6, notes);
  },
  /** The blackbird, slow and round, like somebody whistling at ease. */
  blackbird(rnd) {
    const notes = [];
    let t = 0;
    for (let k = 0; k < 5; k++) {
      const f = [1950, 2350, 1750, 2600, 2100][k] * (0.96 + 0.08 * rnd());
      const length = 0.16 + 0.12 * rnd();
      notes.push([t, length, f, f * (0.86 + 0.3 * rnd()), 1]);
      t += length + 0.04 + 0.05 * rnd();
    }
    notes.push([t, 0.05, 5200, 4300, 0.25], [t + 0.07, 0.05, 5600, 4600, 0.2], [t + 0.14, 0.06, 5000, 4100, 0.15]);
    return song(1.9, notes, { echo: 0.4 });
  },
  robin(rnd) {
    const notes = [];
    let t = 0;
    for (let k = 0; k < 9; k++) {
      const f = 3300 + 2800 * rnd();
      const length = 0.05 + 0.12 * rnd();
      notes.push([t, length, f, f * (0.75 + 0.5 * rnd()), 0.5 + 0.5 * rnd()]);
      t += length + 0.02;
    }
    return song(1.9, notes, { flutter: [31, 0.03] });
  },
  cuckoo: () => song(2.2, [[0, 0.2, 705, 690], [0.36, 0.32, 565, 545], [1.15, 0.2, 705, 690], [1.51, 0.32, 565, 545]], { harmonics: [1, 0.1, 0.05], echo: 0.5 }),
  /** A pipit over the alpine meadow: thin notes, faster and faster. */
  pipit() {
    const notes = [];
    for (let k = 0, t = 0; k < 14; k++) { notes.push([t, 0.05, 5400 + 60 * k, 4700 + 60 * k, 0.6 + 0.02 * k]); t += 0.15 - 0.006 * k; }
    return song(1.6, notes);
  },
  woodpecker(rnd) {
    const d = silence(1.2);
    for (let k = 0; k < 17; k++) {
      add(d, ring(0.08, [[1050, 1, 0.009], [1720, 0.6, 0.006], [2900, 0.3, 0.004]], 0.0004), k * 0.046 + 0.002 * rnd(), 0.4 + 0.6 * Math.sin(Math.PI * (k + 3) / 20));
    }
    return room(d, 0.9, 0.5, 3600);
  },
  jay(rnd) {
    const d = silence(1);
    for (const at of [0, 0.42]) {
      add(d, throat(rnd, 0.3, t => 1150 - 300 * t, [[2300, 1900, 1], [3600, 3200, 0.6]], swell(0.02, 0.29, 0.1), { rough: 0.02, breath: 1.4, q: 2 }), at);
    }
    return room(d, 0.7, 0.25);
  },
  /** The raven of the heights: deep, twice or three times. */
  raven(rnd) {
    const d = silence(1.6);
    for (let k = 0; k < 2 + Math.floor(rnd() * 2); k++) {
      add(d, throat(rnd, 0.3, t => 265 - 90 * t, [[900, 760, 1], [1500, 1350, 0.8], [2600, 2400, 0.3]], swell(0.03, 0.28, 0.14), { rough: 0.03, breath: 0.7, q: 4 }), k * 0.46);
    }
    return room(d, 1.6, 0.5, 2600);
  },
  owl(rnd) {
    const hoot = (/** @type {number} */ length) => add(slide(length, t => 405 - 25 * t, swell(0.07, length, length * 0.4), [1, 0.1, 0.04]), puff(rnd, length, 420, 5, swell(0.07, length, length * 0.4)), 0, 0.3);
    const d = silence(3.6);
    add(d, hoot(0.55), 0);
    add(d, hoot(0.16), 1.35, 0.7);
    add(d, hoot(0.16), 1.6, 0.75);
    return room(add(d, hoot(0.95), 1.85), 1.8, 0.5, 2400);
  },
  /** Wings that take off all at once. */
  wings(rnd) {
    const d = silence(1.1);
    for (let k = 0; k < 22; k++) add(d, puff(rnd, 0.08, 700 + 900 * rnd(), 0.9, swell(0.02, 0.07, 0.04)), 0.045 * k * (1 - k * 0.008), 1 - k * 0.035);
    return d;
  },

  // ------------------------------------------------------------ animals
  marmot: () => room(add(silence(0.9), slide(0.3, t => 2500 + 500 * Math.sin(Math.PI * Math.min(1, t * 1.3)), swell(0.012, 0.29, 0.12), [1, 0.18, 0.06])), 1.1, 0.35, 5000),
  bark(rnd) {
    const d = throat(rnd, 0.2, t => t < 0.03 ? 250 + 4000 * t : 370 - 900 * (t - 0.03), [[620, 480, 1], [1250, 950, 0.9], [2500, 2100, 0.35]], pluck(0.008, 0.05), { rough: 0.03, breath: 0.9, q: 3 });
    return room(add(silence(0.5), d), 0.7, 0.25, 2600);
  },
  growl(rnd) {
    const d = throat(rnd, 1, t => 82 + 10 * Math.sin(t * 5), [[330, 420, 1], [900, 1000, 0.6], [2100, 2100, 0.2]], swell(0.15, 0.98, 0.35), { rough: 0.02, breath: 0.8, q: 3 });
    return shape(d, t => 0.55 + 0.45 * Math.sin(Math.PI * 2 * (23 * t + 0.6 * Math.sin(t * 9))));
  },
  /** The mother bear warns: a breath through the nose, then deep in her chest. */
  bear(rnd) {
    const d = silence(1.7);
    add(d, mouth(shape(noise(0.35, rnd), swell(0.04, 0.33, 0.2)), [[420, 320, 1], [1100, 900, 0.6]], 2), 0, 1.6);
    const low = throat(rnd, 1.2, t => 68 + 16 * Math.sin(Math.PI * t / 1.2), [[290, 380, 1], [760, 820, 0.8], [1700, 1600, 0.3]], swell(0.15, 1.18, 0.5), { rough: 0.025, breath: 1, q: 3 });
    return add(d, shape(low, t => 0.6 + 0.4 * Math.sin(Math.PI * 2 * 19 * t)), 0.4, 1);
  },
  cub: rnd => throat(rnd, 0.42, t => 430 + 130 * Math.sin(Math.PI * t / 0.42), [[620, 850, 1], [1500, 1250, 0.6], [2900, 2700, 0.2]], swell(0.05, 0.4, 0.18), { rough: 0.012, breath: 0.4 }),
  /** The stag's roar in autumn: long, hoarse, up and then down. */
  stag(rnd) {
    const d = throat(rnd, 2, t => 98 + 62 * Math.sin(Math.PI * Math.min(1, t / 1.7)) ** 1.3, [[340, 460, 1], [820, 1050, 0.9], [1900, 2200, 0.35]], swell(0.25, 1.95, 0.7), { rough: 0.02, breath: 0.9, q: 3.5 });
    return room(add(silence(3), d), 2.2, 0.5, 2200);
  },
  sheep: rnd => bleat(rnd, 0.75, 255, 640),
  lamb: rnd => bleat(rnd, 0.55, 470, 820),
  /** The bells of the flock, somewhere on the slope. */
  'flock-bells'(rnd) {
    const d = silence(2.6);
    for (let k = 0; k < 7; k++) {
      const f = [640, 760, 905][Math.floor(rnd() * 3)];
      add(d, ring(0.8, [[f, 1, 0.09], [f * 1.51, 0.7, 0.07], [f * 2.32, 0.45, 0.04], [f * 3.9, 0.25, 0.02]], 0.001), 1.9 * rnd(), 0.4 + 0.6 * rnd());
    }
    return room(d, 1, 0.3, 4000);
  },
  /** A bee comes close and flies on. */
  bee(rnd) {
    const d = voice(1.5, t => 212 + 26 * Math.sin(t * 5) + 9 * Math.sin(t * 41), buzz(16, 0.7));
    for (let i = 0; i < d.length; i++) d[i] += (rnd() - 0.5) * 0.3;
    return shape(filter(d, 'high', 380), t => Math.sin(Math.PI * Math.min(1, t / 1.5)) ** 2);
  },
  /** Tomiță scolds: quick clicks of the tongue. */
  squirrel(rnd) {
    const d = silence(0.9);
    for (let k = 0; k < 7; k++) add(d, throat(rnd, 0.06, t => 1500 - 9000 * t, [[2300, 1700, 1], [3800, 3300, 0.5]], pluck(0.003, 0.014), { breath: 0.8, q: 2.5 }), k * 0.1 + 0.012 * rnd(), 1 - k * 0.07);
    return d;
  },
  /** A dog's nose at work: three quick sniffs. */
  sniff(rnd) {
    const d = silence(0.6);
    for (let k = 0; k < 3; k++) add(d, puff(rnd, 0.12, t => 1500 + 1300 * t, 1.1, swell(0.05, 0.11, 0.03)), k * 0.17, 1 - 0.1 * k);
    return d;
  },
};

/** "Beee": a voice that trembles. @param {Rnd} rnd @param {number} seconds @param {number} pitch @param {number} hollow */
function bleat(rnd, seconds, pitch, hollow) {
  const d = throat(rnd, seconds, t => pitch * (1.06 - 0.12 * t / seconds) * (1 + 0.025 * Math.sin(Math.PI * 2 * 8.5 * t)),
    [[hollow, hollow * 0.9, 1], [hollow * 2.7, hollow * 2.6, 0.8], [3100, 3000, 0.3]], swell(0.05, seconds, 0.16), { rough: 0.006, breath: 0.25, q: 5 });
  return shape(d, t => 0.68 + 0.32 * Math.sin(Math.PI * 2 * 8.5 * t));
}
