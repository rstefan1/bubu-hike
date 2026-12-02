/**
 * @file The big landscape at the top of the home page: a mountain trail in
 * the Romanian Carpathians. High rocky peaks with a glacial lake under them,
 * the alpine meadows, a forest of firs and beeches, a mountain hut, and in
 * front the trail itself, with its painted marking on a rock, on which a
 * child walks with Bubu in the backpack and Bujor, the sheepdog, ahead.
 * The same landscape is drawn in the colours and with the things of the
 * season home/season.js chose (the hikes themselves all happen in summer,
 * but the home page follows the calendar, like every Bubu game).
 *
 * It is one SVG, drawn once and never again: nothing moves on the home page
 * (cheap on old phones: no animation, no repainting).
 *
 * The picture is 2800 × 950 (x from -600 to 2200) and is cut to fit the
 * screen (the bottom is always shown): on a tall phone only the middle
 * (x 300–1300) is seen, on a wide and low strip the top of the sky is cut
 * away. So the hikers, the lake and the hut stay in the middle and in the
 * lower part; the two sides (x < 0, x > 1600) are mostly meadow, forest and
 * mountains, for wide screens. The trail crosses the picture at y ≈ 798,
 * where the posts of the title sign stand on wide screens (home/home.css).
 *
 * The scenery under the landscape (ground()) is 2000 wide (x from -200 to
 * 1800).
 */

/** @typedef {'winter' | 'spring' | 'summer' | 'autumn'} Season */

const H = 950;
/** the landscape, much wider than its middle (0–1600) at both sides */
const LX0 = -600;
const LX1 = 2200;
/** the scenery under the landscape */
const X0 = -200;
const X1 = 1800;
/** the middle line of the trail in front */
const TRAIL = 798;

/**
 * What the hikers wear in a season.
 * @typedef {object} Outfit
 * @property {string} jacket
 * @property {string} legs        trousers (or shorts, with `shorts`)
 * @property {boolean} shorts
 * @property {'sun' | 'wool' | 'hood'} cap   a sun cap, a woollen cap with a pompom, or the hood of a raincoat
 * @property {string} capColor
 */

/**
 * The colours (and a few things) of a season.
 * @typedef {object} Palette
 * @property {[string, string]} sky
 * @property {string} sun
 * @property {string} cloud
 * @property {[string, string]} rock             the far rocky peaks, their sunny faces
 * @property {number} caps                       how far down the peaks the snow comes (0: none)
 * @property {boolean} patches                   small patches of old snow in the gullies (summer)
 * @property {[string, string]} alpine           the alpine meadows above the forest, their shade
 * @property {[string, string]} lake             the water of the glacial lake (or its ice), its shore
 * @property {boolean} frozen
 * @property {string} conifer
 * @property {boolean} firSnow                   snow on the fir trees
 * @property {string[]} beech                    the crowns of the beeches among the firs
 * @property {string} meadow
 * @property {string} meadowDark                 also the colour of the page under the landscape (home/home.css)
 * @property {string} path                       the beaten earth (or snow) of the trail
 * @property {string[] | null} flowers           the flowers of the meadow, if any
 * @property {string[] | null} leaves            fallen leaves on the meadow, if any
 * @property {boolean} smoke                     smoke from the hut's chimney
 * @property {Outfit} outfit
 */

/** @type {Record<Season, Palette>} */
const PALETTES = {
  winter: {
    sky: ['#7fa8d8', '#e6f0fa'],
    sun: '#fff4d6',
    cloud: '#f4f7fb',
    rock: ['#9fb0c8', '#d3dded'],
    caps: 0.72,
    patches: false,
    alpine: ['#f4f8fd', '#dde7f3'],
    lake: ['#d9e8f5', '#ffffff'],
    frozen: true,
    conifer: '#2f5d4a',
    firSnow: true,
    beech: ['#8d7a6a', '#a38f7d'],
    meadow: '#f8fbff',
    meadowDark: '#eaf1fa',
    path: '#dfe7f1',
    flowers: null,
    leaves: null,
    smoke: true,
    outfit: { jacket: '#e53935', legs: '#2f3a5a', shorts: false, cap: 'wool', capColor: '#1e88e5' },
  },
  spring: {
    sky: ['#6fb8ee', '#d9f1ff'],
    sun: '#fff1a0',
    cloud: '#ffffff',
    rock: ['#8ea2bd', '#bccbe0'],
    caps: 0.4,
    patches: false,
    alpine: ['#9ccf78', '#86bd66'],
    lake: ['#5fa8dc', '#cfe9f7'],
    frozen: false,
    conifer: '#2f7040',
    firSnow: false,
    beech: ['#a8dc7a', '#c4ea8e'],
    meadow: '#a6e07a',
    meadowDark: '#86cc63',
    path: '#c9ad84',
    flowers: ['#9b6bd6', '#ffffff', '#ffd84a', '#b98ae8'],
    leaves: null,
    smoke: false,
    outfit: { jacket: '#26a69a', legs: '#3a5ba8', shorts: false, cap: 'sun', capColor: '#ff7043' },
  },
  summer: {
    sky: ['#3d9be9', '#c4ecff'],
    sun: '#ffe04a',
    cloud: '#ffffff',
    rock: ['#8a9bb4', '#b6c4d8'],
    caps: 0,
    patches: true,
    alpine: ['#86c35f', '#6faf4f'],
    lake: ['#2f8fd6', '#bfe4f7'],
    frozen: false,
    conifer: '#2d6a3a',
    firSnow: false,
    beech: ['#4f9a45', '#63ad52'],
    meadow: '#8fd16a',
    meadowDark: '#6cb851',
    path: '#c8a77a',
    flowers: ['#e53935', '#ffffff', '#ffcf3f', '#3f6fd8'],
    leaves: null,
    smoke: false,
    outfit: { jacket: '#ffb300', legs: '#3a5ba8', shorts: true, cap: 'sun', capColor: '#e53935' },
  },
  autumn: {
    sky: ['#8fb3d8', '#f7e3c0'],
    sun: '#ffd27a',
    cloud: '#fff7ec',
    rock: ['#979db7', '#c3c5d8'],
    caps: 0.16,
    patches: false,
    alpine: ['#b9a65a', '#a3904b'],
    lake: ['#5d8fb8', '#d9e3ea'],
    frozen: false,
    conifer: '#2f5a3a',
    firSnow: false,
    beech: ['#e0892c', '#c95a22', '#e8b23a', '#b8432a'],
    meadow: '#cdbb6c',
    meadowDark: '#bba95c',
    path: '#a8865c',
    flowers: null,
    leaves: ['#e0892c', '#c95a22', '#e8b23a', '#b8432a', '#9a5b2b'],
    smoke: true,
    outfit: { jacket: '#fdd835', legs: '#455a64', shorts: false, cap: 'hood', capColor: '#fdd835' },
  },
};

/* ---------------------------------------------------------------------------
 * Small helpers
 * ------------------------------------------------------------------------ */

/** A random number generator that always gives the same numbers (the picture never changes). */
function seeded(seed = 7) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** @param {number} n */
const r1 = n => Math.round(n * 10) / 10;

/** The top line of a ridge, as the points of a closed shape down to `bottom`. */
function ridge(/** @type {(x: number) => number} */ top, /** @type {number} */ bottom, x0 = X0, x1 = X1, step = 20) {
  let d = `M${x0} ${bottom} L${x0} ${r1(top(x0))}`;
  for (let x = x0 + step; x <= x1; x += step) d += ` L${x} ${r1(top(x))}`;
  return `${d} L${x1} ${bottom}Z`;
}

/** the alpine meadows in front of the rocky peaks, where the glacial lake lies */
const alpineTop = (/** @type {number} */ x) => 565 + 22 * Math.sin(x / 170) + 12 * Math.sin(x / 77 + 2);
/** the forested ridge under the alpine meadows */
const forestTop = (/** @type {number} */ x) => 664 + 16 * Math.sin(x / 130) + 9 * Math.sin(x / 57 + 1);
/** the meadow in front, where the trail runs */
const meadowTop = (/** @type {number} */ x) => 726 + 16 * Math.sin(x / 240 + 0.3) + 7 * Math.sin(x / 95);
/** the trail: almost level, with gentle bends */
const trailAt = (/** @type {number} */ x) => TRAIL + 5 * Math.sin(x / 210 + 1);

