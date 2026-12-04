/**
 * @file Travel mission "Cablurile" (the balconies → the portal): the steep
 * way down to the cave goes over rock and steps, with a steel cable fixed
 * along it. At every anchor (a ring bolted into the rock) the hiker stops,
 * and the child clips the carabiner of the backpack's strap onto the cable
 * there before going on: click, and the cable to the next anchor turns
 * safe (green).
 *
 * A calm, simple mission between two thinking ones: one touch per anchor,
 * nothing to get wrong, the hiker never goes on unclipped.
 *
 * Configuration (besides id/title/text): anchors, fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { LIMESTONE } from '../world/biomes/summer.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** How high the cable runs above the trail. */
const CABLE_UP = 150;

export class CablesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {anchors: number}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: config.anchors ?? 4, ahead: 240, minSpacing: 1300, closeUp: { left: -330, right: 200, top: -330, bottom: 120 } });
    this.icon = '🔗';
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   * @param {number} y
   */
  tapSpot(spot, p, x, y) {
    const r = 70 * Math.max(1, this.ui * 0.8);
    if (Math.hypot(p.x - x, p.y - (y - CABLE_UP)) > r) return false;
    this.done(spot, false);
    this.sound('tock', x);
    this.later(() => this.sound('collect', x), 120);
    return true;
  }

  result() {
    return { stars: 3, text: `Ai prins carabiniera la toate cele ${this.spots.length} ancore. Am coborât în siguranță!` };
  }

  /**
   * The cable and the rocks of the anchors, behind the hiker.
   * @param {CanvasRenderingContext2D} c
   */
  drawBehind(c) {
    // the cable first, from each anchor to the next (and on, beyond the last)
    const xs = this.spots.map(s => this.screenX(s.at));
    for (let i = 0; i < xs.length; i++) {
      const x0 = xs[i];
      const x1 = i + 1 < xs.length ? xs[i + 1] : x0 + 260;
      const stage = this.ctx.stage;
      if (x1 < stage.viewLeft - 50 || x0 > stage.viewRight + 50) continue;
      const safe = this.spots[i].state === 'done';
      c.strokeStyle = safe ? '#3fae5a' : '#8a929c';
      c.lineWidth = safe ? 6 : 5;
      c.beginPath();
      for (let k = 0; k <= 12; k++) {
        const x = x0 + ((x1 - x0) * k) / 12;
        const sag = Math.sin((Math.PI * k) / 12) * 26;
        const y = this.groundY(x) - CABLE_UP + sag;
        if (k === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    super.drawBehind(c);
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    // the rock the anchor is bolted to, by the trail: its foot follows the
    // slope, so that it stands on the ground on both sides
    const face = c.createLinearGradient(x - 60, y - CABLE_UP - 60, x + 66, y);
    face.addColorStop(0, LIMESTONE.light);
    face.addColorStop(0.45, LIMESTONE.mid);
    face.addColorStop(1, '#9c9482');
    c.fillStyle = face;
    c.beginPath();
    c.moveTo(x - 60, this.groundY(x - 60) + 4);
    c.lineTo(x - 48, y - CABLE_UP - 40);
    c.lineTo(x + 10, y - CABLE_UP - 62);
    c.lineTo(x + 58, y - CABLE_UP - 20);
    c.lineTo(x + 66, this.groundY(x + 66) + 4);
    c.closePath();
    c.fill();
    c.fillStyle = LIMESTONE.light;
    c.beginPath();
    c.moveTo(x - 48, y - CABLE_UP - 40);
    c.lineTo(x + 10, y - CABLE_UP - 62);
    c.lineTo(x + 20, y - CABLE_UP + 10);
    c.lineTo(x - 40, y - 40);
    c.closePath();
    // (save/restore, not *= then /=: in Firefox the division can come out a
    // hair above 1, which the canvas ignores, and all that follows, the
    // hiker too, would be drawn half transparent)
    c.save();
    c.globalAlpha *= 0.55;
    c.fill();
    c.restore();
    // the karst: rain grooves, cracks, a dark streak, lichen and a tuft on a ledge
    c.strokeStyle = 'rgba(90,80,65,0.35)';
    c.lineWidth = 2;
    c.beginPath();
    for (const gx of [-36, -20, 30, 44]) {
      c.moveTo(x + gx, y - CABLE_UP - 30);
      c.quadraticCurveTo(x + gx + 4, y - CABLE_UP + 40, x + gx - 2, y - 20);
    }
    c.stroke();
    c.fillStyle = 'rgba(70,70,70,0.18)';
    c.fillRect(x + 22, y - CABLE_UP - 10, 10, CABLE_UP - 10);
    c.fillStyle = 'rgba(210,190,80,0.75)';
    fillCircle(c, x - 30, y - 60, 7);
    fillCircle(c, x + 40, y - CABLE_UP - 18, 5);
    c.fillStyle = 'rgba(230,140,60,0.7)';
    fillCircle(c, x - 18, y - CABLE_UP - 30, 4);
    c.strokeStyle = '#5a9a3c';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    for (const dx of [-6, 0, 6]) {
      c.moveTo(x + 46, y - 30);
      c.lineTo(x + 46 + dx * 1.6, y - 50);
    }
    c.stroke();
    // the bolt and its ring
    const ay = y - CABLE_UP;
    fillRoundRect(c, x - 14, ay - 14, 28, 28, 6, '#5f6770');
    c.fillStyle = '#8a929b';
    fillCircle(c, x - 8, ay - 8, 3);
    fillCircle(c, x + 8, ay + 8, 3);
    c.strokeStyle = '#c3c9cf';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(x, ay, 12, 0, Math.PI * 2);
    c.stroke();
    if (spot.state === 'done') {
      // the orange carabiner clipped on
      c.strokeStyle = '#f57c00';
      c.lineWidth = 7;
      c.beginPath();
      c.ellipse(x + 10, ay + 26, 12, 22, 0.2, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#ffcc80';
      fillCircle(c, x + 18, ay + 10, 4);
    } else if (spot.state === 'here') {
      // the ring glows: touch it
      c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, ay, 30, 0, Math.PI * 2);
      c.stroke();
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at);
    this.note(c, x, this.groundY(x) - CABLE_UP - 70, 'Prinde carabiniera!');
  }
}
