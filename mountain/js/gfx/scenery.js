/**
 * @file The painted landscape behind the missions' scenes, so that every
 * plate of the hikes looks alive and natural, not like a flat drawing: a
 * sky that fades towards the horizon, the sun (or the moon) with its glow,
 * clouds drifting slowly, rows of mountains paler and bluer the farther
 * they are (with snow and rock on the high ones), spruce forests, meadows
 * full of flowers and tufts of grass swaying in the wind, lakes that
 * sparkle, birds and butterflies.
 *
 * Everything is drawn in a scene's own design units: `L`..`R` is the width
 * to cover (wider than the scene, for wide screens), `horizon` is where the
 * ground starts. The pieces can also be used one by one.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { drawFlowerClump, drawSpruce, toneOf } from '../world/biomes/summer.js';

const TAU = Math.PI * 2;

/** The skies: top, middle, by the horizon. */
export const SKIES = Object.freeze({
  day: ['#3f97e0', '#86c3f0', '#e4f3fb'],
  morning: ['#5aa7e6', '#a9d6f3', '#fbeccc'],
  dusk: ['#3c3f86', '#c86f8e', '#ffc27a'],
  night: ['#0b1433', '#1d2b5c', '#3a4a7c'],
  storm: ['#3d4656', '#66717f', '#9aa3ab'],
  fog: ['#b7c4cc', '#d3dce0', '#e9eef0'],
  cave: ['#1d1510', '#2e2219', '#4a3626'],
});

/**
 * The sky, from the top of the screen down to below the horizon.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} top
 * @param {number} horizon
 * @param {keyof typeof SKIES} [mood]
 */
export function drawSky(c, L, R, top, horizon, mood = 'day') {
  const [a, b, d] = SKIES[mood];
  const g = c.createLinearGradient(0, top, 0, horizon);
  g.addColorStop(0, a);
  g.addColorStop(0.55, b);
  g.addColorStop(1, d);
  c.fillStyle = g;
  c.fillRect(L, top - 10, R - L, horizon - top + 400);
}

/**
 * The sun and its wide soft glow.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} [r]
 * @param {string} [colour]
 */
export function drawSun(c, x, y, r = 36, colour = '#fff4c4') {
  const g = c.createRadialGradient(x, y, r * 0.3, x, y, r * 5);
  g.addColorStop(0, 'rgba(255,248,214,0.95)');
  g.addColorStop(0.2, 'rgba(255,240,180,0.5)');
  g.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = g;
  c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  c.fillStyle = colour;
  fillCircle(c, x, y, r);
}

/**
 * The moon, with its halo and a few darker seas, and the stars round it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} top
 * @param {number} horizon
 * @param {number} mx
 * @param {number} my
 * @param {number} t
 */
export function drawNightSky(c, L, R, top, horizon, mx, my, t) {
  for (let i = 0; i < 140; i++) {
    const x = L + ((i * 397.7) % (R - L));
    const y = top + ((i * 211.3) % Math.max(1, horizon - top - 60));
    const tw = 0.5 + 0.5 * Math.sin(t * (1.3 + (i % 5) * 0.4) + i);
    c.fillStyle = `rgba(255,255,240,${0.35 + 0.6 * tw * ((i % 3) / 2 + 0.3)})`;
    fillCircle(c, x, y, i % 9 === 0 ? 2.4 : 1.4);
  }
  const g = c.createRadialGradient(mx, my, 20, mx, my, 160);
  g.addColorStop(0, 'rgba(255,250,220,0.45)');
  g.addColorStop(1, 'rgba(255,250,220,0)');
  c.fillStyle = g;
  c.fillRect(mx - 160, my - 160, 320, 320);
  c.fillStyle = '#fbf6dc';
  fillCircle(c, mx, my, 32);
  c.fillStyle = 'rgba(190,180,150,0.45)';
  fillCircle(c, mx - 10, my - 6, 7);
  fillCircle(c, mx + 9, my + 8, 5);
  fillCircle(c, mx + 4, my - 14, 4);
}

/**
 * A soft cloud: puffs lit on top, a little shade beneath.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} s
 * @param {string} [tone]  the lit colour
 */
