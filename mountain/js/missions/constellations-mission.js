/**
 * @file Travel mission "Stelele" (Lacul Ana → the tent): night falls over
 * the cirque of Bucura and the summer stars come out. Three times Bubu stops
 * and looks up; numbered stars shine in the sky above her, and the child
 * touches them in order, 1, 2, 3…: a golden line joins each to the one it
 * belongs to, and a constellation appears, with its name: the Swan
 * (Lebăda), the Lyre (Lira), the Great Bear's dipper (Ursa Mare).
 *
 * A star touched too early wobbles: a gentle mistake.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect, fillStar, glow } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/**
 * @typedef {object} Constellation
 * @property {string} name
 * @property {string} note        told when it is complete
 * @property {number} widen       how much wider than tall it may be
 * @property {Array<[number, number, number?]>} stars  x, y in a unit box,
 *   and the star its line comes from (default: the one before)
 * @property {[number, number] | null} close  a last line, once complete
 */

/** @type {Constellation[]} */
const SKY = [
  {
    name: 'Lebăda',
    note: 'O lebădă care zboară pe Calea Lactee. Steaua din coadă se numește Deneb.',
    widen: 1.1,
    stars: [[0.6, 0], [0.5, 0.38], [0.44, 0.68], [0.36, 1], [0, 0.18, 1], [1, 0.58, 1]],
    close: null,
  },
  {
    name: 'Lira',
    note: 'Lira e mică, dar are steaua Vega, una dintre cele mai strălucitoare de pe cerul verii.',
    widen: 0.9,
    stars: [[0.1, 0], [0.3, 0.38], [0.9, 0.45], [0.75, 1], [0.2, 0.92]],
    close: [4, 1],
  },
  {
    name: 'Ursa Mare',
    note: 'Ursa Mare arată ca un car cu oiște. Cele două stele din spatele carului arată spre Steaua Polară, spre nord.',
    widen: 1.9,
    stars: [[0, 0.12], [0.2, 0], [0.37, 0.1], [0.53, 0.28], [0.56, 0.72], [1, 0.8], [0.95, 0.3]],
    close: [6, 3],
  },
];

