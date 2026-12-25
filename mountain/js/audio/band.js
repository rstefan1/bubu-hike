/**
 * @file The band that plays the tunes of songs.js, on instruments made in
 * synth/instruments.js.
 *
 * A tune lasts about a minute: a few bars of guitar, then its parts in turn,
 * each with another lead or another colour, and a slower last bar. Then the
 * mountain is heard alone for a while, before the tune comes back a little
 * different: music that never stops is soon not heard at all.
 *
 * It plays like people do: every note a hair early or late, a little louder
 * or softer, the first beat of the bar leant on.
 */

import { SONGS, barsOf } from './songs.js';

/** How far ahead notes are planned (seconds): enough for the longest stutter of a loading hike. */
const AHEAD = 1.3;
/** Seconds of nature between two tunes, from and to. */
const REST = [26, 48];
/** One note is made for every so many semitones; those between are bent from it. */
const GRID = 3;
/** The place of everyone: how loud and how far to the side. @type {Record<string, [number, number]>} */
const SEATS = {
  guitar: [0.5, -0.28], bass: [0.62, 0], flute: [0.5, 0.1], kalimba: [0.62, 0.32], bells: [0.5, 0.3],
  pad: [0.17, 0], drum: [0.4, -0.1], shaker: [0.35, 0.4],
};
/** The order of the parts at the first playing, at the second…; lower case: the other lead. */
const FORMS = ['AaBA', 'aBAb', 'ABaA'];
/** Eighths of a bar on which the guitar plucks, and which note of the chord. @type {Record<string, Array<[number, number]>>} */
const PATTERNS = {
  roll: [[0, 0], [1, 2], [2, 3], [3, 1], [4, 3], [5, 2]],
  walk: [[0, 0], [1, 2], [2, 3], [3, 2], [4, 1], [5, 3], [6, 2], [7, 3]],
  waltz: [[0, 0], [2, 2], [2, 3], [3, 1], [4, 2], [4, 3], [5, 1]],
  slow: [[0, 0], [1, 1], [2, 2], [3, 3], [5, 2]],
};

const sampleOf = (/** @type {string} */ name, /** @type {number} */ midi) =>
  name === 'drum' || name === 'shaker' ? `${name}:0` : `${name}:${Math.round(midi / GRID) * GRID}`;

/** Four notes of a chord on the guitar, from the lowest up, and the bass under them. @param {{root: number, third: number}} chord */
function voicing({ root, third }) {
  const tones = [root, root + third, root + 7];
  const all = [];
  for (let midi = 50; midi < 72; midi++) if (tones.some(t => (midi - t) % 12 === 0)) all.push(midi);
  let bass = 38;
  while ((bass - root) % 12) bass++;
  return { strings: all.slice(0, 4), bass };
}

export class Band {
  /**
   * @param {import('../../../shared/js/audio/audio.js').AudioEngine} engine
   * @param {import('./sample-bank.js').SampleBank} bank
   */
  constructor(engine, bank) {
    this.engine = engine;
    this.bank = bank;
    /** @type {string | null} the tune of the place */
    this.name = null;
    this.level = 0;
    /** @type {{out: GainNode, seats: Map<string, AudioNode>, bars: any[], next: number, at: number} | null} the playing in progress */
    this.playing = null;
    /** Audio time when the next playing may begin. */
    this.startAt = 0;
    this.times = 0;
    /** @type {string[]} */
    this.needs = [];
  }

  /** The tune of the place, for the little fanfares. */
  get song() {
    return SONGS[this.name ?? 'meadow'];
  }

