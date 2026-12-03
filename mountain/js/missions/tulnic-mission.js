/**
 * @file Stop mission "Tulnicul moților" (Poiana Glăvoi): in the meadow a
 * woman of the Apuseni, in her white blouse and black apron, plays the
 * tulnic, the very long wooden horn the moți once called each other with
 * from hill to hill. She plays a call of long and short notes; the child
 * plays it back with two buttons, "Sunet lung" and "Sunet scurt".
 *
 * The call is also shown: a row of marks (a long bar, a dot) lights up
 * with every note she plays, and is filled in with the child's notes. It
 * is about memory and order, never about timing: the buttons may be pressed
 * as slowly as the child likes. A wrong note is a gentle mistake: she
 * plays the call again. Three calls, each a note longer.
 *
 * Configuration (besides id/title/text): calls (strings of L and S), fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { tulnicNote } from '../audio/hike-sounds.js';
import { choiceButton } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';
import { drawTinySpruce } from './drop-path-mission.js';

const W = 1000;
const H = 580;
/** Seconds of a long and of a short note, and the pause after each. */
const LONG = 1.0;
const SHORT = 0.35;
const GAP = 0.35;
/** Seconds between closing the mission's text and the first note. */
const START_AFTER_BRIEFING = 0.8;
/** Seconds of play after which she starts even if no text was shown. */
const NO_BRIEFING = 2;

