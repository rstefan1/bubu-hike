/**
 * @file The spring of the hikes: the palette and the slope of a May day,
 * and the landscapes of the Ceahlău hike, each painting one tile of the
 * far, middle and near layers of the shared landscape (see
 * shared/js/world/biomes/index.js for the painters' contract).
 *
 *   beech   the beech forest above Durău, its leaves just out (a light,
 *           fresh green, a few crowns still bare), dark firs among them,
 *           brooks swollen with melting snow;
 *   upper   higher up, towards Cabana Dochia: spruce forest thinning out,
 *           the first dwarf pine, the last patches of snow in the shade;
 *   towers  the top of Ceahlău: meadows and dwarf pine, and the towers of
 *           conglomerate (a rock of pebbles stuck together) that the
 *           mountain is famous for, Panaghia and Toaca among them.
 *
 * The far mountains are the rounded ridges of the Eastern Carpathians,
 * their tops still white. Sizes behind the trail are those of the other
 * hikes (Bubu is 150 tall; a beech of 25–30 m rises far above the screen).
 */

import { between } from '../../../../shared/js/core/random.js';
import { EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';
import { drawPineClump } from './alpine.js';
import { drawFern, drawSpruce, drawTallSpruce, toneOf } from './summer.js';

/** @type {import('../../../../shared/js/world/biomes/terrain.js').Palette} */
export const SPRING = Object.freeze({
  ground: '#9fd16a',
  groundDeep: '#8bb862',
  midGround: '#6c9e45',
  midShade: '#5b8a3b',
  far: '#97aecb',
  farShade: '#8299ba',
  farSnow: '#f2f6fb',
  fir: '#2d6a45',
  firShade: '#22573a',
  bare: '#7b5e48',
  field: '#c6dc8a',
  snow: '#f4f8ff',
  snowy: false,
});

/**
 * The slope of a spring forest: new grass, bright and short, with crocuses
 * (purple), snowdrops (white) and primroses (yellow); butterflies.
 * @type {import('../trail.js').SlopeStyle}
 */
export const SPRING_SLOPE = Object.freeze({
  back: '#a4d06e',
  ground: '#9ccb66',
  groundMid: '#92c05e',
  groundDeep: '#86b257',
  patches: ['#aad673', '#8fbc5b', '#b5dc7c', '#96c262'],
  trail: '#b9a27c',
  trailEdge: '#9c8662',
  stone: '#9b948a',
  flowers: ['#9a6ad6', '#ffffff', '#f5d43a', '#b98ae6'],
  grass: 'rgba(70,120,45,0.55)',
});

/** The colours of the conglomerate of Ceahlău: light, body, shade, the pebbles in it. */
export const CONGLOMERATE = Object.freeze({ light: '#cbbfa8', mid: '#b1a58e', shade: '#8f846f', pebble: '#7d7466', pebbleLight: '#ddd3c0' });

/** The fresh greens of beech crowns in May: body, light, shade, outline. */
const CROWN_TONES = [
  ['#86c24e', '#a6dc6c', '#68a33a', '#3f6e22'],
  ['#9ccc55', '#bde279', '#7aaa3e', '#4c7426'],
  ['#74b54a', '#96d066', '#579337', '#36631f'],
];

/** The round masses of a crown: [dx (crown widths), dy (tree heights), radius (crown widths)]. */
const CROWN = [[0, -0.12, 0.5], [-0.55, 0.02, 0.42], [0.55, 0.0, 0.44], [-0.25, 0.12, 0.42], [0.3, 0.13, 0.42], [0.05, -0.22, 0.36]];
const CROWN_SHADE = [[0.6, 0.06, 0.3], [0.3, 0.2, 0.3], [-0.2, 0.2, 0.26]];
const CROWN_LIGHT = [[-0.35, -0.08, 0.22], [-0.05, -0.27, 0.18], [-0.65, 0.02, 0.16]];

/**
 * A tall beech in May: the smooth grey trunk and limbs, a crown of light
 * new leaves, thinner than in summer (the twigs show through it).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {number} tone  0..1
 */
export function drawSpringBeech(c, x, groundY, h, tone) {
  const [body, light, shade, line] = CROWN_TONES[Math.floor(tone * CROWN_TONES.length) % CROWN_TONES.length];
  const w = h * 0.36;
  c.strokeStyle = '#8c877e';
  c.lineCap = 'round';
  c.lineWidth = h * 0.05;
  c.beginPath();
  c.moveTo(x, groundY);
  c.lineTo(x, groundY - h * 0.42);
  c.moveTo(x, groundY - h * 0.36);
  c.quadraticCurveTo(x - w * 0.2, groundY - h * 0.5, x - w * 0.42, groundY - h * 0.58);
  c.moveTo(x, groundY - h * 0.4);
  c.quadraticCurveTo(x + w * 0.16, groundY - h * 0.55, x + w * 0.36, groundY - h * 0.64);
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.25)';
  c.lineWidth = h * 0.014;
  c.beginPath();
  c.moveTo(x - h * 0.015, groundY);
  c.lineTo(x - h * 0.015, groundY - h * 0.4);
  c.stroke();
  const cy = groundY - h * 0.68;
  /** @param {number[][]} list @param {string} fill @param {number} grow @param {boolean} [outline] */
  const masses = (list, fill, grow, outline = false) => {
    c.fillStyle = fill;
    c.beginPath();
    for (const [dx, dy, r] of list) {
      c.moveTo(x + dx * w + r * w * grow, cy + dy * h);
      c.arc(x + dx * w, cy + dy * h, r * w * grow, 0, Math.PI * 2);
    }
    if (outline) {
      c.lineWidth = 2.5;
      c.strokeStyle = line;
      c.stroke();
    }
    c.fill();
  };
  // (the young leaves: the masses a little smaller, with gaps between them)
  masses(CROWN, body, 0.86, true);
  masses(CROWN_SHADE, shade, 0.86);
  masses(CROWN_LIGHT, light, 0.9);
  c.strokeStyle = '#6f675c';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - w * 0.42, cy + h * 0.1);
  c.lineTo(x - w * 0.9, cy - h * 0.02);
  c.moveTo(x + w * 0.5, cy + h * 0.12);
  c.lineTo(x + w * 0.92, cy + h * 0.02);
  c.stroke();
}

