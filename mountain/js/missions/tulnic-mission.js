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
import { drawFlowerClump, drawHaystack, drawSpruce, toneOf } from '../world/biomes/summer.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { tulnicNote } from '../audio/hike-sounds.js';
import { choiceButton } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';
import { drawCloud, drawTinySpruce } from './drop-path-mission.js';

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

  /** @override The child's turn: the two buttons. */
  guide() {
    return { id: `call${this.round}`, nodes: this.playing || this.waitBriefing ? [] : this.buttons };
  }

  /** @override The next note of the call. */
  solution() {
    const next = this.playing ? undefined : this.call?.[this.played.length];
    return { id: `call${this.round}`, nodes: next ? [this.buttons[next === 'L' ? 0 : 1]] : [] };
  }

  /** The call of the round. */
  get call() {
    return this.config.calls[this.round];
  }

  begin() {
    const long = choiceButton('Sunet lung', { icon: '➖', onPick: () => this.blow('L') });
    const short = choiceButton('Sunet scurt', { icon: '⚫', onPick: () => this.blow('S') });
    this.buttons = [long, short];
    this.say('Ascultă! O linie e un sunet lung, un punct e unul scurt.', [el('div', { class: 'hike-choices' }, this.buttons)]);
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
    this.sayAgain('Ascultă! O linie e un sunet lung, un punct e unul scurt.');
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
      this.sayAgain('Aproape! Mai ascultă o dată.');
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
      this.sayAgain('Rândul tău! Apasă sunetele în aceeași ordine.');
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
    // the summer sky, deep blue above, hazy at the hills
    const v = this.view;
    const horizon = v.y + HORIZON * v.k;
    const g = c.createLinearGradient(0, r.top, 0, horizon);
    g.addColorStop(0, '#4f9fe0');
    g.addColorStop(0.6, '#9fd0f2');
    g.addColorStop(1, '#e3f2f8');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, horizon - r.top);
    c.fillStyle = MEADOW[1];
    c.fillRect(r.left, horizon, r.right - r.left, r.bottom - horizon);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    drawGlavoiLandscape(c, t);
    // the call, as marks on a little wooden board: what she plays, and what the child plays back
    const call = this.call ?? this.config.calls[this.config.calls.length - 1];
    drawCallBoard(c, call, {
      playing: this.playing,
      noteIndex: this.noteIndex,
      sounding: this.sounding,
      played: this.played,
      waiting: this.waitBriefing,
      t,
    });
    // the tulnicăreasă and her horn
    drawTulnicPlayer(c, 290, 505, this.sounding, t);
    // Bubu with a small horn of her own, answering
    const blowing = this.mineT < 0.4;
    drawBubu(c, 812, 470, 118, blowing ? -0.1 : Math.sin(t * 2) * 0.04);
    drawTulnic(c, 770, 462, 668, 404, 4, 9, 16);
    if (this.mineT < 0.9) soundWaves(c, 662, 400, -1, this.mineT);
    // (the child's turn is shown by "Rândul tău!" and the pulse on the board, no ring under Bubu)
  }
}

/** Where the meadow meets the forest, in the design box. */
const HORIZON = 380;
/** The meadow, from the forest's edge to the front. */
const MEADOW = ['#9fd16f', '#86c063', '#6cab4c'];

/**
 * The meadow of Glăvoi: hills of the Apuseni fading into the haze, the
 * spruce forest round the meadow, a house of the moți with its tall
 * thatched roof, haystacks, a wooden fence, flowers in the grass, clouds,
 * birds and butterflies moving.
 * @param {CanvasRenderingContext2D} c
 * @param {number} t  seconds
 */
