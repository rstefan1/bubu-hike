/**
 * @file The winter of the hikes: the palette and the slope of a January
 * day, and the landscapes of the Bucegi hike, each painting one tile of
 * the far, middle and near layers of the shared landscape (see
 * shared/js/world/biomes/index.js for the painters' contract).
 *
 *   prahova  Bușteni, in the Prahova valley: the huge walls of Caraiman and
 *            Coștila over the town, their gullies full of snow, the Heroes'
 *            Cross on the edge of Caraiman, spruce forests under snow and
 *            wooden houses with white roofs;
 *   plateau  the Bucegi plateau, high above the forest: wide white waves,
 *            rocks coated with rime (chiciură), the wooden poles that mark
 *            the trail in winter, rounded white tops far away;
 *   crags    round Babele and the Sphinx: rocks the wind has carved into
 *            mushrooms and towers, under caps of snow;
 *   edge     the edge of the plateau above Piatra Arsă: the first spruces
 *            again, dwarf pines buried in snow.
 *
 * Everything is painted white from the start (no snow cover turning on):
 * the palette says `snowy`, so the shared painters add their snow caps too.
 * Sizes behind the trail are those of the summer hikes (Bubu is 150 tall).
 */

import { between } from '../../../../shared/js/core/random.js';
import { drawFir, drawHouse } from '../../../../shared/js/gfx/shapes.js';
import { EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';
import { drawSnowyRock } from '../trail.js';
import { drawTallSpruce, toneOf } from './summer.js';

/** @type {import('../../../../shared/js/world/biomes/terrain.js').Palette} */
export const WINTER = Object.freeze({
  ground: '#eef3fa',
  groundDeep: '#dfe7f2',
  midGround: '#e3eaf4',
  midShade: '#cbd7e8',
  far: '#c8d5e8',
  farShade: '#a9bbd6',
  farSnow: '#f7faff',
  fir: '#2d5a48',
  firShade: '#234a3b',
  bare: '#6d5a4c',
  field: '#e8eef6',
  snow: '#f7faff',
  snowy: true,
});

/**
 * The slope under snow: white with blue shadows, the trail trodden harder
 * and greyer, the boot prints of those who went before (see trail.js).
 * @type {import('../trail.js').SlopeStyle}
 */
export const WINTER_SLOPE = Object.freeze({
  back: '#f3f7fc',
  ground: '#eaf0f8',
  groundMid: '#e1e9f4',
  groundDeep: '#d7e1ef',
  patches: ['#f5f8fd', '#dde6f2', '#f0f4fa', '#d9e3f0'],
  trail: '#d5dfeb',
  trailEdge: '#bccadc',
  stone: '#a9b3bf',
  snow: true,
});

/** The snow on the boughs. */
const SNOW = '#f7faff';
/** The blue shadow of snow. */
const SNOW_SHADE = '#d3deee';

/**
 * A tall spruce just behind the trail, its boughs bent under the snow: the
 * summer spruce, then a cap on its top and a lump of snow on every tier.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {number} tone
 */
export function drawSnowySpruce(c, x, groundY, h, tone) {
  drawTallSpruce(c, x, groundY, h, tone);
  const half = h * 0.24;
  const tiers = 7;
  const step = (h * 0.86) / tiers;
  c.fillStyle = SNOW;
  c.beginPath();
  for (let i = 0; i < tiers; i++) {
    const top = groundY - h + i * step;
    const bottom = top + step * 1.7;
    const w = half * (0.22 + (0.78 * (i + 1)) / tiers);
    // the snow lying on the bough tips along the tier's lower edge
    for (const f of [-0.78, -0.4, 0, 0.42, 0.8]) {
      const bx = x + f * w;
      const by = bottom - step * (0.2 + 0.1 * (1 - Math.abs(f)));
      c.moveTo(bx + w * 0.2, by);
      c.ellipse(bx, by, w * 0.2, step * 0.13, 0, Math.PI, Math.PI * 2);
    }
  }
  // the cap on the top
  const tip = groundY - h;
  c.moveTo(x, tip - 2);
  c.lineTo(x + half * 0.2, tip + step * 0.8);
  c.quadraticCurveTo(x, tip + step * 0.6, x - half * 0.2, tip + step * 0.8);
  c.closePath();
  c.fill();
}

/**
 * A dwarf pine (jneapăn) almost buried: a low white mound with dark green
 * tufts showing through.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 */
export function drawBuriedDwarfPine(c, x, groundY, w) {
  c.fillStyle = '#2f5a45';
  c.beginPath();
  c.ellipse(x - w * 0.18, groundY - w * 0.16, w * 0.3, w * 0.16, 0, 0, Math.PI * 2);
  c.moveTo(x + w * 0.22 + w * 0.26, groundY - w * 0.14);
  c.ellipse(x + w * 0.22, groundY - w * 0.14, w * 0.26, w * 0.14, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = SNOW;
  c.beginPath();
  c.ellipse(x, groundY - w * 0.1, w * 0.5, w * 0.16, 0, Math.PI, Math.PI * 2);
  c.moveTo(x - w * 0.12 + w * 0.22, groundY - w * 0.2);
  c.ellipse(x - w * 0.12, groundY - w * 0.2, w * 0.22, w * 0.1, 0, 0, Math.PI * 2);
  c.moveTo(x + w * 0.26 + w * 0.16, groundY - w * 0.2);
  c.ellipse(x + w * 0.26, groundY - w * 0.2, w * 0.16, w * 0.08, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = SNOW_SHADE;
  c.fillRect(x - w * 0.5, groundY - w * 0.04, w, w * 0.04);
}

/**
 * Rime (chiciură): the ice that the freezing fog leaves on rocks and
 * poles, growing in feathers towards the wind. Drawn on the `side` the
 * wind comes from (−1 left, 1 right), over a shape `w` × `h` standing on
 * groundY at x.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} h
 * @param {-1 | 1} side
 */
export function drawRimeFeathers(c, x, groundY, w, h, side) {
  c.fillStyle = 'rgba(250,252,255,0.95)';
  c.strokeStyle = 'rgba(190,210,235,0.9)';
  c.lineWidth = Math.max(1, w * 0.01);
  const n = Math.max(3, Math.round(h / 16));
  for (let i = 0; i < n; i++) {
    const y = groundY - h * (0.15 + (0.75 * i) / n);
    const len = w * (0.18 + 0.1 * Math.sin(i * 2.3 + 1));
    const bx = x + side * w * (0.38 - 0.12 * Math.abs(i / n - 0.6));
    c.beginPath();
    c.moveTo(bx, y - h * 0.05);
    c.quadraticCurveTo(bx + side * len * 0.7, y - h * 0.07, bx + side * len, y);
    c.quadraticCurveTo(bx + side * len * 0.6, y + h * 0.04, bx, y + h * 0.05);
    c.closePath();
    c.fill();
    c.stroke();
  }
}

/**
 * A rock of the plateau, grey conglomerate under a cap of snow, its wind
 * side furred with rime.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} h
 * @param {-1 | 1} [wind=-1]
 */
export function drawRimeRock(c, x, groundY, w, h, wind = -1) {
  c.fillStyle = '#8d939c';
  c.beginPath();
  c.moveTo(x - w * 0.5, groundY);
  c.quadraticCurveTo(x - w * 0.52, groundY - h * 0.8, x - w * 0.1, groundY - h);
  c.quadraticCurveTo(x + w * 0.45, groundY - h * 0.95, x + w * 0.5, groundY);
  c.closePath();
  c.fill();
  c.fillStyle = '#737a84';
  c.beginPath();
  c.moveTo(x + w * 0.1, groundY - h * 0.96);
  c.quadraticCurveTo(x + w * 0.45, groundY - h * 0.95, x + w * 0.5, groundY);
  c.lineTo(x + w * 0.12, groundY);
  c.closePath();
  c.fill();
  // pebbles set in the rock (it is a conglomerate)
  c.fillStyle = '#a7adb5';
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.arc(x - w * 0.3 + ((i * 37) % 60) / 100 * w, groundY - h * (0.2 + ((i * 23) % 50) / 100), w * 0.035, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = SNOW;
  c.beginPath();
  c.moveTo(x - w * 0.46, groundY - h * 0.62);
  c.quadraticCurveTo(x - w * 0.4, groundY - h * 1.1, x - w * 0.05, groundY - h * 1.06);
  c.quadraticCurveTo(x + w * 0.42, groundY - h * 1.02, x + w * 0.46, groundY - h * 0.6);
  c.quadraticCurveTo(x, groundY - h * 0.78, x - w * 0.46, groundY - h * 0.62);
  c.fill();
  drawRimeFeathers(c, x, groundY, w, h, wind);
  // the drift banked against its foot
  c.fillStyle = SNOW;
  c.beginPath();
  c.ellipse(x, groundY, w * 0.62, h * 0.14, 0, Math.PI, Math.PI * 2);
  c.fill();
}

/**
 * A wooden pole that marks the trail across the plateau in winter, when
 * the paint on the rocks is under the snow: a tall post with a band of the
 * trail's colour, rime on its wind side.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {string} [band='#d32f2f']
 * @param {-1 | 1} [wind=-1]  the side the wind comes from (the rime grows there)
 */
export function drawWinterPole(c, x, groundY, h, band = '#d32f2f', wind = -1) {
  const w = h * 0.06;
  c.fillStyle = '#7a5a3c';
  c.fillRect(x - w / 2, groundY - h, w, h);
  c.fillStyle = '#f2f2ee';
  c.fillRect(x - w / 2, groundY - h * 0.92, w, h * 0.2);
  c.fillStyle = band;
  c.fillRect(x - w / 2, groundY - h * 0.85, w, h * 0.065);
  drawRimeFeathers(c, x, groundY - h * 0.25, w * 2.2, h * 0.7, wind);
  c.fillStyle = SNOW;
  c.beginPath();
  c.ellipse(x, groundY - h, w * 0.75, w * 0.4, 0, Math.PI, Math.PI * 2);
  c.moveTo(x + w * 2.2, groundY);
  c.ellipse(x, groundY, w * 2.2, w * 0.7, 0, Math.PI, Math.PI * 2);
  c.fill();
}

/**
 * A rock carved by the wind, like Babele: a wide cap on a narrower foot
 * (the soft layer at the bottom wears away faster), snow on the cap.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {number} [lean=0]
 */
export function drawMushroomRock(c, x, groundY, h, lean = 0) {
  const w = h * 0.9;
  const neck = groundY - h * 0.55;
  c.fillStyle = '#8b8378';
  c.beginPath();
  c.moveTo(x - w * 0.3, groundY);
  c.quadraticCurveTo(x - w * 0.14, neck + h * 0.12, x - w * 0.16 + lean, neck);
  c.lineTo(x + w * 0.18 + lean, neck);
  c.quadraticCurveTo(x + w * 0.16, neck + h * 0.12, x + w * 0.32, groundY);
  c.closePath();
  c.fill();
  c.fillStyle = '#9d958a';
  c.beginPath();
  c.moveTo(x - w * 0.5 + lean, neck + h * 0.04);
  c.quadraticCurveTo(x - w * 0.55 + lean, groundY - h * 0.95, x + lean, groundY - h);
  c.quadraticCurveTo(x + w * 0.55 + lean, groundY - h * 0.95, x + w * 0.5 + lean, neck + h * 0.04);
  c.quadraticCurveTo(x + lean, neck - h * 0.04, x - w * 0.5 + lean, neck + h * 0.04);
  c.fill();
  c.fillStyle = '#7d7569';
  c.beginPath();
  c.moveTo(x + w * 0.1 + lean, groundY - h * 0.99);
  c.quadraticCurveTo(x + w * 0.55 + lean, groundY - h * 0.95, x + w * 0.5 + lean, neck + h * 0.04);
  c.quadraticCurveTo(x + w * 0.3 + lean, neck, x + w * 0.16 + lean, neck);
  c.closePath();
  c.fill();
  // the layers of the rock
  c.strokeStyle = 'rgba(80,70,60,0.35)';
  c.lineWidth = Math.max(1, h * 0.012);
  c.beginPath();
  for (const f of [0.68, 0.8]) {
    c.moveTo(x - w * 0.45 + lean, groundY - h * f);
    c.lineTo(x + w * 0.45 + lean, groundY - h * f + h * 0.02);
  }
  c.stroke();
  c.fillStyle = SNOW;
  c.beginPath();
  c.moveTo(x - w * 0.48 + lean, groundY - h * 0.82);
  c.quadraticCurveTo(x - w * 0.45 + lean, groundY - h * 1.07, x + lean, groundY - h * 1.05);
  c.quadraticCurveTo(x + w * 0.45 + lean, groundY - h * 1.07, x + w * 0.48 + lean, groundY - h * 0.8);
  c.quadraticCurveTo(x + lean, groundY - h * 0.9, x - w * 0.48 + lean, groundY - h * 0.82);
  c.fill();
  c.beginPath();
  c.ellipse(x, groundY, w * 0.5, h * 0.06, 0, Math.PI, Math.PI * 2);
  c.fill();
}

/**
 * The far mountains of the plateau: rounded white tops (Omu, Coștila seen
 * from behind), blue shadows on their right, in two rows.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 * @param {number} height
 */
function drawWhiteTops(c, p, height) {
  const { rng, pal } = p;
  const back = softRidge(rng, EDGE_Y.far, height, 3);
  fillUnder(c, back, 720, pal.farSnow);
  // the shaded sides: under the ridge, wherever it goes down to the right
  c.fillStyle = pal.far;
  c.beginPath();
  for (let x = 0; x <= TILE_WIDTH; x += 16) {
    const fall = back(x + 16) - back(x);
    if (fall <= 0) continue;
    c.moveTo(x, back(x) + 4);
    c.lineTo(x + 16, back(x + 16) + 4);
    c.lineTo(x + 16, back(x + 16) + 4 + fall * 6);
    c.lineTo(x, back(x) + 4 + fall * 4);
    c.closePath();
  }
  c.fill();
  const front = softRidge(rng, EDGE_Y.far, height * 0.5, 2);
  fillUnder(c, front, 720, '#e8eef7');
}

/**
 * The far mountains of the whole hike, the same behind every landscape: the
 * far layer moves so slowly that one of its tiles stays in sight from
 * Bușteni to Piatra Arsă, so it shows what is seen from everywhere: the
 * rounded white tops of the plateau and, on part of the tile, the steep
 * walls of Caraiman and Coștila (seen from below in Bușteni, and their
 * tops from the plateau), their gullies full of snow, snow on every ledge,
 * and on the edge of Caraiman the Heroes' Cross.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 */
function drawBucegiFar(c, p) {
  drawWhiteTops(c, p, 150);
  const { rng } = p;
  const edge = EDGE_Y.far;
  const x0 = between(rng, -100, 200);
  const x1 = x0 + between(rng, 800, 1050);
  const top = edge - between(rng, 330, 380);
  // the wall's crest: nearly flat, a few teeth, falling away at both ends
  const crest = (/** @type {number} */ x) => {
    const env = Math.max(0, Math.min(1, (x - x0) / 160, (x1 - x) / 220));
    return edge + 10 - (edge + 10 - top - 18 * Math.sin(x / 210 + 1) - 10 * Math.sin(x / 67)) * Math.sqrt(env);
  };
  fillUnder(c, crest, 720, '#9aa4b3');
  // the gullies (văi) of snow, running down from the edge
  c.fillStyle = '#eef3fa';
  for (let x = x0 + between(rng, 90, 160); x < x1 - 120; x += between(rng, 120, 220)) {
    const w = between(rng, 16, 34);
    c.beginPath();
    c.moveTo(x - w, crest(x) + 6);
    c.quadraticCurveTo(x - w * 0.2, edge - 120, x - w * 1.8, edge + 20);
    c.lineTo(x + w * 1.6, edge + 20);
    c.quadraticCurveTo(x + w * 0.3, edge - 120, x + w, crest(x) + 6);
    c.closePath();
    c.fill();
  }
  // the rock ribs between them
  c.strokeStyle = 'rgba(80,90,110,0.35)';
  c.lineWidth = 3;
  c.beginPath();
  for (let x = x0 + 120; x < x1 - 120; x += between(rng, 50, 90)) {
    c.moveTo(x, crest(x) + 20);
    c.lineTo(x + between(rng, -20, 20), edge - between(rng, 0, 60));
  }
  c.stroke();
  // snow on the plateau's edge, and on the ledges
  c.fillStyle = '#f7faff';
  c.beginPath();
  for (let x = x0; x <= x1; x += 16) c.lineTo(x, crest(x) - 2);
  for (let x = x1; x >= x0; x -= 16) c.lineTo(x, Math.min(edge + 10, crest(x) + 12 + 6 * Math.sin(x / 31)));
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(247,250,255,0.85)';
  for (let i = 0; i < 18; i++) {
    const x = between(rng, x0 + 100, x1 - 100);
    const y = between(rng, crest(x) + 40, edge - 30);
    c.beginPath();
    c.ellipse(x, y, between(rng, 14, 30), 3, -0.1, 0, Math.PI * 2);
    c.fill();
  }
  // the Heroes' Cross on the edge of Caraiman
  const cx = between(rng, x0 + 250, x1 - 300);
  const cy = crest(cx);
  c.strokeStyle = '#59606b';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(cx, cy);
  c.lineTo(cx, cy - 40);
  c.moveTo(cx - 12, cy - 28);
  c.lineTo(cx + 12, cy - 28);
  c.stroke();
}

/**
 * Rows of small snowy spruces over a slope of the middle layer.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {(x: number) => number} ridge
 * @param {number} gap
 * @param {number} [rows=3]
 */
function snowyForest(c, rng, ridge, gap, rows = 3) {
  for (let row = 0; row < rows; row++) {
    let x = EDGE_MARGIN - 40 + row * 13;
    while (x < TILE_WIDTH - EDGE_MARGIN + 40) {
      const y = Math.min(800, ridge(x) + 6 + row * between(rng, 14, 30));
      const h = between(rng, 40, 64) + row * 10;
      drawFir(c, x, y, h, { color: row ? '#2d5a48' : '#3d6a58', shade: row ? '#234a3b' : '#30594a', snowy: true, snow: SNOW });
      x += between(rng, gap, gap * 1.7);
    }
  }
}

/** The tall spruces just behind the trail, lowest and highest. */
const NEAR_SPRUCE = [440, 620];

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const prahova = {
  id: 'prahova',

  far(c, p) {
    drawBucegiFar(c, p);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 150, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    snowyForest(c, rng, ridge, 12);
    // the wooden houses of Bușteni at the foot, roofs white, smoke from the chimneys
    for (let x = between(rng, 40, 160); x < TILE_WIDTH - 120; x += between(rng, 160, 280)) {
      const y = 790;
      drawHouse(c, x, y, 70, 40, { wall: rng() < 0.5 ? '#9b6b47' : '#e9dcc3', roof: '#6d4c3a', snowy: true, chimney: true, windows: 2 });
      c.fillStyle = 'rgba(240,244,250,0.6)';
      c.beginPath();
      c.ellipse(x + 52, y - 92, 10, 7, 0, 0, Math.PI * 2);
      c.moveTo(x + 60 + 13, y - 108);
      c.ellipse(x + 60, y - 108, 13, 9, 0, 0, Math.PI * 2);
      c.fill();
    }
  },

  near() {},

  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.5) drawSnowySpruce(c, x, groundY, NEAR_SPRUCE[0] + k * (NEAR_SPRUCE[1] - NEAR_SPRUCE[0]), tone);
    else if (r < 0.66) drawSnowySpruce(c, x, groundY, 180 + k * 90, tone);
    else if (r < 0.8) drawSnowyRock(c, x, groundY + 4, 70 + k * 60, 40 + k * 30);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const plateau = {
  id: 'plateau',

  far(c, p) {
    drawBucegiFar(c, p);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 60, 2);
    fillUnder(c, ridge, 800, pal.midGround);
    // the waves of the plateau, their shadows blue
    c.fillStyle = pal.midShade;
    for (let i = 0; i < 7; i++) {
      const x = between(rng, 0, TILE_WIDTH);
      c.beginPath();
      c.ellipse(x, between(rng, ridge(x) + 30, 790), between(rng, 90, 200), between(rng, 6, 12), 0, 0, Math.PI);
      c.fill();
    }
    // small rimed rocks and marking poles far away
    for (let i = 0; i < 6; i++) {
      const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
      const y = between(rng, ridge(x) + 20, 780);
      if (i % 3 === 0) drawWinterPole(c, x, y, 40);
      else drawRimeRock(c, x, y, between(rng, 24, 44), between(rng, 14, 26));
    }
  },

  near() {},

  back(c, x, groundY, r, k) {
    if (r < 0.22) drawRimeRock(c, x, groundY + 4, 90 + k * 90, 50 + k * 60);
    else if (r < 0.36) drawWinterPole(c, x, groundY, 230 + k * 40);
    else if (r < 0.56) drawBuriedDwarfPine(c, x, groundY, 120 + k * 100);
    else if (r < 0.7) drawSnowyRock(c, x, groundY + 4, 60 + k * 50, 30 + k * 26);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const crags = {
  id: 'crags',

  far(c, p) {
    drawBucegiFar(c, p);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 90, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    for (let x = between(rng, 40, 140); x < TILE_WIDTH - 60; x += between(rng, 150, 300)) {
      drawMushroomRock(c, x, Math.min(790, ridge(x) + between(rng, 30, 70)), between(rng, 50, 90), between(rng, -6, 6));
    }
  },

  near() {},

  back(c, x, groundY, r, k) {
    if (r < 0.28) drawMushroomRock(c, x, groundY + 6, 170 + k * 140, (k - 0.5) * 20);
    else if (r < 0.5) drawRimeRock(c, x, groundY + 4, 100 + k * 90, 60 + k * 60);
    else if (r < 0.62) drawWinterPole(c, x, groundY, 230 + k * 40);
    else if (r < 0.76) drawSnowyRock(c, x, groundY + 4, 60 + k * 50, 30 + k * 26);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const edge = {
  id: 'edge',

  far(c, p) {
    drawBucegiFar(c, p);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 110, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    snowyForest(c, rng, ridge, 18, 2);
  },

  near() {},

  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.3) drawSnowySpruce(c, x, groundY, 300 + k * 200, tone);
    else if (r < 0.55) drawBuriedDwarfPine(c, x, groundY, 130 + k * 90);
    else if (r < 0.66) drawWinterPole(c, x, groundY, 230 + k * 40);
    else if (r < 0.8) drawSnowyRock(c, x, groundY + 4, 60 + k * 50, 30 + k * 26);
  },
};

/** The biomes of the Bucegi hike, by id (see the segments of its trail data). */
export const BUCEGI_BIOMES = Object.freeze({ prahova, plateau, crags, edge });

/** The look of the winter hikes (see TrailView). */
export const WINTER_LOOK = Object.freeze({ palette: WINTER, slope: WINTER_SLOPE });