/* ---------------------------------------------------------------------------
 * Plants
 * ------------------------------------------------------------------------ */

/** A fir tree standing at (x, y), with snow on it if `snow`. */
function fir(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ h, /** @type {string} */ color, snow = false) {
  const w = h * 0.42;
  const tree = `<path d="M${r1(x)} ${r1(y - h)} L${r1(x + w)} ${r1(y - h * 0.3)} L${r1(x + w * 0.55)} ${r1(y - h * 0.3)} L${r1(x + w * 1.15)} ${r1(y)} L${r1(x - w * 1.15)} ${r1(y)} L${r1(x - w * 0.55)} ${r1(y - h * 0.3)} L${r1(x - w)} ${r1(y - h * 0.3)}Z" fill="${color}"/>`;
  if (!snow) return tree;
  return tree
    + `<path d="M${r1(x)} ${r1(y - h)} L${r1(x + w * 0.62)} ${r1(y - h * 0.56)} Q${r1(x)} ${r1(y - h * 0.66)} ${r1(x - w * 0.62)} ${r1(y - h * 0.56)}Z" fill="#fff"/>`
    + `<path d="M${r1(x - w * 1.1)} ${r1(y - h * 0.04)} Q${r1(x)} ${r1(y - h * 0.16)} ${r1(x + w * 1.1)} ${r1(y - h * 0.04)} L${r1(x + w * 0.7)} ${r1(y - h * 0.22)} Q${r1(x)} ${r1(y - h * 0.3)} ${r1(x - w * 0.7)} ${r1(y - h * 0.22)}Z" fill="#fff" opacity=".9"/>`;
}

/** A beech (or any leafy tree) standing at (x, y): a trunk and a round crown of `colors`; bare branches if `bare`. */
function beech(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ h, /** @type {string[]} */ colors, bare = false) {
  const r = h * 0.3;
  const trunk = `<path d="M${r1(x)} ${r1(y)} V${r1(y - h * 0.55)}" stroke="#7d6e62" stroke-width="${r1(h * 0.08)}" stroke-linecap="round"/>`;
  if (bare) {
    return `<g stroke="#7d6e62" stroke-linecap="round" fill="none">${trunk}`
      + `<path d="M${r1(x)} ${r1(y - h * 0.5)} L${r1(x - r)} ${r1(y - h * 0.9)} M${r1(x)} ${r1(y - h * 0.55)} L${r1(x + r * 0.9)} ${r1(y - h)} M${r1(x)} ${r1(y - h * 0.6)} L${r1(x + r * 0.1)} ${r1(y - h * 1.02)}" stroke-width="${r1(h * 0.035)}"/></g>`;
  }
  const c0 = colors[0];
  const c1 = colors[1] ?? colors[0];
  return `<g>${trunk}`
    + `<circle cx="${r1(x - r * 0.55)}" cy="${r1(y - h * 0.6)}" r="${r1(r * 0.8)}" fill="${c0}"/>`
    + `<circle cx="${r1(x + r * 0.55)}" cy="${r1(y - h * 0.6)}" r="${r1(r * 0.8)}" fill="${c0}"/>`
    + `<circle cx="${r1(x)}" cy="${r1(y - h * 0.78)}" r="${r1(r)}" fill="${c0}"/>`
    + `<circle cx="${r1(x + r * 0.3)}" cy="${r1(y - h * 0.86)}" r="${r1(r * 0.5)}" fill="${c1}"/>`
    + `</g>`;
}

/** Small flowers spread over a band of meadow. */
function flowers(/** @type {() => number} */ rnd, /** @type {number} */ count, /** @type {string[]} */ colors, top = 850, depth = 145, x0 = X0, x1 = X1) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + rnd() * (x1 - x0);
    const y = top + rnd() * depth;
    const k = 0.6 + (y - top) / depth;         // bigger in front
    const c = colors[Math.floor(rnd() * colors.length)];
    out += `<path d="M${r1(x)} ${r1(y)} v${r1(10 * k)}" stroke="#3f8f34" stroke-width="${r1(2 * k)}"/>`
      + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(5 * k)}" fill="${c}"/>`
      + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.8 * k)}" fill="${c === '#ffffff' ? '#ffc41f' : '#3b2617'}"/>`;
  }
  return out;
}

/** A spring crocus (brândușă) whose stem starts at (x, y): a purple cup with a yellow heart. */
function crocus(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ h, color = '#9b6bd6') {
  return `<g>`
    + `<path d="M${r1(x)} ${r1(y)} V${r1(y - h * 0.6)}" stroke="#4e8f2f" stroke-width="${r1(h * 0.08)}"/>`
    + `<path d="M${r1(x - h * 0.06)} ${r1(y)} Q${r1(x - h * 0.2)} ${r1(y - h * 0.4)} ${r1(x - h * 0.16)} ${r1(y - h * 0.6)}" stroke="#5ea83a" stroke-width="${r1(h * 0.05)}" fill="none"/>`
    + `<path d="M${r1(x - h * 0.2)} ${r1(y - h)} Q${r1(x - h * 0.22)} ${r1(y - h * 0.55)} ${r1(x)} ${r1(y - h * 0.55)} Q${r1(x + h * 0.22)} ${r1(y - h * 0.55)} ${r1(x + h * 0.2)} ${r1(y - h)} L${r1(x + h * 0.08)} ${r1(y - h * 0.86)} L${r1(x)} ${r1(y - h * 1.04)} L${r1(x - h * 0.08)} ${r1(y - h * 0.86)}Z" fill="${color}"/>`
    + `<path d="M${r1(x)} ${r1(y - h * 0.62)} V${r1(y - h * 0.86)}" stroke="#ffcf3f" stroke-width="${r1(h * 0.06)}" stroke-linecap="round"/>`
    + `</g>`;
}

/** An edelweiss (floare de colț) with its middle at (x, y): woolly white star-shaped leaves round a yellow-grey heart. */
function edelweiss(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) {
  let petals = '';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 360 + 10;
    petals += `<ellipse cx="${r1(x)}" cy="${r1(y - 9 * s)}" rx="${r1(3.4 * s)}" ry="${r1(9 * s)}" transform="rotate(${a} ${r1(x)} ${r1(y)})"/>`;
  }
  return `<g>`
    + `<path d="M${r1(x)} ${r1(y)} v${r1(22 * s)}" stroke="#8fa58a" stroke-width="${r1(3 * s)}"/>`
    + `<g fill="#f3f1ea" stroke="#c9cbbf" stroke-width="${r1(0.8 * s)}">${petals}</g>`
    + `<circle cx="${r1(x - 2.5 * s)}" cy="${r1(y - 1.5 * s)}" r="${r1(3 * s)}" fill="#e6d48a"/><circle cx="${r1(x + 2.5 * s)}" cy="${r1(y - 1 * s)}" r="${r1(3 * s)}" fill="#e6d48a"/><circle cx="${r1(x)}" cy="${r1(y + 2 * s)}" r="${r1(3 * s)}" fill="#e6d48a"/>`
    + `</g>`;
}

/** A fallen leaf lying at (x, y). */
function leaf(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, /** @type {number} */ angle, /** @type {string} */ color) {
  return `<g transform="rotate(${r1(angle)} ${r1(x)} ${r1(y)})"><path d="M${r1(x - 9 * s)} ${r1(y)} Q${r1(x)} ${r1(y - 7 * s)} ${r1(x + 9 * s)} ${r1(y)} Q${r1(x)} ${r1(y + 7 * s)} ${r1(x - 9 * s)} ${r1(y)}Z" fill="${color}"/><path d="M${r1(x - 9 * s)} ${r1(y)} H${r1(x + 11 * s)}" stroke="rgba(80,40,10,.45)" stroke-width="${r1(1.2 * s)}"/></g>`;
}

