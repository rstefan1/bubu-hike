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
 * Near layer: only what stands behind the trail matters (on a sloping
 * trail the mountain's slope covers everything below it, see trail.js),
 * and nothing there is taller than the layer (its top is at y 480).
 */

import { between } from '../../../../shared/js/core/random.js';
import { drawNearGround, EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';
import { drawSpruce } from './summer.js';

/** The colours of the high mountains in summer. */
const ALPINE = Object.freeze({
  farRock: '#8e9bb3',
  farShade: '#7685a0',
  farLight: '#a7b2c6',
  snow: '#eef3f9',
  midMeadow: '#93b665',
  midMeadowShade: '#7fa457',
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
 * A clump of dwarf mountain pine: low, dark, rounded, many branches.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 */
function drawPineClump(c, x, groundY, w) {
  const h = w * 0.45;
  c.fillStyle = ALPINE.pine;
  for (const [dx, dy, r] of [[-0.3, 0.1, 0.32], [0, 0, 0.4], [0.32, 0.08, 0.3], [0.12, -0.25, 0.26], [-0.16, -0.2, 0.24]]) {
    c.beginPath();
    c.ellipse(x + dx * w, groundY - h * 0.5 + dy * h, r * w, r * h * 1.6, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = ALPINE.pineLight;
  for (const [dx, dy, r] of [[-0.18, -0.3, 0.14], [0.14, -0.4, 0.12], [0.36, -0.12, 0.1]]) {
    c.beginPath();
    c.ellipse(x + dx * w, groundY - h * 0.5 + dy * h, r * w, r * h * 1.4, 0, 0, Math.PI * 2);
    c.fill();
  }
}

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
      near(c, p) {
        const { rng } = p;
        drawNearGround(c, { ...p.pal, ground: ALPINE.nearMeadow });
        let x = EDGE_MARGIN;
        while (x < TILE_WIDTH - EDGE_MARGIN - 60) {
          const h = between(rng, 150, 245);
          x = Math.max(x, h * 0.46 + 2);
          drawSpruce(c, Math.min(x, TILE_WIDTH - h * 0.46 - 2), EDGE_Y.near + between(rng, 0, 12), h);
          x += between(rng, h * 0.35, h * 0.8);
        }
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
      near(c, p) {
        const { rng } = p;
        drawNearGround(c, { ...p.pal, ground: ALPINE.nearMeadow });
        for (let i = 0; i < 6; i++) {
          drawPineClump(c, between(rng, 140, TILE_WIDTH - 140), EDGE_Y.near + between(rng, 6, 18), between(rng, 120, 230));
        }
        for (let i = 0; i < 3; i++) {
          drawGranite(c, between(rng, 120, TILE_WIDTH - 120), EDGE_Y.near + between(rng, 4, 14), between(rng, 60, 130), between(rng, 40, 80));
        }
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
      near(c, p) {
        const { rng } = p;
        drawNearGround(c, { ...p.pal, ground: ALPINE.nearMeadow });
        for (let i = 0; i < 4; i++) {
          const x = between(rng, 160, TILE_WIDTH - 160);
          drawScree(c, rng, x, EDGE_Y.near - 80, EDGE_Y.near + 14, between(rng, 160, 260));
          drawCrag(c, rng, x, EDGE_Y.near + 10, between(rng, 120, 200), between(rng, 110, 230));
        }
        for (let i = 0; i < 4; i++) {
          drawGranite(c, between(rng, 100, TILE_WIDTH - 100), EDGE_Y.near + between(rng, 6, 16), between(rng, 50, 110), between(rng, 30, 60));
        }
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
      near(c, p) {
        const { rng } = p;
        drawNearGround(c, { ...p.pal, ground: ALPINE.nearMeadow });
        for (let i = 0; i < 6; i++) {
          drawGranite(c, between(rng, 100, TILE_WIDTH - 100), EDGE_Y.near + between(rng, 4, 16), between(rng, 60, 160), between(rng, 40, 100));
        }
        for (let i = 0; i < 3; i++) {
          drawPineClump(c, between(rng, 140, TILE_WIDTH - 140), EDGE_Y.near + between(rng, 6, 16), between(rng, 100, 180));
        }
      },
    },
  });
}

/** The landscapes of the Parâng hike. */
export const PARANG_BIOMES = makeAlpineBiomes(drawParangRange);
/** The landscapes of the Retezat hike. */
export const RETEZAT_BIOMES = makeAlpineBiomes(drawRetezatRange);
