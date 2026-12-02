/**
 * @file Stop mission "Urcarea pe telescaun" (the Parâng chairlift): Bubu
 * rides the chairlift up to the crest, and the child helps her do it the
 * safe way, one step at a time. Every step is done with the thing itself,
 * in the picture:
 *
 *   1. touch the yellow line on the platform: Bubu waits there;
 *   2. move the backpack from her back to her front (drag it, or touch it):
 *      on the chair it would push her forward off the seat;
 *   3. the chair comes slowly and stops behind her (here it waits: there is
 *      no hurry, no timer): touch it and she sits down;
 *   4. pull the safety bar down (drag it, or touch it).
 *
 * Then the chair rises along the cable. A touch on something else than the
 * step asks for is a gentle mistake, with what comes first.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { HikeScene, inBox } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** Bubu's size in the scene. */
const B = 130;
/** The yellow line where she waits, the platform and the cable. */
const LINE = { x: 520, y: 470 };
const PLATFORM_Y = 480;
const CABLE_Y = 150;
/** How steeply the cable climbs (rise per unit to the right). */
const CABLE_SLOPE = 0.275;
/** The cable's height at an x (the lower, rising cable). @param {number} x */
const cableAt = x => CABLE_Y - (x - 220) * CABLE_SLOPE;
/** What each step asks for, said by Bubu. */
const ASK = [
  'Mai întâi mergem pe linia galbenă. Atinge linia!',
  'Rucsacul în spate m-ar împinge de pe scaun. Mută-l în față!',
  'Vine scaunul! Atinge-l ca să mă așez.',
  'Acum coboară bara de siguranță!',
];