/** Fallen leaves spread over a band of ground. */
function leaves(/** @type {() => number} */ rnd, /** @type {number} */ count, /** @type {string[]} */ colors, top = 850, depth = 145, x0 = X0, x1 = X1) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const y = top + rnd() * depth;
    out += leaf(x0 + rnd() * (x1 - x0), y, 0.7 + (y - top) / depth * 0.6, rnd() * 180, colors[Math.floor(rnd() * colors.length)]);
  }
  return out;
}

/** A cep mushroom (hrib) standing at (x, y): a brown cap on a thick pale stem. */
function mushroom(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) {
  return `<g>`
    + `<path d="M${r1(x - 9 * s)} ${r1(y)} Q${r1(x - 12 * s)} ${r1(y - 20 * s)} ${r1(x - 6 * s)} ${r1(y - 26 * s)} H${r1(x + 6 * s)} Q${r1(x + 12 * s)} ${r1(y - 20 * s)} ${r1(x + 9 * s)} ${r1(y)}Z" fill="#efe3c8"/>`
    + `<path d="M${r1(x - 22 * s)} ${r1(y - 24 * s)} Q${r1(x - 20 * s)} ${r1(y - 44 * s)} ${r1(x)} ${r1(y - 44 * s)} Q${r1(x + 20 * s)} ${r1(y - 44 * s)} ${r1(x + 22 * s)} ${r1(y - 24 * s)}Z" fill="#8a5428"/>`
    + `<path d="M${r1(x - 14 * s)} ${r1(y - 38 * s)} Q${r1(x - 6 * s)} ${r1(y - 42 * s)} ${r1(x + 2 * s)} ${r1(y - 41 * s)}" stroke="#a96d3a" stroke-width="${r1(3 * s)}" fill="none" stroke-linecap="round"/>`
    + `</g>`;
}

/* ---------------------------------------------------------------------------
 * Things on the mountain
 * ------------------------------------------------------------------------ */

/** A cloud at (x, y). */
function cloud(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, /** @type {string} */ color) {
  return `<g fill="${color}"><ellipse cx="${x}" cy="${y}" rx="${70 * s}" ry="${24 * s}"/><circle cx="${x - 28 * s}" cy="${y - 14 * s}" r="${26 * s}"/><circle cx="${x + 18 * s}" cy="${y - 22 * s}" r="${34 * s}"/></g>`;
}

/** A butterfly flying at (x, y). */
function butterfly(/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ color, s = 1) {
  const R = (/** @type {number} */ n) => r1(n * s);
  return `<g>`
    + `<ellipse cx="${R(-11) + x}" cy="${R(-8) + y}" rx="${R(12)}" ry="${R(15)}" transform="rotate(-25 ${R(-11) + x} ${R(-8) + y})" fill="${color}"/>`
    + `<ellipse cx="${R(11) + x}" cy="${R(-8) + y}" rx="${R(12)}" ry="${R(15)}" transform="rotate(25 ${R(11) + x} ${R(-8) + y})" fill="${color}"/>`
    + `<ellipse cx="${R(-8) + x}" cy="${R(9) + y}" rx="${R(8)}" ry="${R(9)}" fill="${color}" opacity=".85"/><ellipse cx="${R(8) + x}" cy="${R(9) + y}" rx="${R(8)}" ry="${R(9)}" fill="${color}" opacity=".85"/>`
    + `<rect x="${R(-2.5) + x}" y="${R(-16) + y}" width="${R(5)}" height="${R(32)}" rx="${R(2.5)}" fill="#2b2f38"/>`
    + `</g>`;
}

/** A grey rock lying at (x, y) (its bottom middle), with snow on it if `snow`. */
function rock(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, snow = false) {
  const R = (/** @type {number} */ n) => r1(n * s);
  return `<path d="M${R(-40) + x} ${y} L${R(-32) + x} ${R(-26) + y} L${R(-10) + x} ${R(-40) + y} L${R(18) + x} ${R(-36) + y} L${R(38) + x} ${R(-14) + y} L${R(42) + x} ${y}Z" fill="#9aa1a8"/>`
    + `<path d="M${R(-10) + x} ${R(-40) + y} L${R(18) + x} ${R(-36) + y} L${R(38) + x} ${R(-14) + y} L${R(10) + x} ${R(-18) + y}Z" fill="#b9bfc5"/>`
    + (snow ? `<path d="M${R(-33) + x} ${R(-24) + y} L${R(-10) + x} ${R(-41) + y} L${R(18) + x} ${R(-37) + y} L${R(36) + x} ${R(-18) + y} Q${R(10) + x} ${R(-26) + y} ${R(-33) + x} ${R(-24) + y}Z" fill="#fff"/>` : '');
}

/**
 * The trail marking painted on a rock beside the path, as on real Romanian
 * trails: a white square with a red band across it (bandă roșie).
 */
function markedRock(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, snow = false) {
  const R = (/** @type {number} */ n) => r1(n * s);
  return `<g>${rock(x, y, s, snow)}`
    + `<rect x="${R(-4) + x}" y="${R(-30) + y}" width="${R(18)}" height="${R(18)}" fill="#fff"/>`
    + `<rect x="${R(-4) + x}" y="${R(-24) + y}" width="${R(18)}" height="${R(6)}" fill="#d32f2f"/>`
    + `</g>`;
}

/** A sheep grazing at (x, y), `s` = 1 about 60 wide, its head to the right (or left if `flip`). */
function sheep(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, flip = false) {
  const f = flip ? -1 : 1;
  const X = (/** @type {number} */ dx) => r1(x + dx * s * f);
  const Y = (/** @type {number} */ dy) => r1(y - dy * s);
  return `<g>`
    + `<path d="M${X(-16)} ${Y(14)} V${Y(0)} M${X(-6)} ${Y(14)} V${Y(0)} M${X(10)} ${Y(14)} V${Y(0)} M${X(18)} ${Y(14)} V${Y(0)}" stroke="#3b3b3b" stroke-width="${r1(4 * s)}" stroke-linecap="round"/>`
    + `<ellipse cx="${X(0)}" cy="${Y(24)}" rx="${r1(26 * s)}" ry="${r1(14 * s)}" fill="#f4f1e8"/>`
    + `<circle cx="${X(-14)}" cy="${Y(30)}" r="${r1(9 * s)}" fill="#f4f1e8"/><circle cx="${X(4)}" cy="${Y(34)}" r="${r1(10 * s)}" fill="#f4f1e8"/><circle cx="${X(18)}" cy="${Y(28)}" r="${r1(9 * s)}" fill="#f4f1e8"/>`
    + `<ellipse cx="${X(30)}" cy="${Y(20)}" rx="${r1(8 * s)}" ry="${r1(6 * s)}" fill="#3b3b3b"/>`
    + `<ellipse cx="${X(26)}" cy="${Y(25)}" rx="${r1(5 * s)}" ry="${r1(2.4 * s)}" fill="#3b3b3b"/>`
    + `</g>`;
}

/** A small hiking tent pitched at (x, y) (its bottom middle). */
function tent(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) {
  const R = (/** @type {number} */ n) => r1(n * s);
  return `<g>`
    + `<path d="M${R(-70) + x} ${y} L${R(-6) + x} ${R(-62) + y} L${R(70) + x} ${y}Z" fill="#e8662c"/>`
    + `<path d="M${R(-6) + x} ${R(-62) + y} L${R(70) + x} ${y} L${R(30) + x} ${y}Z" fill="#c74f1d"/>`
    + `<path d="M${R(-30) + x} ${y} L${R(-6) + x} ${R(-50) + y} L${R(16) + x} ${y}Z" fill="#5a2a12"/>`
    + `<path d="M${R(-6) + x} ${R(-62) + y} V${R(-70) + y}" stroke="#4a4f5a" stroke-width="${R(3)}"/>`
    + `<path d="M${R(-70) + x} ${y} l${R(-14)} ${R(2)} M${R(70) + x} ${y} l${R(14)} ${R(2)}" stroke="#7d6e62" stroke-width="${R(2)}"/>`
    + `</g>`;
}

