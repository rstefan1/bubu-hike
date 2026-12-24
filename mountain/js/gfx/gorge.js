/**
 * @file The Nera Gorge behind the stop missions of the autumn hike: slopes
 * full of beeches in autumn colours (or under snow) and walls of white
 * limestone, lit from the left. All from the parameters, so the drawing
 * never flickers.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { fillProfile } from './scenery.js';

/** The crowns: their body, their lit side, their shade. */
const AUTUMN = [['#c8742a', '#e59a4a', '#9a5219'], ['#d9a531', '#f2ca62', '#ab7c1b'], ['#b4532a', '#d5794a', '#85381a'], ['#8f9a3a', '#b4be5c', '#6a7427'], ['#e0b23c', '#f6d670', '#b48722']];
const WINTER = [['#cfdae6', '#f6f9fc', '#a9b9ca'], ['#dde6ef', '#ffffff', '#b7c5d4'], ['#c2cfdd', '#eef3f8', '#9db0c3']];

/**
 * A wooded slope: rows of round crowns from its edge down.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {(x: number) => number} edge  the height of its top edge
 * @param {{rows?: number, size?: number, snow?: boolean, bottom?: number}} [o]
 */
export function drawAutumnSlope(c, L, R, edge, o = {}) {
  const size = o.size ?? 20;
  const tones = o.snow ? WINTER : AUTUMN;
  fillProfile(c, L, R, x => edge(x) + size * 0.6, o.snow ? '#a9b9ca' : '#7d5a2a', o.bottom);
  for (let row = 0; row < (o.rows ?? 4); row++) {
    const s = size * (1 + row * 0.12);
    // (from fixed places, so a scene that slides keeps its trees)
    for (let i = Math.floor(L / (s * 1.35)) - 1; i * s * 1.35 < R + s; i++) {
      const k = Math.abs((i * 73 + row * 31) % 97);
      const x = i * s * 1.35 + (k % 11) - 5 + (row % 2) * s * 0.6;
      const y = edge(x) + row * s * 1.05 + (k % 7) - 2;
      const r = s * (0.82 + (k % 5) * 0.09);
      const [body, light, shade] = tones[k % tones.length];
      c.fillStyle = shade;
      fillCircle(c, x + r * 0.25, y + r * 0.3, r);
      c.fillStyle = body;
      fillCircle(c, x, y, r);
      fillCircle(c, x + r * 0.7, y + r * 0.35, r * 0.6);
      c.fillStyle = light;
      fillCircle(c, x - r * 0.32, y - r * 0.32, r * 0.42);
    }
  }
}

/**
 * A wall of white limestone: tall ribs, lit on their left, in shade on
 * their right, with ledges and cracks.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {(x: number) => number} edge  the height of its top edge
 * @param {number} bottom
 */
export function drawLimestoneWall(c, L, R, edge, bottom) {
  const step = 74;
  const first = Math.floor(L / step) - 1;
  const at = (/** @type {number} */ i) => i * step + (Math.abs(i * 37) % 30) - 15;
  const g = c.createLinearGradient(0, edge((L + R) / 2), 0, bottom);
  g.addColorStop(0, '#efe9dc');
  g.addColorStop(1, '#c3b9a2');
  c.save();
  c.beginPath();
  c.moveTo(L, bottom);
  for (let x = L; x <= R; x += 10) c.lineTo(x, edge(x));
  c.lineTo(R, bottom);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.clip();
  for (let i = first; at(i) < R; i++) {
    const x0 = at(i);
    const x1 = at(i + 1);
    const top = Math.min(edge(x0), edge(x1)) - 10;
    c.fillStyle = 'rgba(96,86,68,0.26)';
    c.beginPath();
    c.moveTo(x0 + (x1 - x0) * 0.62, top);
    c.lineTo(x1, top);
    c.lineTo(x1 + 8, bottom);
    c.lineTo(x0 + (x1 - x0) * 0.44, bottom);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,253,244,0.5)';
    c.beginPath();
    c.moveTo(x0 + 3, top);
    c.lineTo(x0 + (x1 - x0) * 0.3, top);
    c.lineTo(x0 + (x1 - x0) * 0.2, bottom);
    c.lineTo(x0 + 8, bottom);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(92,80,60,0.35)';
    c.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) {
      const y = top + 46 + k * 52 + (Math.abs(i * 23 + k * 41) % 30);
      c.beginPath();
      c.moveTo(x0 + 6, y);
      c.lineTo(x0 + (x1 - x0) * 0.4, y + 5);
      c.lineTo(x1 - 6, y - 3);
      c.stroke();
    }
  }
  c.restore();
}
