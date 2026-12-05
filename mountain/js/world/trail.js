/**
 * @file The trail itself: a band of beaten earth along the whole hike, with
 * small stones on it.
 *
 * It lies where the railway lies in the train game (the shared TRACK_Y), so
 * every shared mission that places things relative to the track places
 * them relative to the trail. Like the shared track, it is drawn every frame
 * (a few dozen simple shapes), in the near layer's band, so it shares the
 * time-of-day tint.
 *
 * On a flat trail (the Apuseni plateau) it is a straight band over the
 * near layer's meadow. In the high mountains it follows the trail's
 * profile (profile.js): it climbs and falls across the screen, the slope
 * of the mountain fills everything below it (so the ground in front is
 * always the slope the trail is cut into), with tufts of grass, alpine
 * flowers and rocks on it, always at the same places of the trail. The
 * hiker always stands at TRAIL_Y: the trail rises ahead of them and
 * falls behind them.
 */

import { TRACK_Y } from '../../../shared/js/world/track.js';

/** The middle line of the trail, where the hiker's feet are (stage units). */
export const TRAIL_Y = TRACK_Y + 12;
/** Half the width of the trail band (seen from the side, a strip of ground). */
const HALF = 22;
/** Distance between two possible stones. */
const STONE_STEP = 46;
/** Distance between two points of a sloping trail's outline. */
const SAMPLE_STEP = 24;
/** Distance between two possible tufts, flowers or rocks on the slope in front. */
const FLOOR_STEP = 46;
/** Distance between two tufts of grass along the far edge of the trail. */
const EDGE_STEP = 34;
/** How far down the slope in front its grass and flowers reach, on a wide screen. */
const FLOOR_DEPTH = 260;
/** Distance between two possible patches of another green on the slope in front. */
const PATCH_STEP = 210;
/** Distance between two possible trees or rocks on the slope behind. */
const BACK_STEP = 150;
/** Half the width over which the slope under a thing behind the trail is measured. */
const BACK_FOOT = 60;

/**
 * @typedef {object} TrailView
 * @property {number} distance  how far the hiker has walked (view units)
 * @property {number} anchorX   screen x of the hiker
 * @property {number} left      leftmost visible x (stage units)
 * @property {number} right     rightmost visible x
 * @property {number} [top]     highest y drawn in the near layer (falling leaves start there)
 * @property {number} [bottom]  lowest visible y, in the near layer's units
 * @property {import('./profile.js').TrailProfile} [profile]
 * @property {number} [h0]      height of the trail under the hiker
 * @property {BackDrawer} [back]  draws what stands on the slope behind a sloping trail
 * @property {number} [time]     seconds since the start (the butterflies flutter)
 * @property {number} [glow]     how dark it is, 0..1 (no butterflies at night)
 */

/**
 * Draws one thing standing on the slope just behind the trail (a spruce, a
 * clump of dwarf pine, a rock: whatever the biome at that point grows).
 * @callback BackDrawer
 * @param {CanvasRenderingContext2D} c
 * @param {number} x        screen x
 * @param {number} groundY  where it stands
 * @param {number} r        0..1, which kind of thing
 * @param {number} k        0..1, how big
 * @param {number} seed     an integer, the same for the same place of the trail
 */

/**
 * The colours of a mountain slope.
 * @typedef {object} SlopeStyle
 * @property {string} back        the grass right behind the trail
 * @property {string} ground      the slope in front of the trail
 * @property {string} groundMid   lower down
 * @property {string} groundDeep  further down
 * @property {string[]} patches   other greens, in soft patches over the grass
 * @property {string} trail
 * @property {string} trailEdge
 * @property {string} stone
 * @property {string[]} [flowers]  the colours of the flowers on the slope (default: the alpine ones)
 * @property {string} [grass]      the colour of the grass blades
 * @property {string[]} [leaves]   fallen leaves on the slope and the trail (autumn)
 * @property {boolean} [falling]   leaves drifting down instead of butterflies (autumn)
 * @property {boolean} [snow]      winter: the slope under snow (drifts, rime on the rocks, a few
 *           dry grass tips), boot prints on the trail, flakes drifting down; no flowers, no butterflies
 */