export class ConstellationsMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: SKY.length, ahead: 200, minSpacing: 1800, closeUp: null });
    this.icon = '⭐';
    this.endDelay = 2.2;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.sky = SKY[spot.index % SKY.length];
    spot.data.joined = 0;
    spot.data.wobble = spot.data.sky.stars.map(() => 0);
    spot.data.shine = -1;
    return spot;
  }

  /**
   * Where a constellation is drawn: as big as the sky allows, from below
   * the HUD down to above Bubu's head, in the middle of the screen.
   * @param {Constellation} sky
   */
  box(sky) {
    const k = this.ui;
    const { left, right } = this.visibleX();
    const top = this.skyTop() + 70 * k;
    const bottom = this.groundY(this.ctx.world.anchorX) - 150 - 20 * k;
    const size = Math.max(160, Math.min(bottom - top, 560));
    const width = Math.min(size * sky.widen, (right - left) * 0.8);
    return { x: (left + right) / 2 - width / 2, y: bottom - size, w: width, h: size };
  }

  /** A star on screen. @param {Constellation} sky @param {number} i */
  starAt(sky, i) {
    const b = this.box(sky);
    const [u, v] = sky.stars[i];
    return { x: b.x + u * b.w, y: b.y + v * b.h };
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   */
  tapSpot(spot, p) {
    const d = spot.data;
    if (d.shine >= 0) return false;
    const reach = 60 * Math.max(1, this.ui * 0.8);
    let best = -1;
    let bestDist = reach;
    d.sky.stars.forEach((_, i) => {
      const q = this.starAt(d.sky, i);
      const dist = Math.hypot(q.x - p.x, q.y - p.y);
      if (dist < bestDist) {
        best = i;
        bestDist = dist;
      }
    });
    if (best < 0) return false;
    if (best === d.joined) {
      d.joined += 1;
      const q = this.starAt(d.sky, best);
      this.particles.burst(q.x, q.y, ['#ffd54f', '#ffffff'], 8, 140);
      this.sound('collect', q.x);
      if (d.joined === d.sky.stars.length) {
        d.shine = 0;
        this.sound('sparkle', q.x);
        if (spot.index < this.spots.length - 1) this.ctx.hud.announce(d.sky.name, d.sky.note, 'Stelele', 4);
      }
    } else if (best > d.joined) {
      this.mistakes += 1;
      this.oops();
      d.wobble[best] = 0.4;
    }
    return true;
  }

  /** @param {number} dt */
  tick(dt) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const d = s.data;
    d.wobble = d.wobble.map(w => Math.max(0, w - dt));
    if (d.shine >= 0) {
      d.shine += dt;
      if (d.shine > 1.8) this.done(s, false);
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai unit stelele fără nicio greșeală!' : 'Ai găsit Lebăda, Lira și Ursa Mare pe cer!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    // the constellation being drawn, or the one just finished
    const s = this.current ?? this.spots[this.spots.length - 1];
    if (!s || s.state === 'coming') return;
    const d = s.data;
    const sky = d.sky;
    const k = this.ui;
    const b = this.box(sky);
    const done = s.state === 'done';
    const fade = done ? Math.max(0, 1 - s.t / 0.6) : 1;
    if (fade <= 0) return;
    c.save();
    c.globalAlpha = fade;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    glow(c, cx, cy, Math.max(b.w, b.h) * 0.8, 'rgba(12,20,60,0.55)', 'rgba(12,20,60,0)');
    const shine = d.shine >= 0 ? Math.min(1, d.shine / 0.6) : 0;
    // the lines joined so far
    c.strokeStyle = `rgba(255,214,90,${0.8 + 0.2 * shine})`;
    c.lineWidth = (4 + 3 * shine) * k;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    for (let i = 1; i < d.joined; i++) {
      const from = this.starAt(sky, sky.stars[i][2] ?? i - 1);
      const to = this.starAt(sky, i);
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
    }
    if (shine && sky.close) {
      const a = this.starAt(sky, sky.close[0]);
      const z = this.starAt(sky, sky.close[1]);
      c.moveTo(a.x, a.y);
      c.lineTo(z.x, z.y);
    }
    c.stroke();
    if (shine) glow(c, cx, cy, b.h * 0.7, `rgba(255,230,140,${0.3 * shine})`, 'rgba(255,230,140,0)');
    // the stars, with their numbers
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    sky.stars.forEach((_, i) => {
      const q = this.starAt(sky, i);
      const joined = i < d.joined;
      const next = i === d.joined && d.shine < 0;
      const wob = Math.sin(d.wobble[i] * 40) * d.wobble[i] * 14 * k;
      const pulse = next ? 1 + 0.18 * Math.sin(this.time * 6) : 1;
      if (next) glow(c, q.x, q.y, 40 * k, 'rgba(255,240,170,0.6)', 'rgba(255,240,170,0)');
      c.fillStyle = joined ? '#ffd23f' : '#ffffff';
      fillStar(c, q.x + wob, q.y, 16 * pulse * k, 7 * pulse * k);
      if (joined) return;
      c.fillStyle = next ? '#ffe082' : 'rgba(255,255,255,0.85)';
      c.font = `800 ${Math.round((next ? 26 : 22) * k)}px "Baloo 2", system-ui, sans-serif`;
      c.fillText(String(i + 1), q.x + wob, q.y - 30 * k);
    });
    // its name, on a label above it
    c.font = `800 ${Math.round(24 * k)}px "Baloo 2", system-ui, sans-serif`;
    const w = c.measureText(sky.name).width + 36 * k;
    const ly = b.y - 64 * k;
    fillRoundRect(c, cx - w / 2, ly, w, 42 * k, 21 * k, shine ? 'rgba(255,214,90,0.95)' : 'rgba(10,20,60,0.75)');
    c.fillStyle = shine ? '#3a2a00' : '#ffffff';
    c.fillText(sky.name, cx, ly + 22 * k);
    c.restore();
  }
}
