/**
 * @file The sounds of things: steps on every kind of ground, stones, wood,
 * water, snow, tools, and the small bright sounds that tell the child that
 * something worked.
 *
 * Every recipe takes a random generator, so one recipe gives several
 * versions of the same sound (see recipes.js): steps that are all the same
 * sound like a machine.
 */

import { add, buzz, filter, mouth, noise, pluck, ring, room, seamless, shape, silence, swell, voice } from './dsp.js';

/** @typedef {() => number} Rnd */

/**
 * A puff of noise in one band, the raw material of steps, dust and air. The
 * band is cut twice: once leaves too much hiss above it.
 * @param {Rnd} rnd
 * @param {number} seconds
 * @param {number | ((t: number) => number)} freq
 * @param {number} q
 * @param {(t: number) => number} level
 */
export const puff = (rnd, seconds, freq, q, level) =>
  shape(filter(filter(noise(seconds, rnd), 'band', freq, q), 'band', freq, q), level);

/**
 * Many tiny grains in a short time: gravel, dry leaves, crusts of snow.
 * @param {Rnd} rnd
 * @param {number} seconds
 * @param {number} count
 * @param {[number, number]} band  Hz, from the lowest to the highest grain
 * @param {number} fall            seconds of one grain
 * @param {(t: number) => number} level  how loud the grains are, t from 0 to 1
 */
export function grains(rnd, seconds, count, [low, high], fall, level) {
  const d = silence(seconds);
  for (let i = 0; i < count; i++) {
    const at = rnd();
    const f = low * (high / low) ** rnd();
    add(d, puff(rnd, fall * 6, f, 1.6, pluck(0.0008, fall)), at * (seconds - fall * 6), level(at) * (0.35 + 0.65 * rnd()));
  }
  return d;
}

/**
 * A pure tone that slides, with soft ends: whistles, drops, small wonders.
 * @param {number} seconds
 * @param {(t: number) => number} pitch  Hz, t from 0 to 1
 * @param {(t: number) => number} level  t in seconds
 * @param {number[]} [harmonics]
 */
export const slide = (seconds, pitch, level, harmonics = [1, 0.08]) => shape(voice(seconds, t => pitch(t / seconds), harmonics), level);

/** From a to b, evenly for the ear. @param {number} a @param {number} b @param {number} t */
const between = (a, b, t) => a * (b / a) ** Math.min(1, Math.max(0, t));

/** Knocked wood. @param {Rnd} rnd @param {number} f @param {number} [dry] */
function knock(rnd, f, dry = 1) {
  const d = ring(0.3, [[f, 1, 0.035 / dry], [f * 1.72, 0.6, 0.025 / dry], [f * 2.93, 0.35, 0.014], [f * 4.6, 0.16, 0.008]], 0.0006);
  return add(d, puff(rnd, 0.05, f * 3, 0.9, pluck(0.0006, 0.005)), 0, 1.2);
}

/** Rock on rock. @param {Rnd} rnd @param {number} [size] */
function clack(rnd, size = 1) {
  const f = (1250 + 500 * rnd()) / size;
  const d = ring(0.2, [[f, 1, 0.012], [f * 1.51, 0.8, 0.01], [f * 2.27, 0.6, 0.007], [f * 3.4, 0.35, 0.004]], 0.0004);
  add(d, puff(rnd, 0.05, 2600 / size, 0.7, pluck(0.0005, 0.004)), 0, 2);
  return add(d, slide(0.1, t => between(260 / size, 130 / size, t), pluck(0.001, 0.02)), 0, 0.5);
}

/** One bubble of air in water: a tiny tone that rises as it dies. @param {number} f @param {number} fall @param {number} [rise] */
const bubble = (f, fall, rise = 0.6) => slide(fall * 6, t => f * (1 + rise * t), pluck(0.0015, fall), [1]);

/** Small notes one after another, on thumbs of metal. @param {number[]} notes  Hz @param {number} step @param {number} ringing */
function sprinkle(notes, step, ringing) {
  const d = silence(notes.length * step + ringing * 4);
  notes.forEach((f, i) => add(d, ring(ringing * 4, [[f, 1, ringing], [f * 1.003, 0.3, ringing], [f * 2.76, 0.16, ringing * 0.3], [f * 5.4, 0.05, 0.02]], 0.0015), i * step, 0.75 + 0.25 * i / notes.length));
  return room(d, 1.2, 0.35, 5000);
}

