/**
 * @file Travel mission "Grohotișul" (Curmătura Bucurei → Vârful Peleaga):
 * the last climb crosses a scree slope, loose stones everywhere. At four
 * places Bubu stops before three stones: one is big, flat and set firmly
 * in the ground (with lichen on it: it hasn't moved in years); the others
 * are round, perched on pebbles, and rock a little. The child touches the
 * stable one and Bubu steps on it. At the third place the trail climbs a
 * step of rock, and the child chooses how to climb it: with the hands on
 * the rock.
 *
 * A loose stone, or a wrong way to climb, is a gentle mistake.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** Where the stones of a place are (x from it), and which one is stable. */
const STONES = [0, 140, 280];
/** How much bigger than drawn the stones are. */
const BIG = 1.5;
/** How many places with stones there are. */
const PLACES = 4;
/** The place where the trail climbs a step of rock. */
const ROCK = 2;
const CLIMB = [
  { text: 'Cu mâinile', why: '' },
  { text: 'Fără mâini', why: 'Așa îți pierzi ușor echilibrul. Pe stâncă te ții cu mâinile!' },
  { text: 'Sărind', why: 'Pe stânci nu sărim: urcăm încet, cu mâinile pe piatră.' },
];

export class ScreeMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: PLACES, ahead: 180, minSpacing: 2000, closeUp: { left: -240, right: 390, top: -300, bottom: 150 } });
    this.icon = '🪨';
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the stable stone stands in a new place every time (never twice in a row in the same one)
    const before = this.lastStable ?? -1;
    const free = [0, 1, 2].filter(k => k !== before);
    spot.data.stable = free[Math.floor(Math.random() * free.length)];
    this.lastStable = spot.data.stable;
    spot.data.wrong = -1;
    spot.data.wrongT = 9;
    /** @type {Set<number>} loose stones already touched */
    spot.data.tried = new Set();
    spot.data.picked = -1;
    spot.data.pickedT = 0;
    spot.data.climbed = spot.index !== ROCK;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    if (spot.data.climbed) return;
    this.offer(CLIMB.map(c => c.text), i => this.climb(spot, i));
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  climb(spot, i) {
    const c = CLIMB[i];
    if (c.why) {
      this.mistakes += 1;
      this.oops();
      this.wrongChoice(i);
      this.ctx.hud.announce('Nu așa', c.why, 'Grohotișul', 3.2);
      return;
    }
    this.choices = null;
    spot.data.climbed = true;
    this.sound('collect');
    this.ctx.hud.announce('Cu mâinile pe stâncă', 'Trei puncte de sprijin: două picioare și o mână, sau două mâini și un picior. Acum alege piatra bună.', 'Grohotișul', 4);
  }

  /** A stone on screen. @param {number} x @param {number} i */
  stoneAt(x, i) {
    const sx = x + STONES[i];
    return { x: sx, y: this.groundY(sx) - 12 };
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    const d = spot.data;
    if (!d.climbed || d.picked >= 0) return false;
    const k = Math.max(1, this.ui * 0.8);
    for (let i = 0; i < STONES.length; i++) {
      const s = this.stoneAt(x, i);
      if (Math.abs(p.x - s.x) > 62 * BIG * k || p.y < s.y - 80 * BIG * k || p.y > s.y + 30 * BIG * k) continue;
      if (i === d.stable) {
        d.picked = i;
        d.pickedT = 0;
        this.sound('thud', s.x);
      } else {
        d.wrong = i;
        d.wrongT = 0;
        if (!d.tried.has(i)) this.mistakes += 1;
        d.tried.add(i);
        this.sound('oops', s.x);
        this.ctx.hud.announce('Piatra se mișcă!', 'Caută una mare și lată, bine înfiptă în pământ.', 'Grohotișul', 3);
      }
      return true;
    }
    return false;
  }

  /** @param {number} dt */
  tick(dt) {
    for (const s of this.spots) s.data.wrongT += dt;
    const s = this.current;
    if (s && s.state === 'here' && s.data.picked >= 0) {
      s.data.pickedT += dt;
      if (s.data.pickedT > 0.8) this.done(s);
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai ales mereu pietrele stabile!' : 'Ai trecut grohotișul cu grijă!',
    };
  }

  /**
   * The step of rock (at its place) and the three stones.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpotBehind(c, spot, x) {
    const d = spot.data;
    // the scree all round: small grey stones on the slope
    c.fillStyle = '#9aa0a7';
    for (let i = 0; i < 14; i++) {
      const px = x - 120 + i * 30;
      fillCircle(c, px, this.groundY(px) + 6 + (i % 3) * 5, 6 + (i % 4) * 2);
    }
    if (spot.index === ROCK) {
      // a step of granite across the trail, behind the stones
      const rx = x + 110;
      const ry = this.groundY(rx);
      c.fillStyle = '#545962';
      c.beginPath();
      c.moveTo(rx - 200, ry + 10);
      c.lineTo(rx - 160, ry - 190);
      c.lineTo(rx + 160, ry - 210);
      c.lineTo(rx + 220, ry + 10);
      c.closePath();
      c.fill();
      c.fillStyle = '#7e848d';
      c.fillRect(rx - 120, ry - 180, 220, 14);
    }
    for (let i = 0; i < STONES.length; i++) {
      const s = this.stoneAt(x, i);
      const stable = i === d.stable;
      c.save();
      c.translate(s.x, s.y);
      c.scale(BIG, BIG);
      c.translate(-s.x, -s.y);
      this.drawStone(c, d, s, i, stable);
      c.restore();
    }
  }

  /**
   * One stone, round its foot.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Record<string, any>} d
   * @param {{x: number, y: number}} s
   * @param {number} i
   * @param {boolean} stable
   */
  drawStone(c, d, s, i, stable) {
    {
      if (stable) {
        // a big flat slab, set in the ground, lichen on it
        c.fillStyle = '#7b8189';
        c.beginPath();
        c.moveTo(s.x - 64, s.y + 14);
        c.lineTo(s.x - 52, s.y - 26);
        c.lineTo(s.x + 50, s.y - 30);
        c.lineTo(s.x + 66, s.y + 14);
        c.closePath();
        c.fill();
        c.fillStyle = '#8d939b';
        c.fillRect(s.x - 50, s.y - 30, 98, 8);
        c.fillStyle = '#c8c95a';
        fillCircle(c, s.x - 20, s.y - 10, 7);
        fillCircle(c, s.x + 22, s.y - 4, 5);
        c.fillStyle = '#e09a3a';
        fillCircle(c, s.x + 4, s.y - 16, 4);
        if (d.picked === i) {
          c.strokeStyle = '#2e9d57';
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(s.x - 14, s.y - 52);
          c.lineTo(s.x - 2, s.y - 40);
          c.lineTo(s.x + 18, s.y - 66);
          c.stroke();
        }
        return;
      }
      // a round stone, perched on pebbles, rocking a little
      const shaking = d.wrong === i && d.wrongT < 0.8;
      const rock = shaking ? Math.sin(d.wrongT * 30) * 0.35 * (1 - d.wrongT / 0.8) : Math.sin(this.time * 2.4 + i) * 0.06;
      c.fillStyle = '#9aa0a7';
      fillCircle(c, s.x - 14, s.y + 8, 7);
      fillCircle(c, s.x + 12, s.y + 9, 6);
      c.save();
      c.translate(s.x, s.y + 4);
      c.rotate(rock);
      c.fillStyle = d.tried.has(i) ? '#8a7f7a' : '#868c94';
      c.beginPath();
      c.ellipse(0, -30, 40, 32, 0.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.beginPath();
      c.ellipse(-10, -42, 14, 8, 0.3, 0, Math.PI * 2);
      c.fill();
      c.restore();
      if (shaking) {
        // pebbles trickling down
        c.fillStyle = '#9aa0a7';
        for (let j = 0; j < 3; j++) fillCircle(c, s.x + 20 + j * 12 + d.wrongT * 30, s.y + 8 + d.wrongT * 40 + j * 6, 4);
      }
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (s && s.state === 'here' && !s.data.climbed) {
      const x = this.screenX(s.at) + STONES[1];
      this.note(c, x, this.groundY(x) - 230, 'Cum urcăm pe stâncă?');
      return;
    }
    if (!s || s.state !== 'here' || s.data.picked >= 0 || !s.data.climbed) return;
    const x = this.screenX(s.at) + STONES[1];
    this.note(c, x, this.groundY(x) - 140, 'Care piatră e stabilă?');
  }
}