export class ChairliftMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.stepIndex = 0;
    /** Bubu's place (feet), and where she goes. */
    this.bx = 230;
    this.by = PLATFORM_Y;
    this.toX = 230;
    /** The chair: how far it has come along the cable (x of its hanger), and where it stops. */
    this.chairX = 1300;
    this.chairStop = LINE.x;
    /** The chair rising up the line at the end, 0..1. */
    this.rise = 0;
    /** The backpack: 0 on her back … 1 in front; a drag moves it. */
    this.pack = 0;
    /** @type {{x: number} | null} */
    this.dragging = null;
    /** The safety bar: 0 up … 1 down. */
    this.bar = 0;
    this.seated = false;
  }

  begin() {
    this.say(ASK[0]);
    this.ctx.hud.setCounter('🚡', 0, ASK.length);
  }

  /** @private Next step. */
  next() {
    this.stepIndex += 1;
    this.sound('collect');
    this.ctx.hud.setCounter('🚡', this.stepIndex, ASK.length);
    if (this.stepIndex < ASK.length) this.sayAgain(ASK[this.stepIndex]);
    else {
      this.sayAgain('Gata! Urcăm spre creasta Parângului.');
      this.finishScene({
        doneText: 'Bubu urcă în siguranță cu telescaunul!',
        stars: this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1,
        result: this.mistakes === 0 ? 'Ai făcut toți pașii, în ordine!' : 'Ai ajutat-o pe Bubu să urce în siguranță!',
        delay: 3.2,
      });
    }
  }

  /** The backpack's box (design units), wherever it is now. */
  get packBox() {
    const x = this.bx - B * 0.62 + this.pack * B * 0.92;
    return { x, y: this.by - B * 0.7, w: B * 0.34, h: B * 0.5 };
  }

  /** The chair's seat box, where it stands. */
  get chairBox() {
    return { x: this.chairX - 90, y: PLATFORM_Y - 170, w: 180, h: 170 };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = this.px(16);
    const onLine = Math.abs(p.x - LINE.x) < 110 && Math.abs(p.y - LINE.y) < 40 + m;
    const onPack = inBox(p, this.packBox, m + 10);
    const onChair = this.chairX <= this.chairStop + 1 && inBox(p, this.chairBox, m);
    const onBar = this.seated && Math.abs(p.x - (this.chairX + 60)) < 110 && p.y > PLATFORM_Y - 330 && p.y < PLATFORM_Y - 120;
    const s = this.stepIndex;
    if (s === 0 && onLine) {
      this.toX = LINE.x - 10;
      this.sound('hop');
      this.next();
    } else if (s === 1 && onPack) {
      this.dragging = { x: p.x };
    } else if (s === 2 && onChair) {
      this.seated = true;
      this.sound('thud');
      this.next();
    } else if (s === 3 && onBar) {
      this.dragging = { x: p.y };
    } else if (onLine || onPack || onChair || onBar) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(`Nu încă! ${ASK[s]}`);
    }
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.dragging) return;
    if (this.stepIndex === 1) this.pack = Math.max(0, Math.min(1, (p.x - this.dragging.x) / (B * 0.92)));
    else if (this.stepIndex === 3) this.bar = Math.max(0, Math.min(1, (p.y - this.dragging.x) / 120));
  }

  /** @param {{x: number, y: number}} p */
  release(p) {
    if (!this.dragging) return;
    this.dragging = null;
    // a touch without a drag does the step too; a drag only part of the way finishes it
    if (this.stepIndex === 1) {
      this.pack = 1;
      this.next();
      // the chair sets off towards her
    } else if (this.stepIndex === 3) {
      this.bar = 1;
      this.sound('tock');
      this.next();
    }
  }

  /** @param {number} dt */
  step(dt) {
    this.bx += Math.sign(this.toX - this.bx) * Math.min(Math.abs(this.toX - this.bx), dt * 260);
    // the chair comes slowly once the backpack is in front, and waits behind her
    if (this.stepIndex >= 2 && this.chairX > this.chairStop) this.chairX = Math.max(this.chairStop, this.chairX - dt * 220);
    if (this.stepIndex >= ASK.length) this.rise = Math.min(1, this.rise + dt / 3);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const ground = v.y + PLATFORM_Y * v.k;
    const g = c.createLinearGradient(0, r.top, 0, ground);
    g.addColorStop(0, '#6fb3e8');
    g.addColorStop(1, '#cde8f6');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, ground - r.top);
    c.fillStyle = '#8c8f94';
    c.fillRect(r.left, ground, r.right - r.left, r.bottom - ground);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the mountain the line climbs, far behind
    c.fillStyle = '#9fb7a0';
    c.beginPath();
    c.moveTo(-600, PLATFORM_Y);
    c.lineTo(400, 140);
    c.lineTo(900, 60);
    c.lineTo(1700, PLATFORM_Y);
    c.closePath();
    c.fill();
    // the station's roof and the big wheel of the cable
    fillRoundRect(c, -400, 40, 760, 40, 10, '#b23a2a');
    c.fillStyle = '#5c6670';
    c.fillRect(140, 80, 22, PLATFORM_Y - 80);
    c.strokeStyle = '#3f474f';
    c.lineWidth = 12;
    c.beginPath();
    c.arc(150, CABLE_Y, 70, 0, Math.PI * 2);
    c.stroke();
    // the cable, rising up the mountain on the right
    const rise = this.rise;
    c.strokeStyle = '#2b2f33';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(150, CABLE_Y - 70);
    c.lineTo(1600, CABLE_Y - 70 - 520);
    c.moveTo(220, CABLE_Y);
    c.lineTo(1600, cableAt(1600));
    c.stroke();
    // the platform and its yellow line
    c.fillStyle = '#a7aaae';
    c.fillRect(-600, PLATFORM_Y, 2200, 30);
    c.fillStyle = this.stepIndex === 0 ? `rgba(255,207,63,${0.75 + 0.25 * Math.sin(this.time * 6)})` : '#ffcf3f';
    c.fillRect(LINE.x - 100, LINE.y - 2, 200, 14);
    // the chair, hanging from the cable (and rising with Bubu at the end)
    const cx = this.chairX + rise * 700;
    const cy = -rise * 700 * CABLE_SLOPE;
    drawChair(c, cx, cy, this.bar);
    // Bubu: on the platform, then on the seat
    const seatY = PLATFORM_Y - 70;
    const bubuX = this.seated ? cx - 10 : this.bx;
    const bubuY = this.seated ? seatY + cy : this.by;
    const hop = !this.seated && Math.abs(this.toX - this.bx) > 2 ? Math.abs(Math.sin(this.time * 10)) * 16 : 0;
    const mid = bubuY - B / 2 - hop;
    // the backpack (behind her on the back, on her lap in front)
    const pb = this.packBox;
    const px = this.seated ? bubuX + B * 0.2 : pb.x;
    const py = this.seated ? mid - B * 0.05 : pb.y - hop;
    if (this.pack < 0.5 || this.seated) drawPack(c, px, py, pb.w, pb.h);
    drawBubu(c, bubuX, mid, B, 0);
    c.save();
    c.translate(bubuX, mid);
    drawMountainHat(c, B);
    c.restore();
    if (this.pack >= 0.5 && !this.seated) drawPack(c, px, py, pb.w, pb.h);
    // the safety bar in front of her, when down
    if (this.seated) drawBar(c, cx, cy, this.bar, true);
    // what to touch now
    if (this.stepIndex === 1 && !this.dragging) {
      c.strokeStyle = `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 6)})`;
      c.lineWidth = 5;
      c.setLineDash([10, 8]);
      c.strokeRect(this.bx + B * 0.3, pb.y, pb.w, pb.h);
      c.setLineDash([]);
    }
  }
}

