/**
 * @file Travel mission "Podețul" (Zănoaga Stânei → Groapa Seacă): on the
 * way down, the trail crosses a brook on a small wooden footbridge, and the
 * spring floods have carried off some of its planks. Bubu stops before it
 * and mends it, with the child:
 *
 *   1. a touch on a hole: a new plank flies over from the stack by the
 *      trail and drops into place;
 *   2. two touches on the new plank: the hammer drives in its nails.
 *
 * When every plank is nailed down, Bubu walks over it. Nothing to get
 * wrong: the note always shows what to touch.
 *
 * Configuration (besides id/title/text): holes, fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The deck: where it starts from the spot, how many planks, how wide each. */
const START = -60;
const PLANKS = 9;
const PLANK = 40;
/** Strokes of the hammer a plank needs. */
const NAILS = 2;

/** @typedef {{state: 'ok' | 'hole' | 'flying' | 'loose' | 'fixed', nails: number, t: number}} Plank */

export class FootbridgeMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {holes: number}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 220, closeUp: { left: -290, right: 360, top: -280, bottom: 170 } });
    this.icon = '🔨';
    this.holes = config.holes ?? 4;
    const holes = [1, 3, 5, 7, 2, 6].slice(0, this.holes);
    /** @type {Plank[]} */
    this.planks = Array.from({ length: PLANKS }, (_, i) => ({ state: holes.includes(i) ? 'hole' : 'ok', nails: 0, t: 0 }));
    this.hammer = 0;
  }

  /** The planks nailed down. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.planks.filter(p => p.nails >= NAILS && p.state === 'fixed').length, this.holes);
  }

  /** A plank's middle on screen. @param {number} x the spot @param {number} i */
  plankAt(x, i) {
    const px = x + START + i * PLANK + PLANK / 2;
    return { x: px, y: this.deckAt(x, px) };
  }

  /** The deck's height at the bridge's start. @param {number} x */
  deckY(x) {
    return this.groundY(x + START) - 6;
  }

  /**
   * The deck's height at a screen x: a straight line from one bank to the other.
   * @param {number} x   the spot
   * @param {number} at
   */
  deckAt(x, at) {
    const a = x + START;
    const b = a + PLANKS * PLANK;
    const u = (at - a) / (b - a);
    return this.groundY(a) - 6 + (this.groundY(b) - this.groundY(a)) * u;
  }

  /** Where the stack of new planks lies, by the trail. @param {number} x */
  stackAt(x) {
    const sx = x + START - 90;
    return { x: sx, y: this.groundY(sx) + 20 };
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    const k = Math.max(1, this.ui * 0.8);
    let best = -1;
    let bestD = 1e9;
    this.planks.forEach((pl, i) => {
      if (pl.state !== 'hole' && pl.state !== 'loose') return;
      const q = this.plankAt(x, i);
      const d = Math.abs(p.x - q.x);
      if (d < bestD && d < PLANK * 0.9 * k && Math.abs(p.y - q.y) < 60 * k) {
        best = i;
        bestD = d;
      }
    });
    if (best < 0) return false;
    const pl = this.planks[best];
    if (pl.state === 'hole') {
      pl.state = 'flying';
      pl.t = 0;
      this.sound('whoosh', x);
    } else {
      pl.nails += 1;
      this.hammer = 1;
      this.sound('hammer', x);
      if (pl.nails >= NAILS) {
        pl.state = 'fixed';
        this.counter();
        if (this.planks.every(q => q.state === 'ok' || q.state === 'fixed')) this.done(spot);
      }
    }
    return true;
  }

  /** @param {number} dt */
  tick(dt) {
    this.hammer = Math.max(0, this.hammer - dt * 4);
    for (const pl of this.planks) {
      pl.t += dt;
      if (pl.state === 'flying' && pl.t > 0.5) {
        pl.state = 'loose';
        pl.t = 0;
        this.sound('plank');
      }
    }
  }

  result() {
    return { stars: 3, text: 'Podețul e ca nou, Bubu trece pârâul cu picioarele uscate!' };
  }

  /**
   * The brook, the footbridge and the stack of planks.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpotBehind(c, spot, x) {
    const deck = this.deckY(x);
    const left = x + START;
    const right = left + PLANKS * PLANK;
    // the brook's bed, cut across the trail, with running water
    c.fillStyle = '#6b5a45';
    c.beginPath();
    c.moveTo(left - 10, deck + 4);
    c.quadraticCurveTo((left + right) / 2, deck + 110, right + 10, deck + 4);
    c.closePath();
    c.fill();
    c.fillStyle = '#3f8ccf';
    c.beginPath();
    c.moveTo(left + 20, deck + 40);
    c.quadraticCurveTo((left + right) / 2, deck + 100, right - 20, deck + 40);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.6)';
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const wx = left + 60 + ((this.time * 50 + i * 80) % (right - left - 120));
      c.beginPath();
      c.moveTo(wx, deck + 62 + (i % 2) * 10);
      c.lineTo(wx + 26, deck + 62 + (i % 2) * 10);
      c.stroke();
    }
    // the two beams under the deck, and the posts of the handrail, along the slope
    const dR = this.deckAt(x, right);
    c.strokeStyle = '#6b4a2e';
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(left - 10, deck + 14);
    c.lineTo(right + 10, dR + 14);
    c.stroke();
    c.fillStyle = '#7a5a3a';
    for (const px of [left, (left + right) / 2, right]) c.fillRect(px - 5, this.deckAt(x, px) - 70, 10, 74);
    c.strokeStyle = '#7a5a3a';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(left, deck - 68);
    c.lineTo(right, dR - 68);
    c.stroke();
    // the planks
    this.planks.forEach((pl, i) => {
      const q = this.plankAt(x, i);
      if (pl.state === 'hole') {
        // the gap, with the water seen through it, and a pulsing ring round it
        c.fillStyle = '#2f6f9f';
        c.fillRect(q.x - PLANK / 2 + 2, q.y - 2, PLANK - 4, 14);
        c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
        c.lineWidth = 5;
        c.strokeRect(q.x - PLANK / 2, q.y - 6, PLANK, 22);
        return;
      }
      let px = q.x;
      let py = q.y;
      if (pl.state === 'flying') {
        // from the stack, in an arc, onto its place
        const s = this.stackAt(x);
        const u = Math.min(1, pl.t / 0.5);
        px = s.x + (q.x - s.x) * u;
        py = s.y - 10 + (q.y - s.y + 10) * u - Math.sin(u * Math.PI) * 90;
      }
      fillRoundRect(c, px - PLANK / 2 + 2, py - 2, PLANK - 4, 14, 3, pl.state === 'ok' ? '#9c7448' : '#c89a5e');
      if (pl.state === 'loose' || pl.state === 'fixed') {
        // the nails driven so far
        c.fillStyle = '#3b3b3b';
        for (let n = 0; n < pl.nails; n++) fillCircle(c, px - 8 + n * 16, py + 5, 3);
        if (pl.state === 'loose') {
          c.strokeStyle = `rgba(255,207,63,${0.5 + 0.4 * Math.sin(this.time * 6)})`;
          c.lineWidth = 3;
          c.strokeRect(px - PLANK / 2, py - 5, PLANK, 20);
        }
      }
    });
    // the stack of new planks by the trail, lower each time one is used
    const s = this.stackAt(x);
    const left_ = this.planks.filter(p => p.state === 'hole').length;
    for (let i = 0; i < left_; i++) fillRoundRect(c, s.x - 40, s.y - i * 12, 80, 11, 3, i % 2 ? '#c89a5e' : '#d8ab6c');
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at);
    const loose = this.planks.some(p => p.state === 'loose');
    const mid = x + START + (PLANKS * PLANK) / 2;
    this.note(c, mid, this.deckY(x) - 110, loose ? 'Bate cuiele!' : 'Atinge o gaură!');
  }
}