/** A snowman standing at (x, y). */
function snowman(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) {
  const R = (/** @type {number} */ n) => r1(n * s);
  return `<g>`
    + `<ellipse cx="${x}" cy="${r1(y - 2 * s)}" rx="${R(40)}" ry="${R(8)}" fill="#c9d6e6"/>`
    + `<circle cx="${x}" cy="${r1(y - 30 * s)}" r="${R(32)}" fill="#fff" stroke="#d3deec" stroke-width="${R(2)}"/>`
    + `<circle cx="${x}" cy="${r1(y - 76 * s)}" r="${R(23)}" fill="#fff" stroke="#d3deec" stroke-width="${R(2)}"/>`
    + `<circle cx="${x}" cy="${r1(y - 112 * s)}" r="${R(17)}" fill="#fff" stroke="#d3deec" stroke-width="${R(2)}"/>`
    + `<path d="M${R(-19) + x} ${r1(y - 97 * s)} q${R(19)} ${R(8)} ${R(38)} 0 v${R(6)} q${R(-19)} ${R(8)} ${R(-38)} 0Z" fill="#e53935"/>`
    + `<circle cx="${R(-6) + x}" cy="${r1(y - 116 * s)}" r="${R(2.4)}" fill="#2b2f38"/><circle cx="${R(6) + x}" cy="${r1(y - 116 * s)}" r="${R(2.4)}" fill="#2b2f38"/>`
    + `<path d="M${x} ${r1(y - 111 * s)} l${R(16)} ${R(3)} l${R(-16)} ${R(3)}Z" fill="#ff8a3d"/>`
    + `<rect x="${R(-17) + x}" y="${r1(y - 131 * s)}" width="${R(34)}" height="${R(5)}" rx="${R(2)}" fill="#2b2f38"/><rect x="${R(-11) + x}" y="${r1(y - 152 * s)}" width="${R(22)}" height="${R(22)}" rx="${R(3)}" fill="#2b2f38"/>`
    + `</g>`;
}

/** A wooden sled lying at (x, y), its front to the right. */
function sled(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) {
  const R = (/** @type {number} */ n) => r1(n * s);
  return `<g>`
    + `<rect x="${R(-30) + x}" y="${r1(y - 20 * s)}" width="${R(56)}" height="${R(8)}" rx="${R(2)}" fill="#c0612b"/>`
    + `<path d="M${R(-24) + x} ${r1(y - 12 * s)} v${R(8)} M${R(18) + x} ${r1(y - 12 * s)} v${R(8)}" stroke="#8a4a22" stroke-width="${R(3)}"/>`
    + `<path d="M${R(-34) + x} ${r1(y - 3 * s)} H${R(26) + x} q${R(10)} 0 ${R(10)} ${R(-10)}" stroke="#4a4f5a" stroke-width="${R(3.2)}" fill="none" stroke-linecap="round"/>`
    + `</g>`;
}

/**
 * A mountain hut (cabană) standing at (x, y) (its bottom middle): a stone
 * base, walls of dark wooden planks, a steep shingle roof, small windows
 * with shutters, a porch, a chimney (smoking in the cold seasons) and snow
 * on the roof in winter.
 */
function hut(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, /** @type {Palette} */ p) {
  const R = (/** @type {number} */ n) => r1(n * s);
  const X = (/** @type {number} */ dx) => R(dx) + x;
  const Y = (/** @type {number} */ dy) => r1(y - dy * s);
  let planks = '';
  for (let dy = 40; dy < 108; dy += 10) planks += `M${X(-96)} ${Y(dy)} H${X(96)} `;
  const window = (/** @type {number} */ dx, /** @type {number} */ dy) =>
    `<rect x="${X(dx - 13)}" y="${Y(dy + 13)}" width="${R(26)}" height="${R(26)}" fill="#ffe7a8" stroke="#4a2c18" stroke-width="${R(3)}"/>`
    + `<path d="M${X(dx)} ${Y(dy + 13)} V${Y(dy - 13)} M${X(dx - 13)} ${Y(dy)} H${X(dx + 13)}" stroke="#4a2c18" stroke-width="${R(2)}"/>`
    + `<rect x="${X(dx - 24)}" y="${Y(dy + 13)}" width="${R(10)}" height="${R(26)}" fill="#2e6b3f"/><rect x="${X(dx + 14)}" y="${Y(dy + 13)}" width="${R(10)}" height="${R(26)}" fill="#2e6b3f"/>`;
  return `<g>`
    + (p.smoke ? `<g fill="#eef1f5" opacity=".8"><circle cx="${X(56)}" cy="${Y(232)}" r="${R(12)}"/><circle cx="${X(68)}" cy="${Y(256)}" r="${R(16)}"/><circle cx="${X(86)}" cy="${Y(284)}" r="${R(20)}"/></g>` : '')
    + `<rect x="${X(46)}" y="${Y(222)}" width="${R(20)}" height="${R(60)}" fill="#8c8f94"/><rect x="${X(43)}" y="${Y(226)}" width="${R(26)}" height="${R(7)}" fill="#6d7075"/>`
    // stone base
    + `<rect x="${X(-102)}" y="${Y(36)}" width="${R(204)}" height="${R(36)}" fill="#9a9a96"/>`
    + `<path d="M${X(-90)} ${Y(18)} h${R(30)} M${X(-40)} ${Y(26)} h${R(36)} M${X(20)} ${Y(14)} h${R(30)} M${X(60)} ${Y(28)} h${R(30)}" stroke="#7b7b77" stroke-width="${R(3)}"/>`
    // the wooden walls with the planks
    + `<rect x="${X(-96)}" y="${Y(112)}" width="${R(192)}" height="${R(76)}" fill="#7a4b2a"/>`
    + `<path d="${planks}" stroke="#5f3a20" stroke-width="${R(1.6)}"/>`
    + window(-56, 78) + window(56, 78)
    // the door, under the porch roof
    + `<rect x="${X(-16)}" y="${Y(98)}" width="${R(32)}" height="${R(62)}" fill="#4a2c18"/><circle cx="${X(9)}" cy="${Y(66)}" r="${R(2.4)}" fill="#e3b04b"/>`
    + `<path d="M${X(-30)} ${Y(104)} L${X(0)} ${Y(124)} L${X(30)} ${Y(104)}Z" fill="#5b2e20"/>`
    // the steep roof, with its shingles, and the gable window
    + `<path d="M${X(-120)} ${Y(108)} L${X(0)} ${Y(214)} L${X(120)} ${Y(108)}Z" fill="#6b2f22"/>`
    + `<path d="M${X(-96)} ${Y(128)} H${X(96)} M${X(-72)} ${Y(150)} H${X(72)} M${X(-48)} ${Y(172)} H${X(48)} M${X(-24)} ${Y(194)} H${X(24)}" stroke="#55241a" stroke-width="${R(2.4)}"/>`
    + `<rect x="${X(-11)}" y="${Y(160)}" width="${R(22)}" height="${R(22)}" rx="${R(11)}" fill="#ffe7a8" stroke="#4a2c18" stroke-width="${R(3)}"/>`
    + (p.firSnow ? `<path d="M${X(-122)} ${Y(106)} L${X(0)} ${Y(216)} L${X(122)} ${Y(106)} L${X(108)} ${Y(116)} Q${X(60)} ${Y(150)} ${X(0)} ${Y(196)} Q${X(-60)} ${Y(150)} ${X(-108)} ${Y(116)}Z" fill="#fff"/>` : '')
    + `</g>`;
}

/* ---------------------------------------------------------------------------
 * The hikers: the child with Bubu in the backpack, and Bujor
 * ------------------------------------------------------------------------ */

/**
 * Bubu, the plush ladybug, peeking out of the top of the backpack: her red
 * shell with black spots and her black head with white eyes, looking to the
 * right (to the left if `flip`). `s` = 1 is about 16 wide.
 */