  /**
   * Called a few times a second.
   * @param {string | null} name  the tune that belongs here
   * @param {number} level        0..1
   */
  update(name, level) {
    const { ctx, musicBus } = this.engine;
    if (!ctx || !musicBus || this.engine.muted) return;
    const now = ctx.currentTime;
    // The instruments are made even before the browser allows any sound.
    if (name && name !== this.name) {
      this.fadeOut(2.5);
      const old = this.needs;
      this.name = name;
      this.times = 0;
      this.startAt = now + (old.length ? 4 : 0.2);
      this.needs = this.samples();
      this.bank.want(this.needs);
      // the instruments of the last tune, once it has faded out
      setTimeout(() => this.bank.forget(old.filter(id => !this.needs.includes(id))), 6000);
    }
    if (!this.engine.ready) return;
    if (level !== this.level) {
      // A silence asked for by a mission comes quickly, the music returns slowly.
      musicBus.gain.setTargetAtTime(level, now, level < this.level ? 0.35 : 1.2);
      this.level = level;
    }
    if (!this.name) return;
    // nobody would hear a tune that starts now
    if (!this.playing && level > 0 && now >= this.startAt && this.bank.ready(this.needs)) this.start(now + 0.1);
    this.plan(now);
  }

  /** Everything the tune is played with. @private */
  samples() {
    const song = this.song;
    const ids = new Set(['kalimba', 'bells'].flatMap(name => [0, 4, 7, 12].map(step => sampleOf(name, song.home + step + (name === 'bells' ? 12 : 0)))));
    for (const part of /** @type {const} */ (['A', 'B'])) {
      for (const { notes, chords } of barsOf(song, part)) {
        for (const { midi } of notes) {
          for (const lead of song.leads) ids.add(sampleOf(lead, midi));
          // the second lead doubles the first, the bells an octave higher
          if (song.leads.includes('bells')) ids.add(sampleOf('bells', midi + 12));
          if (song.leads.includes('flute')) for (const grace of [1, 2]) ids.add(sampleOf('flute', midi + grace));
        }
        for (const chord of chords) {
          const { strings, bass } = voicing(chord);
          strings.forEach(midi => ids.add(sampleOf('guitar', midi)));
          strings.slice(1).forEach(midi => ids.add(sampleOf('pad', midi)));
          ids.add(sampleOf('bass', bass));
          ids.add(sampleOf('bass', bass + 7));
        }
      }
    }
    if (song.drum) ids.add('drum:0').add('shaker:0');
    return [...ids];
  }

