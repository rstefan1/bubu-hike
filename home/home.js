/**
 * @file The home page: the list of hikes, each on a trail sign like the
 * ones at the start of real Romanian trails (the markings painted on it,
 * the places the trail goes to, their altitude), with how far the player
 * got (read from what the hike saved in this browser) and the hike's stamp
 * once it is done. Above them, the big landscape of the season of the year
 * (home/season.js chose it, home/landscape.js draws it).
 */

import { el } from '../shared/js/ui/dom.js';
import { ground, landscape } from './landscape.js';
import { HIKES } from './hikes.js';
import { iconizeTree } from '../shared/js/ui/icons.js';

// the emoji written in the page, drawn the same on every system
iconizeTree();

/**
 * @typedef {import('./hikes.js').HikeInfo} HikeInfo
 * @typedef {import('./hikes.js').Mark} Mark
 * @typedef {import('./landscape.js').Season} Season
 * @typedef {object} Progress
 * @property {'new' | 'started' | 'finished'} status
 * @property {number} stars
 */

/* ---------------------------------------------------------------------------
 * The trail markings
 * ------------------------------------------------------------------------ */

/** The paint colours of the markings, as on the trails. */
const MARK_COLORS = { red: '#d32f2f', blue: '#1f5fbf', yellow: '#f2c014' };

/** The names of the markings, read by screen readers ("bandă roșie" ...). */
const MARK_NAMES = {
  shape: { band: 'bandă', dot: 'punct', cross: 'cruce', triangle: 'triunghi' },
  color: { red: ['roșie', 'roșu'], blue: ['albastră', 'albastru'], yellow: ['galbenă', 'galben'] },
};

/**
 * The name of a marking, the way hikers say it ("punct albastru").
 * @param {Mark} mark
 */
function markName(mark) {
  const feminine = mark.shape === 'band' || mark.shape === 'cross';
  return `${MARK_NAMES.shape[mark.shape]} ${MARK_NAMES.color[mark.color][feminine ? 0 : 1]}`;
}

/**
 * A trail marking as a small SVG (fixed values only): the white square with
 * its coloured sign, framed by a thin line.
 * @param {Mark} mark
 */