/**
 * A chair of the chairlift: the hanger from the cable, the seat and the
 * backrest (the bar is drawn apart, so it can come down in front of Bubu).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x   the hanger's x
 * @param {number} dy  how far it has risen
 * @param {number} bar 0 up … 1 down
 */
function drawChair(c, x, dy, bar) {
  const seatY = PLATFORM_Y - 70 + dy;
  c.strokeStyle = '#3f474f';
  c.lineWidth = 8;
  c.beginPath();
  const top = cableAt(x);
  c.moveTo(x, top);
  c.lineTo(x, seatY - 160);
  c.lineTo(x - 70, seatY - 150);
  c.lineTo(x - 80, seatY);
  c.stroke();
  fillCircle(c, x, top, 10);
  // the backrest and the seat
  fillRoundRect(c, x - 96, seatY - 120, 22, 120, 8, '#1f5fbf');
  fillRoundRect(c, x - 96, seatY - 6, 180, 22, 8, '#1f5fbf');
  drawBar(c, x, dy, bar, false);
}

/**
 * The safety bar with its footrest: up over the chair, or down in front.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} dy
 * @param {number} bar  0 up … 1 down
 * @param {boolean} front  draw only when down (in front of Bubu)
 */
function drawBar(c, x, dy, bar, front) {
  if (front !== bar > 0.5) return;
  const seatY = PLATFORM_Y - 70 + dy;
  const a = -1.2 + bar * 1.2;
  const px = x - 70;
  const py = seatY - 150;
  const len = 200;
  c.strokeStyle = '#d32f2f';
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(px, py);
  const ex = px + Math.cos(a) * len;
  const ey = py + Math.sin(a) * len * 0.2 + bar * 70;
  c.lineTo(ex, ey);
  c.lineTo(ex, ey + 90 * bar);
  c.lineTo(ex - 40 * bar, ey + 90 * bar);
  c.stroke();
}

/**
 * Bubu's red backpack with its flap and rolled mat.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 */
function drawPack(c, x, y, w, h) {
  fillRoundRect(c, x, y, w, h, w * 0.22, '#c0392b');
  fillRoundRect(c, x - w * 0.05, y - h * 0.08, w * 0.9, h * 0.28, w * 0.15, '#962d22');
  fillRoundRect(c, x + w * 0.05, y - h * 0.32, w * 0.9, h * 0.24, w * 0.18, '#3f7fbf');
}
