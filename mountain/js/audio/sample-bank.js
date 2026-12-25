/**
 * @file Keeps the sounds that were made (synth/), and has the missing ones
 * made in a worker, one at a time: what is needed right now goes first.
 * Without workers they are made on the page, with pauses between them.
 */

import { RATE } from './synth/dsp.js';

export class SampleBank {
  /** @param {import('../../../shared/js/audio/audio.js').AudioEngine} engine */
  constructor(engine) {
    this.engine = engine;
    /** @type {Map<string, AudioBuffer>} */
    this.buffers = new Map();
    /** @type {string[]} */
    this.queue = [];
    /** @type {string | null} the one being made */
    this.making = null;
    /** @type {Set<string>} those that could not be made: not asked for again */
    this.failed = new Set();
    /** @type {Map<string, Array<() => void>>} what waits for a sound */
    this.waiting = new Map();
    /** @type {Worker | null | undefined} null: there are no workers here */
    this.worker = undefined;
  }

  /** @param {string} id */
  get(id) {
    return this.buffers.get(id);
  }

  /** @param {string[]} ids */
  ready(ids) {
    return ids.every(id => this.buffers.has(id) || this.failed.has(id));
  }

  /**
   * Asks for sounds that will be needed.
   * @param {string[]} ids
   * @param {boolean} [first]  before all the others
   */
  want(ids, first = false) {
    const missing = ids.filter(id => !this.buffers.has(id) && !this.failed.has(id) && id !== this.making && (first || !this.queue.includes(id)));
    if (first) this.queue = [...missing, ...this.queue.filter(id => !missing.includes(id))];
    else this.queue.push(...missing);
    this.next();
  }

  /**
   * Calls back once a sound is there (at once, if it already is).
   * @param {string} id
   * @param {(buffer: AudioBuffer) => void} then
   */
  use(id, then) {
    const buffer = this.buffers.get(id);
    if (buffer) return then(buffer);
    if (this.failed.has(id)) return;
    const list = this.waiting.get(id) ?? [];
    list.push(() => then(/** @type {AudioBuffer} */ (this.buffers.get(id))));
    this.waiting.set(id, list);
    this.want([id], true);
  }

  /** Gives back the memory of sounds. @param {string[]} ids */
  forget(ids) {
    for (const id of ids) this.buffers.delete(id);
  }

  /** @private */
  next() {
    if (this.making || !this.queue.length) return;
    const id = this.making = /** @type {string} */ (this.queue.shift());
    if (this.worker === undefined) this.hire();
    if (this.worker) this.worker.postMessage(id);
    else this.makeHere(id);
  }

  /** @private */
  hire() {
    this.worker = null;
    try {
      const worker = new Worker(new URL('./synth/worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => this.arrived(data.id, data.samples);
      // An old browser, or a page that allows none.
      worker.onerror = () => {
        worker.terminate();
        this.worker = null;
        if (this.making) this.makeHere(this.making);
      };
      this.worker = worker;
    } catch { /* made on the page */ }
  }

  /** @private @param {string} id */
  async makeHere(id) {
    let samples = null;
    try {
      const { make } = await import('./synth/recipes.js');
      await new Promise(done => setTimeout(done, 40));
      samples = make(id);
    } catch { /* it stays silent */ }
    this.arrived(id, samples);
  }

  /** @private @param {string} id @param {Float32Array<ArrayBuffer> | null} samples */
  arrived(id, samples) {
    const ctx = this.engine.ctx;
    this.making = null;
    if (samples && ctx) {
      const buffer = ctx.createBuffer(1, samples.length, RATE);
      buffer.copyToChannel(samples, 0);
      this.buffers.set(id, buffer);
      for (const then of this.waiting.get(id) ?? []) then();
    } else this.failed.add(id);
    this.waiting.delete(id);
    this.next();
  }
}
