/**
 * @file Travel mission "Afinele" (Cabana Padiș → Poiana Ponor): low
 * blueberry bushes grow by the trail, in pairs. In every pair one bush has
 * ripe berries (dark blue) and the other only green ones, not ripe yet.
 * The hiker stops by each pair; the child touches the bush with the ripe
 * berries and they go into the cup. A green bush is a gentle mistake
 * ("not ripe yet"). Four pairs fill the cup.
 *
 * Configuration (besides id/title/text): pairs, fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** How far the two bushes of a pair stand from the middle (stage units). */
const SPREAD = 110;
/** Where the bushes stand: on the meadow just in front of the trail. */
const BELOW = 62;

export class BlueberriesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {pairs: number}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: config.pairs ?? 4, ahead: 330, early: true });
    this.icon = '🧺';
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the ripe bush is on the left or on the right, by chance every time, but never the same way three times
    /** @type {number[]} */
    const last2 = (this.ripes ??= []).slice(-2);
    spot.data.ripe = last2.length === 2 && last2[0] === last2[1] ? 1 - last2[0] : Math.round(Math.random());
    this.ripes.push(spot.data.ripe);
    spot.data.wrong = -1;
    spot.data.wrongT = 0;
    spot.data.seed = spot.index * 7 + 3;
    return spot;
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   * @param {number} y
   */
  tapSpot(spot, p, x, y) {
    const k = this.ui;
    for (const side of [0, 1]) {
      const bx = x + (side ? SPREAD : -SPREAD);
      const by = y + BELOW;
      if (Math.abs(p.x - bx) > 85 * Math.max(1, k * 0.8) || p.y < by - 110 * Math.max(1, k * 0.8) || p.y > by + 30) continue;
      if (side === spot.data.ripe) {
        spot.data.picked = true;
        this.done(spot);
        this.ctx.world.train.react('joy');
      } else {
        this.mistakes += 1;
        spot.data.wrong = side;
        spot.data.wrongT = 0;
        this.oops();
        this.ctx.hud.announce('Încă sunt verzi', 'Afinele verzi nu sunt coapte. Caută tufa cu boabe albastre-închis.', 'Afinele', 4);
      }
      return true;
    }
    return false;
  }

  /** @param {number} dt */
  tick(dt) {
    for (const s of this.spots) s.data.wrongT += dt;
  }

  result() {
    const n = this.spots.length;
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? `Ai cules numai afine coapte, din toate cele ${n} tufe!` : 'Cana e plină de afine. Poftă bună!',
    };
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpot(c, spot, x, y) {
    for (const side of [0, 1]) {
      const ripe = side === spot.data.ripe;
      const shake = spot.data.wrong === side && spot.data.wrongT < 0.5 ? Math.sin(spot.data.wrongT * 40) * 5 : 0;
      drawBlueberryBush(c, x + (side ? SPREAD : -SPREAD) + shake, y + BELOW, ripe ? (spot.data.picked ? 'picked' : 'ripe') : 'green', spot.data.seed + side);
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at);
    this.note(c, x, this.groundY(x) + BELOW - 120, 'Unde sunt afinele coapte?');
  }
}

/**
 * A low blueberry bush (they grow knee-high), with its berries.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y     its foot
 * @param {'ripe' | 'green' | 'picked'} state
 * @param {number} seed
 */
export function drawBlueberryBush(c, x, y, state, seed) {
  // the twigs
  c.strokeStyle = '#6b5a2e';
  c.lineWidth = 3;
  c.beginPath();
  for (let i = -2; i <= 2; i++) {
    c.moveTo(x + i * 6, y);
    c.lineTo(x + i * 22, y - 50 - Math.abs(i) * -6);
  }
  c.stroke();
  // the leaves: small ovals in two greens
  const greens = ['#3f8f3a', '#56a84a', '#2f7a33'];
  for (let i = 0; i < 26; i++) {
    const a = (i * 2.4 + seed) % 6.28;
    const r = 24 + ((i * 13 + seed * 5) % 36);
    const lx = x + Math.cos(a) * r * 1.3;
    const ly = y - 42 + Math.sin(a) * r * 0.55;
    c.fillStyle = greens[i % 3];
    c.beginPath();
    c.ellipse(lx, ly, 10, 6, a, 0, Math.PI * 2);
    c.fill();
  }
  if (state === 'picked') return;
  // the berries
  for (let i = 0; i < 11; i++) {
    const a = (i * 1.9 + seed * 0.7) % 6.28;
    const r = 14 + ((i * 17 + seed * 3) % 34);
    const bx = x + Math.cos(a) * r * 1.25;
    const by = y - 36 + Math.sin(a) * r * 0.5;
    c.fillStyle = state === 'ripe' ? '#2c3a78' : '#a7c96a';
    fillCircle(c, bx, by, 6.5);
    c.fillStyle = state === 'ripe' ? 'rgba(170,190,255,0.55)' : 'rgba(255,255,255,0.5)';
    fillCircle(c, bx - 2, by - 2, 2);
  }
}