function bubuPeeking(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, flip = false) {
  const R = (/** @type {number} */ n) => r1(n * s);
  return `<g${flip ? ` transform="translate(${r1(2 * x)} 0) scale(-1 1)"` : ''}>`
    + `<path d="M${R(-8) + x} ${y} A${R(8)} ${R(8)} 0 0 1 ${R(8) + x} ${y}Z" fill="#e2231a"/>`
    + `<path d="M${x} ${R(-8) + y} V${y}" stroke="#1b1b1b" stroke-width="${R(1)}"/>`
    + `<circle cx="${R(-4) + x}" cy="${R(-3) + y}" r="${R(1.6)}" fill="#1b1b1b"/><circle cx="${R(4) + x}" cy="${R(-4) + y}" r="${R(1.6)}" fill="#1b1b1b"/><circle cx="${R(3) + x}" cy="${R(-1) + y}" r="${R(1.1)}" fill="#1b1b1b"/>`
    + `<circle cx="${R(8) + x}" cy="${R(-4) + y}" r="${R(4.6)}" fill="#1b1b1b"/>`
    + `<circle cx="${R(9.4) + x}" cy="${R(-5) + y}" r="${R(1.4)}" fill="#fff"/><circle cx="${R(11.6) + x}" cy="${R(-4.6) + y}" r="${R(1.2)}" fill="#fff"/>`
    + `</g>`;
}

/**
 * A child of about ten walking to the right on the trail, seen from the
 * side, with real proportions (the head about a sixth of the height): hiking
 * boots, a jacket (or a T-shirt), a backpack with Bubu peeking out of it,
 * a cap, and a trekking pole in the front hand. The feet are at (x, y);
 * `s` = 1 is about 130 tall.
 * @param {number} x
 * @param {number} y
 * @param {{s?: number, outfit: Outfit, girl?: boolean, hair?: string, skin?: string, pack?: string, bubu?: boolean}} o
 */