function drawGlavoiLandscape(c, t) {
  const L = -1000;
  const R = W + 1000;
  // the sun and its glow
  const sun = c.createRadialGradient(120, 70, 10, 120, 70, 170);
  sun.addColorStop(0, 'rgba(255,248,210,0.95)');
  sun.addColorStop(0.25, 'rgba(255,240,180,0.55)');
  sun.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = sun;
  c.fillRect(-60, -110, 360, 360);
  c.fillStyle = '#fff6cf';
  fillCircle(c, 120, 70, 34);
  // clouds drifting slowly to the right
  for (let i = 0; i < 6; i++) {
    const span = 2400;
    const x = ((i * 430 + t * (8 + i * 2)) % span) - 700;
    drawCloud(c, x, 60 + ((i * 53) % 90), 0.55 + ((i * 37) % 30) / 100);
  }
  // three rows of hills, bluer and paler the farther they are
  ridge(c, L, R, 250, [[38, 210, 0.4], [18, 77, 1.3]], '#b9d3df');
  ridge(c, L, R, 292, [[30, 160, 2.1], [14, 61, 0.2]], '#93bfa6');
  for (let x = L; x < R; x += 26) {
    const y = 296 + 30 * Math.sin(x / 160 + 2.1) + 14 * Math.sin(x / 61 + 0.2);
    drawTinySpruce(c, x + ((x * 7) % 11), y + 18, 30 + ((x * 13) % 14));
  }
  ridge(c, L, R, 335, [[22, 130, 4], [10, 47, 1]], '#77ad62');
  // the forest round the meadow: dark spruces, two tones, of many heights
  for (let i = -24; i < 46; i++) {
    const x = i * 34 + ((i * 17) % 13);
    const h = 90 + ((i * 37) % 60);
    drawSpruce(c, x, HORIZON + 6, h, i % 3 ? 'mid' : 'near');
  }
  // the meadow, lighter at its far edge, with long soft bands of grass
  const g = c.createLinearGradient(0, HORIZON, 0, H + 200);
  g.addColorStop(0, MEADOW[0]);
  g.addColorStop(0.35, MEADOW[1]);
  g.addColorStop(1, MEADOW[2]);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(L, HORIZON + 4);
  for (let x = L; x <= R; x += 40) c.lineTo(x, HORIZON + 2 * Math.sin(x / 50));
  c.lineTo(R, H + 1000);
  c.lineTo(L, H + 1000);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.12)';
  for (const [x, y, w] of [[-200, 420, 420], [420, 452, 300], [900, 430, 380], [150, 560, 520]]) {
    c.beginPath();
    c.ellipse(x, y, w, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
  // the house of the moți: walls of logs, a very tall, steep roof of straw
  drawMotiHouse(c, 70, HORIZON + 14, 1);
  // haystacks
  drawHaystack(c, 600, HORIZON + 22, 74);
  drawHaystack(c, 690, HORIZON + 14, 56);
  drawHaystack(c, 1080, HORIZON + 26, 80);
  drawHaystack(c, -150, HORIZON + 20, 66);
  // a fence of split rails across the meadow, behind the people
  drawFence(c, 430, 1300, HORIZON + 58);
  // flowers and tufts of grass, swaying in the wind
  for (let i = 0; i < 70; i++) {
    const x = L + 300 + ((i * 197) % 1900);
    const y = HORIZON + 30 + ((i * 89) % 200);
    const sway = Math.sin(t * 1.8 + i) * 2;
    if (i % 3 === 0) drawFlowerClump(c, x + sway, y, 22 + (i % 4) * 4, toneOf(i));
    else grassTuft(c, x, y, 12 + (i % 5) * 3, sway);
  }
  // birds far away, and two butterflies over the grass
  c.strokeStyle = '#3a4a5a';
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const bx = ((t * 30 + i * 70) % 1800) - 400;
    const by = 130 + i * 18 + Math.sin(t + i) * 6;
    const flap = Math.sin(t * 8 + i * 2) * 5;
    c.beginPath();
    c.moveTo(bx - 10, by - flap);
    c.quadraticCurveTo(bx - 5, by - 6, bx, by);
    c.quadraticCurveTo(bx + 5, by - 6, bx + 10, by - flap);
    c.stroke();
  }
  butterfly(c, 520 + Math.sin(t * 0.7) * 90, 430 + Math.sin(t * 1.9) * 26, t, '#ffb300');
  butterfly(c, 960 + Math.sin(t * 0.5 + 2) * 110, 470 + Math.sin(t * 1.6 + 1) * 22, t + 0.3, '#f4f4ff');
}

/**
 * A hill line across the whole width, filled below.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} base
 * @param {number[][]} waves  [height, length, phase]
 * @param {string} colour
 */