/** The alpine meadows of Parâng and Retezat: short grass, the trail stony. */
export const ALPINE_SLOPE = Object.freeze({
  back: '#a3c46c',
  ground: '#9cbf63',
  groundMid: '#92b65b',
  groundDeep: '#86a856',
  patches: ['#a9ca6c', '#8db158', '#b1cf76', '#97ba5e'],
  trail: '#c2ad86',
  trailEdge: '#a8946f',
  stone: '#8f8a80',
});

/** A number from 0 to 1 that is always the same for the same integer. */
export function hash01(/** @type {number} */ n) {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * The screen y of the trail's middle line at a screen x.
 * @param {TrailView} v
 * @param {number} x
 */
export function trailYAt(v, x) {
  if (!v.profile || v.profile.flat) return TRAIL_Y;
  return TRAIL_Y - (v.profile.heightAt(v.distance + x - v.anchorX) - (v.h0 ?? 0));
}

/** Reused outline of a sloping trail (no allocation in a frame). */
const xs = new Float64Array(256);
const ys = new Float64Array(256);

/**
 * Fills xs, ys with the trail's middle line across the screen, a point
 * every few units.
 * @param {TrailView} v
 * @returns {number} how many points
 */
function outline(v) {
  let n = 0;
  for (let x = v.left - SAMPLE_STEP; n < xs.length; x += SAMPLE_STEP) {
    xs[n] = x;
    ys[n] = trailYAt(v, x);
    n++;
    if (x > v.right + SAMPLE_STEP) break;
  }
  return n;
}

/**
 * Draws the grass just behind a sloping trail and what stands on it
 * (behind it, the middle layer always reaches down below the trail: see
 * TrailView.lowestTrail)
 * (before the places, which stand on it too, and before the trail).
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {SlopeStyle} [slope]
 */
export function drawTrailBack(c, v, slope = ALPINE_SLOPE) {
  const offset = v.distance - v.anchorX;
  if (!v.profile || v.profile.flat) {
    // a flat trail lies on the near layer's meadow: only what stands behind it
    drawBackThings(c, v, offset);
    return;
  }
  const n = outline(v);
  const bottom = Math.max(v.bottom ?? 1000, TRAIL_Y + 400);

  // the grass right behind the trail, lighter, its edge uneven
  c.fillStyle = slope.back;
  c.beginPath();
  c.moveTo(xs[0], bottom);
  for (let i = 0; i < n; i++) {
    const w = xs[i] + offset;
    c.lineTo(xs[i], ys[i] - HALF - 14 - 8 * Math.sin(w / 90) * Math.sin(w / 170));
  }
  c.lineTo(xs[n - 1], bottom);
  c.closePath();
  c.fill();
  // and what stands on it, just behind the trail, at the trail's height
  drawBackThings(c, v, offset);
}

/**
 * What stands just behind the trail (trees, haystacks, rocks: the biome's
 * `back()`), at the trail's height, always at the same places of the trail.
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 */
function drawBackThings(c, v, offset) {
  if (!v.back) return;
  for (let k = Math.floor((offset + v.left - 200) / BACK_STEP), last = Math.ceil((offset + v.right + 200) / BACK_STEP); k <= last; k++) {
    const r = hash01(k * 17 + 11);
    if (r < 0.35) continue;
    const x = k * BACK_STEP - offset + hash01(k * 5 + 1) * 70;
    // its foot just behind the trail's far edge; on a slope the thing leans
    // with the trail (a vertical shear: trunks stay upright, a rock's base
    // follows the slope instead of a flat edge hanging over the low side)
    const y = trailYAt(v, x) - HALF + 6 - hash01(k * 3 + 2) * 4;
    const slope = (trailYAt(v, x + BACK_FOOT) - trailYAt(v, x - BACK_FOOT)) / (2 * BACK_FOOT);
    if (slope) {
      c.save();
      c.transform(1, slope, 0, 1, 0, -slope * x);
    }
    v.back(c, x, y, (r - 0.35) / 0.65, hash01(k * 23 + 9), k);
    if (slope) c.restore();
  }
}

/**
 * Draws the trail.
 * @param {CanvasRenderingContext2D} c  in stage units (camera of the near layer)
 * @param {TrailView} v
 * @param {SlopeStyle} [slope]  the slope's colours (a sloping trail)
 */
export function drawTrail(c, v, slope = ALPINE_SLOPE) {
  if (!v.profile || v.profile.flat) {
    drawFlatTrail(c, v);
    return;
  }
  const n = outline(v);
  const bottom = Math.max(v.bottom ?? 1000, TRAIL_Y + 400);
  const offset = v.distance - v.anchorX;

  // the slope in front, down to the bottom of the screen
  c.fillStyle = slope.ground;
  c.beginPath();
  c.moveTo(xs[0], bottom);
  for (let i = 0; i < n; i++) c.lineTo(xs[i], ys[i] + HALF - 2);
  c.lineTo(xs[n - 1], bottom);
  c.closePath();
  c.fill();
  // darker greens further down, in waves that move with the trail
  for (const [colour, depth, wave] of [[slope.groundMid, 90, 26], [slope.groundDeep, 210, 40]]) {
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(xs[0], bottom);
    for (let i = 0; i < n; i++) {
      const w = xs[i] + offset;
      c.lineTo(xs[i], ys[i] + HALF + depth + wave * Math.sin(w / 260 + depth) * Math.sin(w / 610));
    }
    c.lineTo(xs[n - 1], bottom);
    c.closePath();
    c.fill();
  }
  // soft patches of other greens: longer grass, clover, a damper hollow
  for (let k = Math.floor((offset + v.left) / PATCH_STEP) - 1, last = Math.ceil((offset + v.right) / PATCH_STEP) + 1; k <= last; k++) {
    const r = hash01(k * 41 + 3);
    if (r < 0.25) continue;
    const x = k * PATCH_STEP - offset + r * 120;
    const y = trailYAt(v, x) + HALF + 40 + hash01(k * 7 + 5) * 260;
    c.fillStyle = slope.patches[k & 3];
    c.beginPath();
    c.ellipse(x, y, 90 + r * 140, 14 + r * 18, 0, 0, Math.PI * 2);
    c.fill();
  }

  // the trail band, and its trodden front edge
  c.fillStyle = slope.trail;
  c.beginPath();
  for (let i = 0; i < n; i++) c.lineTo(xs[i], ys[i] - HALF);
  for (let i = n - 1; i >= 0; i--) c.lineTo(xs[i], ys[i] + HALF);
  c.closePath();
  c.fill();
  c.strokeStyle = slope.trailEdge;
  c.lineWidth = 6;
  c.beginPath();
  for (let i = 0; i < n; i++) c.lineTo(xs[i], ys[i] + HALF - 3);
  c.stroke();

  // stones on the trail
  c.fillStyle = slope.stone;
  for (let k = Math.floor((offset + v.left) / STONE_STEP) - 1, last = Math.ceil((offset + v.right) / STONE_STEP) + 1; k <= last; k++) {
    const r = hash01(k);
    if (r < 0.45) continue;
    const x = k * STONE_STEP - offset + r * 30;
    const y = trailYAt(v, x) - HALF + 8 + hash01(k * 7 + 3) * (HALF * 2 - 16);
    c.beginPath();
    c.ellipse(x, y, 3 + r * 5, 2 + r * 2.5, 0, 0, Math.PI * 2);
    c.fill();
  }

  if (slope.snow) {
    drawBootPrints(c, v, offset);
    drawSnowFloor(c, v, offset);
    drawSnowflakes(c, v, offset);
    return;
  }
  if (slope.leaves) drawFallenLeaves(c, v, offset, slope.leaves);
  drawFloor(c, v, offset, slope);
  if (slope.falling) drawFallingLeaves(c, v, offset, slope.leaves ?? FLOWER_COLOURS);
  else drawButterflies(c, v, offset);
}

/** The colours of the meadow flowers: gentian, arnica, daisy, mountain rhododendron. */
const FLOWER_COLOURS = ['#2f5fd0', '#f5b81c', '#ffffff', '#e0457b'];

/**
 * The grass and flowers of the meadow: tufts on the slope in front and
 * along the far edge of the trail, flowers in small clumps, a few rocks.
 * Batched to stay cheap on old phones: one path for all the grass blades
 * and stems, one for the flowers of each colour (about eight draw calls a
 * frame, however many flowers there are).
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 */
function drawFloor(c, v, offset, slope = ALPINE_SLOPE) {
  const flowers = slope.flowers ?? FLOWER_COLOURS;
  const first = Math.floor((offset + v.left) / FLOOR_STEP) - 1;
  const last = Math.ceil((offset + v.right) / FLOOR_STEP) + 1;
  // on tall screens (phones held upright) the slope in front goes further
  // down: more rows of grass and flowers, as thick as on a wide screen
  const deep = Math.max(FLOOR_DEPTH, (v.bottom ?? 1000) - TRAIL_Y - 80);
  const rows = Math.min(3, Math.ceil(deep / FLOOR_DEPTH));
  const keys = (last - first + 1) * rows;
  // the rocks, here and there
  for (let q = 0; q < keys; q++) {
    const k = first * rows + q;
    const r = hash01(k * 13 + 5);
    if (r >= 0.08) continue;
    const { x, y, s } = floorSpot(v, k, rows, deep, offset);
    drawRock(c, x, y, 34 * s, 20 * s);
  }
  // all the blades of grass and the stems of the flowers, in one path
  c.lineCap = 'round';
  c.strokeStyle = slope.grass ?? 'rgba(70,105,45,0.62)';
  c.lineWidth = 2.6;
  c.beginPath();
  for (let q = 0; q < keys; q++) {
    const k = first * rows + q;
    const r = hash01(k * 13 + 5);
    if (r < 0.08) continue;
    const { x, y, s } = floorSpot(v, k, rows, deep, offset);
    if (r < 0.5) {
      for (let b = -2; b <= 2; b++) {
        c.moveTo(x + b * 4 * s, y);
        c.lineTo(x + b * 8 * s, y - (16 - Math.abs(b) * 3) * s);
      }
    } else {
      // a clump of up to three flowers on their stems
      const n = 1 + Math.floor(hash01(k * 3 + 1) * 3);
      for (let f = 0; f < n; f++) {
        const fx = x + (f - (n - 1) / 2) * 12 * s;
        c.moveTo(fx, y);
        c.lineTo(fx + (f - 1) * 2 * s, y - (14 + f * 3) * s);
      }
    }
  }
  // the grass along the far edge of the trail, where the meadow meets it
  for (let k = Math.floor((offset + v.left) / EDGE_STEP) - 1, end = Math.ceil((offset + v.right) / EDGE_STEP) + 1; k <= end; k++) {
    const x = k * EDGE_STEP - offset + hash01(k * 11 + 4) * 20;
    const y = trailYAt(v, x) - HALF + 3;
    const h = 10 + hash01(k * 19 + 2) * 12;
    c.moveTo(x - 5, y);
    c.lineTo(x - 9, y - h * 0.8);
    c.moveTo(x, y);
    c.lineTo(x + 1, y - h);
    c.moveTo(x + 5, y);
    c.lineTo(x + 10, y - h * 0.75);
  }
  c.stroke();
  // the flowers, one path per colour
  for (let colour = 0; colour < flowers.length; colour++) {
    c.fillStyle = flowers[colour];
    c.beginPath();
    for (let q = 0; q < keys; q++) {
    const k = first * rows + q;
      const r = hash01(k * 13 + 5);
      if (r < 0.5 || Math.floor(hash01(k * 29 + 6) * flowers.length) !== colour) continue;
      const { x, y, s } = floorSpot(v, k, rows, deep, offset);
      const n = 1 + Math.floor(hash01(k * 3 + 1) * 3);
      for (let f = 0; f < n; f++) {
        const fx = x + (f - (n - 1) / 2) * 12 * s + (f - 1) * 2 * s;
        const fy = y - (15 + f * 3) * s;
        c.moveTo(fx + 4.8 * s, fy);
        c.arc(fx, fy, 4.8 * s, 0, Math.PI * 2);
      }
    }
    for (let k = Math.floor((offset + v.left) / EDGE_STEP) - 1, end = Math.ceil((offset + v.right) / EDGE_STEP) + 1; k <= end; k++) {
      const r = hash01(k * 37 + 8);
      if (r > 0.3 || Math.floor(hash01(k * 17 + 3) * flowers.length) !== colour) continue;
      const x = k * EDGE_STEP - offset + 8;
      const y = trailYAt(v, x) - HALF - 14 - r * 20;
      c.moveTo(x + 4, y);
      c.arc(x, y, 4, 0, Math.PI * 2);
    }
    c.fill();
  }
}

/**
 * Where the k-th thing of the slope in front stands, and how big (nearer is
 * bigger): `rows` things share every step along the trail.
 */
function floorSpot(/** @type {TrailView} */ v, /** @type {number} */ k, /** @type {number} */ rows, /** @type {number} */ deep, /** @type {number} */ offset) {
  const r = hash01(k * 13 + 5);
  const x = Math.floor(k / rows) * FLOOR_STEP - offset + r * 30;
  const depth = 40 + hash01(k * 31 + 7) * deep;
  spot.x = x;
  spot.y = trailYAt(v, x) + HALF + depth;
  spot.s = 0.7 + Math.min(depth, 500) / 300;
  return spot;
}
/** Reused by floorSpot (no allocation in a frame). */
const spot = { x: 0, y: 0, s: 1 };

/** Distance between two possible butterflies along the trail. */
const BUTTERFLY_STEP = 900;
const BUTTERFLY_COLOURS = [['#ffffff', '#e8e2c8'], ['#f7d23e', '#e0b11e'], ['#6fa8ff', '#4c86e0'], ['#ff9a3c', '#e57a1c']];

/**
 * A few butterflies over the meadow in the daytime, each fluttering round
 * its own place of the trail (a few ellipses each).
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 */
function drawButterflies(c, v, offset) {
  const t = v.time ?? 0;
  if ((v.glow ?? 0) > 0.3) return;
  for (let k = Math.floor((offset + v.left) / BUTTERFLY_STEP) - 1, end = Math.ceil((offset + v.right) / BUTTERFLY_STEP) + 1; k <= end; k++) {
    const r = hash01(k * 53 + 9);
    if (r < 0.35) continue;
    const phase = r * 40;
    const x = k * BUTTERFLY_STEP - offset + r * 400 + 60 * Math.sin(t * 0.7 + phase);
    const y = trailYAt(v, x) - 120 - 60 * r + 30 * Math.sin(t * 1.3 + phase) + 140 * hash01(k * 7 + 2);
    const flap = Math.abs(Math.sin(t * 14 + phase));
    const [wing, shade] = BUTTERFLY_COLOURS[k & 3];
    c.fillStyle = shade;
    c.beginPath();
    c.ellipse(x - 5, y + 5, 6 * flap + 1, 5, 0.5, 0, Math.PI * 2);
    c.ellipse(x + 5, y + 5, 6 * flap + 1, 5, -0.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = wing;
    c.beginPath();
    c.ellipse(x - 7, y - 3, 9 * flap + 1, 8, -0.4, 0, Math.PI * 2);
    c.ellipse(x + 7, y - 3, 9 * flap + 1, 8, 0.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#3a2b20';
    c.fillRect(x - 1.5, y - 8, 3, 16);
  }
}

/** Distance between two possible fallen leaves on the slope and the trail. */
const LEAF_STEP = 38;

/**
 * Autumn: fallen leaves lying on the slope in front and on the trail, each
 * a small tilted oval with its midrib, always at the same places (one path
 * per colour, cheap on old phones).
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 * @param {string[]} colours
 */
function drawFallenLeaves(c, v, offset, colours) {
  const first = Math.floor((offset + v.left) / LEAF_STEP) - 1;
  const last = Math.ceil((offset + v.right) / LEAF_STEP) + 1;
  const deep = Math.max(FLOOR_DEPTH, (v.bottom ?? 1000) - TRAIL_Y - 60);
  for (let colour = 0; colour < colours.length; colour++) {
    c.fillStyle = colours[colour];
    c.beginPath();
    for (let k = first; k <= last; k++) {
      for (let row = 0; row < 3; row++) {
        const key = k * 3 + row;
        if (Math.floor(hash01(key * 41 + 2) * colours.length) !== colour) continue;
        const r = hash01(key * 23 + 7);
        if (r < 0.35) continue;
        const x = k * LEAF_STEP - offset + r * 30;
        // the first row on the trail itself, the others down the slope
        const y = row === 0
          ? trailYAt(v, x) - HALF + 6 + hash01(key * 5 + 1) * (HALF * 2 - 12)
          : trailYAt(v, x) + HALF + 10 + hash01(key * 9 + 4) * deep;
        const s = row === 0 ? 1 : 0.9 + Math.min(y - TRAIL_Y, 500) / 400;
        const a = hash01(key * 3 + 9) * Math.PI;
        c.moveTo(x + 9 * s * Math.cos(a), y + 9 * s * Math.sin(a) * 0.5);
        c.ellipse(x, y, 9 * s, 4.5 * s, a, 0, Math.PI * 2);
      }
    }
    c.fill();
  }
}

/** Distance between two possible falling leaves along the trail. */
const FALLING_STEP = 520;

/**
 * Autumn: a few leaves drifting down from the trees, swinging from side to
 * side as they fall, each over its own place of the trail.
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 * @param {string[]} colours
 */
function drawFallingLeaves(c, v, offset, colours) {
  const t = v.time ?? 0;
  for (let k = Math.floor((offset + v.left) / FALLING_STEP) - 1, end = Math.ceil((offset + v.right) / FALLING_STEP) + 1; k <= end; k++) {
    const r = hash01(k * 61 + 5);
    if (r < 0.3) continue;
    // each leaf falls from above the screen to the ground, again and again
    const period = 7 + r * 5;
    const f = ((t + r * 40) % period) / period;
    const ground = trailYAt(v, k * FALLING_STEP - offset);
    const top = (v.top ?? 0) - 40;
    const swing = Math.sin(f * Math.PI * 6 + r * 9);
    const x = k * FALLING_STEP - offset + r * 300 + 50 * swing;
    const y = top + f * (ground + 40 - top);
    c.fillStyle = colours[k % colours.length];
    c.beginPath();
    c.ellipse(x, y, 10, 4 + 3 * Math.abs(Math.cos(f * Math.PI * 6 + r * 9)), swing * 0.9, 0, Math.PI * 2);
    c.fill();
  }
}

/** Distance between two pairs of boot prints on the trail. */
const PRINT_STEP = 46;

/**
 * Winter: the prints of the hikers who went before, pressed into the snow
 * of the trail, in two wandering lines (one path, a shade of blue).
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 */
function drawBootPrints(c, v, offset) {
  c.fillStyle = 'rgba(120,145,180,0.32)';
  c.beginPath();
  for (let k = Math.floor((offset + v.left) / PRINT_STEP) - 1, end = Math.ceil((offset + v.right) / PRINT_STEP) + 1; k <= end; k++) {
    const x = k * PRINT_STEP - offset;
    const lane = Math.sin(k * 0.21) * 8;
    const y = trailYAt(v, x) + (k & 1 ? 7 : -7) + lane;
    c.moveTo(x + 9, y);
    c.ellipse(x, y, 9, 4, 0, 0, Math.PI * 2);
  }
  c.fill();
}

/**
 * Winter: the snow on the slope in front: soft drifts with blue shadows
 * and bright tops, a rock here and there with its cap of snow, a few dry
 * grass tips and dwarf-pine twigs poking out, and sparkles of frost.
 * Batched like the summer floor (a handful of paths a frame).
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 */
function drawSnowFloor(c, v, offset) {
  const first = Math.floor((offset + v.left) / FLOOR_STEP) - 1;
  const last = Math.ceil((offset + v.right) / FLOOR_STEP) + 1;
  const deep = Math.max(FLOOR_DEPTH, (v.bottom ?? 1000) - TRAIL_Y - 80);
  const rows = Math.min(3, Math.ceil(deep / FLOOR_DEPTH));
  const keys = (last - first + 1) * rows;
  // the shadows of the drifts, then their lit tops
  for (const [colour, dy, kx] of /** @type {Array<[string, number, number]>} */ ([['rgba(150,175,210,0.35)', 4, 1], ['rgba(255,255,255,0.85)', -3, 0.8]])) {
    c.fillStyle = colour;
    c.beginPath();
    for (let q = 0; q < keys; q++) {
      const k = first * rows + q;
      const r = hash01(k * 13 + 5);
      if (r < 0.45) continue;
      const { x, y, s } = floorSpot(v, k, rows, deep, offset);
      c.moveTo(x + 40 * s * kx, y + dy * s);
      c.ellipse(x, y + dy * s, 40 * s * kx, 9 * s * kx, 0, 0, Math.PI * 2);
    }
    c.fill();
  }
  // rocks with a cap of snow
  for (let q = 0; q < keys; q++) {
    const k = first * rows + q;
    const r = hash01(k * 13 + 5);
    if (r >= 0.07) continue;
    const { x, y, s } = floorSpot(v, k, rows, deep, offset);
    drawSnowyRock(c, x, y, 38 * s, 22 * s);
  }
  // dry grass tips and dwarf-pine twigs out of the snow
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(150,125,80,0.75)';
  c.lineWidth = 2.2;
  c.beginPath();
  for (let q = 0; q < keys; q++) {
    const k = first * rows + q;
    const r = hash01(k * 13 + 5);
    if (r < 0.07 || r > 0.22) continue;
    const { x, y, s } = floorSpot(v, k, rows, deep, offset);
    for (let b = -1; b <= 1; b++) {
      c.moveTo(x + b * 4 * s, y);
      c.lineTo(x + b * 7 * s, y - (12 - Math.abs(b) * 3) * s);
    }
  }
  c.stroke();
  c.fillStyle = '#3f6b4c';
  c.beginPath();
  for (let q = 0; q < keys; q++) {
    const k = first * rows + q;
    const r = hash01(k * 13 + 5);
    if (r < 0.22 || r > 0.3) continue;
    const { x, y, s } = floorSpot(v, k, rows, deep, offset);
    c.moveTo(x - 14 * s, y);
    c.lineTo(x, y - 16 * s);
    c.lineTo(x + 14 * s, y);
    c.closePath();
  }
  c.fill();
  // sparkles of frost, twinkling in turn
  const t = v.time ?? 0;
  c.fillStyle = '#ffffff';
  c.beginPath();
  for (let q = 0; q < keys; q++) {
    const k = first * rows + q;
    const r = hash01(k * 71 + 3);
    if (r < 0.6) continue;
    const tw = Math.sin(t * 3 + r * 40);
    if (tw < 0.6) continue;
    const { x, y, s } = floorSpot(v, k, rows, deep, offset);
    const z = (tw - 0.6) * 9 * s;
    c.moveTo(x + 20 * s, y - 6 * s - z);
    c.lineTo(x + 20 * s + z * 0.25, y - 6 * s);
    c.lineTo(x + 20 * s, y - 6 * s + z);
    c.lineTo(x + 20 * s - z * 0.25, y - 6 * s);
    c.closePath();
  }
  c.fill();
}

/** A grey rock half under the snow, a cap of snow on it. */
export function drawSnowyRock(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h) {
  drawRock(c, x, y, w, h);
  c.fillStyle = '#f7faff';
  c.beginPath();
  c.moveTo(x - w * 0.42, y - h * 0.5);
  c.quadraticCurveTo(x - w * 0.3, y - h * 1.12, x + w * 0.05, y - h * 1.06);
  c.quadraticCurveTo(x + w * 0.42, y - h * 0.98, x + w * 0.44, y - h * 0.45);
  c.quadraticCurveTo(x + w * 0.2, y - h * 0.62, x, y - h * 0.52);
  c.quadraticCurveTo(x - w * 0.22, y - h * 0.66, x - w * 0.42, y - h * 0.5);
  c.fill();
}

/** Distance between two possible snowflakes along the trail. */
const FLAKE_STEP = 150;

/**
 * Winter: a light snowfall, each flake drifting down over its own place of
 * the trail, swaying a little (one path for all of them).
 * @param {CanvasRenderingContext2D} c
 * @param {TrailView} v
 * @param {number} offset
 */
function drawSnowflakes(c, v, offset) {
  const t = v.time ?? 0;
  const top = (v.top ?? 0) - 40;
  const bottom = (v.bottom ?? 1000) + 20;
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.beginPath();
  for (let k = Math.floor((offset + v.left) / FLAKE_STEP) - 1, end = Math.ceil((offset + v.right) / FLAKE_STEP) + 1; k <= end; k++) {
    const r = hash01(k * 61 + 5);
    if (r < 0.25) continue;
    const period = 9 + r * 7;
    const f = ((t + r * 50) % period) / period;
    const x = k * FLAKE_STEP - offset + r * 120 + 26 * Math.sin(f * Math.PI * 4 + r * 9);
    const y = top + f * (bottom - top);
    const size = 2.5 + hash01(k * 7 + 1) * 3;
    c.moveTo(x + size, y);
    c.arc(x, y, size, 0, Math.PI * 2);
  }
  c.fill();
}

/** The trail of the plateau: a straight band over the meadow of the near layer. */
function drawFlatTrail(/** @type {CanvasRenderingContext2D} */ c, /** @type {TrailView} */ v) {
  const left = v.left - 10;
  const width = v.right - v.left + 20;
  c.fillStyle = '#c4a57a';
  c.fillRect(left, TRAIL_Y - HALF, width, HALF * 2);
  // a softer edge at the back, the darker, trodden edge in front
  c.fillStyle = '#b39467';
  c.fillRect(left, TRAIL_Y + HALF - 7, width, 7);
  c.fillStyle = '#b89c70';
  c.fillRect(left, TRAIL_Y - HALF - 2, width, 4);

  // stones, always at the same places of the trail
  const offset = v.distance - v.anchorX;
  const first = Math.floor((offset + v.left) / STONE_STEP) - 1;
  const last = Math.ceil((offset + v.right) / STONE_STEP) + 1;
  c.fillStyle = '#9e8a6c';
  for (let k = first; k <= last; k++) {
    const r = hash01(k);
    if (r < 0.45) continue;
    const x = k * STONE_STEP - offset + r * 30;
    const y = TRAIL_Y - HALF + 8 + hash01(k * 7 + 3) * (HALF * 2 - 16);
    c.beginPath();
    c.ellipse(x, y, 3 + r * 5, 2 + r * 2.5, 0, 0, Math.PI * 2);
    c.fill();
  }
}


/** A grey granite rock, half sunk in the grass. */
function drawRock(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h) {
  c.fillStyle = '#a19c92';
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.quadraticCurveTo(x - w * 0.45, y - h, x, y - h);
  c.quadraticCurveTo(x + w * 0.5, y - h * 0.9, x + w / 2, y);
  c.closePath();
  c.fill();
  c.fillStyle = '#bcb7ad';
  c.beginPath();
  c.ellipse(x - w * 0.12, y - h * 0.7, w * 0.22, h * 0.18, -0.2, 0, Math.PI * 2);
  c.fill();
}