export function drawSoftCloud(c, x, y, s, tone = '#ffffff') {
  const puffs = [[-70, 10, 36], [-28, -12, 48], [26, -6, 44], [72, 10, 32], [0, 16, 40]];
  c.fillStyle = 'rgba(120,140,170,0.25)';
  for (const [dx, dy, r] of puffs) {
    c.beginPath();
    c.arc(x + dx * s, y + (dy + 7) * s, r * s, 0, TAU);
    c.fill();
  }
  c.fillStyle = tone;
  for (const [dx, dy, r] of puffs) {
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
    c.fill();
  }
}

/**
 * Clouds drifting slowly to the right across the sky.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} top
 * @param {number} t
 * @param {{count?: number, band?: number, tone?: string, size?: number}} [o]
 */
export function drawDriftingClouds(c, L, R, top, t, o = {}) {
  const n = o.count ?? 6;
  const span = R - L + 600;
  for (let i = 0; i < n; i++) {
    const x = L - 300 + ((i * (span / n) + 97 * i + t * (7 + i * 2)) % span);
    const y = top + 40 + ((i * 53) % (o.band ?? 110));
    drawSoftCloud(c, x, y, (o.size ?? 1) * (0.5 + ((i * 37) % 35) / 100), o.tone);
  }
}

/**
 * A line of hills or mountains across the width, filled down below.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {(x: number) => number} yAt
 * @param {string | CanvasGradient} fill
 * @param {number} [bottom]
 */
export function fillProfile(c, L, R, yAt, fill, bottom = 4000) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(L, bottom);
  for (let x = L; x <= R; x += 10) c.lineTo(x, yAt(x));
  c.lineTo(R, bottom);
  c.closePath();
  c.fill();
}

/**
 * A gentle line of waves.
 * @param {number} base
 * @param {number[][]} waves  [height, length, phase]
 */
export const waves = (base, waves) => (/** @type {number} */ x) => {
  let y = base;
  for (const [a, len, ph] of waves) y += a * Math.sin(x / len + ph);
  return y;
};

/**
 * A rocky crest: sharp peaks (from a seed), each with its lit face, its
 * shaded face and, if high, snow on top.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} base     the foot of the crest
 * @param {number} height   how high its peaks rise above the foot
 * @param {{seed?: number, lit?: string, shade?: string, snow?: boolean, step?: number}} [o]
 */
export function drawCrest(c, L, R, base, height, o = {}) {
  const seed = o.seed ?? 1;
  const step = o.step ?? 170;
  /** @type {number[][]} */
  const pts = [];
  for (let x = L - step, i = 0; x <= R + step; x += step, i++) {
    const r = frac(Math.sin((i + seed * 13) * 12.9898) * 43758.5453);
    pts.push([x + (r - 0.5) * step * 0.5, base - height * (0.35 + 0.65 * r)]);
  }
  /** The saddle between two peaks. @param {number} k */
  const saddle = k => {
    const [x0, y0] = pts[k];
    const [x1, y1] = pts[k + 1];
    return [(x0 + x1) / 2, Math.max(y0, y1) + (base - Math.max(y0, y1)) * 0.35];
  };
  const outline = () => {
    c.beginPath();
    c.moveTo(pts[0][0], base + 2000);
    for (let k = 0; k < pts.length - 1; k++) {
      c.lineTo(pts[k][0], pts[k][1]);
      const [sx, sy] = saddle(k);
      c.lineTo(sx, sy);
    }
    c.lineTo(pts[pts.length - 1][0], base + 2000);
    c.closePath();
  };
  // the whole crest in its shaded colour
  c.fillStyle = o.shade ?? '#8d9fb6';
  outline();
  c.fill();
  // the lit face of every peak (the sun from the left): from its top down
  // its ridge to the foot, and across to the saddle on its left
  c.save();
  outline();
  c.clip();
  c.fillStyle = o.lit ?? '#b8c6d6';
  for (let k = 1; k < pts.length - 1; k++) {
    const [x0, y0] = pts[k];
    const [sx, sy] = saddle(k - 1);
    const r = frac(Math.sin((k + seed * 7) * 78.233) * 12345.678);
    // (its two edges go on down past the foot, as they slope, so no level
    // edge shows where the crest comes out under a nearer layer)
    const deep = base + 1200;
    const ex = x0 + step * (0.05 + r * 0.2);
    const lx = sx - step * 0.1;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(sx, sy);
    c.lineTo(sx + (lx - sx) * (deep - sy) / Math.max(1, base + 10 - sy), deep);
    c.lineTo(x0 + (ex - x0) * (deep - y0) / Math.max(1, base + 10 - y0), deep);
    c.closePath();
    c.fill();
    // a gully down the lit face
    c.strokeStyle = 'rgba(60,70,90,0.18)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x0 - (x0 - sx) * 0.3, y0 + (sy - y0) * 0.4);
    c.lineTo(x0 - (x0 - sx) * 0.2, base - (base - y0) * 0.2);
    c.stroke();
  }
  c.restore();
  if (o.snow) {
    c.fillStyle = '#f7fbff';
    for (const [x, y] of pts) {
      if (base - y < height * 0.62) continue;
      const s = (base - y) * 0.2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + s * 0.9, y + s);
      c.lineTo(x + s * 0.35, y + s * 0.8);
      c.lineTo(x, y + s * 1.15);
      c.lineTo(x - s * 0.4, y + s * 0.75);
      c.lineTo(x - s * 0.85, y + s * 0.95);
      c.closePath();
      c.fill();
    }
  }
}

