/**
 * @file Travel mission "Bețele de drumeție" (Poiana Ponor → the balconies):
 * in the forest the trail climbs, then goes down again (the profile of the
 * hike has the slope at both places). At each, the hiker stops and the
 * card shows her from the side on that slope, her trekking pole planted on
 * the ground in front of her. The child drags the pole's grip up or down
 * (the pole slides out or in, like a spyglass) until the elbow makes a
 * right angle, like the letter L. Uphill the ground in front is higher, so
 * the pole has to be shorter; downhill, longer.
 *
 * Nothing is timed. Letting go with the elbow not yet right is no mistake
 * (the card says which way to go); making the pole longer going up, or
 * shorter going down, past the length it had, is a gentle mistake (once
 * per slope), with the reason.
 *
 * Configuration (besides id/title/text): at (the places of the two
 * slopes, as fractions of the segment), fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { cardFont, drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

const RAD = Math.PI / 180;
/** The card (design units). */
const W = 640;
const H = 520;
/** The two slopes, in the order of the trail. */
const SLOPES = [
  { angle: 17 * RAD, name: 'Urcăm', short: true, wrong: 'La urcare, pământul din fața ta e mai sus. Un băț lung îți împinge mâna în sus. Fă-l mai scurt!' },
  { angle: -17 * RAD, name: 'Coborâm', short: false, wrong: 'La coborâre, pământul din fața ta e mai jos. Un băț scurt nu ajunge la el. Fă-l mai lung!' },
];
/**
 * The child on the card, with a child's true proportions (about 270 units
 * tall): the feet, the shoulder, the elbow (fixed, at about 0.63 of the
 * height) and where the pole stands, a forearm's length ahead.
 */
const FEET = { x: 250, y: 400 };
const SHOULDER = { x: 262, y: 186 };
const ELBOW = { x: 272, y: 236 };
const TIP_X = 326;
/** Where the scene of the card ends (the words are under it). */
const SCENE_BOTTOM = H - 86;
/** The elbow is right within this angle of the forearm from level. */
const RIGHT = 7 * RAD;
/** How long the pole can be made (design units); and centimetres per unit, for the scale. */
const MIN_LEN = 60;
const MAX_LEN = 240;
const CM = 0.3;

