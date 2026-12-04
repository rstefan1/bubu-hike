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
 * Every stone leans with the slope of the trail, as a stone lying on it
 * does. The stable slab is half buried, soil and grass grown round it,
 * lichen on it; the loose ones sit on pebbles, a dark gap under them, and
 * rock (with little lines of motion beside them).
 *
 * A loose stone, or a wrong way to climb, is a gentle mistake; after one,
 * a yellow ring shows the stable stone of that place.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawStone as paintStone } from '../gfx/scenery.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The stones of a place: three, one of them stable. */
const STONES = [0, 1, 2];
/** Spacing of the stones: wide where the screen allows, closer on a phone held upright. */
const SPACING = { max: 210, min: 140 };
/** x of the first stone from the place (clear of Bubu). */
const FIRST = 40;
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
    super(ctx, config, { count: PLACES, ahead: 180, minSpacing: 2000, closeUp: { left: -240, right: 520, top: -300, bottom: 150 } });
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
    const sx = x + FIRST + i * this.spacing;
    return { x: sx, y: this.groundY(sx) - 12 };
  }

  /** How far apart the stones are: all three fit between the place and the right edge of the screen. */
  get spacing() {
    const room = this.ctx.stage.viewRight - this.ctx.world.anchorX - this.ahead - FIRST - 70 * BIG;
    return Math.max(SPACING.min, Math.min(SPACING.max, room / 2));
  }

  /** The slope of the trail at a screen x (radians, positive going down to the right). @param {number} x */
  slope(x) {
    return Math.atan2(this.groundY(x + 30) - this.groundY(x - 30), 60);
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
        this.ctx.hud.announce('Piatra se mișcă!', 'Caută lespedea mare și lată, pe jumătate îngropată, cu iarbă în jur și pete de licheni. Ți-am arătat-o cu galben.', 'Grohotișul', 3.6);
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
    for (let i = 0; i < 22; i++) {
      const px = x - 160 + i * 22 + ((i * 13) % 9);
      const w = 12 + ((i * 7) % 5) * 4;
      const py = this.groundY(px) + 10 + (i % 3) * 6;
      c.save();
      c.translate(px, py);
      c.rotate(this.slope(px));
      paintStone(c, 0, 0, w, w * 0.6, { tone: i % 3 ? 'grey' : 'granite' });
      c.restore();
    }
    if (spot.index === ROCK) {
      // a step of granite across the trail, behind the stones
      const rx = x + 110;
      const ry = this.groundY(rx);
      const face = c.createLinearGradient(rx - 200, ry - 210, rx + 220, ry);
      face.addColorStop(0, '#8d939b');
      face.addColorStop(0.5, '#676d76');
      face.addColorStop(1, '#4a4f57');
      c.fillStyle = face;
      c.beginPath();
      c.moveTo(rx - 200, ry + 10);
      c.lineTo(rx - 160, ry - 190);
      c.lineTo(rx + 160, ry - 210);
      c.lineTo(rx + 220, ry + 10);
      c.closePath();
      c.fill();
      // its ledges, cracks, lichen and a tuft in a crack
      c.fillStyle = '#9aa0a8';
      c.fillRect(rx - 150, ry - 190, 300, 10);
      c.fillRect(rx - 120, ry - 110, 200, 7);
      c.strokeStyle = 'rgba(30,30,35,0.45)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(rx - 60, ry - 180);
      c.lineTo(rx - 40, ry - 120);
      c.lineTo(rx - 55, ry - 50);
      c.moveTo(rx + 90, ry - 200);
      c.lineTo(rx + 110, ry - 130);
      c.lineTo(rx + 100, ry - 20);
      c.stroke();
      c.fillStyle = 'rgba(205,200,90,0.8)';
      fillCircle(c, rx - 100, ry - 150, 9);
      fillCircle(c, rx + 40, ry - 60, 7);
      c.fillStyle = 'rgba(230,150,60,0.8)';
      fillCircle(c, rx + 130, ry - 160, 6);
      c.strokeStyle = '#5a9a3c';
      c.lineWidth = 3;
      c.beginPath();
      for (const dx of [-6, 0, 6]) {
        c.moveTo(rx - 42, ry - 112);
        c.lineTo(rx - 42 + dx * 2, ry - 134);
      }
      c.stroke();
    }
    for (let i = 0; i < STONES.length; i++) {
      const s = this.stoneAt(x, i);
      const stable = i === d.stable;
      c.save();
      c.translate(s.x, s.y);
      // (lying on the slope, as the trail climbs)
      c.rotate(this.slope(s.x));
      c.scale(BIG, BIG);
      c.translate(-s.x, -s.y);
      this.drawStone(c, d, s, i, stable);
      c.restore();
      // after a mistake at this place, a ring round the stable stone
      if (stable && d.tried.size > 0 && d.picked < 0) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 5);
        c.strokeStyle = `rgba(255,214,90,${(0.6 + 0.4 * pulse).toFixed(3)})`;
        c.lineWidth = 6;
        c.beginPath();
        c.ellipse(s.x, s.y - 14 * BIG, (78 + 6 * pulse) * BIG, (36 + 4 * pulse) * BIG, this.slope(s.x), 0, Math.PI * 2);
        c.stroke();
      }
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
        const slab = c.createLinearGradient(s.x - 64, s.y - 30, s.x + 66, s.y + 14);
        slab.addColorStop(0, '#a3a9b0');
        slab.addColorStop(1, '#5f656d');
        c.fillStyle = slab;
        c.beginPath();
        c.moveTo(s.x - 64, s.y + 14);
        c.lineTo(s.x - 52, s.y - 26);
        c.lineTo(s.x + 50, s.y - 30);
        c.lineTo(s.x + 66, s.y + 14);
        c.closePath();
        c.fill();
        c.fillStyle = '#8d939b';
        c.fillRect(s.x - 50, s.y - 30, 98, 8);
        // patches of lichen, yellow-green and orange: it has not moved in years
        c.fillStyle = '#c8c95a';
        fillCircle(c, s.x - 20, s.y - 10, 7);
        fillCircle(c, s.x - 30, s.y - 4, 4);
        fillCircle(c, s.x + 22, s.y - 4, 5);
        fillCircle(c, s.x + 34, s.y - 14, 4);
        c.fillStyle = '#e09a3a';
        fillCircle(c, s.x + 4, s.y - 16, 4);
        fillCircle(c, s.x - 8, s.y - 20, 3);
        // half buried: soil heaped over its foot, grass grown round it
        c.fillStyle = '#7d6145';
        c.beginPath();
        c.moveTo(s.x - 78, s.y + 16);
        c.quadraticCurveTo(s.x - 66, s.y + 2, s.x - 50, s.y + 6);
        c.quadraticCurveTo(s.x, s.y + 12, s.x + 52, s.y + 4);
        c.quadraticCurveTo(s.x + 70, s.y + 2, s.x + 80, s.y + 16);
        c.closePath();
        c.fill();
        c.strokeStyle = '#5a9a3c';
        c.lineWidth = 2.5;
        c.lineCap = 'round';
        c.beginPath();
        for (const [gx, h] of [[-66, 14], [-60, 18], [-54, 12], [56, 16], [62, 20], [68, 12], [-10, 8], [-4, 11]]) {
          c.moveTo(s.x + gx, s.y + 8);
          c.lineTo(s.x + gx + (gx < 0 ? -3 : 3), s.y + 8 - h);
        }
        c.stroke();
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
      const rock = shaking ? Math.sin(d.wrongT * 30) * 0.35 * (1 - d.wrongT / 0.8) : Math.sin(this.time * 3 + i) * 0.13;
      // the dark gap under it, and the pebbles it sits on
      c.fillStyle = 'rgba(25,25,30,0.45)';
      c.beginPath();
      c.ellipse(s.x, s.y + 10, 30, 6, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#9aa0a7';
      fillCircle(c, s.x - 14, s.y + 8, 7);
      fillCircle(c, s.x + 12, s.y + 9, 6);
      fillCircle(c, s.x - 1, s.y + 11, 4);
      // little lines of motion: it wobbles
      const side = Math.sin(this.time * 3 + i);
      c.strokeStyle = 'rgba(255,255,255,0.75)';
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (const sx of [-1, 1]) {
        if (sx * side < 0.2) continue;
        c.beginPath();
        c.arc(s.x, s.y - 30, 52, sx < 0 ? Math.PI - 0.35 : -0.35, sx < 0 ? Math.PI + 0.35 : 0.35);
        c.stroke();
        c.beginPath();
        c.arc(s.x, s.y - 30, 60, sx < 0 ? Math.PI - 0.25 : -0.25, sx < 0 ? Math.PI + 0.25 : 0.25);
        c.stroke();
      }
      c.save();
      c.translate(s.x, s.y + 4);
      c.rotate(rock);
      const rg = c.createRadialGradient(-14, -44, 4, 0, -30, 44);
      rg.addColorStop(0, d.tried.has(i) ? '#b5a8a2' : '#b6bcc3');
      rg.addColorStop(1, d.tried.has(i) ? '#6e625d' : '#646a72');
      c.fillStyle = rg;
      c.beginPath();
      c.ellipse(0, -30, 40, 32, 0.3, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(40,40,45,0.3)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-6, -58);
      c.quadraticCurveTo(4, -36, -2, -8);
      c.stroke();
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
      const x = this.screenX(s.at) + FIRST + this.spacing;
      this.note(c, x, this.groundY(x) - 230, 'Cum urcăm pe stâncă?');
      return;
    }
    if (!s || s.state !== 'here' || s.data.picked >= 0 || !s.data.climbed) return;
    const x = this.screenX(s.at) + FIRST + this.spacing;
    this.note(c, x, this.groundY(x) - 140, 'Care piatră e stabilă?');
  }
}