/**
 * A haze over what is far: the air between, lighter by the horizon.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} from
 * @param {number} to
 * @param {string} [rgb]
 */
export function drawHaze(c, L, R, from, to, rgb = '230,242,250') {
  const g = c.createLinearGradient(0, from, 0, to);
  g.addColorStop(0, `rgba(${rgb},0)`);
  g.addColorStop(1, `rgba(${rgb},0.55)`);
  c.fillStyle = g;
  c.fillRect(L, from, R - L, to - from);
  // below, the haze goes on evenly (what is drawn next, nearer, covers it):
  // no edge shows where the far layer comes out under a nearer one
  c.fillStyle = `rgba(${rgb},0.55)`;
  c.fillRect(L, to, R - L, 1500);
}

/**
 * A forest of spruces standing along a line, of many heights, the far ones
 * paler; with a dark band under them so no sky shows between the trunks.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {(x: number) => number} footAt
 * @param {{h?: number, gap?: number, depth?: 'far' | 'mid' | 'near', band?: string}} [o]
 */
export function drawForest(c, L, R, footAt, o = {}) {
  const h = o.h ?? 90;
  const gap = o.gap ?? h * 0.36;
  const depth = o.depth ?? 'mid';
  fillProfile(c, L, R, x => footAt(x) - h * 0.25, o.band ?? (depth === 'far' ? '#4f8a5e' : '#2f6339'));
  let i = 0;
  for (let x = L - gap; x < R + gap; x += gap, i++) {
    const jx = x + ((i * 37) % 11) - 5;
    const hh = h * (0.7 + ((i * 53) % 40) / 100);
    drawSpruce(c, jx, footAt(jx) + 4, hh, depth === 'far' ? 'far' : i % 3 ? 'mid' : 'near');
  }
}

/**
 * The ground of a meadow: a gradient from the far edge (paler) to the
 * front, with long soft bands of light across it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {(x: number) => number} edgeAt
 * @param {{colours?: string[], bottom?: number}} [o]
 */
export function drawMeadow(c, L, R, edgeAt, o = {}) {
  const [a, b, d] = o.colours ?? ['#a6d36f', '#7cbc4f', '#4f9437'];
  const top = Math.min(edgeAt(L), edgeAt((L + R) / 2), edgeAt(R));
  const bottom = o.bottom ?? top + 600;
  const g = c.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, a);
  g.addColorStop(0.4, b);
  g.addColorStop(1, d);
  fillProfile(c, L, R, edgeAt, g, bottom + 3000);
  c.fillStyle = 'rgba(255,255,230,0.13)';
  for (let i = 0; i < 6; i++) {
    const x = L + ((i * 0.31 + 0.1) % 1) * (R - L);
    const y = top + 40 + ((i * 73) % Math.max(60, bottom - top - 60));
    c.beginPath();
    c.ellipse(x, y, 220 + (i % 3) * 90, 12 + (i % 2) * 6, 0, 0, TAU);
    c.fill();
  }
}