export class TulnicMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {calls: string[]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.config = config;
    this.round = 0;
    /** @type {string[]} the notes the child played in this round */
    this.played = [];
    /** While she plays: the note playing now (−1 between notes) and the time left. */
    this.playing = false;
    this.noteIndex = -1;
    this.noteLeft = 0;
    /** @type {number[]} the times left of the planned notes (and pauses) */
    this.queue = [];
    /** Seconds since the child's last note (the bell of Bubu's horn glows). */
    this.mineT = 9;
    /** Until the mission's text was read and closed, she does not play yet. */
    this.waitBriefing = true;
    this.briefingSeen = false;
    this.startIn = START_AFTER_BRIEFING;
    /** @type {HTMLButtonElement[]} */
    this.buttons = [];
  }

  /** The call of the round. */
  get call() {
    return this.config.calls[this.round];
  }

  begin() {
    const long = choiceButton('Sunet lung', { icon: '➖', onPick: () => this.blow('L') });
    const short = choiceButton('Sunet scurt', { icon: '⚫', onPick: () => this.blow('S') });
    this.buttons = [long, short];
    this.say('Ascultă chemarea tulnicului…', [el('div', { class: 'hike-choices' }, this.buttons)]);
    this.ctx.hud.setCounter('🎺', 0, this.config.calls.length);
    for (const b of this.buttons) b.disabled = true;
  }

  /** @private She plays the call of the round. */
  playCall() {
    this.playing = true;
    this.played = [];
    this.noteIndex = -1;
    this.queue = [];
    for (const n of this.call) this.queue.push(n === 'L' ? LONG : SHORT, GAP);
    this.noteLeft = 0;
    for (const b of this.buttons) b.disabled = true;
    this.sayAgain('Ascultă chemarea tulnicului…');
  }

  /**
   * The child plays a note.
   * @private
   * @param {'L' | 'S'} n
   */
  blow(n) {
    if (this.locked || this.playing) return;
    tulnicNote(this.ctx.audio, n === 'L' ? LONG : SHORT, 262);
    this.mineT = 0;
    const want = this.call[this.played.length];
    if (n !== want) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain('Nu chiar așa. Mai ascultă o dată!');
      this.played.push(n);
      this.locked = true;
      this.later(() => {
        this.locked = false;
        this.playCall();
      }, 1400);
      return;
    }
    this.played.push(n);
    if (this.played.length < this.call.length) return;
    // the whole call was played back
    this.round += 1;
    this.ctx.hud.setCounter('🎺', this.round, this.config.calls.length);
    this.ctx.world.train.react('joy');
    if (this.round >= this.config.calls.length) {
      this.sayAgain('Ce frumos răsună în toată poiana!');
      this.finishScene({
        doneText: 'Ai răspuns la toate chemările tulnicului!',
        stars: starsForMistakes(this.mistakes, 2, 0),
        result: this.mistakes === 0 ? 'Ai cântat toate chemările fără nicio greșeală!' : 'Ai cântat toate chemările!',
        delay: 1.8,
      });
      return;
    }
    this.sayAgain('Bravo! Acum o chemare mai lungă.');
    this.locked = true;
    this.later(() => {
      this.locked = false;
      this.playCall();
    }, 1600);
  }

  /** @param {number} dt */
  step(dt) {
    // the mission's text opens a moment after the scene: she starts only
    // once it was opened and closed again (the game is paused meanwhile)
    if (this.ctx.hud.briefingOpen || this.time > NO_BRIEFING) this.briefingSeen = true;
    // nothing goes on while the game waits (a text open over the scene)
    if (dt <= 0) return;
    this.mineT += dt;
    if (this.waitBriefing) {
      if (!this.briefingSeen) return;
      this.startIn -= dt;
      if (this.startIn > 0) return;
      this.waitBriefing = false;
      this.playCall();
      return;
    }
    if (!this.playing) return;
    this.noteLeft -= dt;
    if (this.noteLeft > 0) return;
    if (!this.queue.length) {
      this.playing = false;
      this.noteIndex = -1;
      for (const b of this.buttons) b.disabled = false;
      this.played = [];
      this.sayAgain('Rândul tău! Cântă la fel.');
      return;
    }
    const next = /** @type {number} */ (this.queue.shift());
    // even entries are notes, odd ones pauses
    const isNote = this.queue.length % 2 === 1;
    this.noteLeft = next;
    if (isNote) {
      this.noteIndex += 1;
      tulnicNote(this.ctx.audio, next, 233, -0.3);
    }
  }

  /** Is she blowing a note right now? */
  get sounding() {
    return this.playing && this.queue.length % 2 === 1 && this.noteLeft > 0;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const horizon = v.y + 380 * v.k;
    const g = c.createLinearGradient(0, r.top, 0, horizon);
    g.addColorStop(0, '#7fc1ef');
    g.addColorStop(1, '#d5ecf7');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, horizon - r.top);
    c.fillStyle = '#86c063';
    c.fillRect(r.left, horizon, r.right - r.left, r.bottom - horizon);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the forest round the meadow of Glăvoi
    for (let i = -6; i < 22; i++) drawTinySpruce(c, i * 52 + (i % 2) * 20, 384, 110 + ((i * 37) % 50));
    c.fillStyle = '#86c063';
    c.fillRect(-1000, 380, W + 2000, H + 1000);
    // the call, as marks: what she plays, and what the child plays back
    const call = this.call ?? this.config.calls[this.config.calls.length - 1];
    const slot = 92;
    const x0 = W / 2 - (call.length * slot) / 2;
    fillRoundRect(c, x0 - 16, 14, call.length * slot + 32, 76, 22, 'rgba(255,250,240,0.92)');
    for (let i = 0; i < call.length; i++) {
      const cx = x0 + i * slot + slot / 2;
      const shown = this.playing ? i <= this.noteIndex : i < this.played.length;
      const n = this.playing ? call[i] : this.played[i];
      const lit = this.playing && i === this.noteIndex && this.sounding;
      const wrong = !this.playing && n && n !== call[i];
      c.fillStyle = !shown ? '#d8d2c4' : wrong ? '#e53935' : lit ? '#ffb300' : '#2e9d57';
      if (shown && n === 'L') fillRoundRect(c, cx - 34, 42, 68, 20, 10, /** @type {string} */ (c.fillStyle));
      else if (shown) fillCircle(c, cx, 52, 13);
      else fillCircle(c, cx, 52, 6);
    }
    // the tulnicăreasă and her horn
    drawTulnicPlayer(c, 300, 500, this.sounding, this.time);
    // Bubu with a small horn of her own, answering
    drawBubu(c, 800, 455, 120, this.mineT < 0.4 ? -0.1 : Math.sin(this.time * 2) * 0.04);
    c.fillStyle = '#b07a43';
    c.beginPath();
    c.moveTo(760, 460);
    c.lineTo(690, 400);
    c.lineTo(675, 412);
    c.lineTo(750, 470);
    c.closePath();
    c.fill();
    if (this.mineT < 0.6) soundWaves(c, 670, 400, -1, this.mineT);
  }
}

