/**
 * @file The sound of the place where Bubu is: a few quiet loops (wind,
 * water, crickets) whose loudness follows her along the trail, and the
 * voices of the mountain, one at a time, now from the left, now from far on
 * the right. What belongs where is told by every hike (trail-NN/js/sounds.js).
 */

import { versions } from './synth/recipes.js';

/**
 * @typedef {object} HikeSounds
 * @property {(s: number) => string} song                  the tune (songs.js) at a place of the trail
 * @property {(s: number, x: number) => Record<string, number>} beds  the loops and how loud they are (0..1)
 * @property {(s: number) => string[]} voices              who may be heard there (one is chosen every time)
 * @property {[number, number]} [every]                    seconds between two voices
 * @property {(s: number, x: number) => string} ground     what she walks on: grass, rock, snow, wood, leaves
 * @property {Record<string, string[]>} [cues]           the sounds of every mission, by its type
 * @property {(s: number) => number} [space]               the echo of a cave or a tunnel (0..1)
 */

/** Seconds a loop takes to follow a change. */
const FOLLOW = 0.7;

export class Soundscape {
  /**
   * @param {import('../../../shared/js/audio/audio.js').AudioEngine} engine
   * @param {import('./sample-bank.js').SampleBank} bank
   * @param {(name: string, o: {gain: number, pan: number, far: number}) => void} play
   */
  constructor(engine, bank, play) {
    this.engine = engine;
    this.bank = bank;
    this.play = play;
    /** @type {Map<string, {src: AudioBufferSourceNode, gain: GainNode, level: number, silentAt: number}>} */
    this.loops = new Map();
    this.voiceAt = 0;
    this.last = '';
    /** @type {Map<string, {level: number, rate: number, until: number}>} loops a mission holds */
    this.held = new Map();
  }

  /**
   * Keeps a loop going for a moment: a mission calls this at every frame, for
   * as long as its sledge slides or its water runs.
   * @param {string} name
   * @param {number} level
   * @param {number} rate
   */
  hold(name, level, rate) {
    const now = this.engine.ctx?.currentTime ?? 0;
    this.held.set(name, { level, rate, until: now + 0.35 });
    this.set(name, level, 0.08, rate);
  }

  /**
   * Called a few times a second.
   * @param {Record<string, number>} beds
   * @param {string[]} voices
   * @param {[number, number]} every
   * @param {number} level  the whole place, 0..1
   */
  update(beds, voices, every, level) {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const [name, held] of this.held) if (now > held.until) this.held.delete(name);
    for (const name of new Set([...Object.keys(beds), ...this.loops.keys()])) {
      if (!this.held.has(name)) this.set(name, (beds[name] ?? 0) * level, name in beds ? FOLLOW : 0.15, 1);
    }
    for (const [name, loop] of this.loops) {
      if (loop.level || now < loop.silentAt) continue;
      loop.src.stop();
      loop.gain.disconnect();
      this.loops.delete(name);
      this.bank.forget([name]);
    }
    if (!this.voiceAt) this.voiceAt = now + 2 + Math.random() * 4;
    if (now < this.voiceAt || !level) return;
    this.voiceAt = now + every[0] + Math.random() * (every[1] - every[0]);
    // never the same voice twice in a row, if there is another
    const others = voices.filter(name => name !== this.last);
    const list = others.length ? others : voices;
    if (!list.length) return;
    this.last = list[Math.floor(Math.random() * list.length)];
    const far = 0.25 + 0.75 * Math.random();
    this.play(this.last, { gain: level * (0.42 - 0.27 * far), pan: Math.random() * 1.6 - 0.8, far });
  }

  /**
   * @private
   * @param {string} name
   * @param {number} level
   * @param {number} follow  seconds
   * @param {number} rate
   */
  set(name, level, follow, rate) {
    const { ctx, master } = this.engine;
    if (!ctx || !master || !this.engine.ready) return;
    const now = ctx.currentTime;
    let loop = this.loops.get(name);
    if (!loop) {
      if (level < 0.005) return;
      const buffer = this.bank.get(name);
      if (!buffer) return this.bank.want([name], true);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(gain).connect(master);
      src.start(now, Math.random() * buffer.duration);
      loop = { src, gain, level: 0, silentAt: 0 };
      this.loops.set(name, loop);
    }
    if (Math.abs(rate - loop.src.playbackRate.value) > 0.01) loop.src.playbackRate.setTargetAtTime(rate, now, 0.1);
    if (level < 0.005) level = 0;
    if (Math.abs(level - loop.level) < 0.004 && (level || !loop.level)) return;
    loop.gain.gain.setTargetAtTime(level, now, follow);
    loop.level = level;
    loop.silentAt = now + follow * 6 + 4;
  }
}

/**
 * One of the versions of a sound, by chance.
 * @param {string} name
 */
export const anyOf = name => {
  const n = versions(name);
  return n > 1 ? `${name}:${Math.floor(Math.random() * n)}` : name;
};

// ------------------------------------------------------------ for the hikes

/**
 * How close she is to something beside the trail: 1 there, 0 from `reach` on.
 * @param {number} s
 * @param {number} at
 * @param {number} reach
 */
export const near = (s, at, reach) => Math.max(0, 1 - Math.abs(s - at) / reach) ** 1.5;

/**
 * 1 between two places, falling to 0 over `edge` on both sides.
 * @param {number} s
 * @param {number} from
 * @param {number} to
 * @param {number} [edge=12]
 */
export const within = (s, from, to, edge = 12) =>
  Math.max(0, Math.min(1, (s - from) / edge + 1, (to - s) / edge + 1));