/**
 * Tufts of grass and clumps of flowers scattered over a band of ground,
 * swaying in the wind.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} from  the band's top
 * @param {number} to    the band's bottom
 * @param {number} t
 * @param {{count?: number, flowers?: number, keep?: (x: number, y: number) => boolean}} [o]
 *   flowers: one in how many is a flower clump; keep: leave out the ones it refuses
 */
export function drawMeadowLife(c, L, R, from, to, t, o = {}) {
  const n = o.count ?? 60;
  const every = o.flowers ?? 3;
  for (let i = 0; i < n; i++) {
    const x = L + ((i * 0.618034 * 997) % 1) * (R - L);
    const y = from + ((i * 0.414213 * 991) % 1) * (to - from);
    if (o.keep && !o.keep(x, y)) continue;
    const near = (y - from) / Math.max(1, to - from);
    const sway = Math.sin(t * 1.8 + i) * (1.5 + near * 2);
    if (i % every === 0) drawFlowerClump(c, x + sway, y, 16 + near * 14, toneOf(i));
    else drawTuft(c, x, y, 10 + near * 12, sway);
  }
}

/**
 * A tuft of grass, two greens.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} h
 * @param {number} sway
 */
export function drawTuft(c, x, y, h, sway) {
  c.lineCap = 'round';
  c.lineWidth = Math.max(1.6, h * 0.14);
  for (const [dx, col] of [[-5, '#3f8a30'], [0, '#5aa83f'], [5, '#3f8a30'], [2, '#7cc152']]) {
    c.strokeStyle = col;
    c.beginPath();
    c.moveTo(x + dx, y);
    c.quadraticCurveTo(x + dx, y - h * 0.6, x + dx * 1.8 + sway, y - h);
    c.stroke();
  }
}

/**
 * Birds far away, flapping across the sky.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} y
 * @param {number} t
 * @param {number} [n]
 */
export function drawBirds(c, L, R, y, t, n = 3) {
  c.strokeStyle = '#33414f';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  const span = R - L + 400;
  for (let i = 0; i < n; i++) {
    const bx = L - 200 + ((t * 32 + i * 64) % span);
    const by = y + i * 16 + Math.sin(t + i) * 6;
    const flap = Math.sin(t * 8 + i * 2) * 5;
    c.beginPath();
    c.moveTo(bx - 10, by - flap);
    c.quadraticCurveTo(bx - 5, by - 6, bx, by);
    c.quadraticCurveTo(bx + 5, by - 6, bx + 10, by - flap);
    c.stroke();
  }
}

/**
 * A butterfly fluttering along a slow loop round a point.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} t
 * @param {string} colour
 * @param {number} [roam]  how far it wanders
 */