/**
 * A woman of the Apuseni playing the tulnic: a white blouse, a black
 * apron, a scarf on her head; the long horn rises from her mouth to the
 * right, and sound waves come out of its bell while she plays.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  her feet
 * @param {boolean} sounding
 * @param {number} t
 */
function drawTulnicPlayer(c, x, y, sounding, t) {
  // skirt, apron, blouse
  c.fillStyle = '#f4f1ea';
  c.beginPath();
  c.moveTo(x - 50, y - 10);
  c.lineTo(x - 34, y - 140);
  c.lineTo(x + 34, y - 140);
  c.lineTo(x + 50, y - 10);
  c.closePath();
  c.fill();
  c.fillStyle = '#1d1d1f';
  c.fillRect(x - 30, y - 132, 60, 118);
  c.fillStyle = '#c62828';
  c.fillRect(x - 30, y - 40, 60, 8);
  c.fillStyle = '#3b2a1a';
  c.fillRect(x - 26, y - 12, 18, 12);
  c.fillRect(x + 8, y - 12, 18, 12);
  c.fillStyle = '#f4f1ea';
  fillRoundRect(c, x - 36, y - 230, 72, 100, 22, '#f4f1ea');
  // the black vest
  c.fillStyle = '#1d1d1f';
  c.fillRect(x - 36, y - 210, 18, 76);
  c.fillRect(x + 18, y - 210, 18, 76);
  // head and scarf
  c.fillStyle = '#f2c9a0';
  fillCircle(c, x + 4, y - 258, 28);
  c.fillStyle = '#5d2a6e';
  c.beginPath();
  c.arc(x, y - 262, 31, Math.PI * 1.05, Math.PI * 2.05);
  c.lineTo(x - 30, y - 238);
  c.closePath();
  c.fill();
  c.fillStyle = '#1b2440';
  fillCircle(c, x + 16, y - 260, 3);
  // the tulnic: a long, thin wooden tube widening to the bell, held with both hands
  c.fillStyle = '#c08a52';
  c.beginPath();
  c.moveTo(x + 28, y - 250);
  c.lineTo(x + 420, y - 420);
  c.lineTo(x + 434, y - 384);
  c.lineTo(x + 30, y - 238);
  c.closePath();
  c.fill();
  c.strokeStyle = '#7a5230';
  c.lineWidth = 3;
  for (const k of [0.3, 0.55, 0.8]) {
    c.beginPath();
    c.moveTo(x + 28 + 392 * k, y - 250 - 170 * k);
    c.lineTo(x + 30 + 404 * k, y - 238 - 146 * k);
    c.stroke();
  }
  c.fillStyle = '#f2c9a0';
  fillCircle(c, x + 60, y - 236, 11);
  fillCircle(c, x + 120, y - 260, 11);
  if (sounding) soundWaves(c, x + 440, y - 404, 1, t % 0.6);
}

/**
 * Arcs going out of a horn's bell.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} dir  1 to the right, −1 to the left
 * @param {number} t    seconds of the wave
 */
function soundWaves(c, x, y, dir, t) {
  c.strokeStyle = 'rgba(255,255,255,0.85)';
  c.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const r = 18 + i * 22 + t * 40;
    c.beginPath();
    c.arc(x, y, r, dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7);
    c.stroke();
  }
}
