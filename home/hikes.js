/**
 * @file The hikes of the game, as shown on the home page.
 *
 * Every hike lives in a folder of its own (trail-01, trail-02, …) and is a
 * complete game: its trail, its stops, its missions and its saved
 * progress. Adding a hike means adding its folder and one entry here. The
 * first hikes happen in summer, then come one in autumn and one in winter;
 * the home page itself follows the season of the calendar.
 *
 * The trails, their markings and their altitudes are the real ones (see
 * the trail atlas of muntii-nostri.ro).
 */

/**
 * A trail marking, painted on rocks and trees along real Romanian trails:
 * a white square with a coloured band, dot, cross or triangle on it.
 * @typedef {'band' | 'dot' | 'cross' | 'triangle'} MarkShape
 * @typedef {'red' | 'blue' | 'yellow'} MarkColor
 * @typedef {{shape: MarkShape, color: MarkColor}} Mark
 */

/**
 * One line of the trail sign: a place the trail goes to, with its marking.
 * @typedef {object} Destination
 * @property {Mark} mark
 * @property {string} place
 * @property {number} [altitude]   in metres, when it is a known height
 */

/**
 * The drawings of the signs (home/home.js draws them): the great cave
 * portal of the Ponor Fortresses, the ridge of the Parâng over a glacial
 * lake, the tent under the stars by Lake Bucura, the copper gorge of the
 * Nera with its tunnel cut in the rock, the white Bucegi plateau with
 * Babele, the cable car and a snowman, the towers of Ceahlău at sunrise.
 * @typedef {'caves' | 'ridge' | 'camp' | 'gorge' | 'winter' | 'spring'} Picture
 */

/**
 * @typedef {object} HikeInfo
 * @property {number} number
 * @property {string} path         folder of the hike (relative to the home page)
 * @property {boolean} ready       false while the hike is being built: its sign shows "În curând"
 * @property {string} mountains
 * @property {string} title
 * @property {string} from         where the hike starts
 * @property {string} to           where it ends
 * @property {Destination[]} destinations  the lines of its trail sign
 * @property {string} companion    how Bubu travels on this hike (short)
 * @property {string} month
 * @property {number} stops
 * @property {number} chapters
 * @property {string} saveKey      where the hike keeps its progress (localStorage)
 * @property {Picture} picture     the small drawing on its sign (each hike has its own)
 */

/** @type {HikeInfo[]} */
export const HIKES = [
  {
    number: 1,
    path: 'trail-01/',
    ready: true,
    mountains: 'Munții Apuseni',
    title: 'Lumea de sub munte',
    from: 'Cabana Padiș',
    to: 'Ghețarul Focul Viu',
    destinations: [
      { mark: { shape: 'dot', color: 'blue' }, place: 'Cetățile Ponorului' },
      { mark: { shape: 'dot', color: 'yellow' }, place: 'Ghețarul Focul Viu' },
    ],
    companion: 'Pe potecă · 3D',
    month: 'Iulie',
    stops: 6,
    chapters: 2,
    saveKey: 'hike/trail-01/lica',
    picture: 'caves',
  },
  {
    number: 2,
    path: 'trail-02/',
    ready: true,
    mountains: 'Munții Parâng',
    title: 'Pe creasta Parângului',
    from: 'Telescaunul Parâng',
    to: 'Cabana Groapa Seacă',
    destinations: [
      { mark: { shape: 'band', color: 'red' }, place: 'Vârful Parângu Mare', altitude: 2519 },
      { mark: { shape: 'dot', color: 'red' }, place: 'Lacul Mândra' },
    ],
    companion: 'Singură',
    month: 'August',
    stops: 8,
    chapters: 2,
    saveKey: 'hike/trail-02/creasta',
    picture: 'ridge',
  },
  {
    number: 3,
    path: 'trail-03/',
    ready: true,
    mountains: 'Munții Retezat',
    title: 'Noapte la Lacul Bucura',
    from: 'Poiana Pelegii',
    to: 'Vârful Peleaga',
    destinations: [
      { mark: { shape: 'band', color: 'blue' }, place: 'Lacul Bucura', altitude: 2040 },
      { mark: { shape: 'band', color: 'red' }, place: 'Vârful Peleaga', altitude: 2509 },
    ],
    companion: 'Cu Bujor · 3D',
    month: 'Iulie',
    stops: 7,
    chapters: 3,
    saveKey: 'hike/trail-03/bucura',
    picture: 'camp',
  },
  {
    number: 4,
    path: 'trail-04/',
    ready: true,
    mountains: 'Cheile Nerei · Banat',
    title: 'Toamna în Cheile Nerei',
    from: 'Sasca Montană',
    to: 'Cascada Beușnița',
    destinations: [
      { mark: { shape: 'band', color: 'red' }, place: 'La Tunele' },
      { mark: { shape: 'band', color: 'blue' }, place: 'Cascada Beușnița' },
    ],
    companion: 'Cu Tomiță · 3D',
    month: 'Octombrie',
    stops: 6,
    chapters: 2,
    saveKey: 'hike/trail-04/nera',
    picture: 'gorge',
  },
  {
    number: 5,
    path: 'trail-05/',
    ready: true,
    mountains: 'Munții Bucegi',
    title: 'Iarna pe Platoul Bucegilor',
    from: 'Bușteni',
    to: 'Cabana Piatra Arsă',
    destinations: [
      { mark: { shape: 'band', color: 'yellow' }, place: 'Babele', altitude: 2200 },
      { mark: { shape: 'band', color: 'blue' }, place: 'Cabana Piatra Arsă' },
    ],
    companion: 'Singură · 3D',
    month: 'Ianuarie',
    stops: 5,
    chapters: 2,
    saveKey: 'hike/trail-05/platou',
    picture: 'winter',
  },
  {
    number: 6,
    path: 'trail-06/',
    ready: true,
    mountains: 'Masivul Ceahlău',
    title: 'Primăvara pe Ceahlău',
    from: 'Durău',
    to: 'Vârful Toaca',
    destinations: [
      { mark: { shape: 'cross', color: 'red' }, place: 'Cascada Duruitoarea' },
      { mark: { shape: 'band', color: 'red' }, place: 'Vârful Toaca', altitude: 1904 },
    ],
    companion: 'Singură · 3D',
    month: 'Mai',
    stops: 5,
    chapters: 2,
    saveKey: 'hike/trail-06/toaca',
    picture: 'spring',
  },
];
