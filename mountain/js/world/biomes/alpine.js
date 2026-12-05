/**
 * @file The landscapes of the high mountains: Parâng and Retezat, above
 * the forest. Four biomes, each painting one tile of the far, middle and
 * near layers of the shared landscape (see shared/js/world/biomes/index.js
 * for the painters' contract):
 *
 *   forest   the spruce forest of the valleys, at the foot of the slopes
 *            (Poiana Pelegii, Groapa Seacă);
 *   jneapan  above the forest: alpine meadows with clumps of dwarf mountain
 *            pine (jneapăn) and granite boulders;
 *   ridge    the crest: rock, crags and fans of scree, little grass;
 *   cirque   a glacial cirque: a bowl carved by an old glacier in the
 *            mountain's side, with a lake at its bottom.
 *
 * The far layer is what makes each massif recognisable, so every hike
 * gets the same four biomes with its own far mountains (makeAlpineBiomes):
 *
 *   Retezat  sharp granite peaks, steep pyramids with shaded faces and the
 *            last patches of snow in their gullies;
 *   Parâng   a long, high and wide crest, with the scooped hollows of the
 *            glacial cirques under it, small lakes in some of them.
 *
 * Near layer: empty. The trail climbs and falls across the screen, so the
 * slope just behind it and what stands on it (spruces, dwarf pine, rocks)
 * are drawn with the trail, at its height (trail.js calls every biome's
 * `back()`); a flat near layer would leave them floating above a trail
 * going down, or sunk under a trail going up.
 */