/** @type {Record<string, (rnd: Rnd) => Float32Array>} */
export const EFFECTS = {
  // ------------------------------------------------------------ steps
  'step-grass'(rnd) {
    const d = puff(rnd, 0.2, t => 1500 - 700 * t, 0.7, swell(0.03, 0.17, 0.12));
    add(d, puff(rnd, 0.12, 380, 0.9, pluck(0.004, 0.018)), 0, 1.6);
    return add(d, grains(rnd, 0.17, 7, [2200, 5200], 0.004, () => 0.8), 0.02);
  },
  'step-rock'(rnd) {
    const d = grains(rnd, 0.2, 16, [1300, 5200], 0.004, t => 1.3 - t);
    add(d, puff(rnd, 0.1, 480, 1, pluck(0.002, 0.014)), 0, 1.5);
    return add(d, clack(rnd, 1.4), 0.01 + 0.03 * rnd(), 0.18);
  },
  'step-snow'(rnd) {
    // the crust gives way in many small steps, close together
    const d = grains(rnd, 0.26, 46, [900, 3400], 0.0035, t => 0.5 + Math.sin(Math.PI * t));
    add(d, puff(rnd, 0.24, t => 700 + 500 * t, 1.6, swell(0.05, 0.22, 0.1)), 0, 0.9);
    return add(d, puff(rnd, 0.12, 260, 0.9, pluck(0.006, 0.025)), 0, 0.9);
  },
  'step-wood'(rnd) {
    return add(knock(rnd, 290 + 50 * rnd(), 0.9), puff(rnd, 0.1, 1500, 0.7, pluck(0.002, 0.012)), 0.01, 0.4);
  },
  'step-leaves'(rnd) {
    const d = grains(rnd, 0.28, 34, [2300, 8000], 0.003, t => 1.2 - 0.8 * t);
    add(d, puff(rnd, 0.24, 4200, 0.6, swell(0.03, 0.22, 0.16)), 0, 0.35);
    return add(d, puff(rnd, 0.1, 400, 0.9, pluck(0.004, 0.018)), 0, 0.8);
  },
  'step-mud'(rnd) {
    const d = puff(rnd, 0.26, t => 420 + 1300 * t * t, 3, swell(0.05, 0.24, 0.06));
    return add(d, bubble(330 + 120 * rnd(), 0.03, 1.4), 0.16, 0.5);
  },
  jump: rnd => add(puff(rnd, 0.26, t => 500 + 900 * t, 0.8, swell(0.07, 0.24, 0.15)), slide(0.16, t => between(330, 620, t), swell(0.03, 0.15, 0.1)), 0, 0.35),
  land: rnd => add(puff(rnd, 0.16, 330, 0.8, pluck(0.003, 0.03)), puff(rnd, 0.12, 1500, 0.7, pluck(0.004, 0.02)), 0.005, 0.5),

  // ------------------------------------------------------------ the panel
  click: rnd => knock(rnd, 900, 1.6),
  tick: rnd => add(ring(0.08, [[2300, 1, 0.006], [3900, 0.6, 0.004]]), puff(rnd, 0.03, 3000, 1, pluck(0.0005, 0.003)), 0, 0.8),
  tock: rnd => knock(rnd, 520, 1.1),
  /** Two soft falling notes: a mistake is not a disaster. */
  oops: () => add(ring(0.9, [[330, 1, 0.12], [660, 0.12, 0.06], [1300, 0.08, 0.02]], 0.003), ring(0.7, [[262, 1, 0.15], [524, 0.12, 0.06], [1050, 0.06, 0.02]], 0.003), 0.15),
  sparkle: () => sprinkle([1568, 1976, 2349, 3136], 0.055, 0.16),
  /** A little light answers: the firefly and other small wonders. */
  twinkle: () => sprinkle([2349, 1976, 2637], 0.07, 0.12),
  grow: () => sprinkle([392, 494, 587, 784, 988, 1175], 0.085, 0.2),
  /** The first notes of something about to start. */
  begin: () => sprinkle([392, 587, 784], 0.1, 0.24),

  // ------------------------------------------------------------ air
  whoosh: rnd => puff(rnd, 0.42, t => 500 + 1500 * Math.sin(Math.PI * t), 1.3, swell(0.14, 0.4, 0.22)),
  /** A gust that comes, bends round the rocks and goes. */
  gust(rnd) {
    const seconds = 2.6;
    const d = puff(rnd, seconds, t => 340 + 520 * Math.sin(Math.PI * t) ** 1.5 + 60 * Math.sin(t * 21), 1.8, swell(0.8, seconds, 1.5));
    return add(d, puff(rnd, seconds, t => 900 + 900 * Math.sin(Math.PI * t), 0.7, swell(1, seconds, 1.5)), 0, 0.35);
  },
  blow: rnd => add(puff(rnd, 0.5, t => 1500 - 500 * t, 0.8, swell(0.06, 0.48, 0.3)), puff(rnd, 0.5, 620, 2, swell(0.06, 0.48, 0.3)), 0, 0.6),
  pant: rnd => mouth(shape(noise(0.34, rnd), swell(0.08, 0.32, 0.2)), [[700, 500, 1], [1500, 1300, 0.6], [2700, 2500, 0.3]], 3),
  /** Cloth beating in the wind: a kite's tail, a tent. */
  flutter(rnd) {
    const d = puff(rnd, 0.7, t => 700 + 500 * t, 0.8, swell(0.1, 0.68, 0.35));
    return shape(d, t => 0.25 + 0.75 * Math.max(0, Math.sin(Math.PI * 2 * 15 * t + Math.sin(t * 9))) ** 2);
  },
  cloth: rnd => add(puff(rnd, 0.5, t => 900 + 1400 * Math.sin(Math.PI * t), 0.7, swell(0.12, 0.45, 0.25)), grains(rnd, 0.45, 12, [1500, 4000], 0.006, () => 0.6), 0),
  rustle: rnd => add(grains(rnd, 0.55, 40, [2000, 7000], 0.004, t => Math.sin(Math.PI * t)), puff(rnd, 0.5, 3800, 0.6, swell(0.15, 0.5, 0.3)), 0, 0.3),

  // ------------------------------------------------------------ wood, stone, tools
  twig(rnd) {
    const d = silence(0.24);
    for (const [at, k] of [[0, 1], [0.035, 0.6], [0.06, 0.35]]) add(d, puff(rnd, 0.04, 2400 + 1200 * rnd(), 0.8, pluck(0.0004, 0.004)), at, k * 1.6);
    return room(add(d, knock(rnd, 640, 1.4), 0, 0.4), 0.5, 0.3);
  },
  plank: rnd => add(knock(rnd, 300, 0.7), knock(rnd, 340, 0.8), 0.085, 0.4),
  hammer: rnd => add(add(silence(0.4), knock(rnd, 390, 0.8)), ring(0.3, [[2150, 1, 0.03], [3380, 0.6, 0.02], [5200, 0.4, 0.012]], 0.0005), 0, 0.5),
  /** A nail that bends. */
  boing: () => shape(voice(0.5, t => between(420, 210, t / 0.16) * (1 + 0.09 * Math.sin(Math.PI * 2 * 22 * t) * Math.exp(-t / 0.2)), [1, 0.5, 0.3, 0.15]), pluck(0.002, 0.13)),
  stone: rnd => add(add(silence(0.3), clack(rnd, 1.1)), clack(rnd, 1), 0.07 + 0.02 * rnd(), 0.35),
  /** One stone slides on another. */
  scrape(rnd) {
    const d = grains(rnd, 0.45, 70, [900, 3600], 0.004, t => 1.1 - t);
    return add(d, puff(rnd, 0.42, t => 1400 - 600 * t, 1.4, swell(0.05, 0.4, 0.25)), 0, 0.8);
  },
  /** Loose stones start down the slope and bounce away. */
  rockfall(rnd) {
    const d = silence(2.8);
    for (let i = 0; i < 26; i++) {
      const t = rnd() ** 1.4;
      add(d, clack(rnd, 1 + 1.4 * rnd()), t * 2.4, (1.1 - t) * (0.3 + 0.7 * rnd()));
    }
    add(d, puff(rnd, 2.6, t => 420 - 180 * t, 0.7, swell(0.15, 2.6, 1.9)), 0, 1.6);
    return room(d, 1.4, 0.35, 2600);
  },
  /** Ice drags stones over rock: deep, slow, with a creak in it. */
  grind(rnd) {
    const d = puff(rnd, 1.1, t => 300 + 160 * Math.sin(t * 11), 1.2, swell(0.1, 1.05, 0.5));
    shape(d, t => 0.55 + 0.45 * Math.sin(Math.PI * 2 * (17 * t + Math.sin(t * 7))));
    add(d, grains(rnd, 1, 80, [700, 2600], 0.005, () => 0.8), 0, 0.6);
    return add(d, mouth(shape(voice(0.8, t => 92 + 30 * t + 8 * Math.sin(t * 40), buzz(14, 0.8)), swell(0.15, 0.78, 0.4)), [[420, 640, 1], [1250, 1500, 0.4]], 5), 0.1, 0.5);
  },
  ice(rnd) {
    const d = silence(0.5);
    for (let i = 0; i < 6; i++) add(d, ring(0.2, [[2600 + 2400 * rnd(), 1, 0.012], [5200 + 2000 * rnd(), 0.6, 0.007]]), 0.3 * rnd() ** 1.5, 1 - i * 0.12);
    return add(d, puff(rnd, 0.1, 1900, 0.8, pluck(0.0006, 0.012)), 0, 1.4);
  },
  thud: rnd => add(slide(0.3, t => between(210, 85, t * 2.4), pluck(0.003, 0.06), [1, 0.4, 0.15]), puff(rnd, 0.12, 620, 0.8, pluck(0.001, 0.014)), 0, 1.2),
  basket: rnd => add(add(silence(0.7), knock(rnd, 260, 0.8)), grains(rnd, 0.4, 16, [1800, 5200], 0.005, t => 1 - t), 0.03, 0.7),
  toss: rnd => puff(rnd, 0.32, t => 700 + 1300 * t, 1.2, swell(0.12, 0.3, 0.14)),
  shutter(rnd) {
    const d = silence(0.24);
    for (const [at, k] of [[0, 1], [0.075, 0.75]]) {
      add(d, puff(rnd, 0.03, 3600, 0.8, pluck(0.0005, 0.004)), at, k * 1.6);
      add(d, ring(0.06, [[1900, 1, 0.006], [840, 0.8, 0.009]]), at, k * 0.5);
    }
    return d;
  },
  brush: rnd => puff(rnd, 0.24, t => 1900 + 900 * Math.sin(Math.PI * t), 1.1, swell(0.06, 0.23, 0.12)),
  pop: () => slide(0.09, t => between(420, 1150, t), pluck(0.002, 0.018), [1, 0.15]),
  bell: () => room(ring(2.2, [[880, 1, 0.5], [882, 0.4, 0.5], [2430, 0.3, 0.18], [4750, 0.1, 0.06]], 0.001), 1.4, 0.3, 5000),
  /** The beacon under the snow. */
  beep: () => slide(0.075, () => 1000, swell(0.006, 0.07, 0.012), [1, 0.22, 0.1]),
  /** A cable car over the last pillar, into its station. */
  bump: rnd => add(slide(0.4, t => between(180, 95, t * 2), pluck(0.004, 0.09), [1, 0.5, 0.25]), ring(0.4, [[720, 0.6, 0.06], [1190, 0.4, 0.04]]), 0.02, 0.5),

  // ------------------------------------------------------------ water and snow
  splash(rnd) {
    const d = puff(rnd, 0.9, t => 2600 - 1700 * t, 0.6, t => Math.min(1, t / 0.012) * (0.25 * Math.exp(-t / 0.25) + Math.exp(-t / 0.05)));
    for (let i = 0; i < 16; i++) add(d, bubble(500 + 1500 * rnd(), 0.008 + 0.016 * rnd()), 0.05 + 0.6 * rnd() ** 1.6, 0.25 + 0.3 * rnd());
    return d;
  },
  plop: rnd => add(add(silence(0.3), bubble(480, 0.035, 1.6)), puff(rnd, 0.08, 1600, 0.7, pluck(0.002, 0.012)), 0, 0.5),
  drip: () => room(add(silence(1.1), bubble(1250, 0.02, 0.8)), 1.8, 0.8, 4200),
  /** Mud keeps her boots. */
  squelch(rnd) {
    const d = puff(rnd, 0.5, t => 900 - 560 * Math.sin(Math.PI * t * 0.8), 2.2, swell(0.02, 0.48, 0.3));
    for (let i = 0; i < 5; i++) add(d, bubble(220 + 260 * rnd(), 0.03, 1.2), 0.08 + 0.3 * rnd(), 0.6);
    return d;
  },
  snow: rnd => add(puff(rnd, 0.4, t => 1300 - 800 * t, 0.7, pluck(0.006, 0.07)), grains(rnd, 0.35, 30, [900, 3200], 0.004, t => 1 - t), 0, 0.7),
  /** Snow thrown up by the sledge. */
  spray: rnd => puff(rnd, 0.6, t => 3400 - 1500 * t, 0.6, swell(0.04, 0.58, 0.45)),
  dig: rnd => add(grains(rnd, 0.2, 24, [700, 2800], 0.005, t => Math.sin(Math.PI * t)), puff(rnd, 0.18, 520, 0.9, swell(0.03, 0.17, 0.1)), 0, 1),

  // ------------------------------------------------------------ whistles and voices
  /** Something slides down and away. */
  slip: () => slide(0.5, t => between(760, 250, t), swell(0.03, 0.48, 0.2), [1, 0.12, 0.05]),
  lift: () => slide(0.42, t => between(430, 900, t), swell(0.05, 0.4, 0.2), [1, 0.12, 0.05]),
  /** Fingers in the mouth: the shepherd's call, or one for a dog. */
  whistle(rnd) {
    const d = slide(0.62, t => t < 0.42 ? between(1350, 2050, t / 0.42) : between(2050, 1500, (t - 0.42) / 0.58), swell(0.04, 0.6, 0.12), [1, 0.05]);
    return room(add(d, puff(rnd, 0.6, 1900, 2.5, swell(0.04, 0.58, 0.15)), 0, 0.12), 0.8, 0.25);
  },
  /** "Ehe-heeei!", from a balcony over a great hole. */
  shout(rnd) {
    const d = silence(1.05);
    const say = (/** @type {number} */ at, /** @type {number} */ seconds, /** @type {number} */ a, /** @type {number} */ b, /** @type {any} */ hollows) => {
      const v = voice(seconds, t => between(a, b, t / seconds) * (1 + 0.012 * Math.sin(t * 34)), buzz(18, 0.9));
      for (let i = 0; i < v.length; i++) v[i] += (rnd() - 0.5) * 0.5;
      add(d, shape(mouth(v, hollows, 5), swell(0.035, seconds, 0.09)), at);
    };
    say(0, 0.17, 380, 430, [[620, 620, 1], [2150, 2150, 0.7], [3200, 3200, 0.35]]);
    say(0.2, 0.17, 430, 470, [[620, 620, 1], [2150, 2150, 0.7], [3200, 3200, 0.35]]);
    say(0.42, 0.6, 560, 420, [[640, 400, 1], [2100, 2600, 0.7], [3300, 3400, 0.35]]);
    return d;
  },
  /** A few calm words, without words. */
  murmur(rnd) {
    const d = silence(0.75);
    for (const [at, f] of [[0, 300], [0.22, 330], [0.42, 275]]) {
      const v = voice(0.24, t => f * (1 - 0.25 * t), buzz(12, 1.2));
      add(d, shape(mouth(v, [[380, 560, 1], [1100 + 500 * rnd(), 1300, 0.35], [2500, 2500, 0.12]], 4), swell(0.05, 0.23, 0.1)), at);
    }
    return d;
  },

  // ------------------------------------------------------------ loops
  /** Water from a pipe into a flask. */
  'loop-pour'(rnd) {
    const d = filter(noise(4, rnd), 'band', 1500, 0.5);
    for (let i = 0; i < 260; i++) add(d, bubble(500 + 1900 * rnd() ** 1.5, 0.006 + 0.012 * rnd()), 4 * rnd(), 0.5 + 0.7 * rnd(), true);
    return seamless(d, 0.5);
  },
  /** Runners on hard snow. */
  'loop-sledge'(rnd) {
    const d = filter(noise(4, rnd), 'band', 1700, 0.6);
    shape(d, t => 0.8 + 0.2 * Math.sin(t * 13 + 2 * Math.sin(t * 5)));
    return seamless(add(d, grains(rnd, 4, 220, [900, 3800], 0.004, () => 1), 0, 0.5), 0.5);
  },
  /** The cabin hums under its cable. */
  'loop-cable'(rnd) {
    const d = shape(voice(4.5, t => 110 + 0.8 * Math.sin(t * 3), [1, 0.7, 0.5, 0.35, 0.2, 0.15, 0.1]), t => 0.85 + 0.15 * Math.sin(t * 44));
    return seamless(add(d, filter(noise(4.5, rnd), 'band', 900, 0.8), 0, 0.5), 0.5);
  },
};