function hiker(x, y, o) {
  const s = o.s ?? 1;
  const skin = o.skin ?? '#f1c49c';
  const hair = o.hair ?? '#6b4226';
  const pack = o.pack ?? '#3f6fb5';
  const { jacket, legs, shorts, cap, capColor } = o.outfit;
  const X = (/** @type {number} */ dx) => r1(x + dx * s);
  const Y = (/** @type {number} */ dy) => r1(y - dy * s);
  const W = (/** @type {number} */ w) => r1(w * s);
  /** a limb from a through b to c */
  const limb = (/** @type {number[][]} */ pts, /** @type {string} */ color, /** @type {number} */ w) =>
    `<path d="M${pts.map(([px, py]) => `${X(px)} ${Y(py)}`).join(' L')}" stroke="${color}" stroke-width="${W(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  /** a leg: thigh and shin (in shorts, the knee and the shin are bare, with a sock above the boot) */
  const leg = (/** @type {number[]} */ hip, /** @type {number[]} */ knee, /** @type {number[]} */ ankle) => shorts
    ? limb([hip, knee, ankle], skin, 8.5)
      + limb([hip, [hip[0] + (knee[0] - hip[0]) * 0.7, hip[1] + (knee[1] - hip[1]) * 0.7]], legs, 12)
      + limb([[ankle[0] + (knee[0] - ankle[0]) * 0.28, ankle[1] + (knee[1] - ankle[1]) * 0.28], ankle], '#f2f2ee', 9)
    : limb([hip, knee, ankle], legs, 10.5);
  /** a hiking boot whose ankle is at (ax, ay), its toe pointing right, tilted by `tilt` */
  const boot = (/** @type {number} */ ax, /** @type {number} */ ay, /** @type {number} */ tilt) =>
    `<g transform="rotate(${tilt} ${X(ax)} ${Y(ay)})"><path d="M${X(ax - 6)} ${Y(ay + 4)} L${X(ax + 5)} ${Y(ay + 4)} L${X(ax + 6)} ${Y(ay - 1)} Q${X(ax + 15)} ${Y(ay - 1)} ${X(ax + 16)} ${Y(ay - 6)} L${X(ax - 7)} ${Y(ay - 6)}Z" fill="#5a3b26"/>`
    + `<path d="M${X(ax - 7)} ${Y(ay - 6)} H${X(ax + 16)}" stroke="#2b2420" stroke-width="${W(2.4)}"/></g>`;

  // the hood of the raincoat, the woollen cap or the sun cap
  const capShape = {
    sun: `<path d="M${X(-7)} ${Y(122)} Q${X(-6)} ${Y(132)} ${X(5)} ${Y(132)} Q${X(16)} ${Y(132)} ${X(17)} ${Y(122)}Z" fill="${capColor}"/>`
      + `<path d="M${X(14)} ${Y(123)} L${X(27)} ${Y(121)} Q${X(25)} ${Y(124.5)} ${X(15)} ${Y(126)}Z" fill="${capColor}"/>`,
    wool: `<path d="M${X(-7.5)} ${Y(121)} Q${X(-7)} ${Y(134)} ${X(5)} ${Y(134)} Q${X(17)} ${Y(134)} ${X(17.5)} ${Y(121)}Z" fill="${capColor}"/>`
      + `<rect x="${X(-8)}" y="${Y(124)}" width="${W(26)}" height="${W(4.5)}" rx="${W(2)}" fill="#ffffff" opacity=".85"/>`
      + `<circle cx="${X(4)}" cy="${Y(137)}" r="${W(4.5)}" fill="#ffffff"/>`,
    hood: `<path d="M${X(-9)} ${Y(104)} Q${X(-12)} ${Y(134)} ${X(5)} ${Y(135)} Q${X(19)} ${Y(134)} ${X(19)} ${Y(118)} L${X(14)} ${Y(118)} Q${X(14)} ${Y(128)} ${X(5)} ${Y(128)} Q${X(-4)} ${Y(126)} ${X(-3)} ${Y(104)}Z" fill="${capColor}"/>`,
  }[cap];
  const ponytail = o.girl && cap !== 'hood'
    ? `<path d="M${X(-6)} ${Y(122)} Q${X(-16)} ${Y(120)} ${X(-15)} ${Y(104)} Q${X(-10)} ${Y(110)} ${X(-5)} ${Y(114)}Z" fill="${hair}"/>`
    : '';

  return `<g>`
    // the back arm, swinging behind
    + limb([[1, 99], [-6, 82], [-9, 66]], jacket, 8) + `<circle cx="${X(-9.5)}" cy="${Y(64.5)}" r="${W(4)}" fill="${skin}"/>`
    // the back leg, pushing off
    + leg([-1, 62], [-8, 34], [-15, 9]) + boot(-15, 7, 18)
    // the backpack, its lid with Bubu peeking out from under it (looking back down the trail, clear of the hair), its side pocket and a rolled mat
    + `<rect x="${X(-27)}" y="${Y(108)}" width="${W(22)}" height="${W(44)}" rx="${W(7)}" fill="${pack}"/>`
    + `<path d="M${X(-27)} ${Y(100)} Q${X(-16)} ${Y(106)} ${X(-5)} ${Y(100)} V${Y(108)} Q${X(-16)} ${Y(112)} ${X(-27)} ${Y(108)}Z" fill="#284a80"/>`
    + (o.bubu ? bubuPeeking(X(-19), Y(110.5), s * 1.2, true) : '')
    + `<rect x="${X(-30)}" y="${Y(86)}" width="${W(8)}" height="${W(18)}" rx="${W(3)}" fill="#284a80"/>`
    + `<rect x="${X(-28)}" y="${Y(70)}" width="${W(24)}" height="${W(8)}" rx="${W(4)}" fill="#7cb342"/>`
    // the front leg, stepping forward
    + leg([3, 62], [12, 36], [13, 9]) + boot(13, 7, -4)
    // the body: shorts or trousers over the hips, then the jacket
    + `<path d="M${X(-9)} ${Y(66)} Q${X(2)} ${Y(56)} ${X(12)} ${Y(64)} L${X(10)} ${Y(72)} L${X(-8)} ${Y(72)}Z" fill="${legs}"/>`
    + `<path d="M${X(-10)} ${Y(66)} L${X(11)} ${Y(66)} L${X(12)} ${Y(96)} Q${X(6)} ${Y(104)} ${X(-3)} ${Y(103)} Q${X(-9)} ${Y(101)} ${X(-9)} ${Y(94)}Z" fill="${jacket}"/>`
    + `<path d="M${X(-5)} ${Y(101)} L${X(5)} ${Y(74)}" stroke="#284a80" stroke-width="${W(3.4)}" stroke-linecap="round"/>`
    + (shorts ? '' : `<path d="M${X(10)} ${Y(96)} L${X(9)} ${Y(68)}" stroke="rgba(0,0,0,.18)" stroke-width="${W(1.4)}"/>`)
    // the neck and the head (seen from the side: the nose, an eye, an ear)
    + `<rect x="${X(1)}" y="${Y(108)}" width="${W(7)}" height="${W(7)}" fill="${skin}"/>`
    + `<ellipse cx="${X(5)}" cy="${Y(117)}" rx="${W(11.5)}" ry="${W(12.5)}" fill="${skin}"/>`
    + `<path d="M${X(15.5)} ${Y(119)} Q${X(19.5)} ${Y(116)} ${X(16)} ${Y(113.5)}" fill="${skin}"/>`
    + `<circle cx="${X(11.5)}" cy="${Y(119)}" r="${W(1.5)}" fill="#2b2420"/>`
    + `<path d="M${X(9.5)} ${Y(122.5)} Q${X(12)} ${Y(124)} ${X(14)} ${Y(122.5)}" stroke="${hair}" stroke-width="${W(1.4)}" fill="none" stroke-linecap="round"/>`
    + `<path d="M${X(12)} ${Y(110)} Q${X(14)} ${Y(109)} ${X(15.5)} ${Y(110.5)}" stroke="#a5603a" stroke-width="${W(1.3)}" fill="none" stroke-linecap="round"/>`
    + `<circle cx="${X(13.5)}" cy="${Y(114)}" r="${W(2.6)}" fill="#f2a08a" opacity=".45"/>`
    // the hair: over the top and the back of the head, down to the nape
    + `<path d="M${X(-6.5)} ${Y(112)} Q${X(-8)} ${Y(128)} ${X(4)} ${Y(130)} Q${X(14)} ${Y(130)} ${X(16)} ${Y(122)} Q${X(8)} ${Y(126)} ${X(2)} ${Y(120)} Q${X(0)} ${Y(112)} ${X(-3)} ${Y(108)}Z" fill="${hair}"/>`
    + ponytail
    + `<ellipse cx="${X(1.5)}" cy="${Y(117)}" rx="${W(2.4)}" ry="${W(3.4)}" fill="#e3ae86"/>`
    + capShape
    // the front arm, forward, the hand on the trekking pole
    + `<path d="M${X(22)} ${Y(80)} L${X(31)} ${Y(1)}" stroke="#7b8590" stroke-width="${W(2.4)}" stroke-linecap="round"/>`
    + limb([[4, 98], [11, 82], [20, 76]], jacket, 8) + `<circle cx="${X(21.5)}" cy="${Y(77)}" r="${W(4.2)}" fill="${skin}"/>`
    + `</g>`;
}

/**
 * Bujor, the Carpathian sheepdog: a big wolf-grey dog with a darker back,
 * a light chest and belly, ears hanging down and a bushy tail held low,
 * walking to the right with his feet at (x, y). `s` = 1 is about 70 tall
 * at the head (a big dog next to a ten-year-old child of 130).
 */
function bujor(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) {
  const X = (/** @type {number} */ dx) => r1(x + dx * s);
  const Y = (/** @type {number} */ dy) => r1(y - dy * s);
  const W = (/** @type {number} */ w) => r1(w * s);
  const coat = '#a89272';
  const dark = '#6c5d4b';
  const light = '#e6d9c2';
  const leg = (/** @type {number[][]} */ pts, /** @type {string} */ color) =>
    `<path d="M${pts.map(([px, py]) => `${X(px)} ${Y(py)}`).join(' L')}" stroke="${color}" stroke-width="${W(7.5)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  return `<g>`
    // the far legs (darker), then the tail
    + leg([[-24, 38], [-30, 20], [-27, 2]], dark) + leg([[16, 38], [12, 18], [10, 2]], dark)
    + `<path d="M${X(-34)} ${Y(46)} Q${X(-50)} ${Y(40)} ${X(-48)} ${Y(18)}" stroke="${coat}" stroke-width="${W(10)}" stroke-linecap="round" fill="none"/>`
    + `<path d="M${X(-48.5)} ${Y(26)} Q${X(-49)} ${Y(21)} ${X(-48)} ${Y(17)}" stroke="${dark}" stroke-width="${W(8)}" stroke-linecap="round" fill="none"/>`
    // the body, its light belly and its darker back
    + `<ellipse cx="${X(-6)}" cy="${Y(44)}" rx="${W(33)}" ry="${W(14)}" fill="${coat}"/>`
    + `<ellipse cx="${X(-4)}" cy="${Y(35)}" rx="${W(22)}" ry="${W(6)}" fill="${light}"/>`
    + `<path d="M${X(-34)} ${Y(48)} Q${X(-10)} ${Y(64)} ${X(16)} ${Y(54)} Q${X(-6)} ${Y(52)} ${X(-34)} ${Y(44)}Z" fill="${dark}"/>`
    // the near legs
    + leg([[-20, 40], [-22, 20], [-17, 2]], coat) + leg([[20, 40], [22, 20], [22, 2]], coat)
    + `<path d="M${X(-21)} ${Y(1)} h${W(8)} M${X(18)} ${Y(1)} h${W(9)}" stroke="${light}" stroke-width="${W(4)}" stroke-linecap="round"/>`
    // the neck and the light chest
    + `<path d="M${X(12)} ${Y(56)} Q${X(22)} ${Y(76)} ${X(34)} ${Y(70)} L${X(32)} ${Y(46)} Q${X(22)} ${Y(38)} ${X(12)} ${Y(44)}Z" fill="${coat}"/>`
    + `<path d="M${X(26)} ${Y(64)} Q${X(36)} ${Y(56)} ${X(30)} ${Y(40)} Q${X(24)} ${Y(46)} ${X(24)} ${Y(56)}Z" fill="${light}"/>`
    // the head: the skull, the long muzzle with its black nose, the eye, the hanging ear
    + `<ellipse cx="${X(36)}" cy="${Y(70)}" rx="${W(11)}" ry="${W(10)}" fill="${coat}"/>`
    + `<path d="M${X(40)} ${Y(74)} Q${X(52)} ${Y(70)} ${X(55)} ${Y(66)} Q${X(55)} ${Y(61)} ${X(48)} ${Y(60)} L${X(38)} ${Y(62)}Z" fill="${coat}"/>`
    + `<path d="M${X(41)} ${Y(62.5)} L${X(50)} ${Y(61)}" stroke="${light}" stroke-width="${W(3)}" stroke-linecap="round"/>`
    + `<circle cx="${X(54.5)}" cy="${Y(66)}" r="${W(2.6)}" fill="#1f1a16"/>`
    + `<path d="M${X(44)} ${Y(61.5)} Q${X(47)} ${Y(57)} ${X(49)} ${Y(60.5)}" fill="#e57b8a"/>`
    + `<circle cx="${X(41)}" cy="${Y(73)}" r="${W(1.7)}" fill="#1f1a16"/>`
    + `<path d="M${X(38)} ${Y(76.5)} Q${X(42)} ${Y(78.5)} ${X(44)} ${Y(76)}" stroke="${dark}" stroke-width="${W(1.6)}" fill="none" stroke-linecap="round"/>`
    + `<path d="M${X(28)} ${Y(78)} Q${X(34)} ${Y(80)} ${X(33)} ${Y(74)} L${X(29)} ${Y(62)} Q${X(25)} ${Y(66)} ${X(26)} ${Y(74)}Z" fill="${dark}"/>`
    + `</g>`;
}

/* ---------------------------------------------------------------------------
 * The seasons
 * ------------------------------------------------------------------------ */