function ridge(c, L, R, base, waves, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(L, H + 1000);
  for (let x = L; x <= R; x += 12) {
    let y = base;
    for (const [a, len, ph] of waves) y += a * Math.sin(x / len + ph);
    c.lineTo(x, y);
  }
  c.lineTo(R, H + 1000);
  c.closePath();
  c.fill();
}

/**
 * A house of the moți: a small log house under a tall, steep roof of
 * straw, a little window and a porch post.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} s
 */
function drawMotiHouse(c, x, y, s) {
  const w = 110 * s;
  const wall = 46 * s;
  c.fillStyle = '#8a5a34';
  c.fillRect(x - w / 2, y - wall, w, wall);
  c.strokeStyle = '#6b4226';
  c.lineWidth = 2;
  for (let k = 1; k < 5; k++) {
    c.beginPath();
    c.moveTo(x - w / 2, y - (wall * k) / 5);
    c.lineTo(x + w / 2, y - (wall * k) / 5);
    c.stroke();
  }
  fillRoundRect(c, x + 8 * s, y - wall + 12 * s, 22 * s, 18 * s, 3, '#f6e7b5');
  c.fillStyle = '#6b4226';
  c.fillRect(x + 18 * s, y - wall + 12 * s, 2, 18 * s);
  fillRoundRect(c, x - 34 * s, y - 34 * s, 18 * s, 34 * s, 3, '#5a3720');
  // the roof: very steep, of dark straw, its lit side and its shade
  const top = y - wall - 110 * s;
  c.fillStyle = '#9c7a3e';
  c.beginPath();
  c.moveTo(x - w / 2 - 14 * s, y - wall + 6 * s);
  c.lineTo(x, top);
  c.lineTo(x + w / 2 + 14 * s, y - wall + 6 * s);
  c.closePath();
  c.fill();
  c.fillStyle = '#c49a52';
  c.beginPath();
  c.moveTo(x - w / 2 - 14 * s, y - wall + 6 * s);
  c.lineTo(x, top);
  c.lineTo(x - 6 * s, y - wall + 6 * s);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(90,60,25,0.45)';
  c.lineWidth = 2;
  for (let k = 1; k < 6; k++) {
    const yy = top + ((y - wall - top) * k) / 6;
    const half = ((w / 2 + 14 * s) * k) / 6;
    c.beginPath();
    c.moveTo(x - half, yy);
    c.lineTo(x + half, yy);
    c.stroke();
  }
}

/**
 * A fence of split rails on posts.
 * @param {CanvasRenderingContext2D} c
 * @param {number} from
 * @param {number} to
 * @param {number} y  the foot of its posts
 */
function drawFence(c, from, to, y) {
  c.fillStyle = '#8b6440';
  for (let x = from; x <= to; x += 70) fillRoundRect(c, x - 4, y - 46, 8, 48, 3, '#7a5534');
  c.strokeStyle = '#a07650';
  c.lineWidth = 6;
  c.lineCap = 'round';
  for (const h of [34, 18]) {
    c.beginPath();
    c.moveTo(from, y - h);
    c.lineTo(to, y - h - 4);
    c.stroke();
  }
}

/**
 * A tuft of grass.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} h
 * @param {number} sway
 */
function grassTuft(c, x, y, h, sway) {
  c.strokeStyle = '#4f9a3a';
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.beginPath();
  for (const dx of [-5, 0, 5]) {
    c.moveTo(x + dx, y);
    c.quadraticCurveTo(x + dx, y - h * 0.6, x + dx * 1.8 + sway, y - h);
  }
  c.stroke();
}

/**
 * A butterfly fluttering.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} t
 * @param {string} colour
 */
