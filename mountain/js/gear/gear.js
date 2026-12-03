/**
 * @file Bubu's gear, as the player decorated it on the gear page
 * (gear/index.html): the backpack (its colour, a pattern, a charm on the
 * zipper), Bubu's hat on the Parâng hike (its kind and colour) and the
 * breed of Bujor, her dog on the Retezat hike.
 *
 * Kept in this browser (localStorage), read once when a hike starts: the
 * child's backpack (Apuseni), Bubu's backpack and hat (Parâng, Retezat)
 * and Bujor (Retezat, and every mission that draws him) look as chosen.
 * Nothing here is tied to a season.
 */

/** Where the gear is kept. */
export const GEAR_KEY = 'hike/gear';

/**
 * @typedef {object} PackGear
 * @property {string} color    a colour of PACK_COLORS, or 'default' (each child's own, Bubu's red)
 * @property {string} pattern  a pattern of PACK_PATTERNS
 * @property {string} charm    a charm of PACK_CHARMS
 */

/**
 * @typedef {object} HatGear
 * @property {string} kind     a kind of HAT_KINDS
 * @property {string} color    a colour of HAT_COLORS
 */

/**
 * @typedef {object} Gear
 * @property {PackGear} pack
 * @property {HatGear} hat
 * @property {string} dog      a breed of mountain/js/hiker/dog-breeds.js
 */

/** The colours of the backpack: the main colour and its shade. */
export const PACK_COLORS = [
  { id: 'default', name: 'Ca la început', main: '', shade: '' },
  { id: 'red', name: 'Roșu', main: '#d7372d', shade: '#a82920' },
  { id: 'orange', name: 'Portocaliu', main: '#e8892a', shade: '#bb6a1c' },
  { id: 'yellow', name: 'Galben', main: '#f2c230', shade: '#c79a1c' },
  { id: 'green', name: 'Verde', main: '#2f8f6f', shade: '#22705a' },
  { id: 'blue', name: 'Albastru', main: '#2f6fc4', shade: '#22549a' },
  { id: 'purple', name: 'Mov', main: '#8a4fc2', shade: '#6a3a99' },
  { id: 'pink', name: 'Roz', main: '#e8649a', shade: '#bf4b7a' },
  { id: 'grey', name: 'Gri', main: '#6b7580', shade: '#505962' },
];

/** The patterns on the backpack. */
export const PACK_PATTERNS = [
  { id: 'none', name: 'Simplu' },
  { id: 'stripes', name: 'Dungi' },
  { id: 'dots', name: 'Buline' },
  { id: 'checks', name: 'Carouri' },
  { id: 'stars', name: 'Stele' },
  { id: 'mountains', name: 'Munți' },
];

/** The charms that hang from the zipper. */
export const PACK_CHARMS = [
  { id: 'none', name: 'Fără' },
  { id: 'edelweiss', name: 'Floare de colț' },
  { id: 'compass', name: 'Busolă' },
  { id: 'bell', name: 'Clopoțel' },
  { id: 'flag', name: 'Steag' },
];

/** The kinds of hat Bubu can wear. */
export const HAT_KINDS = [
  { id: 'felt', name: 'De munte' },
  { id: 'bucket', name: 'De soare' },
  { id: 'cap', name: 'Șapcă' },
  { id: 'straw', name: 'De paie' },
  { id: 'bandana', name: 'Bandană' },
];

/** The colours of the hat: the main colour and its shade. */
export const HAT_COLORS = [
  { id: 'green', name: 'Verde', main: '#6f8c50', shade: '#577040' },
  { id: 'red', name: 'Roșu', main: '#d0392f', shade: '#a52b23' },
  { id: 'blue', name: 'Albastru', main: '#3f73c0', shade: '#2f5a99' },
  { id: 'yellow', name: 'Galben', main: '#f0bf35', shade: '#c79a22' },
  { id: 'beige', name: 'Bej', main: '#d7b98a', shade: '#b39466' },
  { id: 'pink', name: 'Roz', main: '#e8749f', shade: '#c0577f' },
  { id: 'white', name: 'Alb', main: '#f1f1ec', shade: '#cfcfc6' },
];

/** The gear before the player changes anything: as the hikes were drawn. */
export const DEFAULT_GEAR = Object.freeze({
  pack: Object.freeze({ color: 'default', pattern: 'none', charm: 'none' }),
  hat: Object.freeze({ kind: 'felt', color: 'green' }),
  dog: 'carpatin',
});

/** A value of a list, or the fallback when it is not one of them. */
function pick(/** @type {unknown} */ value, /** @type {Array<{id: string}>} */ list, /** @type {string} */ fallback) {
  return typeof value === 'string' && list.some(x => x.id === value) ? value : fallback;
}

/**
 * The gear kept in this browser (the default where nothing was kept, or
 * where storage is not allowed). Breeds are checked by the caller.
 * @returns {Gear}
 */
export function loadGear() {
  /** @type {any} */
  let data = null;
  try {
    data = JSON.parse(localStorage.getItem(GEAR_KEY) || 'null');
  } catch {
    data = null;
  }
  const d = DEFAULT_GEAR;
  return {
    pack: {
      color: pick(data?.pack?.color, PACK_COLORS, d.pack.color),
      pattern: pick(data?.pack?.pattern, PACK_PATTERNS, d.pack.pattern),
      charm: pick(data?.pack?.charm, PACK_CHARMS, d.pack.charm),
    },
    hat: {
      kind: pick(data?.hat?.kind, HAT_KINDS, d.hat.kind),
      color: pick(data?.hat?.color, HAT_COLORS, d.hat.color),
    },
    dog: typeof data?.dog === 'string' ? data.dog : d.dog,
  };
}

/** The gear of this page, read once (the hikes and the missions share it). */
let current = /** @type {Gear | null} */ (null);

/**
 * Keeps the gear in this browser (and for the drawings of this page); where storage is
 * not allowed, it lasts until the page is closed.
 * @param {Gear} gear
 */
export function saveGear(gear) {
  current = gear;
  try {
    localStorage.setItem(GEAR_KEY, JSON.stringify(gear));
  } catch {
    // storage not allowed: the choice lasts until the page is closed
  }
}

/** @returns {Gear} */
export function gear() {
  if (!current) current = loadGear();
  return current;
}

/**
 * The backpack's look for the drawings, or null for each one's own colours.
 * @param {PackGear} [pack]
 * @returns {import('../hiker/child-hiker.js').PackLook | null}
 */
export function packLook(pack = gear().pack) {
  const color = PACK_COLORS.find(p => p.id === pack.color);
  const plain = pack.pattern === 'none' && pack.charm === 'none';
  if ((!color || color.id === 'default') && plain) return null;
  return {
    main: color && color.id !== 'default' ? color.main : '',
    shade: color && color.id !== 'default' ? color.shade : '',
    pattern: pack.pattern,
    charm: pack.charm,
  };
}

/**
 * The hat's look for the drawings.
 * @param {HatGear} [hat]
 * @returns {{kind: string, main: string, shade: string}}
 */
export function hatLook(hat = gear().hat) {
  const color = HAT_COLORS.find(h => h.id === hat.color) ?? HAT_COLORS[0];
  return { kind: hat.kind, main: color.main, shade: color.shade };
}