/**
 * What a season adds to the landscape, layer by layer.
 * @typedef {object} SeasonThings
 * @property {(p: Palette) => string} sky         in the sky, behind the mountains (clouds ...)
 * @property {(p: Palette) => string} valley      over the forest (autumn fog ...)
 * @property {(p: Palette) => string} meadow      on the meadow behind the trail (sheep, a tent ...)
 * @property {(p: Palette) => string} foreground  in front of the trail (flowers, leaves ...)
 */

/** What lies on the meadow in front of the trail: flowers, fallen leaves or nothing (snow). */
function meadowThings(/** @type {() => number} */ rnd, /** @type {Palette} */ p, /** @type {number} */ count, top = 836, depth = 104, x0 = LX0, x1 = LX1) {
  if (p.flowers) return flowers(rnd, count, p.flowers, top, depth, x0, x1);
  if (p.leaves) return leaves(rnd, count, p.leaves, top, depth, x0, x1);
  return '';
}

/** Long, still banks of fog lying in the valley over the forest (autumn mornings). */
function fog() {
  const banks = [[-420, 690, 260], [-60, 700, 300], [420, 694, 240], [1520, 698, 300], [1960, 690, 240]];
  return `<g fill="#ffffff" opacity=".55">${banks.map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="22"/><ellipse cx="${x + w * 0.4}" cy="${y - 14}" rx="${w * 0.5}" ry="16"/>`).join('')}</g>`;
}

/** @type {Record<Season, SeasonThings>} */
const THINGS = {
  winter: {
    sky: p => cloud(640, 200, 0.9, p.cloud) + cloud(1420, 300, 1.1, p.cloud) + cloud(180, 280, 0.8, p.cloud),
    valley: () => '',
    meadow: () => snowman(220, 778, 0.5) + sled(290, 778, 0.7),
    foreground: () => rock(160, 900, 1.1, true) + rock(1560, 930, 0.9, true),
  },
  spring: {
    sky: p => cloud(640, 190, 0.8, p.cloud) + cloud(1420, 320, 1.1, p.cloud),
    valley: () => '',
    meadow: () => {
      // the first lambs on the meadow, and the last patches of snow at the edge of the forest
      let out = '';
      for (const [x, y] of [[-420, 748], [-260, 742], [1720, 750], [1880, 745]]) out += `<ellipse cx="${x}" cy="${y}" rx="60" ry="9" fill="#f4f8fd"/>`;
      return out + sheep(250, 774, 0.8) + sheep(320, 770, 0.55, true) + sheep(-80, 772, 0.8, true);
    },
    foreground: p => {
      const rnd = seeded(11);
      let out = meadowThings(rnd, p, 40);
      for (let i = 0; i < 26; i++) {
        const y = 846 + rnd() * 96;
        out += crocus(r1(LX0 + rnd() * (LX1 - LX0)), r1(y), r1(22 + (y - 846) * 0.18), rnd() < 0.2 ? '#ffffff' : '#9b6bd6');
      }
      return out + butterfly(940, 760, '#ffd84a', 0.8);
    },
  },
  summer: {
    sky: p => cloud(640, 190, 0.8, p.cloud) + cloud(1420, 330, 1.1, p.cloud),
    valley: () => '',
    meadow: () => {
      // a flock of sheep high on the alpine meadow, the tent on the meadow behind the trail
      let flock = '';
      for (const [x, y] of [[1560, 592], [1590, 600], [1612, 588], [1640, 598], [1530, 600], [-300, 600], [-270, 594]]) flock += sheep(x, y, 0.22);
      return flock + tent(330, 774, 0.8) + tent(-160, 770, 0.7);
    },
    foreground: p => {
      const rnd = seeded(11);
      return meadowThings(rnd, p, 60) + edelweiss(1000, 900, 1.2) + edelweiss(1040, 920, 1) + butterfly(930, 750, '#ff8a3d', 0.8) + butterfly(240, 700, '#42a5f5', 0.7);
    },
  },
  autumn: {
    sky: p => cloud(640, 200, 0.9, p.cloud) + cloud(1420, 310, 1.2, p.cloud) + cloud(240, 300, 0.7, p.cloud),
    valley: () => fog(),
    meadow: () => '',
    foreground: p => {
      const rnd = seeded(11);
      return meadowThings(rnd, p, 90) + mushroom(1000, 912, 1) + mushroom(1030, 920, 0.7);
    },
  },
};

/**
 * The scenery behind the hikes' cards (2000 × 700, x from -200 to 1800),
 * so the meadow is not empty: the cards stand in the middle, a few things
 * at the sides, the things of the season. The picture is as tall as the
 * cards, so it is cut from the top: everything stands low, between y 580
 * and 700.
 * @type {Record<Season, (p: Palette) => string>}
 */
const GROUND = {
  winter: p => {
    const rnd = seeded(41);
    let out = fir(-150, 706, 120, p.conifer, true) + snowman(-10, 708, 0.85) + sled(150, 700, 1);
    // a pair of skis stuck in the snow beside the firs at the right
    out += `<path d="M1400 700 L1392 560 M1414 700 L1420 560" stroke="#e53935" stroke-width="7" stroke-linecap="round"/>`;
    out += fir(1500, 706, 110, p.conifer, true) + fir(1580, 708, 86, p.conifer, true) + snowman(1700, 708, 0.72);
    for (let i = 0; i < 14; i++) out += `<ellipse cx="${r1(X0 + rnd() * (X1 - X0))}" cy="${r1(600 + rnd() * 100)}" rx="${r1(18 + rnd() * 24)}" ry="4" fill="#d6e2f0" opacity=".7"/>`;
    return out;
  },
  spring: p => {
    const rnd = seeded(41);
    let out = flowers(rnd, 30, /** @type {string[]} */ (p.flowers), 480, 210);
    out += beech(-130, 708, 130, p.beech) + crocus(-20, 712, 40) + crocus(10, 712, 48, '#ffffff') + crocus(40, 712, 42);
    out += sheep(140, 700, 1.1) + butterfly(-60, 590, '#42a5f5');
    out += fir(1560, 708, 126, p.conifer) + crocus(1430, 712, 44) + crocus(1460, 712, 38) + butterfly(1700, 610, '#ec407a');
    return out;
  },
  summer: p => {
    const rnd = seeded(41);
    let out = flowers(rnd, 30, /** @type {string[]} */ (p.flowers), 480, 210);
    // at the left a tent and an edelweiss, at the right a fir, a marked rock and butterflies
    out += tent(-60, 706, 1.2) + edelweiss(110, 690, 1.6) + butterfly(160, 610, '#ff8a3d') + butterfly(-160, 600, '#42a5f5');
    out += fir(1600, 708, 130, p.conifer) + markedRock(1460, 708, 1.4) + butterfly(1720, 610, '#ec407a');
    return out;
  },
  autumn: p => {
    const rnd = seeded(41);
    const colors = /** @type {string[]} */ (p.leaves);
    let out = leaves(rnd, 40, colors, 480, 220);
    out += beech(-140, 708, 130, ['#e0892c', '#e8b23a']) + mushroom(10, 706, 1.4) + mushroom(50, 708, 1);
    out += beech(1560, 708, 124, ['#c95a22', '#e0892c']) + fir(1440, 708, 100, p.conifer) + mushroom(1700, 706, 1.2);
    return out;
  },
};

/**
 * The scenery behind the hikes' cards, as SVG markup (fixed values only).
 * @param {Season} season
 */
export function ground(season) {
  const p = PALETTES[season] ?? PALETTES.summer;
  const draw = GROUND[season] ?? GROUND.summer;
  return `<svg viewBox="${X0} 0 ${X1 - X0} 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${draw(p)}</svg>`;
}

/* ---------------------------------------------------------------------------
 * The picture
 * ------------------------------------------------------------------------ */

/**
 * The far rocky peaks: a jagged range, highest in the middle (like the
 * peaks round a glacial cirque), with the sunny faces lighter, and the snow
 * of the season (caps, or only small patches left in the gullies).
 * @param {Palette} p
 */
