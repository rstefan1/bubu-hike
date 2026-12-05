/**
 * @file The painted winter landscape behind the scenes of the winter hike's
 * missions, so that they look alive and belong to the same white day: a
 * cold blue sky, the low January sun, clouds drifting, the white crests of
 * the Bucegi with blue shadows, spruces under snow, the snowfield with its
 * drifts and sparkles, and a light snowfall.
 *
 * Everything is drawn in a scene's own design units (see scenery.js): `L`..`R`
 * is the width to cover, `horizon` is where the snow of the foreground starts.
 */

import { drawFir } from '../../../shared/js/gfx/shapes.js';
import { drawCrest, drawDriftingClouds, drawHaze, drawSky, drawSun } from './scenery.js';

/** The blue shadow of snow, and its light. */
export const SNOW_SHADE = '#d3deee';
export const SNOW_LIGHT = '#f7faff';

/**
 * The winter landscape: sky, sun, clouds, two rows of white crests, a band
 * of snowy spruces (unless `forest` is false) and the snowfield.
 * @param {CanvasRenderingContext2D} c
 * @param {{L: number, R: number, top: number, horizon: number, t: number,
 *   sun?: [number, number] | null, forest?: boolean, clouds?: number, bottom?: number}} o
 */
export function drawWinterLandscape(c, o) {
  const { L, R, top, horizon, t } = o;
  drawSky(c, L, R, top, horizon, 'day');
  if (o.sun !== null) drawSun(c, o.sun?.[0] ?? L + 240, o.sun?.[1] ?? top + 110, 34, '#fff8dc');
  if ((o.clouds ?? 3) > 0) drawDriftingClouds(c, L, R, top, t, { count: o.clouds ?? 3 });
  drawCrest(c, L, R, horizon - 60, 250, { seed: 5, lit: '#eef3fa', shade: '#b9c8dc', snow: false, step: 230 });
  drawHaze(c, L, R, horizon - 220, horizon - 50, '232,240,250');
  drawCrest(c, L, R, horizon - 10, 150, { seed: 9, lit: '#f4f7fc', shade: '#c9d6e7', snow: false, step: 180 });
  if (o.forest ?? true) drawSnowyForestBand(c, L, R, horizon + 4, 70);
  drawSnowfield(c, L, R, horizon, o.bottom ?? horizon + 2000);
}

/**
 * A band of small spruces under snow standing on a line.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} y
 * @param {number} h
 */
export function drawSnowyForestBand(c, L, R, y, h) {
  for (let x = L - 20, i = 0; x < R + 20; x += h * 0.32, i++) {
    const k = 0.75 + 0.35 * Math.abs(Math.sin(i * 1.7));
    drawFir(c, x, y + (i % 3) * 3, h * k, { color: i % 2 ? '#2d5a48' : '#355f4e', shade: '#244a3b', snowy: true, snow: SNOW_LIGHT });
  }
}

/**
 * The snowfield from `horizon` down: white, with soft blue waves of shadow.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} horizon
 * @param {number} bottom
 */
export function drawSnowfield(c, L, R, horizon, bottom) {
  c.fillStyle = '#eef3fa';
  c.fillRect(L, horizon, R - L, bottom - horizon);
  c.fillStyle = 'rgba(190,206,228,0.45)';
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const x = L + ((R - L) * ((i * 0.37) % 1));
    const y = horizon + 40 + ((i * 53) % 260);
    const rx = 120 + ((i * 41) % 140);
    c.moveTo(x + rx, y);
    c.ellipse(x, y, rx, 10 + (i % 3) * 4, 0, 0, Math.PI);
  }
  c.fill();
}

/**
 * A light snowfall over a box (flakes falling, swaying; cheap: one path).
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} top
 * @param {number} bottom
 * @param {number} t
 * @param {number} [n=40]
 */
export function drawSceneSnowfall(c, L, R, top, bottom, t, n = 40) {
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const r = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const rr = Math.abs(r);
    const period = 8 + rr * 6;
    const f = ((t + rr * 40) % period) / period;
    const x = L + (R - L) * ((i * 0.618) % 1) + 22 * Math.sin(f * 12 + i);
    const y = top + f * (bottom - top);
    const s = 2.5 + rr * 3;
    c.moveTo(x + s, y);
    c.arc(x, y, s, 0, Math.PI * 2);
  }
  c.fill();
}

/**
 * A little cloud of breath in the cold, in front of a mouth at x, y,
 * growing and fading every few seconds.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} s   size
 * @param {number} t
 * @param {1 | -1} [dir=1]
 */
export function drawBreath(c, x, y, s, t, dir = 1) {
  const f = (t % 3) / 3;
  if (f > 0.6) return;
  const k = f / 0.6;
  c.fillStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
  c.beginPath();
  for (let i = 0; i < 3; i++) {
    const r = s * (0.3 + k * 0.5) * (1 - i * 0.2);
    const bx = x + dir * s * (0.3 + k * 1.1 + i * 0.3);
    const by = y - s * (k * 0.4 + i * 0.12);
    c.moveTo(bx + r, by);
    c.arc(bx, by, r, 0, Math.PI * 2);
  }
  c.fill();
}