export class TrekkingPolesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: SLOPES.length, ahead: 240, minSpacing: 1800, closeUp: null });
    this.icon = '📏';
    /** The pole's length now (design units), from the ground under its tip to the hand. */
    this.len = this.flatLength;
    this.dragging = false;
    this.set = 0;
    /** Was the slope's mistake already counted? */
    this.blamed = false;
    /** Seconds since the elbow was found right (for its little glow), or -1. */
    this.rightT = -1;
  }

  /** The length that makes a right angle on level ground. */
  get flatLength() {
    return FEET.y - ELBOW.y;
  }

  /** The counter: the slopes done. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.set, SLOPES.length);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.len = this.flatLength;
    this.blamed = false;
    this.rightT = -1;
  }

  /** The slope now. */
  get slope() {
    return SLOPES[Math.min(this.set, SLOPES.length - 1)];
  }

  /**
   * The ground of the card's slope under an x.
   * @param {number} x
   */
  groundAt(x) {
    return FEET.y - Math.tan(this.slope.angle) * (x - FEET.x);
  }

  /** The scene of the card is drawn a little higher (more going down), so the slope stays in view on both sides. */
  get lift() {
    return this.slope.angle < 0 ? -55 : -50;
  }

  /**
   * A touch in the scene's units.
   * @param {{x: number, y: number}} p
   */
  inScene(p) {
    const q = this.inCard(p, this.cardView(W, H));
    return { x: q.x, y: q.y - this.lift };
  }

  /** Where the hand is, holding the grip. */
  get hand() {
    return { x: TIP_X, y: this.groundAt(TIP_X) - this.len };
  }

  /** The forearm's angle from level (positive: the hand above the elbow). */
  get forearm() {
    const h = this.hand;
    return Math.atan2(ELBOW.y - h.y, h.x - ELBOW.x);
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.rightT >= 0) return false;
    const q = this.inScene(p);
    const h = this.hand;
    // the grip, or anywhere along the pole
    if (Math.abs(q.x - h.x) < 46 && q.y > h.y - 50 && q.y < this.groundAt(TIP_X) + 10) {
      this.dragging = true;
      this.grabDy = q.y - h.y;
      return true;
    }
    return false;
  }

  /** @param {{x: number, y: number}} p */
  pointerMove(p) {
    if (!this.dragging) return;
    const q = this.inScene(p);
    const before = this.len;
    this.len = Math.max(MIN_LEN, Math.min(MAX_LEN, this.groundAt(TIP_X) - (q.y - (this.grabDy ?? 0))));
    if (Math.abs(this.len - before) > 8) this.sound('click');
    // the wrong way, past where it started
    const flat = this.flatLength;
    const wrongWay = this.slope.short ? this.len > flat + 22 : this.len < flat - 22;
    if (wrongWay && !this.blamed) {
      this.blamed = true;
      this.mistakes += 1;
      this.oops();
      this.ctx.hud.announce('Invers', this.slope.wrong, 'Bețele', 4);
    }
  }

  pointerUp() {
    if (!this.dragging) return;
    this.dragging = false;
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const a = this.forearm;
    if (Math.abs(a) <= RIGHT) {
      this.rightT = 0;
      this.sound('chime');
      this.ctx.world.train.react('joy');
      this.later(() => {
        this.set += 1;
        this.counter();
        this.done(s);
        if (this.set < SLOPES.length) this.ctx.hud.announce('Gata!', 'Mergem mai departe. Vezi cum se schimbă panta.', 'Bețele', 2.6);
        this.rightT = -1;
      }, 900);
    } else {
      this.ctx.hud.announce(a > 0 ? 'Mâna e prea sus' : 'Mâna e prea jos', a > 0 ? 'Fă bățul mai scurt.' : 'Fă bățul mai lung.', 'Bețele', 2.4);
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai potrivit bețele după pantă, din prima!' : 'Acum știi: la urcare scurte, la coborâre lungi!',
    };
  }

  /** @param {number} dt */
  tick(dt) {
    if (this.rightT >= 0) this.rightT += dt;
  }

  /**
   * At each slope a stone with the marking of the trail, so the place is seen.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    // a fallen spruce branch and some roots across the trail: the forest floor of a slope
    c.strokeStyle = '#6b4a2e';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 60, y + 4);
    c.quadraticCurveTo(x - 10, y - 8, x + 50, y + 2);
    c.stroke();
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x - 20, y - 2);
    c.lineTo(x - 34, y - 16);
    c.moveTo(x + 18, y - 3);
    c.lineTo(x + 30, y - 15);
    c.stroke();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(W, H);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, W, H, `Bețele de drumeție: ${this.slope.name.toLowerCase()}`);
    c.save();
    fillRoundRect(c, 14, 54, W - 28, SCENE_BOTTOM - 54, 14, '#dfeef6');
    c.beginPath();
    c.rect(14, 54, W - 28, SCENE_BOTTOM - 54);
    c.clip();
    c.translate(0, this.lift);
    this.drawSlope(c);
    this.drawHiker(c);
    c.restore();
    this.drawScale(c);
    const a = this.forearm;
    const say = this.rightT >= 0 ? 'Unghi drept! Așa e bine.' : Math.abs(a) <= RIGHT ? 'Așa! Acum ia degetul de pe ecran.' : 'Trage de mâner: cotul să facă un unghi drept, ca L.';
    drawCardText(c, say, W / 2, (SCENE_BOTTOM + H - 14) / 2, W - 40, this.cardPx(v));
    if (!this.dragging && this.rightT < 0) drawHintPill(c, this.ctx.stage, this.hand.x + 125, this.hand.y + this.lift - 6, 'Trage de mâner', { size: 1 / v.k });
    c.restore();
  }

  /**
   * The slope on the card: the hillside, a few spruces, the ground line.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawSlope(c) {
    // far spruces on the hill behind
    c.fillStyle = 'rgba(70,110,80,0.35)';
    for (let i = 0; i < 9; i++) {
      const tx = 30 + i * 72;
      const ty = this.groundAt(tx) - 150 - (i % 3) * 18;
      c.beginPath();
      c.moveTo(tx - 22, ty + 70);
      c.lineTo(tx, ty);
      c.lineTo(tx + 22, ty + 70);
      c.closePath();
      c.fill();
    }
    // the ground of the slope
    const g = c.createLinearGradient(0, FEET.y - 100, 0, H);
    g.addColorStop(0, '#7fa85a');
    g.addColorStop(1, '#4f7a3a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, this.groundAt(0));
    c.lineTo(W, this.groundAt(W));
    c.lineTo(W, H);
    c.lineTo(0, H);
    c.closePath();
    c.fill();
    c.strokeStyle = '#a07a4a';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(0, this.groundAt(0) + 3);
    c.lineTo(W, this.groundAt(W) + 3);
    c.stroke();
    // which way it goes, written on the hill
    c.fillStyle = '#2f5a35';
    c.font = cardFont(30);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(this.slope.name, 40, 92 - this.lift);
  }

  /**
   * The hiker from the side, with the pole and the angle of her elbow.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawHiker(c) {
    const f = { x: FEET.x, y: this.groundAt(FEET.x) };
    const hip = { x: f.x + 2, y: f.y - 104 };
    const sh = SHOULDER;
    // the backpack, with Bubu looking out of it
    fillRoundRect(c, sh.x - 74, sh.y - 6, 52, 96, 16, '#2f8f6a');
    fillRoundRect(c, sh.x - 70, sh.y + 30, 44, 30, 10, '#277a5a');
    drawBubu(c, sh.x - 48, sh.y - 26, 54);
    // legs: shorts and socks, one a step ahead on the slope, and the boots
    for (const [dx, back] of [[-16, true], [22, false]]) {
      const fx = f.x + dx;
      const fy = this.groundAt(fx);
      c.strokeStyle = back ? '#e9b48f' : '#f2c8a0';
      c.lineWidth = 15;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(hip.x + dx * 0.3, hip.y + 30);
      c.lineTo(fx, fy - 14);
      c.stroke();
      fillRoundRect(c, fx - 10, fy - 18, 32, 18, 7, '#6b4426');
    }
    fillRoundRect(c, hip.x - 24, hip.y - 10, 48, 44, 10, '#3d5f9a');
    // the body: a coral T-shirt
    fillRoundRect(c, sh.x - 30, sh.y - 6, 54, hip.y - sh.y + 12, 16, '#f07a5a');
    // the head: brown hair with a ponytail
    const head = { x: sh.x + 4, y: sh.y - 34 };
    c.fillStyle = '#6b3f22';
    c.beginPath();
    c.ellipse(head.x - 30, head.y - 4, 10, 18, 0.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f2c8a0';
    fillCircle(c, head.x, head.y, 27);
    c.fillStyle = '#6b3f22';
    c.beginPath();
    c.arc(head.x - 2, head.y - 4, 28, Math.PI * 0.95, Math.PI * 1.95);
    c.fill();
    c.fillStyle = '#e8508a';
    fillCircle(c, head.x - 22, head.y - 14, 5);
    c.fillStyle = '#3a2a1a';
    fillCircle(c, head.x + 14, head.y + 2, 3);
    c.strokeStyle = '#b5523a';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(head.x + 14, head.y + 10, 6, 0.2, 1.4);
    c.stroke();
    // the pole: the lower part, the upper part sliding in it, the grip
    const hand = this.hand;
    const tipY = this.groundAt(TIP_X);
    c.strokeStyle = '#8a9299';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(TIP_X, tipY);
    c.lineTo(TIP_X, tipY - 50);
    c.stroke();
    c.strokeStyle = '#2f80c8';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(TIP_X, tipY - 46);
    c.lineTo(TIP_X, hand.y + 18);
    c.stroke();
    c.fillStyle = '#333';
    fillCircle(c, TIP_X, tipY - 2, 5);
    fillRoundRect(c, TIP_X - 9, hand.y - 16, 18, 40, 8, this.dragging ? '#ffcf3f' : '#222');
    // the arm: upper arm (a sleeve) to the elbow, forearm to the hand
    c.lineCap = 'round';
    c.strokeStyle = '#f2c8a0';
    c.lineWidth = 13;
    c.beginPath();
    c.moveTo(ELBOW.x, ELBOW.y);
    c.lineTo(hand.x - 6, hand.y);
    c.stroke();
    c.strokeStyle = '#e8694a';
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(sh.x, sh.y + 6);
    c.lineTo(ELBOW.x, ELBOW.y);
    c.stroke();
    c.fillStyle = '#f2c8a0';
    fillCircle(c, hand.x - 4, hand.y, 9);
    // the angle at the elbow: red until it is a right angle, then green with its little square
    const a = this.forearm;
    const right = Math.abs(a) <= RIGHT;
    const up = Math.atan2(sh.y + 6 - ELBOW.y, sh.x - ELBOW.x);
    c.strokeStyle = right ? '#2e9d57' : '#e53935';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(ELBOW.x, ELBOW.y, 30, Math.min(up, -a), Math.max(up, -a));
    c.stroke();
    if (right) {
      c.strokeStyle = '#2e9d57';
      c.lineWidth = 3;
      c.strokeRect(ELBOW.x + 2, ELBOW.y - 16, 14, 14);
    }
    if (this.rightT >= 0) {
      c.fillStyle = `rgba(46,157,87,${Math.max(0, 0.5 - this.rightT * 0.5)})`;
      fillCircle(c, ELBOW.x, ELBOW.y, 30 + this.rightT * 40);
    }
  }

  /**
   * The length of the pole, in centimetres, beside the card's pole.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawScale(c) {
    const cm = Math.round((this.len * CM + 65) / 5) * 5;
    // (on the left, under the slope's name: the hint stands right of the pole)
    const x = 36;
    fillRoundRect(c, x, 116, 112, 64, 14, 'rgba(255,255,255,0.92)');
    c.fillStyle = '#2f5a7a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = cardFont(18, 700);
    c.fillText('bățul', x + 56, 134);
    c.font = cardFont(30);
    c.fillText(`${cm} cm`, x + 56, 160);
  }
}