function peaks(p) {
  const tops = [[-600, 470], [-500, 380], [-400, 470], [-310, 360], [-220, 450], [-110, 330], [-10, 470], [90, 350], [180, 440], [300, 300], [420, 430], [540, 330], [660, 450], [790, 270], [900, 400], [1010, 300], [1130, 430], [1250, 320], [1370, 450], [1480, 350], [1580, 440], [1690, 340], [1800, 450], [1900, 370], [2000, 460], [2100, 380], [2200, 470]];
  const range = `M${LX0} 700 ${tops.map(([x, y]) => `L${x} ${y}`).join(' ')} L${LX1} 700Z`;
  let faces = '';
  let snow = '';
  for (let i = 1; i < tops.length - 1; i += 2) {
    const [px, py] = tops[i];
    const [lx, ly] = tops[i - 1];
    const [vx, vy] = tops[i + 1];
    faces += `M${px} ${py} L${r1(px + (vx - px) * 0.75)} ${r1(py + (vy - py) * 0.75)} L${px + 24} ${py + 170}Z `;
    if (p.caps) {
      // the snow on the peak: down both slopes, with a jagged lower edge
      const f = p.caps;
      const L = [px + (lx - px) * f, py + (ly - py) * f];
      const R = [px + (vx - px) * f, py + (vy - py) * f];
      const mid = py + ((L[1] + R[1]) / 2 - py) * 0.8;
      snow += `M${px} ${py} L${r1(R[0])} ${r1(R[1])} L${r1(px + (R[0] - px) * 0.5)} ${r1(mid)} L${r1(px)} ${r1(mid + (R[1] - py) * 0.25)} L${r1(px + (L[0] - px) * 0.5)} ${r1(mid)} L${r1(L[0])} ${r1(L[1])}Z `;
    } else if (p.patches && py < 345) {
      // in summer only a few patches of old snow stay in the shaded gullies of the highest peaks
      snow += `M${px - 14} ${py + 34} l10 14 l-3 16 l-12 -18Z M${px + 30} ${py + 58} l14 10 l-2 12 l-16 -10Z `;
    }
  }
  return `<path d="${range}" fill="${p.rock[0]}"/><path d="${faces}" fill="${p.rock[1]}"/>`
    + (snow ? `<path d="${snow}" fill="#ffffff"/>` : '');
}

/**
 * The glacial lake in its hollow on the alpine meadow, under the peaks: the
 * water reflecting the sky (or ice and snow in winter), a lighter shore,
 * and the reflection of the peaks above it.
 * @param {Palette} p
 */
function lake(p) {
  const [cx, cy, rx, ry] = [700, 622, 170, 20];
  return `<g>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 10}" ry="${ry + 5}" fill="${p.lake[1]}"/>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${p.lake[0]}"/>`
    + (p.frozen
      ? `<path d="M${cx - 120} ${cy - 4} L${cx - 40} ${cy + 6} M${cx + 20} ${cy - 8} L${cx + 110} ${cy + 4}" stroke="#ffffff" stroke-width="3" opacity=".8"/>`
      : `<path d="M${cx - 60} ${cy - 18} L${cx - 20} ${cy - 2} L${cx + 10} ${cy - 16} L${cx + 60} ${cy - 1} L${cx + 100} ${cy - 14}" fill="none" stroke="${p.rock[1]}" stroke-width="6" opacity=".45"/>`
        + `<path d="M${cx - 130} ${cy + 6} h60 M${cx + 40} ${cy + 10} h70" stroke="#ffffff" stroke-width="2.4" opacity=".6"/>`)
    + `</g>`;
}

/**
 * The trail: across the meadow in front, a band of beaten earth (of snow
 * in winter), and from it a narrow path climbing towards the lake, with two
 * small hikers far away on it.
 * @param {Palette} p
 */
function trail(p) {
  let d = '';
  for (let x = LX0; x <= LX1; x += 40) d += `${x === LX0 ? 'M' : 'L'}${x} ${r1(trailAt(x) - 13)} `;
  for (let x = LX1; x >= LX0; x -= 40) d += `L${x} ${r1(trailAt(x) + 13)} `;
  const up = `M1120 ${r1(trailAt(1120) - 10)} Q1080 760 1130 745 T1110 728`;
  const high = `M880 602 Q930 590 890 580 T940 560 T900 540`;
  return `<path d="${d}Z" fill="${p.path}"/>`
    + `<path d="M${LX0} ${r1(trailAt(LX0) + 13)} ${Array.from({ length: (LX1 - LX0) / 40 + 1 }, (_, i) => `L${LX0 + i * 40} ${r1(trailAt(LX0 + i * 40) + 13)}`).join(' ')}" fill="none" stroke="rgba(0,0,0,.1)" stroke-width="4"/>`
    + `<path d="${up}" fill="none" stroke="${p.path}" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="${high}" fill="none" stroke="${p.path}" stroke-width="5" stroke-linecap="round"/>`;
}

/**
 * The landscape of a season, as SVG markup (built only from the fixed values
 * above: no text from outside goes into it).
 * @param {Season} season
 */
export function landscape(season) {
  const p = PALETTES[season] ?? PALETTES.summer;
  const things = THINGS[season] ?? THINGS.summer;
  const rnd = seeded(3);

  // the forest: firs, with beeches among them (bare in winter)
  let forest = '';
  for (let x = LX0 - 10; x < LX1 + 20; x += 13 + rnd() * 8) {
    const y = forestTop(x) + 12 + rnd() * 10;
    const h = 34 + rnd() * 22;
    if (rnd() < 0.35) forest += beech(x, y, h, [p.beech[Math.floor(rnd() * p.beech.length)]], p.firSnow);
    else forest += fir(x, y, h, p.conifer, p.firSnow);
  }
  // a few dwarf pines (jnepeni) on the alpine meadow, round dark bushes
  let pines = '';
  for (let x = LX0; x < LX1; x += 60 + rnd() * 90) {
    if (x > 500 && x < 910) continue;    // not on the lake
    const y = alpineTop(x) + 30 + rnd() * 40;
    pines += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(14 + rnd() * 12)}" ry="${r1(6 + rnd() * 4)}" fill="${p.firSnow ? '#c9d8cf' : '#3d6b3f'}" opacity=".9"/>`;
  }

  const o = p.outfit;
  return `
    <svg viewBox="${LX0} 0 ${LX1 - LX0} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="land-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".62" stop-color="${p.sky[1]}"/>
        </linearGradient>
        <linearGradient id="land-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${p.meadow}"/><stop offset=".7" stop-color="${p.meadowDark}"/>
        </linearGradient>
      </defs>
      <rect x="${LX0}" width="${LX1 - LX0}" height="${H}" fill="url(#land-sky)"/>
      <circle cx="470" cy="350" r="96" fill="${p.sun}" opacity=".22"/>
      <circle cx="470" cy="350" r="72" fill="${p.sun}" opacity=".35"/>
      <circle cx="470" cy="350" r="52" fill="${p.sun}"/>
      ${things.sky(p)}
      ${peaks(p)}
      <path d="${ridge(alpineTop, 720, LX0, LX1)}" fill="${p.alpine[0]}"/>
      <path d="${ridge(x => alpineTop(x) + 46, 720, LX0, LX1)}" fill="${p.alpine[1]}"/>
      ${pines}
      ${lake(p)}
      <path d="${ridge(forestTop, 760, LX0, LX1)}" fill="${p.conifer}" opacity=".85"/>
      ${forest}
      ${things.valley(p)}
      <path d="${ridge(meadowTop, H + 20, LX0, LX1)}" fill="url(#land-meadow)"/>
      ${hut(1010, 770, 0.72, p)}
      ${things.meadow(p)}
      ${trail(p)}
      ${hiker(905, 586, { s: 0.16, outfit: o, pack: '#c0392b' })}
      ${hiker(932, 580, { s: 0.15, outfit: o, girl: true, hair: '#2b2420', pack: '#2e7d32' })}
      ${markedRock(430, 830, 0.9, p.firSnow)}
      ${bujor(770, 806, 1)}
      ${hiker(560, 812, { s: 1, outfit: o, girl: true, bubu: true })}
      ${things.foreground(p)}
    </svg>`;
}
