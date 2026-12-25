/**
 * @file All the sound of a hike in 3D: the music, the sound of the place,
 * Bubu's steps and what happens in the missions. Everything is made on the
 * device from the code in synth/ and songs.js; there are no recordings.
 *
 * The missions get one function, `sound(name, …)`, with a few more on it:
 *
 *   sound('splash', {at: o})        something happened, there
 *   sound.tone(440, .2, 660)        a note, or a note that slides
 *   sound.hold('loop-sledge', .5)   goes on for as long as it is asked for
 *   sound.step(n)                   step n of the mission is done
 *
 * The page keeps playing while a stop is open over it (stop.js): the music
 * goes on, softer, and the stop adds its own effects.
 */

import { AudioEngine } from '../../../shared/js/audio/audio.js';
import { Band } from './band.js';
import { SampleBank } from './sample-bank.js';
import { versions } from './synth/recipes.js';
import { Soundscape, anyOf } from './soundscape.js';

/** Milliseconds between two looks at what should be heard. It must not wait for the frames. */
const BEAT = 150;
/** How loud the music is: on the trail, and under a stop or a menu. */
const MUSIC = 0.85;
const MUSIC_UNDER = 0.55;
/** A sound that is not made yet is played if it is ready in this time (seconds). */
const LATE = 0.4;

/** How loud every sound is (1 if it is not here): the small and frequent ones are soft. @type {Record<string, number>} */
const MIX = {
  'step-grass': 0.2, 'step-rock': 0.22, 'step-snow': 0.26, 'step-wood': 0.2, 'step-leaves': 0.24, 'step-mud': 0.35,
  jump: 0.35, land: 0.35, click: 0.3, tick: 0.35, tock: 0.5, oops: 0.75, sparkle: 0.75, twinkle: 0.6, grow: 0.8, begin: 0.6,
  whoosh: 0.6, gust: 0.8, blow: 0.6, pant: 0.45, flutter: 0.45, cloth: 0.6, rustle: 0.5, twig: 0.8, brush: 0.4, dig: 0.55,
  scrape: 0.55, stone: 0.65, sniff: 0.5, wings: 0.6, bee: 0.4, beep: 0.5, slip: 0.4, lift: 0.4, bell: 0.7, pop: 0.7,
  growl: 0.8, squirrel: 0.55, murmur: 0.6, shutter: 0.75, spray: 0.45, snow: 0.7, ice: 0.7,
};
/** The least time between two of the same sound (seconds). @type {Record<string, number>} */
const GAPS = { brush: 0.16, tick: 0.045, scrape: 0.25, spray: 0.25, rustle: 0.3, dig: 0.12 };

/** The sounds of every mission. */
const USUAL = ['begin', 'jump', 'land', 'click', 'oops', 'sparkle'];

/**
 * @typedef {object} PlayOptions
 * @property {number} [gain]  1 = as loud as usual
 * @property {number} [pan]   -1 left … 1 right
 * @property {number} [rate]  higher and shorter, or lower and longer
 * @property {number} [far]   0 here … 1 at the other end of the valley
 * @property {number} [delay] seconds
 */

/**
 * @param {import('./soundscape.js').HikeSounds} sounds
 * @param {boolean} muted
 */
