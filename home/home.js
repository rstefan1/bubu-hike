/**
 * @file The home page: the list of hikes, each on a card with a photo of
 * Bubu on that trail, a green trail sign with the name of the mountains and
 * the places the trail goes to (their markings and altitudes), with how far
 * the player got (read from what the hike saved in this browser) and the
 * hike's stamp once it is done. Above them, the big landscape of the season of the year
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
 * The cards
 * ------------------------------------------------------------------------ */

/** What the card says about the hike: the stamp on its photo (none yet on a new hike) and its button. */
const STATUS = {
  soon: { stamp: 'În curând', button: 'În curând' },
  new: { stamp: '', button: 'Pornește' },
  started: { stamp: 'Pe drum', button: 'Continuă' },
  finished: { stamp: 'Ștampilat', button: 'Din nou' },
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
 * One line of the card: the marking, the place, its altitude.
 * @param {import('./hikes.js').Destination} d
 */
function destination(d) {
  const mark = el('span', { class: 'hike-mark' });
  // the SVG is built from fixed values (no text from outside goes into it)
  mark.innerHTML = markSvg(d.mark);
  return el('li', { class: 'hike-dest' }, [
    mark,
    el('span', { class: 'sr-only' }, [`${markName(d.mark)}: `]),
    el('span', { class: 'hike-place' }, [d.place]),
    d.altitude ? el('span', { class: 'hike-alt' }, [`${d.altitude} m`]) : false,
  ]);
}

/** A little star, for the stars won. */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.7l-6.4 3.6 1.6-7.1L1.8 9.4 9 8.6z" fill="#ffc629" stroke="#b07800" stroke-width="1.4" stroke-linejoin="round"/></svg>';

/**
 * A hike's card: on top a photo of Bubu on that trail, with the hike's
 * number, its stamp (once it is started) and a green trail sign pointing the
 * way, with the name of the mountains; under it the name of the hike, one
 * line for every place the trail goes to, with its marking and altitude,
 * then the month, the stops, the stars won and the button. The whole card is
 * the link. A hike that is still being built shows "În curând" and opens
 * nothing.
 * @param {HikeInfo} hike
 */
function hikeCard(hike) {
  const p = progressOf(hike.saveKey);
  const status = hike.ready ? p.status : 'soon';
  const { stamp, button } = STATUS[status];
  const star = el('span', { class: 'hike-star' });
  // the SVG is built from fixed values (no text from outside goes into it)
  star.innerHTML = STAR;
  const body = [
    el('div', { class: 'hike-photo' }, [
      el('img', { src: hike.photo, alt: '', width: '800', height: '450', loading: hike.number > 3 ? 'lazy' : 'eager', decoding: 'async' }),
      el('span', { class: 'hike-number' }, [el('span', { class: 'sr-only' }, ['Drumeția ']), String(hike.number)]),
      stamp && el('span', { class: 'hike-stamp' }, [stamp]),
      el('p', { class: 'hike-mountains' }, [el('span', {}, [hike.mountains])]),
    ]),
    el('div', { class: 'hike-body' }, [
      el('h2', { class: 'hike-title' }, [hike.title]),
      el('p', { class: 'hike-way' }, [`${hike.from} → ${hike.to}`]),
      el('ul', { class: 'hike-dests', 'aria-label': 'Traseul' }, hike.destinations.map(destination)),
      el('div', { class: 'hike-foot' }, [
        el('p', { class: 'hike-facts' }, [
          el('span', {}, [hike.month]),
          el('span', {}, [`${hike.stops} popasuri`]),
          p.stars > 0 && hike.ready && el('span', { class: 'hike-stars' }, [star, el('span', { class: 'sr-only' }, ['Stele: ']), String(p.stars)]),
        ]),
        el('span', { class: 'hike-go' }, [button]),
      ]),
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
 * hike's card is not fully seen; a tap jumps to that card. Nothing moves:
 * it simply shows or hides, and the page jumps without sliding.
 */
const hint = /** @type {HTMLButtonElement} */ (document.getElementById('scroll-hint'));
/** the first card whose bottom, with its button, is below the screen */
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
