/**
 * @file Travel mission "Ajungem înainte de întuneric?" (Lacul Zănoaga
 * Stânei → Cabana Groapa Seacă): just past the lake a trail sign says how
 * long the walk to the hut takes. Bubu's watch shows the time now; the
 * child turns the watch's long hand (the minute hand: the short hour hand
 * follows by itself, as on a real watch) to the time they will arrive,
 * then presses the button. The time now and the walk are in the mission's
 * data, so they match the hike's timetable.
 *
 * Turning cannot be wrong; a wrong time on the button is a gentle mistake,
 * with a hint (a whole turn of the long hand is one hour).
 *
 * Configuration (besides id/title/text): now ([hours, minutes]), walk
 * (minutes), place (the name on the sign), fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawPlankSign } from '../world/trail-features.js';
import { cardFont, drawCard, drawCardButton, drawCardText, inBox } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The card (design units). */
const W = 640;
const H = 536;
const FACE = { x: 200, y: 262, r: 138 };
const BUTTON = { x: 400, y: 380, w: 210, h: 64 };
/** The minutes of a time, written as on a watch (16:30). @param {number} t minutes from midnight */
const clock = t => `${Math.floor(t / 60) % 24}:${String(Math.round(t) % 60).padStart(2, '0')}`;
/** The walk, written as on the trail signs. @param {number} m */
const walkText = m => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
/** An angle brought into −π..π. @param {number} a */
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export class ArrivalClockMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {now: [number, number], walk: number, place: string}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 250, closeUp: null });
    this.icon = '🪧';
    this.start0 = config.now[0] * 60 + config.now[1];
    this.walk = config.walk;
    /** The time the watch shows (minutes from midnight; it only goes forward from now). */
    this.time0 = this.start0;
    /** @type {number | null} the finger's angle while turning the hand */
    this.grab = null;
    this.solved = false;
    /** Seconds since a wrong press, or -1. */
    this.wrongT = -1;
    this.lastTick = this.start0;
  }

  /** The time shown, to the nearest five minutes. */
  get shown() {
    return Math.round(this.time0 / 5) * 5;
  }

  /** The counter: the arrival found. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.solved ? 1 : 0, 1);
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.solved) return false;
    const q = this.inCard(p, this.cardView(W, H));
    if (inBox(q, BUTTON)) {
      this.check(s);
      return true;
    }
    if (Math.hypot(q.x - FACE.x, q.y - FACE.y) < FACE.r + 24) {
      this.grab = Math.atan2(q.x - FACE.x, -(q.y - FACE.y));
      return true;
    }
    return false;
  }

  /** @param {{x: number, y: number}} p */
  pointerMove(p) {
    if (this.grab === null) return;
    const q = this.inCard(p, this.cardView(W, H));
    const a = Math.atan2(q.x - FACE.x, -(q.y - FACE.y));
    this.time0 = Math.max(this.start0, Math.min(this.start0 + 300, this.time0 + (wrap(a - this.grab) / (Math.PI * 2)) * 60));
    this.grab = a;
    if (Math.abs(this.shown - this.lastTick) >= 5) {
      this.lastTick = this.shown;
      this.sound('tock');
    }
  }

  pointerUp() {
    if (this.grab === null) return;
    this.grab = null;
    this.time0 = this.shown;
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   */
  check(spot) {
    const want = this.start0 + this.walk;
    if (this.shown === want) {
      this.solved = true;
      this.counter();
      this.sound('chime');
      this.ctx.world.train.react('joy');
      this.later(() => this.done(spot), 1800);
      return;
    }
    this.mistakes += 1;
    this.wrongT = 0;
    this.oops();
    const hours = Math.floor(this.walk / 60);
    const text = this.shown < want
      ? `Mai avem de mers. Un ocol întreg al acului mare înseamnă o oră. Drumul ține ${walkText(this.walk)}: ${hours ? `un ocol${hours > 1 ? 'uri' : ''} întreg${hours > 1 ? 'i' : ''}, apoi încă ${this.walk % 60} de minute.` : ''}`
      : `E prea târziu: drumul ține doar ${walkText(this.walk)}. Întoarce acul mare puțin înapoi.`;
    this.ctx.hud.announce('Nu chiar', text, 'Ceasul', 4.5);
  }

  /** @param {number} dt */
  tick(dt) {
    if (this.wrongT >= 0) this.wrongT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? `Ai socotit din prima: ajungem la ${clock(this.start0 + this.walk)}!` : `Ajungem la cabană la ${clock(this.start0 + this.walk)}, cu soare.`,
    };
  }

  /**
   * The trail sign with the walking time, by the trail.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    const cfg = /** @type {any} */ (this.config);
    // (just behind the hiker once she stops, so the card does not hide it)
    drawPlankSign(c, x - 430, this.groundY(x - 430) - 8, cfg.place, { shape: 'dot', color: 'red' }, walkText(this.walk));
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(W, H);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, W, H, 'Ceasul lui Bubu');
    this.drawWatch(c);
    // what we know: the time now and the walk on the sign
    const cfg = /** @type {any} */ (this.config);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#6a5434';
    c.font = cardFont(22, 700);
    c.fillText('Acum e ora', 400, 104);
    c.fillStyle = '#2f4a5a';
    c.font = cardFont(40);
    c.fillText(clock(this.start0), 400, 142);
    c.fillStyle = '#6a5434';
    c.font = cardFont(22, 700);
    c.fillText('Până la cabană:', 400, 196);
    c.fillStyle = '#2f4a5a';
    c.font = cardFont(36);
    c.fillText(walkText(this.walk), 400, 232, W - 420);
    c.fillStyle = '#6a5434';
    c.font = cardFont(20, 700);
    c.fillText(cfg.place, 400, 266, W - 420);
    if (this.solved) {
      fillRoundRect(c, 396, 300, 214, 64, 14, '#2e9d57');
      c.fillStyle = '#ffffff';
      c.font = cardFont(28);
      c.textAlign = 'center';
      c.fillText(`Ajungem la ${clock(this.shown)}`, 503, 333, 200);
    } else {
      drawCardButton(c, BUTTON, 'Asta e ora!', { wrong: this.wrongT >= 0 ? this.wrongT : undefined, glow: this.shown !== this.start0 ? 0.5 + 0.4 * Math.sin(this.time * 5) : 0 });
    }
    drawCardText(c, this.solved ? 'Ajungem cu mult înainte de apus!' : 'Rotește acul mare până la ora când ajungem.', W / 2, H - 46, W - 40, this.cardPx(v));
    if (!this.solved && this.grab === null && this.shown === this.start0) {
      // (above the watch, clear of the time written on the right)
      drawHintPill(c, this.ctx.stage, FACE.x, FACE.y - FACE.r - 30, 'Rotește acul mare', { size: 1 / v.k });
    }
    c.restore();
  }

  /**
   * The end of a hand.
   * @private
   * @param {number} minutes  of the minute hand
   * @param {number} len
   */
  handTip(minutes, len) {
    const a = ((minutes % 60) / 60) * Math.PI * 2;
    return { x: FACE.x + Math.sin(a) * len, y: FACE.y - Math.cos(a) * len };
  }

  /**
   * Bubu's watch: the strap, the face with its numbers, the two hands.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawWatch(c) {
    const { x, y, r } = FACE;
    // the strap, above and below
    fillRoundRect(c, x - 64, y - r - 26, 128, 60, 16, '#3f7fb5');
    fillRoundRect(c, x - 64, y + r - 30, 128, 50, 16, '#3f7fb5');
    c.fillStyle = 'rgba(0,0,0,0.25)';
    fillCircle(c, x + 4, y + 6, r + 12);
    c.fillStyle = '#c9ced4';
    fillCircle(c, x, y, r + 12);
    c.fillStyle = '#ffffff';
    fillCircle(c, x, y, r);
    // the minutes and the numbers
    c.strokeStyle = '#555';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const l = i % 5 ? 8 : 16;
      c.lineWidth = i % 5 ? 2 : 4;
      c.beginPath();
      c.moveTo(x + Math.sin(a) * (r - 4), y - Math.cos(a) * (r - 4));
      c.lineTo(x + Math.sin(a) * (r - 4 - l), y - Math.cos(a) * (r - 4 - l));
      c.stroke();
    }
    c.fillStyle = '#2a2a2a';
    c.font = cardFont(27);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.fillText(String(i), x + Math.sin(a) * (r - 36), y - Math.cos(a) * (r - 36) + 2);
    }
    // the short hour hand
    const t = this.time0;
    const ha = (((t / 60) % 12) / 12) * Math.PI * 2;
    c.strokeStyle = '#2a3440';
    c.lineCap = 'round';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5);
    c.stroke();
    // the long minute hand, glowing while it can be turned
    const tip = this.handTip(t, r * 0.82);
    if (!this.solved) {
      c.strokeStyle = `rgba(255,207,63,${this.grab !== null ? 0.9 : 0.45 + 0.35 * Math.sin(this.time * 5)})`;
      c.lineWidth = 20;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(tip.x, tip.y);
      c.stroke();
    }
    c.strokeStyle = '#c0392b';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(tip.x, tip.y);
    c.stroke();
    c.fillStyle = '#c0392b';
    fillCircle(c, tip.x, tip.y, 9);
    c.fillStyle = '#2a3440';
    fillCircle(c, x, y, 10);
  }
}