function butterfly(c, x, y, t, colour) {
  const open = 0.35 + 0.65 * Math.abs(Math.sin(t * 12));
  c.fillStyle = colour;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(x + side * 6 * open, y - 3, 7 * open, 6, side * 0.4, 0, Math.PI * 2);
    c.ellipse(x + side * 4 * open, y + 4, 5 * open, 4, -side * 0.4, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#3a2a1a';
  c.fillRect(x - 1, y - 6, 2, 12);
}

/**
 * The board with the call: a mark for every note (a long bar, a dot), lit
 * one after the other while she plays, then filled in by the child's notes.
 * @param {CanvasRenderingContext2D} c
 * @param {string} call
 * @param {{playing: boolean, noteIndex: number, sounding: boolean, played: string[], waiting: boolean, t: number}} o
 */
function drawCallBoard(c, call, o) {
  const slot = 92;
  const w = call.length * slot + 40;
  const x0 = W / 2 - w / 2;
  // the board hangs from two ropes
  c.strokeStyle = '#7a5534';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x0 + 30, -6);
  c.lineTo(x0 + 30, 20);
  c.moveTo(x0 + w - 30, -6);
  c.lineTo(x0 + w - 30, 20);
  c.stroke();
  fillRoundRect(c, x0 + 3, 21, w, 82, 20, 'rgba(70,45,20,0.25)');
  fillRoundRect(c, x0, 16, w, 82, 20, '#c7955c');
  fillRoundRect(c, x0 + 7, 23, w - 14, 68, 15, '#fff6e3');
  for (let i = 0; i < call.length; i++) {
    const cx = x0 + 20 + i * slot + slot / 2;
    const cy = 57;
    const shown = o.playing ? i <= o.noteIndex : i < o.played.length;
    const n = o.playing ? call[i] : o.played[i];
    const lit = o.playing && i === o.noteIndex && o.sounding;
    const wrong = !o.playing && n && n !== call[i];
    // the next note the child plays: a soft pulse round its place
    const next = !o.playing && !o.waiting && i === o.played.length;
    if (next) {
      c.strokeStyle = `rgba(255,179,0,${0.5 + 0.4 * Math.sin(o.t * 5)})`;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(cx, cy, 26, 0, Math.PI * 2);
      c.stroke();
    }
    const colour = !shown ? '#ddd3c0' : wrong ? '#e53935' : lit ? '#ffb300' : '#2e9d57';
    if (lit) glowAt(c, cx, cy);
    if (shown && n === 'L') fillRoundRect(c, cx - 34, cy - 11, 68, 22, 11, colour);
    else if (shown) {
      c.fillStyle = colour;
      fillCircle(c, cx, cy, 14);
    } else {
      c.fillStyle = colour;
      fillCircle(c, cx, cy, 7);
    }
  }
}

/**
 * A warm glow round a lit mark.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function glowAt(c, x, y) {
  const g = c.createRadialGradient(x, y, 4, x, y, 44);
  g.addColorStop(0, 'rgba(255,200,60,0.55)');
  g.addColorStop(1, 'rgba(255,200,60,0)');
  c.fillStyle = g;
  c.fillRect(x - 44, y - 44, 88, 88);
}

/**
 * A tulnic: a long, thin tube of wood bound in bark, widening slowly to the
 * bell, with dark rings of bark along it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x0  the mouthpiece
 * @param {number} y0
 * @param {number} x1  the bell
 * @param {number} y1
 * @param {number} w0  half its width at the mouth
 * @param {number} w1  half its width before the bell
 * @param {number} bell  half the width of the bell's rim
 */
function drawTulnic(c, x0, y0, x1, y1, w0, w1, bell) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const nx = -uy;
  const ny = ux;
  const at = (/** @type {number} */ k, /** @type {number} */ side, /** @type {number} */ half) => [x0 + ux * len * k + nx * half * side, y0 + uy * len * k + ny * half * side];
  const tube = (/** @type {string} */ colour, /** @type {number} */ shrink) => {
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(...at(0, 1, w0 * shrink));
    c.lineTo(...at(0.9, 1, w1 * shrink));
    c.lineTo(...at(1, 1, bell * shrink));
    c.lineTo(...at(1, -1, bell * shrink));
    c.lineTo(...at(0.9, -1, w1 * shrink));
    c.lineTo(...at(0, -1, w0 * shrink));
    c.closePath();
    c.fill();
  };
  tube('#8c5a2c', 1);
  tube('#d39a5c', 0.62);
  // the rings of bark
  c.strokeStyle = '#5e3a1c';
  c.lineWidth = 3;
  for (let k = 0.12; k < 0.9; k += 0.13) {
    const half = w0 + (w1 - w0) * (k / 0.9);
    c.beginPath();
    c.moveTo(...at(k, 1, half));
    c.lineTo(...at(k, -1, half));
    c.stroke();
  }
  // the dark mouth of the bell
  c.fillStyle = '#4a2c14';
  c.beginPath();
  c.ellipse(x1, y1, bell * 0.35, bell, Math.atan2(uy, ux), 0, Math.PI * 2);
  c.fill();
}