function markSvg(mark) {
  const c = MARK_COLORS[mark.color];
  const sign = {
    band: `<rect x="2" y="8" width="20" height="8" fill="${c}"/>`,
    dot: `<circle cx="12" cy="12" r="6" fill="${c}"/>`,
    cross: `<path d="M12 4 V20 M4 12 H20" stroke="${c}" stroke-width="5"/>`,
    triangle: `<path d="M12 4 L20 19 H4Z" fill="${c}"/>`,
  }[mark.shape];
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="1" y="1" width="22" height="22" fill="#fff" stroke="#8a8f96" stroke-width="1.2"/>${sign}</svg>`;
}

/* ---------------------------------------------------------------------------
 * The small drawings on the signs (SVGs of 80×80, fixed values only)
 * ------------------------------------------------------------------------ */

/** A fir tree standing on y, `h` tall, centred on x. */
const fir = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ h) =>
  `<path d="M${x} ${y - h} l${h * 0.36} ${h} h-${h * 0.72}Z"/>`;

/** The sky gradient of a picture (its id must be unique on the page). */
const sky = (/** @type {string} */ id, /** @type {string} */ top, /** @type {string} */ bottom) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>`
  + `<rect width="80" height="80" fill="url(#${id})"/>`;

/** Small stars at fixed places. */
const stars = (/** @type {Array<[number, number]>} */ at) =>
  `<g fill="#fff6d8">${at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9"/>`).join('')}</g>`;

/**
 * Hike 1, the Apuseni: the huge portal of the Ponor Fortresses in the white
 * limestone cliff, the forest on top, the stream coming out of the cave, and
 * a child at the foot of the portal to show how big it is.
 */
const CAVES = sky('pic-caves', '#6fb8ee', '#d8f0ff')
  + `<path d="M0 22 Q20 15 40 20 T80 17 V80 H0Z" fill="#d3ccba"/>`
  + `<g fill="none" stroke="#b5ac96" stroke-width="1"><path d="M0 34 Q16 31 22 34 M60 30 Q70 28 80 31 M0 48 Q8 46 16 48 M66 44 Q74 42 80 45"/></g>`
  + `<g fill="#2d6a3a">${fir(4, 22, 12)}${fir(12, 20, 10)}${fir(64, 18, 11)}${fir(72, 18, 13)}${fir(78, 18, 9)}</g>`
  + `<path d="M17 80 V54 Q17 25 40 25 Q63 25 63 54 V80Z" fill="#3b352f"/>`
  + `<path d="M25 80 V58 Q25 35 40 35 Q55 35 55 58 V80Z" fill="#1d1a17"/>`
  + `<path d="M28 80 Q36 72 42 74 Q48 76 54 70 L60 80Z" fill="#5fb4e6"/>`
  + `<path d="M0 70 Q8 66 17 70 V80 H0Z M63 72 Q72 66 80 70 V80 H63Z" fill="#6cb851"/>`
  // the child at the foot of the portal, with a red backpack
  + `<path d="M68 76 V71 M70 76 V71" stroke="#3a5ba8" stroke-width="1.6" stroke-linecap="round"/>`
  + `<rect x="66.6" y="64.5" width="4.8" height="7" rx="1.6" fill="#ffb300"/><rect x="64.6" y="65.5" width="2.6" height="5" rx="1" fill="#c0392b"/>`
  + `<circle cx="69" cy="62.6" r="2.1" fill="#f1c49c"/>`;

/**
 * Hike 2, the Parâng: the rocky ridge against the blue sky, a glacial lake
 * under it, a marking pole on the crest (white, with its red band), and
 * Bubu on the alpine meadow, in her hat.
 */
const RIDGE = sky('pic-ridge', '#3d9be9', '#c4ecff')
  + `<path d="M0 46 L14 30 L24 38 L40 14 L54 33 L66 25 L80 37 V80 H0Z" fill="#8a9bb4"/>`
  + `<path d="M40 14 L50 28 L44 40Z M14 30 L21 36 L17 44Z M66 25 L76 34 L70 40Z" fill="#b6c4d8"/>`
  + `<path d="M36 20 l3 4 l-1 4 l-3 -5Z" fill="#fff"/>`
  + `<path d="M0 58 Q30 48 80 56 V80 H0Z" fill="#86c35f"/>`
  + `<ellipse cx="28" cy="61" rx="17" ry="3.6" fill="#2f8fd6"/><path d="M18 61 h8 M32 62 h7" stroke="#fff" stroke-width=".8" opacity=".7"/>`
  // the marking pole: a white pole with a red band at its top
  + `<rect x="63" y="40" width="3" height="22" fill="#eceff1"/><rect x="63" y="43" width="3" height="3.5" fill="#d32f2f"/>`
  // Bubu in her hat
  + `<path d="M42 72 A7 7 0 0 1 56 72Z" fill="#e2231a"/><path d="M49 65 V72" stroke="#1b1b1b" stroke-width=".8"/>`
  + `<circle cx="45.5" cy="69" r="1.3" fill="#1b1b1b"/><circle cx="52.5" cy="68.5" r="1.3" fill="#1b1b1b"/><circle cx="51" cy="71" r="1" fill="#1b1b1b"/>`
  + `<circle cx="57" cy="68" r="3.8" fill="#1b1b1b"/><circle cx="58.2" cy="67.2" r="1" fill="#fff"/><circle cx="60" cy="67.6" r=".9" fill="#fff"/>`
  + `<ellipse cx="57" cy="64.6" rx="5.6" ry="1.3" fill="#c79a4a"/><path d="M53.6 64.6 Q53.8 60.4 57 60.4 Q60.2 60.4 60.4 64.6Z" fill="#d9ad5c"/><rect x="53.8" y="63" width="6.4" height="1.2" fill="#8a3b2a"/>`
  + `<path d="M0 80 V72 Q40 66 80 72 V80Z" fill="#6faf4f"/>`;

/**
 * Hike 3, the Retezat: the night by Lake Bucura, the Milky Way over the
 * dark peaks, the stars in the lake, the tent lit from inside, and Bujor
 * sitting beside it on guard.
 */
const CAMP = sky('pic-camp', '#0b1638', '#2a3f7a')
  + `<path d="M-4 30 Q30 10 84 4" stroke="#c9d6ff" stroke-width="10" opacity=".16" fill="none"/>`
  + stars([[6, 8], [16, 20], [30, 6], [44, 14], [58, 8], [72, 18], [66, 4], [24, 28], [52, 24], [76, 30]])
  + `<path d="M0 50 L12 36 L22 44 L36 26 L50 42 L62 32 L80 46 V60 H0Z" fill="#1a2547"/>`
  + `<ellipse cx="40" cy="60" rx="38" ry="5" fill="#1d3566"/><g fill="#fff6d8" opacity=".7"><circle cx="24" cy="59" r=".7"/><circle cx="44" cy="61" r=".7"/><circle cx="58" cy="59.5" r=".7"/></g>`
  + `<path d="M0 64 Q40 60 80 64 V80 H0Z" fill="#1f3a2a"/>`
  // the tent, lit from inside
  + `<path d="M14 76 L30 58 L46 76Z" fill="#ffad42"/><path d="M30 58 L46 76 H38Z" fill="#e8862c"/><path d="M24 76 L30 66 L35 76Z" fill="#fff0b8"/>`
  // Bujor sitting beside the tent
  + `<path d="M56 76 Q54 68 58 64 L60 58 Q63 55 66 58 L67 64 Q70 70 68 76Z" fill="#8a7a62"/>`
  + `<path d="M64 57 l5 1.6 -1 2.4 -4 -.4Z" fill="#8a7a62"/><path d="M61 58 l-1.5 4 2.4 -1Z" fill="#5c5040"/>`;

/**
 * Hike 4, the Nera gorge in October: the limestone walls with the copper and
 * yellow beeches on top, the path cut in the rock going into a tunnel, the
 * turquoise Nera below, and Tomiță the squirrel on the rock.
 */
const GORGE = sky('pic-gorge', '#7cc0ec', '#f3e3c2')
  + `<path d="M0 12 Q12 8 24 14 L28 80 H0Z M80 10 Q66 6 54 13 L50 80 H80Z" fill="#cfc4ad"/>`
  + `<g fill="none" stroke="#ad9f86" stroke-width="1"><path d="M3 30 Q10 28 18 31 M60 26 Q68 24 77 27 M2 46 Q9 44 20 47"/></g>`
  // the beeches on top of the walls, copper and yellow
  + `<g fill="#c8641e"><circle cx="5" cy="10" r="6"/><circle cx="20" cy="12" r="5"/><circle cx="72" cy="8" r="6"/></g>`
  + `<g fill="#e8a822"><circle cx="13" cy="7" r="5"/><circle cx="62" cy="10" r="5"/><circle cx="79" cy="13" r="4"/></g>`
  // the path cut in the right wall and the tunnel mouth
  + `<path d="M50 52 H80 V56 H50Z" fill="#a8977a"/>`
  + `<path d="M60 52 V43 Q60 36 67 36 Q74 36 74 43 V52Z" fill="#2b2620"/>`
  // the turquoise Nera between the walls
  + `<path d="M0 66 Q20 60 40 64 T80 62 V80 H0Z" fill="#33b4b0"/>`
  + `<path d="M8 70 h10 M34 68 h8 M56 72 h12" stroke="#fff" stroke-width=".8" opacity=".7"/>`
  // fallen leaves drifting
  + `<g fill="#d9762a"><ellipse cx="36" cy="30" rx="1.6" ry="1" transform="rotate(30 36 30)"/><ellipse cx="44" cy="44" rx="1.6" ry="1" transform="rotate(-20 44 44)"/></g>`
  // Tomiță on the path, his bushy tail up
  + `<path d="M53 51 Q48 48 50 42 Q52 38 55 41 Q53 45 56 49Z" fill="#b5501c"/>`
  + `<ellipse cx="57" cy="49.5" rx="2.6" ry="2.3" fill="#c25e22"/><circle cx="58.6" cy="46.6" r="1.6" fill="#c25e22"/>`
  + `<path d="M58 45.2 l.4 -1.6 .6 1.4Z" fill="#8a3a12"/>`;

/**
 * Hike 5, the Bucegi in January: the white plateau under a cold blue sky,
 * the cable car hanging on its cable over the edge, Babele (a rock like a
 * giant mushroom) and Bubu's snowman beside it, snow falling.
 */
const WINTER = sky('pic-winter', '#5aa7e6', '#dcebf8')
  // the white crests far off, and the edge of the plateau
  + `<path d="M0 34 L14 24 L26 30 L40 18 L54 28 L66 20 L80 28 V44 H0Z" fill="#eef3fa"/>`
  + `<path d="M14 24 L20 34 H8Z M40 18 L46 30 H34Z M66 20 L72 30 H60Z" fill="#c9d6e7"/>`
  // the cable and the red cabin
  + `<path d="M-2 22 L82 4" stroke="#3b3f45" stroke-width="1"/>`
  + `<path d="M52 10.6 V15" stroke="#3b3f45" stroke-width="1"/><rect x="47" y="15" width="10" height="8" rx="1.6" fill="#d8392b"/><rect x="48.4" y="16.4" width="7.2" height="3" fill="#bfe0f5"/>`
  // the snowfield
  + `<path d="M0 50 Q40 44 80 50 V80 H0Z" fill="#f7faff"/>`
  + `<path d="M6 62 q12 -3 24 0 M48 70 q12 -3 24 0" stroke="#c9d6e7" stroke-width="1.4" fill="none"/>`
  // Babele: the narrow foot and the wide cap, snow on top
  + `<path d="M18 66 Q22 58 21 50 H29 Q28 58 32 66Z" fill="#8b8378"/>`
  + `<path d="M12 50 Q14 41 25 40 Q36 41 38 50Z" fill="#9d958a"/><path d="M12 45 Q14 38 25 37.5 Q36 38 38 45 Q25 42 12 45Z" fill="#f7faff"/>`
  // the snowman, with pebble eyes, a cone nose and twig arms
  + `<circle cx="60" cy="66" r="7.5" fill="#fff" stroke="#c9d6e7" stroke-width=".8"/><circle cx="60" cy="55" r="5" fill="#fff" stroke="#c9d6e7" stroke-width=".8"/>`
  + `<circle cx="58.3" cy="54" r=".8" fill="#2b2f35"/><circle cx="61.7" cy="54" r=".8" fill="#2b2f35"/><path d="M60 55.4 l-3.6 1 3.6 .8Z" fill="#8a5a2c"/>`
  + `<path d="M54 63 l-5 -4 M66 63 l5 -4" stroke="#6b4a2a" stroke-width="1.1" stroke-linecap="round"/>`
  // falling snow
  + `<g fill="#fff">${[[8, 10], [30, 8], [70, 34], [44, 30], [6, 40], [74, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1"/>`).join('')}</g>`;

/**
 * Hike 6, Ceahlău in spring: the conglomerate towers of the top at
 * sunrise, the sun just up, the green slope with crocuses and the last
 * patch of snow.
 */
const SPRING = sky('pic-spring', '#7b8fd0', '#f7c9a8')
  // the sun coming up, the far hills
  + `<circle cx="62" cy="30" r="7" fill="#ffd36b"/>`
  + `<path d="M0 40 Q20 33 40 38 T80 35 V80 H0Z" fill="#a39cc6"/>`
  // two towers of conglomerate, pebbles in them
  + `<path d="M14 58 V30 Q14 20 21 19 Q28 20 28 30 V58Z" fill="#b1a58e"/><path d="M24 58 V30 Q24 22 28 26 V58Z" fill="#978b74"/>`
  + `<path d="M34 58 V38 Q34 31 39 30.5 Q44 31 44 38 V58Z" fill="#b1a58e"/>`
  + `<g fill="#8f846f">${[[18, 28], [22, 36], [17, 44], [24, 48], [20, 53], [37, 40], [41, 46], [38, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')}</g>`
  // the green slope, the last snow, the crocuses
  + `<path d="M0 56 Q40 50 80 55 V80 H0Z" fill="#7fb35a"/>`
  + `<path d="M50 62 q10 -4 22 0 q-10 3 -22 0Z" fill="#f7faff"/>`
  + `<g>${[[10, 68], [18, 72], [30, 66], [42, 73], [62, 70], [72, 75]].map(([x, y], i) => `<path d="M${x} ${y} v-4" stroke="#4f8a3a" stroke-width=".8"/><path d="M${x - 1.6} ${y - 4} q1.6 -4 3.2 0 q-1.6 1.4 -3.2 0Z" fill="${i % 3 === 1 ? '#ffffff' : '#9b6fd0'}"/>`).join('')}</g>`;

/** @type {Record<import('./hikes.js').Picture, string>} */
const PICTURES = { caves: CAVES, ridge: RIDGE, camp: CAMP, gorge: GORGE, winter: WINTER, spring: SPRING };

/* ---------------------------------------------------------------------------
 * The signs
 * ------------------------------------------------------------------------ */

/** What the sign says about the hike: its stamp and its button. */
const STATUS = {
  soon: { stamp: 'În curând', button: 'În curând' },
  new: { stamp: 'Fără ștampilă', button: 'Pornește' },
  started: { stamp: 'Pe drum', button: 'Continuă' },
  finished: { stamp: '✔ Ștampilat', button: 'Din nou' },
};

/**
 * What the player has done on a hike, from its save (nothing if the browser
 * does not allow storage or the save cannot be read).
 * @param {string} key
 * @returns {Progress}
 */
function progressOf(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null');
    if (!data || !data.state) return { status: 'new', stars: 0 };
    const stars = (data.state.stars || []).reduce((/** @type {number} */ sum, /** @type {[string, number]} */ [, s]) => sum + s, 0);
    return { status: data.finished ? 'finished' : 'started', stars };
  } catch {
    return { status: 'new', stars: 0 };
  }
}

/**
 * One line of the sign: the marking, the place, its altitude.
 * @param {import('./hikes.js').Destination} d
 */
function destination(d) {
  const mark = el('span', { class: 'sign-mark' });
  // the SVG is built from fixed values (no text from outside goes into it)
  mark.innerHTML = markSvg(d.mark);
  return el('li', { class: 'sign-dest' }, [
    mark,
    el('span', { class: 'sr-only' }, [`${markName(d.mark)}: `]),
    el('span', { class: 'sign-place' }, [d.place]),
    d.altitude ? el('span', { class: 'sign-alt' }, [`${d.altitude} m`]) : false,
  ]);
}

/**
 * A hike's sign, made like the trail signs at the start of real Romanian
 * trails: an enamelled plate pointing the way (its right end is an arrow),
 * screwed on at the left, with the name of the mountains on a green band,
 * the drawing and the name of the hike, then one line for every place the
 * trail goes to, with its marking and its altitude, and a row of small
 * fields (how Bubu travels, the month, the stops). At the arrow's end, the
 * hike's stamp (empty until the hike is done) and the button. A hike that
 * is still being built shows "În curând" and opens nothing.
 * @param {HikeInfo} hike
 */
function hikeCard(hike) {
  const p = progressOf(hike.saveKey);
  const status = hike.ready ? p.status : 'soon';
  const picture = el('div', { class: 'sign-pic' });
  // the SVG is built from fixed values (no text from outside goes into it)
  picture.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">${PICTURES[hike.picture]}</svg>`;
  const field = (/** @type {string} */ label, /** @type {string} */ value) =>
    el('div', { class: 'sign-field' }, [el('dt', {}, [label]), el('dd', {}, [value])]);
  const body = [
    el('div', { class: 'sign-plate' }, [
      el('p', { class: 'sign-head' }, [el('span', {}, [hike.mountains]), el('span', {}, [`Drumeția ${hike.number}`])]),
      el('div', { class: 'sign-row' }, [
        picture,
        el('div', { class: 'sign-words' }, [
          el('h2', { class: 'hike-title' }, [hike.title]),
          el('p', { class: 'hike-way' }, [`${hike.from} → ${hike.to}`]),
        ]),
      ]),
      el('ul', { class: 'sign-dests', 'aria-label': 'Traseul' }, hike.destinations.map(destination)),
      el('dl', { class: 'sign-fields' }, [
        field('Bubu', hike.companion),
        field('Luna', hike.month),
        field('Popasuri', String(hike.stops)),
      ]),
    ]),
    el('div', { class: 'sign-end' }, [
      el('span', { class: 'sign-stamp' }, [el('span', { class: 'sr-only' }, ['Ștampila: ']), STATUS[status].stamp]),
      p.stars > 0 && hike.ready && el('span', { class: 'hike-stars' }, [`★ ${p.stars}`]),
      el('span', { class: 'hike-go' }, [STATUS[status].button]),
    ]),
  ];
  return el('li', { class: `hike-item is-${status}` }, [
    hike.ready
      ? el('a', { class: 'hike-card', href: hike.path }, body)
      : el('div', { class: 'hike-card', 'aria-disabled': 'true' }, body),
  ]);
}

const list = /** @type {HTMLElement} */ (document.getElementById('hikes'));
list.replaceChildren(...[...HIKES].sort((a, b) => a.number - b.number).map(hikeCard));

/*
 * The "Vezi toate drumețiile ↓" button at the bottom of the screen (like
 * the one of lumea-lui-bubu): shown only while the page is at the top and a
 * hike's sign is not fully seen; a tap jumps to that sign. Nothing moves:
 * it simply shows or hides, and the page jumps without sliding.
 */
const hint = /** @type {HTMLButtonElement} */ (document.getElementById('scroll-hint'));
/** the first sign whose bottom, with its button, is below the screen */
const firstHidden = () => [...list.querySelectorAll('.hike-card')]
  .find(card => card.getBoundingClientRect().bottom > window.innerHeight - 8);
const updateHint = () => { hint.hidden = window.scrollY > 40 || !firstHidden(); };
hint.addEventListener('click', () => {
  const card = firstHidden();
  if (card) window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 12, behavior: 'instant' });
});
let waiting = false;
const later = () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => { waiting = false; updateHint(); });
};
addEventListener('scroll', later, { passive: true });
addEventListener('resize', later);
addEventListener('load', updateHint);   // after the fonts and the pictures, the sizes are final
updateHint();

const scenery = /** @type {HTMLElement} */ (document.getElementById('scene'));
// the SVGs are built from fixed values (no text from outside goes into them)
const season = /** @type {Season} */ (document.documentElement.dataset.season || 'summer');
scenery.innerHTML = landscape(season);
/** @type {HTMLElement} */ (document.getElementById('ground')).innerHTML = ground(season);