import { between, createRng } from '../../../../shared/js/core/random.js';
import { EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';
import { drawFlowerClump, drawSpruce, drawTallSpruce, toneOf } from './summer.js';

/** The colours of the high mountains in summer. */
const ALPINE = Object.freeze({
  farRock: '#8e9bb3',
  farShade: '#7685a0',
  farLight: '#a7b2c6',
  snow: '#eef3f9',
  midMeadow: '#608b43',
  midMeadowShade: '#517a3a',
  midRock: '#9d9a94',
  midRockShade: '#86837e',
  scree: '#b8b4ab',
  pine: '#2f5f3a',
  pineLight: '#3f744a',
  granite: '#a3a097',
  graniteLight: '#bdbab1',
  graniteShade: '#8a877f',
  lake: '#2f6f96',
  nearMeadow: '#a3c46c',
});

/**
 * A ridge of sharp peaks that meets `edge` at both tile edges.
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} edge
 * @param {number} count
 * @param {[number, number]} height
 * @param {[number, number]} width
 * @returns {{f: (x: number) => number, peaks: Array<{x: number, h: number, w: number}>}}
 */
function sharpRidge(rng, edge, count, height, width) {
  const peaks = Array.from({ length: count }, (_, i) => {
    const w = between(rng, width[0], width[1]);
    const lo = EDGE_MARGIN + w / 2;
    const hi = TILE_WIDTH - EDGE_MARGIN - w / 2;
    // spread across the tile, a little at random
    const x = lo + ((hi - lo) * (i + between(rng, 0.2, 0.8))) / count;
    return { x, h: between(rng, height[0], height[1]), w };
  });
  // little notches along the slopes, so the rock looks broken, not smooth
  const notch = Array.from({ length: 24 }, () => between(rng, -1, 1));
  const f = (/** @type {number} */ x) => {
    let top = 0;
    for (const p of peaks) {
      const d = Math.abs(x - p.x) / (p.w / 2);
      if (d < 1) top = Math.max(top, p.h * (1 - d) ** 1.15);
    }
    const u = x / TILE_WIDTH;
    const n = notch[Math.floor(u * notch.length) % notch.length] * Math.min(14, top * 0.08);
    return edge - Math.max(0, top + n);
  };
  return { f, peaks };
}

/**
 * The far mountains of Retezat: sharp granite peaks with steep faces, the
 * shaded side darker, the last snow in the gullies, and a lower, greener
 * row in front.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 */
export function drawRetezatRange(c, p) {
  const { rng } = p;
  const edge = EDGE_Y.far;
  const back = sharpRidge(rng, edge, 4, [210, 330], [380, 560]);
  fillUnder(c, back.f, 720, ALPINE.farRock, 8);
  for (const pk of back.peaks) {
    const top = edge - pk.h;
    // the face in the shade, right of the summit
    c.fillStyle = ALPINE.farShade;
    c.beginPath();
    c.moveTo(pk.x, top);
    c.lineTo(pk.x + pk.w * 0.42, edge);
    c.lineTo(pk.x + pk.w * 0.05, edge);
    c.closePath();
    c.fill();
    // a lit rib on the sunny side
    c.fillStyle = ALPINE.farLight;
    c.beginPath();
    c.moveTo(pk.x - 2, top + 4);
    c.lineTo(pk.x - pk.w * 0.18, top + pk.h * 0.55);
    c.lineTo(pk.x - pk.w * 0.1, top + pk.h * 0.6);
    c.closePath();
    c.fill();
    // snow patches in two gullies, high up
    c.fillStyle = ALPINE.snow;
    for (const [dx, dy, s] of [[0.06, 0.28, 1], [-0.12, 0.42, 0.8]]) {
      const gx = pk.x + dx * pk.w;
      const gy = top + dy * pk.h;
      c.beginPath();
      c.moveTo(gx, gy);
      c.lineTo(gx + 10 * s, gy + 34 * s);
      c.lineTo(gx + 2 * s, gy + 46 * s);
      c.lineTo(gx - 8 * s, gy + 28 * s);
      c.closePath();
      c.fill();
    }
  }
  const front = softRidge(rng, edge, 90, 3);
  fillUnder(c, front, 720, '#86a0a6');
}

/**
 * The far mountains of Parâng: a long, high crest, broad and gently
 * rolling, with the dark hollows of glacial cirques scooped under it
 * (small blue lakes at the bottom of some), and a lower row in front.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 */
export function drawParangRange(c, p) {
  const { rng } = p;
  const edge = EDGE_Y.far;
  const crest = softRidge(rng, edge, 330, 2);
  // a broad crest: the top of the ridge is cut into a long, high line with small summits on it
  const f = (/** @type {number} */ x) => Math.max(crest(x), edge - 255 + 16 * Math.sin(x / 70) * Math.sin(x / 190));
  fillUnder(c, f, 720, ALPINE.farRock, 8);
  // the cirques: hollows scooped out under the crest, darker inside: their top is the crest
  // itself, their sides curve down into a rounded bottom (a lake lies in some of them)
  for (let i = 0; i < 3; i++) {
    const x = 260 + i * 520 + between(rng, -80, 80);
    const w = between(rng, 120, 170);
    const top = Math.max(f(x - w), f(x + w)) + 6;
    const bottom = Math.min(edge - 30, top + between(rng, 110, 160));
    if (bottom - top < 60) continue;
    c.fillStyle = ALPINE.farShade;
    c.beginPath();
    c.moveTo(x - w, top);
    for (let t = -w; t <= w; t += 16) c.lineTo(x + t, Math.max(top - 10, f(x + t) + 10));
    c.lineTo(x + w, top);
    c.bezierCurveTo(x + w * 0.9, bottom, x - w * 0.9, bottom, x - w, top);
    c.closePath();
    c.fill();
    if (rng() < 0.7) {
      c.fillStyle = '#4f8db8';
      c.beginPath();
      c.ellipse(x, bottom - 26, w * 0.32, 7, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  const front = softRidge(rng, edge, 100, 3);
  fillUnder(c, front, 720, '#8aa39a');
}

/**
 * A clump of dwarf mountain pine (jneapăn): low, wide, creeping boughs in
 * layers, darker underneath, a thin outline so clumps side by side stay
 * apart.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 */
export function drawPineClump(c, x, groundY, w) {
  const h = w * 0.42;
  c.lineWidth = Math.max(1.5, w * 0.012);
  c.strokeStyle = '#173a22';
  // the lower, shaded boughs
  c.fillStyle = '#244d30';
  c.beginPath();
  for (const [dx, dy, rx, ry] of PINE_LOW) {
    c.moveTo(x + (dx + rx) * w, groundY + dy * h);
    c.ellipse(x + dx * w, groundY + dy * h, rx * w, ry * h, 0, 0, Math.PI * 2);
  }
  c.stroke();
  c.fill();
  // the upper boughs, in the sun
  c.fillStyle = ALPINE.pine;
  c.beginPath();
  for (const [dx, dy, rx, ry] of PINE_HIGH) {
    c.moveTo(x + (dx + rx) * w, groundY + dy * h);
    c.ellipse(x + dx * w, groundY + dy * h, rx * w, ry * h, 0, 0, Math.PI * 2);
  }
  c.stroke();
  c.fill();
  // tufts of needles catching the light
  c.fillStyle = ALPINE.pineLight;
  c.beginPath();
  for (const [dx, dy, rx, ry] of PINE_LIGHT) {
    c.moveTo(x + (dx + rx) * w, groundY + dy * h);
    c.ellipse(x + dx * w, groundY + dy * h, rx * w, ry * h, -0.2, 0, Math.PI * 2);
  }
  c.fill();
}
/** The boughs of a dwarf pine clump: [dx, dy (clump heights), rx, ry] round its foot. */
const PINE_LOW = [[-0.34, -0.3, 0.2, 0.32], [0.32, -0.28, 0.2, 0.3], [0, -0.32, 0.26, 0.34]];
const PINE_HIGH = [[-0.2, -0.6, 0.2, 0.34], [0.16, -0.66, 0.22, 0.36], [-0.02, -0.86, 0.15, 0.26], [0.38, -0.46, 0.13, 0.24], [-0.4, -0.42, 0.13, 0.22]];
const PINE_LIGHT = [[-0.24, -0.78, 0.08, 0.1], [0.1, -0.9, 0.07, 0.09], [0.28, -0.68, 0.07, 0.09], [-0.42, -0.5, 0.05, 0.07]];

/**
 * A granite boulder: rounder than the limestone of Apuseni, grey with a
 * light top.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} h
 */
function drawGranite(c, x, groundY, w, h) {
  c.fillStyle = ALPINE.granite;
  c.beginPath();
  c.moveTo(x - w / 2, groundY);
  c.quadraticCurveTo(x - w * 0.52, groundY - h * 0.9, x - w * 0.1, groundY - h);
  c.quadraticCurveTo(x + w * 0.45, groundY - h * 1.02, x + w / 2, groundY);
  c.closePath();
  c.fill();
  c.fillStyle = ALPINE.graniteShade;
  c.beginPath();
  c.moveTo(x + w * 0.18, groundY - h * 0.95);
  c.quadraticCurveTo(x + w * 0.45, groundY - h * 1.0, x + w / 2, groundY);
  c.lineTo(x + w * 0.1, groundY);
  c.closePath();
  c.fill();
  c.fillStyle = ALPINE.graniteLight;
  c.beginPath();
  c.ellipse(x - w * 0.16, groundY - h * 0.78, w * 0.2, h * 0.12, -0.2, 0, Math.PI * 2);
  c.fill();
  // a thin outline, and moss at its foot
  c.strokeStyle = 'rgba(70,66,60,0.55)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - w / 2, groundY);
  c.quadraticCurveTo(x - w * 0.52, groundY - h * 0.9, x - w * 0.1, groundY - h);
  c.quadraticCurveTo(x + w * 0.45, groundY - h * 1.02, x + w / 2, groundY);
  c.stroke();
  c.fillStyle = 'rgba(96,140,64,0.8)';
  c.beginPath();
  c.ellipse(x - w * 0.2, groundY - 2, w * 0.22, Math.max(3, h * 0.08), 0, Math.PI, 0);
  c.fill();
}

/**
 * A crag: a tall block of broken granite.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} h
 */
function drawCrag(c, rng, x, groundY, w, h) {
  const pts = [[-0.5, 0], [-0.42, -0.55], [-0.2, -0.85], [0.02, -1], [0.22, -0.8], [0.38, -0.62], [0.5, 0]];
  c.fillStyle = ALPINE.midRock;
  c.beginPath();
  for (const [u, v] of pts) c.lineTo(x + u * w + between(rng, -4, 4), groundY + v * h);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(70,66,60,0.5)';
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = ALPINE.midRockShade;
  c.beginPath();
  c.moveTo(x + 0.02 * w, groundY - h);
  c.lineTo(x + 0.22 * w, groundY - 0.8 * h);
  c.lineTo(x + 0.38 * w, groundY - 0.62 * h);
  c.lineTo(x + 0.5 * w, groundY);
  c.lineTo(x + 0.1 * w, groundY);
  c.closePath();
  c.fill();
  c.strokeStyle = ALPINE.graniteShade;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - 0.3 * w, groundY - 0.45 * h);
  c.lineTo(x + 0.05 * w, groundY - 0.4 * h);
  c.moveTo(x - 0.1 * w, groundY - 0.75 * h);
  c.lineTo(x - 0.02 * w, groundY - 0.2 * h);
  c.stroke();
}

/**
 * A fan of scree under a rock wall: a pale triangle of loose stones.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} x       top of the fan
 * @param {number} top
 * @param {number} bottom
 * @param {number} w       width at the bottom
 */
function drawScree(c, rng, x, top, bottom, w) {
  c.fillStyle = ALPINE.scree;
  c.beginPath();
  c.moveTo(x, top);
  c.lineTo(x + w / 2, bottom);
  c.lineTo(x - w / 2, bottom);
  c.closePath();
  c.fill();
  c.fillStyle = ALPINE.graniteShade;
  for (let i = 0; i < 18; i++) {
    const v = rng();
    const sx = x + between(rng, -0.5, 0.5) * w * v;
    const sy = top + (bottom - top) * v;
    c.fillRect(sx, sy, 3 + v * 4, 2 + v * 2);
  }
}

/**
 * The mountain's side in the middle layer: a high slope rising from the
 * valley, as tall as `amp`.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} amp
 * @param {string} colour
 */
function midSlope(c, rng, amp, colour) {
  const ridge = softRidge(rng, EDGE_Y.mid, amp, 3);
  fillUnder(c, ridge, 800, colour);
  return ridge;
}

/**
 * The four biomes of a massif of the high mountains, with its own far
 * mountains.
 * @param {(c: CanvasRenderingContext2D, p: import('../../../../shared/js/world/biomes/terrain.js').PaintContext) => void} farRange
 * @returns {Readonly<Record<'forest' | 'jneapan' | 'ridge' | 'cirque', import('../../../../shared/js/world/biomes/index.js').Biome>>}
 */
export function makeAlpineBiomes(farRange) {
  return Object.freeze({
    forest: {
      id: 'forest',
      far: farRange,
      mid(c, p) {
        const { rng } = p;
        const ridge = midSlope(c, rng, 230, ALPINE.midMeadow);
        // the forest climbs the lower half of the slope; meadows and rocks above it
        for (const row of [0, 1, 2]) {
          let x = EDGE_MARGIN - 30 + row * 7;
          while (x < TILE_WIDTH - EDGE_MARGIN + 30) {
            const top = ridge(x);
            const y = top + (EDGE_Y.mid + 120 - top) * (0.45 + row * 0.2) + between(rng, -6, 6);
            drawSpruce(c, x, y, between(rng, 34, 54) + row * 6, row ? 'mid' : 'far');
            x += between(rng, 10, 18);
          }
        }
        for (let i = 0; i < 3; i++) {
          const x = between(rng, 150, TILE_WIDTH - 150);
          drawCrag(c, rng, x, ridge(x) + 40, between(rng, 50, 90), between(rng, 30, 50));
        }
      },
      // nothing in the near layer: on a sloping trail all that stands near it
      // follows the trail (see back(), drawn by trail.js)
      near() {},
      // spruces on the slope behind the trail
      back(c, x, groundY, r, k, seed) {
        // the spruces of the valley are 20–30 m tall: far above Bubu, out of the top of the screen
        const tone = toneOf(seed);
        if (r < 0.6) drawTallSpruce(c, x, groundY, 460 + k * 200, tone);
        else if (r < 0.75) drawTallSpruce(c, x, groundY, 230 + k * 110, tone);
        else drawFlowerClump(c, x, groundY, 44 + k * 26, tone);
      },
    },

    jneapan: {
      id: 'jneapan',
      far: farRange,
      mid(c, p) {
        const { rng } = p;
        const ridge = midSlope(c, rng, 250, ALPINE.midMeadow);
        // dwarf pine in dark patches over the meadow, rocks showing through
        for (let i = 0; i < 26; i++) {
          const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
          const y = ridge(x) + between(rng, 30, EDGE_Y.mid + 110 - ridge(x));
          drawPineClump(c, x, y, between(rng, 26, 60));
        }
        for (let i = 0; i < 4; i++) {
          const x = between(rng, 150, TILE_WIDTH - 150);
          drawCrag(c, rng, x, ridge(x) + 30, between(rng, 40, 80), between(rng, 26, 46));
        }
        const front = softRidge(rng, EDGE_Y.mid + 60, 40, 2);
        fillUnder(c, x => Math.min(800, front(x)), 800, ALPINE.midMeadowShade);
      },
      // nothing in the near layer: on a sloping trail all that stands near it
      // follows the trail (see back(), drawn by trail.js)
      near() {},
      // dwarf pine and granite boulders on the slope behind the trail
      back(c, x, groundY, r, k, seed) {
        // dwarf pine (taller than Bubu), lone stunted spruces at the edge of the forest, boulders
        const tone = toneOf(seed);
        if (r < 0.5) drawPineClump(c, x, groundY, 200 + k * 160);
        else if (r < 0.62) drawTallSpruce(c, x, groundY, 300 + k * 140, tone);
        else if (r < 0.82) drawGranite(c, x, groundY, 80 + k * 90, 50 + k * 50);
        else drawFlowerClump(c, x, groundY, 40 + k * 24, tone);
      },
    },

    ridge: {
      id: 'ridge',
      far: farRange,
      mid(c, p) {
        const { rng } = p;
        const ridge = midSlope(c, rng, 270, ALPINE.midMeadowShade);
        // rock walls and crags along the crest, scree fans under them
        for (let i = 0; i < 5; i++) {
          const x = between(rng, 140, TILE_WIDTH - 140);
          const top = ridge(x) + 10;
          drawScree(c, rng, x, top + 30, Math.min(790, top + between(rng, 120, 200)), between(rng, 90, 160));
          drawCrag(c, rng, x, top + 50, between(rng, 70, 130), between(rng, 50, 90));
        }
        for (let i = 0; i < 10; i++) {
          const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
          drawPineClump(c, x, ridge(x) + between(rng, 120, 200), between(rng, 20, 40));
        }
      },
      // nothing in the near layer: on a sloping trail all that stands near it
      // follows the trail (see back(), drawn by trail.js)
      near() {},
      // crags and boulders behind the trail
      back(c, x, groundY, r, k, seed) {
        if (r < 0.4) drawCrag(c, createRng(seed), x, groundY, 140 + k * 110, 140 + k * 140);
        else if (r < 0.8) drawGranite(c, x, groundY, 70 + k * 80, 44 + k * 40);
        else drawPineClump(c, x, groundY, 160 + k * 100);
      },
    },

    cirque: {
      id: 'cirque',
      far: farRange,
      mid(c, p) {
        const { rng } = p;
        const ridge = midSlope(c, rng, 280, ALPINE.midRock);
        // the walls of the cirque: rock above, meadow and dwarf pine below
        const meadow = softRidge(rng, EDGE_Y.mid + 20, 120, 2);
        fillUnder(c, x => Math.max(ridge(x) + 60, meadow(x)), 800, ALPINE.midMeadow);
        for (let i = 0; i < 4; i++) {
          const x = between(rng, 160, TILE_WIDTH - 160);
          drawScree(c, rng, x, ridge(x) + 20, Math.min(780, ridge(x) + between(rng, 120, 180)), between(rng, 80, 140));
        }
        // a small lake at the bottom of the bowl
        const lx = between(rng, 400, TILE_WIDTH - 400);
        c.fillStyle = ALPINE.lake;
        c.beginPath();
        c.ellipse(lx, EDGE_Y.mid + 70, between(rng, 120, 200), 16, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.4)';
        c.fillRect(lx - 60, EDGE_Y.mid + 66, 80, 3);
        for (let i = 0; i < 12; i++) {
          const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
          drawPineClump(c, x, EDGE_Y.mid + between(rng, 30, 120), between(rng, 22, 44));
        }
      },
      // nothing in the near layer: on a sloping trail all that stands near it
      // follows the trail (see back(), drawn by trail.js)
      near() {},
      // granite boulders and a little dwarf pine behind the trail
      back(c, x, groundY, r, k, seed) {
        if (r < 0.5) drawGranite(c, x, groundY, 80 + k * 110, 50 + k * 70);
        else if (r < 0.8) drawPineClump(c, x, groundY, 180 + k * 140);
        else drawFlowerClump(c, x, groundY, 40 + k * 24, toneOf(seed));
      },
    },
  });
}

/** The landscapes of the Parâng hike. */
export const PARANG_BIOMES = makeAlpineBiomes(drawParangRange);
/** The landscapes of the Retezat hike. */
export const RETEZAT_BIOMES = makeAlpineBiomes(drawRetezatRange);