export function createTrailAudio(sounds, muted) {
  const engine = new AudioEngine();
  engine.setMuted(muted, false);
  const bank = new SampleBank(engine);
  const band = new Band(engine, bank);
  /** @type {Map<string, number>} */
  const played = new Map();
  /** Where she is, and what is going on (see trail.js). */
  const now = { s: 0, x: 0, quiet: false, under: false, stop: false, light: /** @type {number | undefined} */ (undefined) };

  /**
   * @param {string} name
   * @param {PlayOptions} [o]
   */
  function play(name, { gain = 1, pan = 0, rate = 1, far = 0, delay = 0 } = {}) {
    if (!engine.ready || !engine.ctx) return;
    const asked = engine.ctx.currentTime;
    if (!delay && asked - (played.get(name) ?? -9) < (GAPS[name] ?? 0.03)) return;
    played.set(name, asked);
    bank.use(anyOf(name), buffer => {
      const ctx = /** @type {AudioContext} */ (engine.ctx);
      if (!engine.ready || ctx.currentTime - asked > LATE + delay) return;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = rate * (0.97 + Math.random() * 0.06);
      let out = engine.voice(gain * (MIX[name] ?? 1), pan);
      if (far > 0) {
        // the air of a valley keeps the high notes for itself
        const air = ctx.createBiquadFilter();
        air.type = 'lowpass';
        air.frequency.value = 9000 * 0.22 ** far;
        air.connect(out);
        out = air;
      }
      src.connect(out);
      src.start(Math.max(ctx.currentTime, asked + delay));
    });
  }

  const place = new Soundscape(engine, bank, play);

  /**
   * A note of a soft whistle, which may slide to another pitch; a note that
   * does not slide is played on the kalimba.
   * @param {number} freq
   * @param {number} [seconds]
   * @param {number} [to]
   */
  function tone(freq, seconds = 0.17, to = 0) {
    if (!engine.ready || !engine.ctx) return;
    const ctx = engine.ctx;
    if (!to && freq >= 240) {
      const midi = 69 + 12 * Math.log2(freq / 440);
      const base = Math.round(midi / 3) * 3;
      const asked = ctx.currentTime;
      return bank.use(`kalimba:${base}`, buffer => {
        if (ctx.currentTime - asked > LATE) return;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = 2 ** ((midi - base) / 12);
        src.connect(engine.voice(0.7));
        src.start();
      });
    }
    const t = ctx.currentTime + 0.005;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.14, t + Math.min(0.04, seconds / 3));
    env.gain.setTargetAtTime(0, t + seconds * 0.6, seconds * 0.16);
    env.connect(engine.voice(0.7));
    for (const [ratio, amount] of [[1, 1], [2, 0.16], [3, 0.06]]) {
      const osc = ctx.createOscillator();
      const part = ctx.createGain();
      part.gain.value = amount;
      osc.frequency.setValueAtTime(freq * ratio, t);
      if (to) osc.frequency.exponentialRampToValueAtTime(to * ratio, t + seconds);
      osc.connect(part).connect(env);
      osc.start(t);
      osc.stop(t + seconds * 1.6 + 0.05);
    }
  }

  /**
   * Something happened. With a place, it is heard from there.
   * @param {string} name
   * @param {PlayOptions & {at?: {s: number, x: number}}} [o]
   */
  function sound(name, { at, ...o } = {}) {
    if (at) {
      const side = at.x - now.x;
      const away = Math.hypot(side, at.s - now.s);
      o.pan = Math.max(-0.8, Math.min(0.8, side / 9));
      o.gain = (o.gain ?? 1) / (1 + (away / 14) ** 2);
      o.far ??= Math.max(0, Math.min(1, (away - 8) / 50));
    }
    play(name, o);
  }
  sound.tone = tone;
  sound.hold = (/** @type {string} */ name, level = 0.5, rate = 1) => place.hold(name, level, rate);
  sound.step = (/** @type {number} */ n) => band.step(n);

  function beat() {
    if (!engine.ctx || engine.muted) return;
    // Everything is made while the start card is open, before the browser lets
    // the page be heard, so that the sound begins with the first touch.
    if (ahead.length) {
      bank.want(ahead);
      ahead = [];
    }
    band.update(sounds.song(now.light ?? now.s), now.quiet ? 0 : now.under || now.stop ? MUSIC_UNDER : MUSIC);
    if (!engine.ready) return;
    // out in the open the echo rests, and costs nothing
    engine.setSpace(now.stop ? 0 : (sounds.space?.(now.s) ?? 0) * 0.5);
    place.update(sounds.beds(now.s, now.x), sounds.voices(now.light ?? now.s), sounds.every ?? [7, 17], now.stop ? 0.35 : now.under ? 0.6 : 1);
  }
  engine.on('unlock', () => engine.connectRoom(false));
  engine.connectRoom(false);
  setInterval(beat, BEAT);

  /** What is still to be made for the mission, once there is sound. @type {string[]} */
  let ahead = [];
  /** All the versions of some sounds. @param {string[]} names */
  const all = names => names.flatMap(name => versions(name) > 1 ? Array.from({ length: versions(name) }, (_, n) => `${name}:${n}`) : [name]);
  let left = false;
  return {
    engine, band, bank, place, sound,
    /** Tells where she is and what is open; cheap enough for every frame. @param {Partial<typeof now>} news */
    at(news) {
      Object.assign(now, news);
    },
    /** Has the sounds of a mission made before it needs them. @param {string} mission */
    prepare(mission) {
      ahead = [...Object.keys(sounds.beds(now.s, now.x)).filter(name => sounds.beds(now.s, now.x)[name]),
        ...all(['step-' + sounds.ground(now.s, now.x), ...USUAL, ...(sounds.cues?.[mission] ?? [])])];
    },
    /** The first touch: from here on, browsers let the page be heard. */
    begin() {
      engine.unlock();
      if (!engine.muted) engine.ctx?.resume().then(() => play('begin'));
    },
    /** One of her feet on the ground. */
    footstep() {
      left = !left;
      play('step-' + sounds.ground(now.s, now.x), { gain: left ? 1 : 0.72, pan: left ? -0.08 : 0.08 });
    },
    /** @param {boolean} off */
    setMuted(off) {
      engine.setMuted(off, false);
    },
    won: () => band.fanfare(),
    finished: () => band.fanfare(true),
    /** Lowers the music under a sound of the stop. @param {number} seconds */
    duck: seconds => engine.duck(seconds),
  };
}