/**
 * A small tree of the middle layer: a light green crown (a beech in new
 * leaf), now and then a white one (a wild cherry in flower).
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 */
function drawMidSpringTree(c, rng, x, groundY, h) {
  const blossom = rng() < 0.08;
  const [body, light] = blossom ? ['#f3eef0', '#ffffff'] : CROWN_TONES[Math.floor(rng() * CROWN_TONES.length)];
  c.fillStyle = '#5b4a3a';
  c.fillRect(x - h * 0.035, groundY - h * 0.4, h * 0.07, h * 0.4);
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(x, groundY - h * 0.68, h * 0.34, h * 0.32, 0, 0, Math.PI * 2);
  c.ellipse(x - h * 0.2, groundY - h * 0.5, h * 0.22, h * 0.2, 0, 0, Math.PI * 2);
  c.ellipse(x + h * 0.22, groundY - h * 0.52, h * 0.22, h * 0.2, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = light;
  c.beginPath();
  c.ellipse(x - h * 0.1, groundY - h * 0.8, h * 0.15, h * 0.11, 0, 0, Math.PI * 2);
  c.fill();
}

/**
 * A wooded slope of the middle layer: rows of small trees, light green
 * beeches with dark spruces among them (more spruces higher up).
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {(x: number) => number} ridge
 * @param {number} gap
 * @param {number} spruces  share of spruces (0..1)
 */
function midSpringForest(c, rng, ridge, gap, spruces) {
  for (const row of [0, 1, 2]) {
    let x = EDGE_MARGIN - 40 + row * 13;
    while (x < TILE_WIDTH - EDGE_MARGIN + 40) {
      const y = Math.min(800, ridge(x) + 6 + row * between(rng, 14, 30));
      const h = between(rng, 34, 56) + row * 9;
      if (rng() < spruces) drawSpruce(c, x, y, h * 1.15, row ? 'mid' : 'far');
      else drawMidSpringTree(c, rng, x, y, h);
      x += between(rng, gap, gap * 1.7);
    }
  }
}

/**
 * The far ridges of the Eastern Carpathians in May: long and rounded, in
 * two rows, the tops of the back row still white with snow.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 * @param {number} height
 */
function drawSpringRange(c, p, height) {
  const { rng, pal } = p;
  const back = softRidge(rng, EDGE_Y.far, height, 3);
  fillUnder(c, back, 720, pal.far);
  // the snow left on the highest tops: a white cap down to a ragged line
  const line = (/** @type {number} */ x) => back(x) + 26 + 10 * Math.sin(x * 0.05) + 6 * Math.sin(x * 0.13);
  c.fillStyle = pal.farSnow;
  c.beginPath();
  const top = Math.min(...Array.from({ length: 33 }, (_, i) => back((i * TILE_WIDTH) / 32)));
  const snowLine = top + height * 0.35;
  c.moveTo(0, back(0));
  for (let x = 0; x <= TILE_WIDTH; x += 8) c.lineTo(x, back(x));
  for (let x = TILE_WIDTH; x >= 0; x -= 8) c.lineTo(x, Math.max(back(x), Math.min(line(x), snowLine)));
  c.closePath();
  c.fill();
  const front = softRidge(rng, EDGE_Y.far, height * 0.55, 2);
  fillUnder(c, front, 720, pal.farShade);
}

/**
 * A patch of old snow left in the shade (spring): flat and grey-white,
 * its edge melting into wet ground.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 */
export function drawSnowPatch(c, x, groundY, w) {
  c.fillStyle = 'rgba(90,110,70,0.35)';
  c.beginPath();
  c.ellipse(x, groundY - 2, w * 0.58, w * 0.1, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#eef3f8';
  c.beginPath();
  c.moveTo(x - w * 0.5, groundY - 2);
  c.quadraticCurveTo(x - w * 0.4, groundY - w * 0.14, x - w * 0.1, groundY - w * 0.13);
  c.quadraticCurveTo(x + w * 0.2, groundY - w * 0.2, x + w * 0.46, groundY - 4);
  c.closePath();
  c.fill();
  c.fillStyle = '#d4dde8';
  c.beginPath();
  c.moveTo(x - w * 0.1, groundY - 3);
  c.quadraticCurveTo(x + w * 0.2, groundY - w * 0.12, x + w * 0.46, groundY - 4);
  c.closePath();
  c.fill();
}

/**
 * A tower of conglomerate: a tall, rounded rock, its sides knobbly with the
 * pebbles stuck in it, darker at the foot, a few clumps of grass on its
 * ledges (the towers of the top of Ceahlău, like Panaghia).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} h
 * @param {number} [seed=0]  varies the outline and the pebbles
 */
export function drawConglomerateTower(c, x, groundY, w, h, seed = 0) {
  const s = toneOf(seed + 1);
  const lean = (s - 0.5) * 0.16;
  c.fillStyle = CONGLOMERATE.mid;
  c.beginPath();
  c.moveTo(x - w * 0.5, groundY);
  c.bezierCurveTo(x - w * 0.56, groundY - h * 0.5, x - w * (0.42 - lean), groundY - h * 0.88, x - w * (0.12 - lean), groundY - h);
  c.bezierCurveTo(x + w * (0.12 + lean), groundY - h * 1.04, x + w * (0.44 + lean), groundY - h * 0.86, x + w * 0.44, groundY - h * 0.5);
  c.quadraticCurveTo(x + w * 0.5, groundY - h * 0.2, x + w * 0.54, groundY);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(70,62,50,0.55)';
  c.lineWidth = Math.max(2, w * 0.012);
  c.stroke();
  // the shaded right side
  c.save();
  c.clip();
  c.fillStyle = CONGLOMERATE.shade;
  c.beginPath();
  c.moveTo(x + w * (0.1 + lean), groundY - h * 1.05);
  c.quadraticCurveTo(x + w * 0.1, groundY - h * 0.4, x + w * 0.2, groundY);
  c.lineTo(x + w * 0.7, groundY);
  c.lineTo(x + w * 0.7, groundY - h * 1.1);
  c.closePath();
  c.fill();
  c.fillStyle = CONGLOMERATE.light;
  c.beginPath();
  c.ellipse(x - w * 0.24, groundY - h * 0.72, w * 0.12, h * 0.22, 0.1, 0, Math.PI * 2);
  c.fill();
  // the pebbles in the rock, and the bands it was laid down in
  c.fillStyle = CONGLOMERATE.pebble;
  c.beginPath();
  for (let i = 0; i < 40; i++) {
    const u = toneOf(seed * 7 + i * 3.1) - 0.5;
    const v = toneOf(seed * 3 + i * 5.7);
    const r = w * (0.012 + 0.018 * toneOf(i * 1.3 + seed));
    const px = x + u * w * 0.9;
    const py = groundY - v * h;
    c.moveTo(px + r, py);
    c.ellipse(px, py, r, r * 0.75, 0, 0, Math.PI * 2);
  }
  c.fill();
  c.strokeStyle = 'rgba(110,98,80,0.5)';
  c.lineWidth = Math.max(1.5, w * 0.01);
  c.beginPath();
  for (let k = 1; k < 5; k++) {
    const y = groundY - (k * h) / 5;
    c.moveTo(x - w * 0.6, y + w * 0.04);
    c.quadraticCurveTo(x, y - w * 0.03, x + w * 0.6, y + w * 0.02);
  }
  c.stroke();
  c.restore();
  // grass on two ledges
  c.fillStyle = '#6f9e48';
  c.beginPath();
  c.ellipse(x - w * 0.3, groundY - h * 0.4, w * 0.1, h * 0.02 + 3, 0, Math.PI, 0);
  c.fill();
  c.beginPath();
  c.ellipse(x + w * 0.15, groundY - h * 0.66, w * 0.08, h * 0.02 + 3, 0, Math.PI, 0);
  c.fill();
}

/**
 * Spring flowers by the trail: a small clump of crocuses (purple cups),
 * snowdrops (white, hanging) or globeflowers (round and yellow, higher up).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} s
 * @param {number} tone  0..1, which flower
 */
export function drawSpringFlowers(c, x, groundY, s, tone) {
  const kind = Math.floor(tone * 3) % 3;
  c.strokeStyle = '#4f9a3a';
  c.lineWidth = Math.max(2, s * 0.05);
  c.lineCap = 'round';
  c.beginPath();
  for (let k = -2; k <= 2; k++) {
    c.moveTo(x + k * s * 0.12, groundY);
    c.lineTo(x + k * s * 0.16, groundY - s * (0.5 + 0.12 * ((k + 5) % 3)));
  }
  c.stroke();
  for (let k = -2; k <= 2; k += 2) {
    const fx = x + k * s * 0.16;
    const fy = groundY - s * (0.5 + 0.12 * ((k + 5) % 3));
    if (kind === 0) {
      c.fillStyle = '#9a6ad6';
      c.beginPath();
      c.moveTo(fx - s * 0.1, fy - s * 0.2);
      c.quadraticCurveTo(fx - s * 0.11, fy + s * 0.02, fx, fy + s * 0.02);
      c.quadraticCurveTo(fx + s * 0.11, fy + s * 0.02, fx + s * 0.1, fy - s * 0.2);
      c.lineTo(fx + s * 0.03, fy - s * 0.12);
      c.lineTo(fx, fy - s * 0.24);
      c.lineTo(fx - s * 0.03, fy - s * 0.12);
      c.closePath();
      c.fill();
    } else if (kind === 1) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(fx + s * 0.04, fy + s * 0.08, s * 0.05, s * 0.09, 0.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#7ccf5a';
      c.fillRect(fx + s * 0.02, fy + s * 0.15, s * 0.04, s * 0.02);
    } else {
      c.fillStyle = '#f4cf2a';
      c.beginPath();
      c.arc(fx, fy - s * 0.04, s * 0.09, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffe577';
      c.beginPath();
      c.arc(fx - s * 0.03, fy - s * 0.07, s * 0.035, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/**
 * A brook swollen with melting snow, at the foot of the middle layer:
 * brown-green and fast, white where it runs over stones.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} top
 */
function drawMeltwater(c, rng, top) {
  c.fillStyle = '#6d9ea0';
  c.fillRect(0, top, TILE_WIDTH, 800 - top);
  c.strokeStyle = 'rgba(255,255,255,0.7)';
  c.lineWidth = 2.5;
  c.beginPath();
  for (let i = 0; i < 18; i++) {
    const x = between(rng, 0, TILE_WIDTH - 50);
    const y = top + between(rng, 4, 800 - top - 4);
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 14, y - 4, x + between(rng, 24, 50), y);
  }
  c.stroke();
}

/** The tall beeches just behind the trail, lowest and highest. */
const NEAR_BEECH = [460, 640];

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const beech = {
  id: 'beech',

  far(c, p) {
    drawSpringRange(c, p, 220);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 200, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    midSpringForest(c, rng, ridge, 11, 0.3);
    drawMeltwater(c, rng, 780);
  },

  near() {},

  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.42) drawSpringBeech(c, x, groundY, NEAR_BEECH[0] + k * (NEAR_BEECH[1] - NEAR_BEECH[0]), tone);
    else if (r < 0.56) drawTallSpruce(c, x, groundY, 440 + k * 180, tone);
    else if (r < 0.7) drawSpringBeech(c, x, groundY, 200 + k * 100, tone);
    else if (r < 0.84) drawSpringFlowers(c, x, groundY, 50 + k * 26, tone * 0.66);
    else drawFern(c, x, groundY, 40 + k * 24);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const upper = {
  id: 'upper',

  far(c, p) {
    drawSpringRange(c, p, 250);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 230, 3);
    fillUnder(c, ridge, 800, pal.midShade);
    midSpringForest(c, rng, ridge, 10, 0.85);
    // the last snow in the gullies of the slope
    c.fillStyle = '#eef3f8';
    for (let i = 0; i < 4; i++) {
      const sx = between(rng, 120, TILE_WIDTH - 120);
      const sy = ridge(sx) + between(rng, 8, 30);
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(sx + 14, sy + between(rng, 40, 80));
      c.lineTo(sx - 10, sy + between(rng, 30, 60));
      c.closePath();
      c.fill();
    }
  },

  near() {},

  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.45) drawTallSpruce(c, x, groundY, 420 + k * 200, tone);
    else if (r < 0.58) drawPineClump(c, x, groundY, 180 + k * 120);
    else if (r < 0.74) drawSnowPatch(c, x, groundY, 160 + k * 120);
    else if (r < 0.88) drawSpringFlowers(c, x, groundY, 46 + k * 24, tone);
    else drawTallSpruce(c, x, groundY, 220 + k * 100, tone);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const towers = {
  id: 'towers',

  far(c, p) {
    drawSpringRange(c, p, 200);
  },

  mid(c, p) {
    const { rng } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 180, 3);
    fillUnder(c, ridge, 800, '#7aa64e');
    // dwarf pine in dark patches, towers of conglomerate on the edge of the top
    for (let i = 0; i < 18; i++) {
      const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
      drawPineClump(c, x, ridge(x) + between(rng, 30, EDGE_Y.mid + 100 - ridge(x)), between(rng, 24, 50));
    }
    for (let i = 0; i < 3; i++) {
      const x = between(rng, 160, TILE_WIDTH - 160);
      drawConglomerateTower(c, x, ridge(x) + 40, between(rng, 40, 70), between(rng, 70, 130), i + x);
    }
    const front = softRidge(rng, EDGE_Y.mid + 60, 40, 2);
    fillUnder(c, x => Math.min(800, front(x)), 800, '#6c9845');
  },

  near() {},

  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.22) drawConglomerateTower(c, x, groundY + 6, 150 + k * 120, 260 + k * 260, seed);
    else if (r < 0.5) drawPineClump(c, x, groundY, 190 + k * 140);
    else if (r < 0.62) drawSnowPatch(c, x, groundY, 150 + k * 110);
    else if (r < 0.82) drawSpringFlowers(c, x, groundY, 46 + k * 24, 0.7 + tone * 0.3);
    else drawSpringFlowers(c, x, groundY, 44 + k * 20, tone * 0.33);
  },
};

/** The biomes of the Ceahlău hike, by id (see the segments of its trail data). */
export const CEAHLAU_BIOMES = Object.freeze({ beech, upper, towers });

/** The look of the spring hikes (see TrailView). */
export const SPRING_LOOK = Object.freeze({ palette: SPRING, slope: SPRING_SLOPE });