  /** @private @param {number} at */
  start(at) {
    const { ctx } = /** @type {{ctx: AudioContext}} */ (this.engine);
    const song = this.song;
    const out = ctx.createGain();
    out.connect(/** @type {GainNode} */ (this.engine.musicBus));
    // The valley answers the flute and the bells, softly and a little later.
    const echo = ctx.createDelay(1);
    echo.delayTime.value = 60 / song.tempo * 1.5;
    const dark = ctx.createBiquadFilter();
    dark.type = 'lowpass';
    dark.frequency.value = 1900;
    const back = ctx.createGain();
    back.gain.value = 0.3;
    echo.connect(dark).connect(back).connect(echo);
    dark.connect(out);
    /** @type {Map<string, AudioNode>} */
    const seats = new Map();
    for (const [name, [loud, side]] of Object.entries(SEATS)) {
      const seat = ctx.createGain();
      seat.gain.value = loud;
      let end = /** @type {AudioNode} */ (seat);
      if (ctx.createStereoPanner && side) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = side;
        seat.connect(pan);
        end = pan;
      }
      end.connect(out);
      if (name === 'flute' || name === 'bells' || name === 'kalimba') {
        const send = ctx.createGain();
        send.gain.value = name === 'flute' ? 0.3 : 0.2;
        seat.connect(send).connect(echo);
      }
      seats.set(name, seat);
    }
    const parts = { A: barsOf(song, 'A'), B: barsOf(song, 'B') };
    const [first, second] = song.leads;
    const bars = [...parts.A.slice(0, 2).map(bar => ({ ...bar, notes: [], part: 0 }))];
    [...FORMS[this.times % FORMS.length]].forEach((letter, n) => {
      const other = letter !== letter.toUpperCase();
      for (const bar of parts[/** @type {'A' | 'B'} */ (letter.toUpperCase())]) {
        bars.push({ ...bar, part: n + 1, lead: other ? second : first, double: n === 3 ? (other ? first : second) : null });
      }
    });
    bars.push({ notes: [], chords: [parts.A[7].chords.at(-1)], last: true });
    this.times++;
    this.playing = { out, seats, bars, next: 0, at };
  }

  /**
   * Plans the bars that begin soon.
   * @private
   * @param {number} now
   */
  plan(now) {
    const p = this.playing;
    if (!p) return;
    // The page was asleep: go on from here.
    if (p.at < now - 0.2) p.at = now + 0.1;
    const eighth = 60 / this.song.tempo;
    while (p.next < p.bars.length && p.at < now + AHEAD) {
      const bar = p.bars[p.next];
      // the music breathes: a little slower into the last bar
      const pace = eighth * (p.next === p.bars.length - 2 ? 1.12 : 1);
      this.bar(bar, p.at, pace, p.next);
      p.at += pace * this.song.bar;
      p.next++;
    }
    if (p.next === p.bars.length && now > p.at + 2.5) {
      p.out.disconnect();
      this.playing = null;
      this.startAt = now + REST[0] + Math.random() * (REST[1] - REST[0]);
    }
  }

  /**
   * @private
   * @param {any} bar
   * @param {number} at      audio time
   * @param {number} eighth  seconds
   * @param {number} index
   */
  bar(bar, at, eighth, index) {
    const song = this.song;
    const length = song.bar;
    if (bar.last) {
      const { strings, bass } = voicing(bar.chords[0]);
      this.note('bass', bass, at, 1);
      [...strings, strings[0] + 12].forEach((midi, i) => this.note('guitar', midi, at + i * 0.07, 0.95));
      this.note(song.leads[0] === 'bells' ? 'bells' : 'kalimba', song.home + 12, at + 0.42, 0.7);
      return;
    }
    const share = length / bar.chords.length;
    bar.chords.forEach((/** @type {any} */ chord, /** @type {number} */ c) => {
      const { strings, bass } = voicing(chord);
      const from = c * share;
      this.note('bass', bass, at + from * eighth, 1);
      if (bar.chords.length === 1 && song.style !== 'waltz' && bar.part) this.note('bass', bass + 7, at + length / 2 * eighth, 0.6);
      for (const [when, string] of PATTERNS[song.style]) {
        if (when < from || when >= from + share) continue;
        // on the first beat the bass speaks for the lowest string
        this.note('guitar', strings[string], at + when * eighth, when === from ? 0.9 : when % 2 ? 0.55 : 0.72);
      }
      // The pad joins once the tune is known, and carries the slow ones.
      if (bar.part > 1 || song.style === 'slow') {
        for (const midi of strings.slice(1)) this.note('pad', midi, at + from * eighth, 0.8, share * eighth * 1.1);
      }
    });
    if (song.drum && bar.part > 1) {
      this.note('drum', 0, at, 0.8);
      this.note('drum', 0, at + length / 2 * eighth, 0.5);
      for (let k = 0; k < length; k++) this.note('shaker', 0, at + k * eighth, k % (length === 6 ? 3 : 2) ? 0.45 : 0.9);
    }
    for (const { at: when, length: held, midi } of bar.notes) {
      const t = at + when * eighth;
      const loud = when === 0 ? 1 : 0.86;
      const last = midi === bar.notes.at(-1).midi;
      // A long note on the flute starts, now and then, from the note above, as the shepherds play it.
      if (bar.lead === 'flute' && held >= 3 && (index + when) % 2 === 0) {
        const up = song.scale.includes((midi + 2) % 12) ? 2 : 1;
        this.note('flute', midi + up, t - 0.015, loud * 0.7, 0.085);
        this.note('flute', midi, t + 0.06, loud, held * eighth * 0.96 - 0.06);
      } else this.note(bar.lead, midi, t, loud, held * eighth * (last ? 0.9 : 0.98));
      if (bar.double) this.note(bar.double, bar.double === 'bells' ? midi + 12 : midi, t + 0.012, loud * 0.45, held * eighth * 0.9);
    }
  }

  /**
   * One note of the tune in progress.
   * @private
   * @param {string} name
   * @param {number} midi
   * @param {number} at
   * @param {number} loud
   * @param {number} [held]  seconds, for those who can hold a note
   */
  note(name, midi, at, loud, held) {
    const seat = this.playing?.seats.get(name);
    if (!seat) return;
    const sway = name === 'pad' ? 0 : (Math.random() - 0.5) * 0.018;
    this.strike(name, midi, at + sway, loud * (0.9 + Math.random() * 0.2), seat, held);
  }

  /**
   * @private
   * @param {string} name
   * @param {number} midi
   * @param {number} at
   * @param {number} loud
   * @param {AudioNode} out
   * @param {number} [held]
   */
  strike(name, midi, at, loud, out, held) {
    const id = sampleOf(name, midi);
    const buffer = this.bank.get(id);
    const ctx = /** @type {AudioContext} */ (this.engine.ctx);
    if (!buffer) return;
    at = Math.max(at, ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    if (name !== 'drum' && name !== 'shaker') src.playbackRate.value = 2 ** ((midi - Number(id.split(':')[1])) / 12);
    const gain = ctx.createGain();
    gain.gain.value = loud;
    src.connect(gain).connect(out);
    if (name === 'pad' && held) {
      src.loop = true;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(loud, at + held * 0.4);
      gain.gain.setValueAtTime(loud, at + held * 0.75);
      gain.gain.linearRampToValueAtTime(0, at + held * 1.35);
      src.start(at, Math.random() * 3);
      src.stop(at + held * 1.4);
    } else {
      src.start(at);
      if (name === 'flute' && held) {
        gain.gain.setValueAtTime(loud, at + Math.max(0.03, held - 0.05));
        gain.gain.linearRampToValueAtTime(0, at + held + 0.07);
        src.stop(at + held + 0.1);
      }
    }
  }

  /** @private @param {number} seconds */
  fadeOut(seconds) {
    const p = this.playing;
    const ctx = this.engine.ctx;
    if (!p || !ctx) return;
    p.out.gain.setTargetAtTime(0, ctx.currentTime, seconds / 4);
    setTimeout(() => p.out.disconnect(), seconds * 1500);
    this.playing = null;
  }

  /**
   * A few notes in the key of the place, over the music: a mission done, or
   * the end of the hike.
   * @param {boolean} [great]  the longer one
   */
  fanfare(great = false) {
    const { ctx, master } = this.engine;
    if (!ctx || !master || !this.engine.ready) return;
    const { home } = this.song;
    const t = ctx.currentTime + 0.02;
    const tune = great ? [[0, 0], [4, 1], [7, 2], [12, 3], [7, 5], [12, 6], [16, 7], [14, 9], [12, 10], [7, 11], [12, 12]] : [[0, 0], [4, 1], [7, 2], [12, 3]];
    const beat = great ? 0.15 : 0.1;
    this.engine.duck(great ? 3.4 : 1.5);
    for (const [step, when] of tune) {
      this.strike('kalimba', home + step, t + when * beat, 1, master);
      if (when >= 3) this.strike('bells', home + 12 + step % 12, t + when * beat, 0.8, master);
    }
  }

  /**
   * One step of a mission done: each a little higher than the last, always
   * in the key of the tune.
   * @param {number} n
   */
  step(n) {
    const { ctx, master } = this.engine;
    if (!ctx || !master || !this.engine.ready) return;
    const ladder = [0, 2, 4, 7, 9, 12, 14, 16];
    const at = Math.min(n, ladder.length - 2);
    const t = ctx.currentTime + 0.01;
    this.strike('kalimba', this.song.home + ladder[at], t, 0.75, master);
    this.strike('kalimba', this.song.home + ladder[at + 1], t + 0.09, 0.9, master);
  }
}