export function drawButterfly(c, x, y, t, colour, roam = 90) {
  const bx = x + Math.sin(t * 0.7) * roam;
  const by = y + Math.sin(t * 1.9) * roam * 0.28;
  const open = 0.35 + 0.65 * Math.abs(Math.sin(t * 12));
  c.fillStyle = colour;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(bx + side * 6 * open, by - 3, 7 * open, 6, side * 0.4, 0, TAU);
    c.ellipse(bx + side * 4 * open, by + 4, 5 * open, 4, -side * 0.4, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#3a2a1a';
  c.fillRect(bx - 1, by - 6, 2, 12);
}

/**
 * A stone, lit from the upper left, with a shadow on the ground and a
 * little moss.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} w
 * @param {number} h
 * @param {{tone?: 'grey' | 'lime' | 'granite', moss?: boolean}} [o]
 */
export function drawStone(c, x, y, w, h, o = {}) {
  const tone = { grey: ['#b9bfc4', '#8e979e', '#6c757c'], lime: ['#ece7da', '#cdc6b4', '#a59d89'], granite: ['#c2bbb4', '#99918a', '#716a64'] }[o.tone ?? 'grey'];
  c.fillStyle = 'rgba(30,40,20,0.22)';
  c.beginPath();
  c.ellipse(x + w * 0.08, y + 2, w * 0.56, h * 0.16, 0, 0, TAU);
  c.fill();
  const g = c.createLinearGradient(x - w / 2, y - h, x + w / 2, y);
  g.addColorStop(0, tone[0]);
  g.addColorStop(0.55, tone[1]);
  g.addColorStop(1, tone[2]);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.quadraticCurveTo(x - w * 0.52, y - h * 0.7, x - w * 0.18, y - h);
  c.quadraticCurveTo(x + w * 0.2, y - h * 1.06, x + w * 0.42, y - h * 0.62);
  c.quadraticCurveTo(x + w * 0.56, y - h * 0.3, x + w / 2, y);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(60,60,60,0.25)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(x - w * 0.1, y - h * 0.82);
  c.lineTo(x + w * 0.05, y - h * 0.5);
  c.lineTo(x - w * 0.02, y - h * 0.3);
  c.stroke();
  if (o.moss) {
    c.fillStyle = 'rgba(110,160,60,0.75)';
    c.beginPath();
    c.ellipse(x - w * 0.2, y - h * 0.08, w * 0.25, h * 0.1, 0, 0, TAU);
    c.fill();
  }
}

/**
 * A mountain lake: deep blue in the middle, the sky's light at its edge,
 * a rim of pebbles and short sparkles moving on the water.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} rx
 * @param {number} ry
 * @param {number} t
 */
export function drawLake(c, x, y, rx, ry, t) {
  c.fillStyle = '#9a9a86';
  c.beginPath();
  c.ellipse(x, y + ry * 0.12, rx * 1.05, ry * 1.12, 0, 0, TAU);
  c.fill();
  const g = c.createRadialGradient(x, y + ry * 0.2, ry * 0.2, x, y, rx);
  g.addColorStop(0, '#1f5f9e');
  g.addColorStop(0.6, '#3f88c6');
  g.addColorStop(1, '#8cc4e6');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
  drawSparkles(c, x, y, rx * 0.8, ry * 0.7, t);
}

/**
 * Short bright strokes glinting on water, appearing and fading.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} rx
 * @param {number} ry
 * @param {number} t
 * @param {number} [n]
 */
export function drawSparkles(c, x, y, rx, ry, t, n = 14) {
  c.lineCap = 'round';
  c.lineWidth = 2.2;
  for (let i = 0; i < n; i++) {
    const a = frac(i * 0.618034) * TAU;
    const d = Math.sqrt(frac(i * 0.414213));
    const sx = x + Math.cos(a) * rx * d + Math.sin(t * 0.6 + i) * 6;
    const sy = y + Math.sin(a) * ry * d;
    const on = Math.max(0, Math.sin(t * 2.2 + i * 1.7));
    c.strokeStyle = `rgba(255,255,255,${0.75 * on})`;
    c.beginPath();
    c.moveTo(sx - 9, sy);
    c.lineTo(sx + 9, sy);
    c.stroke();
  }
}

/**
 * A dwarf pine (jneapăn): a low, wide bush of dark needles, branches
 * crawling over the ground.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} s
 */
export function drawDwarfPine(c, x, y, s) {
  c.fillStyle = 'rgba(30,50,20,0.25)';
  c.beginPath();
  c.ellipse(x, y + 2, 80 * s, 12 * s, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#5a3a22';
  c.fillRect(x - 40 * s, y - 10 * s, 80 * s, 6 * s);
  for (const [dx, dy, r, col] of [[-50, -18, 26, '#1f5530'], [-16, -30, 32, '#245f36'], [24, -24, 30, '#1f5530'], [56, -14, 22, '#245f36'], [-30, -40, 20, '#2f7343'], [10, -46, 22, '#2f7343'], [40, -34, 18, '#3a8550']]) {
    c.fillStyle = /** @type {string} */ (col);
    fillCircle(c, x + /** @type {number} */ (dx) * s, y + /** @type {number} */ (dy) * s, /** @type {number} */ (r) * s);
  }
  c.strokeStyle = 'rgba(150,210,140,0.35)';
  c.lineWidth = 2 * s;
  for (let k = 0; k < 8; k++) {
    const a = -Math.PI * (0.15 + (k / 7) * 0.7);
    c.beginPath();
    c.moveTo(x + Math.cos(a) * 30 * s, y - 20 * s + Math.sin(a) * 20 * s);
    c.lineTo(x + Math.cos(a) * 46 * s, y - 20 * s + Math.sin(a) * 30 * s);
    c.stroke();
  }
}

/**
 * A whole landscape behind a scene, in one call.
 * @param {CanvasRenderingContext2D} c
 * @param {{L: number, R: number, top: number, horizon: number, t: number,
 *   mood?: keyof typeof SKIES, sun?: [number, number] | null, moon?: [number, number],
 *   alpine?: boolean, snow?: boolean, forest?: boolean, meadow?: boolean | string[],
 *   life?: boolean, lifeTo?: number, keep?: (x: number, y: number) => boolean,
 *   birds?: boolean, butterflies?: boolean, clouds?: number}} o
 *   alpine: rocky crests behind (else round hills); meadow: false for no
 *   ground, or its three colours; life: tufts and flowers on the meadow
 */
export function drawLandscape(c, o) {
  const { L, R, top, horizon, t } = o;
  const mood = o.mood ?? 'day';
  drawSky(c, L, R, top, horizon, mood);
  if (mood === 'night') drawNightSky(c, L, R, top, horizon, o.moon?.[0] ?? R - 300, o.moon?.[1] ?? top + 110, t);
  else if (o.sun !== null && mood !== 'storm' && mood !== 'fog') drawSun(c, o.sun?.[0] ?? L + 260, o.sun?.[1] ?? top + 90);
  const cloudTone = mood === 'storm' ? '#7d8794' : mood === 'dusk' ? '#ffd9c4' : mood === 'night' ? '#3b4a72' : '#ffffff';
  if ((o.clouds ?? 5) > 0) drawDriftingClouds(c, L, R, top, t, { count: o.clouds ?? 5, tone: cloudTone });
  const night = mood === 'night';
  const dim = (/** @type {string} */ day, /** @type {string} */ dark) => (night ? dark : day);
  if (o.alpine) {
    drawCrest(c, L, R, horizon - 40, 260, { seed: 3, lit: dim('#c3cfdd', '#3a4870'), shade: dim('#9aaabf', '#2c3860'), snow: o.snow ?? true, step: 210 });
    drawHaze(c, L, R, horizon - 200, horizon - 30, night ? '30,40,80' : '225,238,248');
    drawCrest(c, L, R, horizon, 170, { seed: 7, lit: dim('#9db58b', '#2f4a48'), shade: dim('#7c9a70', '#24403e'), snow: false, step: 160 });
  } else {
    fillProfile(c, L, R, waves(horizon - 90, [[38, 210, 0.4], [18, 77, 1.3]]), dim('#b3cfdf', '#2c3a64'));
    drawHaze(c, L, R, horizon - 150, horizon - 40, night ? '30,40,80' : '225,238,248');
    fillProfile(c, L, R, waves(horizon - 50, [[28, 160, 2.1], [12, 61, 0.2]]), dim('#8fbb9e', '#26404a'));
  }
  if (o.forest ?? true) drawForest(c, L, R, waves(horizon + 2, [[8, 140, 1], [4, 47, 2]]), { h: 80, depth: night ? 'far' : 'mid', band: dim('#2f6339', '#16302a') });
  if (o.meadow !== false) {
    drawMeadow(c, L, R, waves(horizon, [[3, 90, 0]]), { colours: Array.isArray(o.meadow) ? o.meadow : night ? ['#2e4a3a', '#23402f', '#183024'] : undefined });
    if ((o.life ?? true) && !night) drawMeadowLife(c, L, R, horizon + 24, o.lifeTo ?? horizon + 260, t, { keep: o.keep });
  }
  if ((o.birds ?? true) && !night && mood !== 'storm') drawBirds(c, L, R, top + 120, t);
  if ((o.butterflies ?? true) && !night && mood !== 'storm' && o.meadow !== false) {
    drawButterfly(c, L + (R - L) * 0.3, horizon + 70, t, '#ffb300');
    drawButterfly(c, L + (R - L) * 0.7, horizon + 110, t + 2, '#f6f2ff', 110);
  }
}

/** @param {number} v */
function frac(v) {
  return v - Math.floor(v);
}
