/**
 * @file The dog breeds Bujor can be (chosen on the gear page): well-known
 * breeds, each with its real colours and shape, drawn by the same painter
 * (bujor.js). The Carpathian shepherd is the one the Retezat hike was
 * written with; the others change only how Bujor looks.
 *
 * What a breed sets:
 *   size     the whole dog, next to the Carpathian shepherd (1)
 *   coat     main colour; dark: the saddle, the patches or the spots;
 *            pale: the chest, the belly and the lower legs
 *   pattern  'saddle' (darker back), 'blanket' (a big saddle down the
 *            sides), 'spots', 'patches', 'none'
 *   face     'mask' (dark muzzle), 'husky' (pale face, dark cap), 'blaze'
 *            (white stripe on the face), 'none'
 *   ear      'drop' (triangular, flat), 'erect', 'floppy' (long, hanging),
 *            'tipped' (erect with the tip folded)
 *   tail     'sabre' (long, bushy, low), 'curl' (over the back), 'otter'
 *            (thick, straight), 'feather' (long fringes), 'whip' (thin, up)
 *   fluffy   long coat: a ruff round the neck, locks under the chest
 *   legs     colour of the lower legs ('pale' or 'coat')
 */

/**
 * @typedef {object} Breed
 * @property {string} id
 * @property {string} name        the breed's name, in Romanian
 * @property {string} intro       how Bubu introduces him ("El e Bujor, …")
 * @property {number} size
 * @property {string} coat
 * @property {string} dark
 * @property {string} pale
 * @property {'saddle' | 'blanket' | 'spots' | 'patches' | 'none'} pattern
 * @property {'mask' | 'husky' | 'blaze' | 'none'} face
 * @property {'drop' | 'erect' | 'floppy' | 'tipped'} ear
 * @property {string} earColor
 * @property {'sabre' | 'curl' | 'otter' | 'feather' | 'whip'} tail
 * @property {boolean} fluffy
 * @property {'pale' | 'coat'} legs
 * @property {string} eye
 * @property {boolean} [tailTip]  a white tip on the tail
 * @property {boolean} [collar]   a white collar of long fur round the neck
 */

/** @type {Breed[]} */
export const BREEDS = [
  {
    id: 'carpatin', intro: 'un câine ciobănesc carpatin', name: 'Ciobănesc carpatin', size: 1,
    coat: '#8d8273', dark: '#5f574c', pale: '#c9bea9', pattern: 'saddle', face: 'mask',
    ear: 'drop', earColor: '#5f574c', tail: 'sabre', fluffy: true, legs: 'pale', eye: '#3b2412',
  },
  {
    id: 'mioritic', intro: 'un câine ciobănesc mioritic', name: 'Ciobănesc mioritic', size: 1.02,
    coat: '#ece6d8', dark: '#9a948a', pale: '#f6f2e8', pattern: 'patches', face: 'none',
    ear: 'drop', earColor: '#9a948a', tail: 'sabre', fluffy: true, legs: 'coat', eye: '#3b2412',
  },
  {
    id: 'german', intro: 'un câine ciobănesc german', name: 'Ciobănesc german', size: 0.95,
    coat: '#c48a4a', dark: '#2e2622', pale: '#d9a466', pattern: 'blanket', face: 'mask',
    ear: 'erect', earColor: '#2e2622', tail: 'sabre', fluffy: false, legs: 'pale', eye: '#3b2412',
  },
  {
    id: 'golden', intro: 'un golden retriever', name: 'Golden retriever', size: 0.9,
    coat: '#d9a24e', dark: '#bf8a3c', pale: '#ebc27e', pattern: 'none', face: 'none',
    ear: 'floppy', earColor: '#bf8a3c', tail: 'feather', fluffy: true, legs: 'coat', eye: '#3b2412',
  },
  {
    id: 'labrador', intro: 'un labrador', name: 'Labrador', size: 0.88,
    coat: '#2f2b29', dark: '#211e1c', pale: '#3d3836', pattern: 'none', face: 'none',
    ear: 'floppy', earColor: '#211e1c', tail: 'otter', fluffy: false, legs: 'coat', eye: '#5a3a1e',
  },
  {
    id: 'husky', intro: 'un husky siberian', name: 'Husky siberian', size: 0.84,
    coat: '#7e8790', dark: '#4f565d', pale: '#f1f1ee', pattern: 'saddle', face: 'husky',
    ear: 'erect', earColor: '#4f565d', tail: 'curl', fluffy: true, legs: 'pale', eye: '#5aa8e8',
  },
  {
    id: 'collie', intro: 'un border collie', name: 'Border collie', size: 0.78,
    coat: '#262322', dark: '#1a1817', pale: '#f4f2ee', pattern: 'none', face: 'blaze',
    ear: 'tipped', earColor: '#1a1817', tail: 'feather', fluffy: true, legs: 'pale', eye: '#5a3a1e', tailTip: true, collar: true,
  },
  {
    id: 'dalmatian', intro: 'un dalmațian', name: 'Dalmațian', size: 0.88,
    coat: '#f5f4f0', dark: '#262322', pale: '#f5f4f0', pattern: 'spots', face: 'none',
    ear: 'floppy', earColor: '#262322', tail: 'whip', fluffy: false, legs: 'coat', eye: '#3b2412',
  },
  {
    id: 'beagle', intro: 'un beagle', name: 'Beagle', size: 0.62,
    coat: '#c27a3a', dark: '#2e2622', pale: '#f4f2ee', pattern: 'blanket', face: 'blaze',
    ear: 'floppy', earColor: '#8a4f22', tail: 'whip', fluffy: false, legs: 'pale', eye: '#3b2412', tailTip: true,
  },
];

/**
 * A breed by its id (the Carpathian shepherd for an unknown one).
 * @param {string} id
 * @returns {Breed}
 */
export function breedOf(id) {
  return BREEDS.find(b => b.id === id) ?? BREEDS[0];
}