/**
 * A woman of the Apuseni playing the tulnic, in the costume of the moți: a
 * white blouse with red and black stitching on the shoulders, a vest of
 * sheepskin, a woven red belt, a long white skirt under a black apron with
 * coloured stripes, a flowered headscarf. She holds the long horn with
 * both hands; while she plays she leans into it, her cheeks puff out and
 * music comes out of the bell.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  her feet
 * @param {boolean} sounding
 * @param {number} t
 */
function drawTulnicPlayer(c, x, y, sounding, t) {
  c.save();
  // she sways a little while she plays, around her feet
  c.translate(x, y);
  c.rotate(sounding ? Math.sin(t * 3) * 0.015 - 0.02 : Math.sin(t * 1.2) * 0.01);
  c.translate(-x, -y);
  // shadow on the grass
  c.fillStyle = 'rgba(40,70,25,0.25)';
  c.beginPath();
  c.ellipse(x + 6, y + 2, 62, 12, 0, 0, Math.PI * 2);
  c.fill();
  // the shoes (opinci) and the woollen leggings
  c.fillStyle = '#3b2a1a';
  c.beginPath();
  c.ellipse(x - 14, y - 4, 15, 7, 0, 0, Math.PI * 2);
  c.ellipse(x + 18, y - 4, 15, 7, 0, 0, Math.PI * 2);
  c.fill();
  // the long white skirt, with an embroidered hem
  c.fillStyle = '#f7f3ea';
  c.beginPath();
  c.moveTo(x - 30, y - 158);
  c.lineTo(x + 30, y - 158);
  c.quadraticCurveTo(x + 52, y - 60, x + 50, y - 10);
  c.lineTo(x - 48, y - 10);
  c.quadraticCurveTo(x - 52, y - 60, x - 30, y - 158);
  c.closePath();
  c.fill();
  c.fillStyle = '#c62828';
  c.fillRect(x - 49, y - 24, 98, 5);
  c.fillStyle = '#1d1d1f';
  for (let k = -44; k <= 40; k += 10) c.fillRect(x + k, y - 32, 5, 5);
  // the black apron (zadie) with its stripes of red and yellow
  c.fillStyle = '#1d1d1f';
  c.beginPath();
  c.moveTo(x - 24, y - 152);
  c.lineTo(x + 24, y - 152);
  c.lineTo(x + 34, y - 30);
  c.lineTo(x - 30, y - 30);
  c.closePath();
  c.fill();
  for (const [dy, colour] of [[-58, '#c62828'], [-50, '#f2b705'], [-44, '#2e7d32'], [-38, '#c62828']]) {
    c.fillStyle = /** @type {string} */ (colour);
    c.fillRect(x - 31, y + /** @type {number} */ (dy), 64, 3);
  }
  // the blouse (ie) and its wide sleeves
  fillRoundRect(c, x - 34, y - 248, 68, 100, 24, '#fbf8f1');
  // the sheepskin vest, with a black stitched border
  c.fillStyle = '#e2c48f';
  c.beginPath();
  c.moveTo(x - 34, y - 232);
  c.lineTo(x - 10, y - 236);
  c.lineTo(x - 6, y - 158);
  c.lineTo(x - 34, y - 160);
  c.closePath();
  c.moveTo(x + 34, y - 232);
  c.lineTo(x + 10, y - 236);
  c.lineTo(x + 6, y - 158);
  c.lineTo(x + 34, y - 160);
  c.closePath();
  c.fill();
  c.fillStyle = '#7a2a1a';
  for (let k = 0; k < 6; k++) {
    fillCircle(c, x - 21, y - 224 + k * 12, 2.5);
    fillCircle(c, x + 21, y - 224 + k * 12, 2.5);
  }
  // the woven belt
  c.fillStyle = '#c62828';
  c.fillRect(x - 32, y - 162, 64, 10);
  c.fillStyle = '#f2b705';
  for (let k = -28; k < 30; k += 8) c.fillRect(x + k, y - 158, 4, 2);
  // the tulnic, held up to her mouth
  const mouth = [x + 30, y - 266];
  const bellEnd = [x + 450, y - 392];
  drawTulnic(c, mouth[0], mouth[1], bellEnd[0], bellEnd[1], 5, 13, 26);
  // the arms in their white sleeves, reaching along the horn, with red stitching at the shoulder
  const along = (/** @type {number} */ k) => [mouth[0] + (bellEnd[0] - mouth[0]) * k, mouth[1] + (bellEnd[1] - mouth[1]) * k];
  const hands = [along(0.1), along(0.24)];
  c.strokeStyle = '#fbf8f1';
  c.lineCap = 'round';
  c.lineWidth = 20;
  c.beginPath();
  c.moveTo(x - 18, y - 232);
  c.quadraticCurveTo(x + 6, y - 196, hands[0][0] - 4, hands[0][1] + 8);
  c.moveTo(x + 22, y - 232);
  c.quadraticCurveTo(x + 70, y - 214, hands[1][0] - 6, hands[1][1] + 10);
  c.stroke();
  c.fillStyle = '#c62828';
  c.fillRect(x - 32, y - 240, 14, 6);
  c.fillRect(x + 18, y - 240, 14, 6);
  c.fillStyle = '#f0c49c';
  for (const [hx, hy] of hands) fillCircle(c, hx, hy + 4, 9);
  // the neck and the head, turned to the horn
  c.fillStyle = '#f0c49c';
  c.fillRect(x - 2, y - 262, 14, 16);
  fillCircle(c, x + 6, y - 276, 25);
  // the cheek, puffed out while she blows
  c.fillStyle = 'rgba(230,110,100,0.45)';
  fillCircle(c, x + 17, y - 265, sounding ? 10 : 6);
  // the headscarf, dark red with little flowers, tied at the back of the neck
  c.fillStyle = '#8e1f2c';
  c.beginPath();
  c.arc(x + 4, y - 280, 29, Math.PI * 0.95, Math.PI * 1.98);
  c.quadraticCurveTo(x + 30, y - 276, x + 22, y - 296);
  c.lineTo(x - 8, y - 262);
  c.quadraticCurveTo(x - 30, y - 250, x - 26, y - 270);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(x - 20, y - 262);
  c.quadraticCurveTo(x - 40, y - 240, x - 34, y - 214);
  c.lineTo(x - 22, y - 222);
  c.quadraticCurveTo(x - 26, y - 244, x - 10, y - 260);
  c.closePath();
  c.fill();
  c.fillStyle = '#f2b705';
  for (const [dx, dy] of [[-14, -292], [0, -300], [-22, -276], [12, -298]]) fillCircle(c, x + dx, y + dy, 2.5);
  // the eye (closed a little while she blows) and the brow, under the scarf's edge
  c.fillStyle = '#2b2b2b';
  c.beginPath();
  c.ellipse(x + 19, y - 276, 3, sounding ? 1.2 : 3, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#5a3a2a';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x + 14, y - 283);
  c.lineTo(x + 24, y - 284);
  c.stroke();
  c.restore();
  if (sounding) {
    soundWaves(c, bellEnd[0] + 16, bellEnd[1] - 6, 1, t % 0.6);
    musicNotes(c, bellEnd[0] + 10, bellEnd[1] - 10, t);
  }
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
  c.strokeStyle = 'rgba(255,255,255,0.9)';
  c.lineWidth = 5;
  c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const r = 18 + i * 22 + t * 40;
    c.beginPath();
    c.arc(x, y, r, dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7);
    c.stroke();
  }
}

/**
 * Little musical notes rising out of the bell and floating away.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} t
 */
function musicNotes(c, x, y, t) {
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.8 + i / 3) % 1;
    const nx = x + 30 + k * 120 + Math.sin(k * 6 + i) * 10;
    const ny = y - k * 90 + i * 10;
    c.globalAlpha = 1 - k;
    c.fillStyle = '#2b3a6b';
    c.beginPath();
    c.ellipse(nx, ny, 7, 5, -0.4, 0, Math.PI * 2);
    c.fill();
    c.fillRect(nx + 5, ny - 22, 2.5, 22);
    c.fillRect(nx + 5, ny - 22, 9, 3);
    c.globalAlpha = 1;
  }
}
