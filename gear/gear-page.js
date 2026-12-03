/**
 * @file Bubu's gear (instead of bubu-train's depot): three tabs, each with
 * its picture, drawn by the same painters as the hikes, that stays in
 * sight while the child chooses:
 *
 *   - the backpack: its colour, a pattern and a charm on the zipper (the
 *     child's backpack in the Apuseni, Bubu's own on the Parâng and in the
 *     Retezat);
 *   - Bubu's hat (Parâng): its kind and its colour;
 *   - Bujor's breed (Retezat).
 *
 * Every choice is kept at once (mountain/js/gear/gear.js); the hikes read
 * it when they start. The pictures are still (no animation): they are
 * drawn again only when something changes or the screen turns.
 */

import { loadBubu } from '../shared/js/train/bubu.js';
import { el } from '../shared/js/ui/dom.js';
import {
  DEFAULT_GEAR, HAT_COLORS, HAT_KINDS, PACK_CHARMS, PACK_COLORS, PACK_PATTERNS, gear, hatLook, saveGear,
} from '../mountain/js/gear/gear.js';
import { BubuHiker, BUBU_SIZE, drawMountainHat } from '../mountain/js/hiker/bubu-hiker.js';
import { Bujor } from '../mountain/js/hiker/bujor.js';
import { ChildHiker, drawCharm } from '../mountain/js/hiker/child-hiker.js';
import { BREEDS } from '../mountain/js/hiker/dog-breeds.js';

/** @typedef {import('../mountain/js/gear/gear.js').Gear} Gear */

const workshop = /** @type {HTMLElement} */ (document.getElementById('workshop'));

/** The tabs: what is chosen in each, its drawing (SVG shapes) and where it is seen. */
const TABS = [
  { id: 'pack', icon: '<rect x="9" y="9" width="22" height="26" rx="6" fill="#d7372d"/><path d="M14 9a6 6 0 0 1 12 0" fill="none" stroke="#8a2a20" stroke-width="3"/><rect x="11" y="7" width="18" height="8" rx="4" fill="#a82920"/><rect x="13" y="21" width="14" height="10" rx="3" fill="#a82920"/><rect x="17" y="23" width="6" height="2" rx="1" fill="#f2c230"/>', label: 'Rucsacul', where: 'Rucsacul copilului (Apuseni) și al lui Bubu (Parâng, Retezat)' },
  { id: 'hat', icon: '<ellipse cx="20" cy="27" rx="17" ry="5" fill="#577040"/><path d="M10 27q0-15 10-15t10 15z" fill="#6f8c50"/><path d="M17 12q3 3 6 0" fill="#577040"/><rect x="10" y="22" width="20" height="3.5" fill="#c62828"/><circle cx="26" cy="23.5" r="2.4" fill="#f6f4ec"/><circle cx="26" cy="23.5" r="1" fill="#e0b52c"/>', label: 'Pălăria', where: 'Pălăria lui Bubu, pe creasta Parângului' },
  { id: 'dog', icon: '<g fill="#8a5a33"><ellipse cx="20" cy="27" rx="8" ry="7"/><ellipse cx="10" cy="17" rx="3.5" ry="4.5"/><ellipse cx="16.5" cy="11" rx="3.5" ry="4.5"/><ellipse cx="23.5" cy="11" rx="3.5" ry="4.5"/><ellipse cx="30" cy="17" rx="3.5" ry="4.5"/></g>', label: 'Cățelul', where: 'Bujor, cățelul lui Bubu, în Munții Retezat' },
];

let tab = 'pack';
/** @type {Gear} */
let state = gear();

/* ------------------------------------------------------------ the pictures */

const picture = /** @type {HTMLCanvasElement} */ (el('canvas', { class: 'gear-picture', 'aria-hidden': 'true' }));
const where = el('p', { class: 'workshop-where' });

/**
 * Fits a drawing `w` × `h` units (feet on its bottom line) into a canvas,
 * as big as it can be, and draws it there.
 * @param {HTMLCanvasElement} canvas
 * @param {number} w
 * @param {number} h
 * @param {(c: CanvasRenderingContext2D) => void} paint
 */
function fit(canvas, w, h, paint) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  if (!cw || !ch) return;
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  const k = Math.min(cw / w, ch / h) * dpr;
  c.setTransform(k, 0, 0, k, (canvas.width - w * k) / 2, (canvas.height - h * k) / 2);
  paint(c);
}

/** The ground the figures stand on, in a picture `w` wide, at y. */
function ground(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ w, /** @type {number} */ y) {
  c.fillStyle = 'rgba(80,140,60,0.35)';
  c.beginPath();
  c.ellipse(w / 2, y + 6, w * 0.48, 16, 0, 0, Math.PI * 2);
  c.fill();
}

/** Draws the picture of the open tab. */
function drawPicture() {
  if (tab === 'pack') {
    // the girl and the boy with the backpack, and Bubu with hers
    fit(picture, 760, 350, c => {
      ground(c, 760, 330);
      for (const [kind, x] of /** @type {Array<['girl' | 'boy', number]>} */ ([['girl', 150], ['boy', 400]])) {
        const child = new ChildHiker(kind);
        child.update(0.5, 0, 0);
        child.draw(c, x, 330);
      }
      const bubu = new BubuHiker({ hat: false });
      bubu.draw(c, 640, 330);
    });
  } else if (tab === 'hat') {
    fit(picture, 420, 300, c => {
      ground(c, 420, 280);
      const bubu = new BubuHiker({ hat: true });
      c.save();
      c.translate(210, 280);
      c.scale(1.5, 1.5);
      bubu.draw(c, 0, 0);
      c.restore();
    });
  } else {
    // Bujor and Bubu, side by side
    fit(picture, 700, 280, c => {
      ground(c, 700, 262);
      const dog = new Bujor(state.dog);
      dog.update(0.3, 200, 60);
      dog.draw(c, 420, 262);
      const bubu = new BubuHiker({ hat: false });
      bubu.draw(c, 600, 262);
    });
  }
  where.textContent = `Așa vei vedea: ${TABS.find(t => t.id === tab)?.where ?? ''}`;
}

/* ------------------------------------------------------------ the choices */

/**
 * A small picture drawn on a canvas, for a button.
 * @param {(c: CanvasRenderingContext2D) => void} paint  draws in a 60 × 40 box
 */
function icon(paint) {
  const canvas = el('canvas', { class: 'tool-icon', width: '120', height: '80', 'aria-hidden': 'true' });
  const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  c.scale(2, 2);
  paint(c);
  return canvas;
}

/**
 * A choice button: pressed when it is the one chosen.
 * @param {{label: string, pressed: boolean, onPick: () => void, content: Node, cls?: string, style?: string}} o
 */
const choice = o => el('button', {
  class: `choice ${o.cls || ''}`, type: 'button', title: o.label, 'aria-label': o.label,
  'aria-pressed': String(o.pressed), ...(o.style ? { style: o.style } : {}), onclick: o.onPick,
}, [o.content]);

/** A named choice: its picture and its name under it. */
const named = (/** @type {Node} */ pic, /** @type {string} */ name) =>
  el('span', { class: 'choice-stack' }, [pic, el('span', { class: 'choice-name' }, [name])]);

/** A group of choices with its title. */
const group = (/** @type {string} */ title, /** @type {Node[]} */ items) =>
  el('div', { class: 'choice-group' }, [el('p', { class: 'choice-label' }, [title]), el('div', { class: 'choices' }, items)]);

/** The colour of the backpack now, for the small pictures. */
function packColor() {
  const p = PACK_COLORS.find(x => x.id === state.pack.color);
  return p && p.main ? p : { main: '#2f8f6f', shade: '#22705a' };
}

/** A small backpack, for the patterns. */
function smallPack(/** @type {CanvasRenderingContext2D} */ c, /** @type {string} */ pattern) {
  const { main } = packColor();
  c.fillStyle = main;
  c.beginPath();
  c.roundRect(14, 4, 32, 34, 8);
  c.fill();
  c.save();
  c.beginPath();
  c.roundRect(14, 4, 32, 34, 8);
  c.clip();
  c.fillStyle = 'rgba(255,255,255,0.4)';
  if (pattern === 'stripes') for (let i = 0; i < 4; i++) c.fillRect(14, 8 + i * 8, 32, 3);
  else if (pattern === 'dots') for (let i = 0; i < 9; i++) c.fillRect(19 + (i % 3) * 10, 10 + Math.floor(i / 3) * 10, 3, 3);
  else if (pattern === 'checks') {
    for (let i = 0; i < 4; i++) c.fillRect(17 + i * 8, 4, 3, 34);
    for (let i = 0; i < 4; i++) c.fillRect(14, 8 + i * 8, 32, 3);
  } else if (pattern === 'stars') {
    for (const [x, y] of [[22, 14], [36, 20], [24, 30]]) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const d = i % 2 ? 1.6 : 4;
        c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      c.fill();
    }
  } else if (pattern === 'mountains') {
    c.beginPath();
    c.moveTo(16, 32);
    c.lineTo(24, 20);
    c.lineTo(30, 27);
    c.lineTo(35, 22);
    c.lineTo(44, 32);
    c.fill();
  }
  c.restore();
}

/** @type {Record<string, () => Node[]>} */
const PANELS = {
  pack: () => [
    group('Culoarea', PACK_COLORS.map(p => choice({
      label: `Culoarea: ${p.name}`,
      cls: 'swatch-choice',
      // "as it was": the girl's green and the boy's orange, half and half
      style: `--swatch:${p.main || 'linear-gradient(135deg, #2f8f6f 50%, #d9822b 50%)'}`,
      pressed: state.pack.color === p.id,
      content: el('span', { class: 'sr-only' }, [p.name]),
      onPick: () => change({ ...state, pack: { ...state.pack, color: p.id } }),
    }))),
    group('Modelul', PACK_PATTERNS.map(p => choice({
      label: `Modelul: ${p.name}`, cls: 'choice--named', pressed: state.pack.pattern === p.id,
      content: named(icon(c => smallPack(c, p.id)), p.name),
      onPick: () => change({ ...state, pack: { ...state.pack, pattern: p.id } }),
    }))),
    group('Brelocul de pe fermoar', PACK_CHARMS.map(p => choice({
      label: `Brelocul: ${p.name}`, cls: 'choice--named', pressed: state.pack.charm === p.id,
      content: named(icon(c => {
        if (p.id === 'none') return none(c);
        c.save();
        c.translate(30, 2);
        c.scale(1.7, 1.7);
        drawCharm(c, p.id, 0, 0, 0);
        c.restore();
      }), p.name),
      onPick: () => change({ ...state, pack: { ...state.pack, charm: p.id } }),
    }))),
  ],
  hat: () => [
    group('Modelul', HAT_KINDS.map(h => choice({
      label: `Pălăria: ${h.name}`, cls: 'choice--named', pressed: state.hat.kind === h.id,
      content: named(icon(c => {
        c.save();
        c.translate(30, 49);
        drawMountainHat(c, 80, { ...hatLook(), kind: h.id });
        c.restore();
      }), h.name),
      onPick: () => change({ ...state, hat: { ...state.hat, kind: h.id } }),
    }))),
    group(state.hat.kind === 'straw' ? 'Culoarea panglicii' : 'Culoarea', HAT_COLORS.map(h => choice({
      label: `Culoarea: ${h.name}`, cls: 'swatch-choice', style: `--swatch:${h.main}`,
      pressed: state.hat.color === h.id,
      content: el('span', { class: 'sr-only' }, [h.name]),
      onPick: () => change({ ...state, hat: { ...state.hat, color: h.id } }),
    }))),
  ],
  dog: () => [
    group('Rasa', BREEDS.map(b => choice({
      label: b.name, cls: 'choice--named choice--dog', pressed: state.dog === b.id,
      content: named(icon(c => {
        const dog = new Bujor(b.id);
        dog.update(0.3, 200, 60);
        c.save();
        c.translate(46, 38);
        c.scale(0.15, 0.15);
        dog.draw(c, 0, 0);
        c.restore();
      }), b.name),
      onPick: () => change({ ...state, dog: b.id }),
    }))),
    el('p', { class: 'choice-note' }, ['Oricare ar fi rasa, cățelul tot Bujor se numește!']),
  ],
};

/** The "none" picture: an empty circle crossed out. */
function none(/** @type {CanvasRenderingContext2D} */ c) {
  c.strokeStyle = '#b0a58c';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(30, 20, 13, 0, Math.PI * 2);
  c.moveTo(21, 29);
  c.lineTo(39, 11);
  c.stroke();
}

/* ------------------------------------------------------------ the page */

const panel = el('div', { class: 'tool-panel', role: 'tabpanel' });
const saved = el('p', { class: 'workshop-saved', 'aria-live': 'polite' }, ['Tot ce alegi se păstrează singur.']);

/** @param {Gear} next */
function change(next) {
  state = next;
  saveGear(state);
  saved.textContent = '✔ Păstrat! Așa vei vedea și pe drum.';
  showPanel();
  drawPicture();
}

/**
 * A tab's picture: a small drawing (never an emoji, which looks different,
 * or is missing, on every system). The SVG is one of the fixed drawings of
 * TABS: no text from outside goes into it.
 * @param {string} shapes  the SVG shapes, in a 40 × 40 box
 */
function tabIcon(shapes) {
  const span = el('span', { class: 'tool-emoji', 'aria-hidden': 'true' });
  span.innerHTML = `<svg viewBox="0 0 40 40" focusable="false">${shapes}</svg>`;
  return span;
}

const tabs = TABS.map(t => el('button', {
  class: 'tool', type: 'button', role: 'tab', 'aria-selected': String(t.id === tab), 'data-tool': t.id,
  onclick: () => {
    tab = t.id;
    for (const b of tabs) b.setAttribute('aria-selected', String(b.dataset.tool === tab));
    showPanel();
    drawPicture();
  },
}, [tabIcon(t.icon), el('span', {}, [t.label])]));

/** The choices of the open tab. */
function showPanel() {
  panel.replaceChildren(...PANELS[tab]());
}

// "as it was": a second touch within a few seconds confirms
let armed = 0;
const reset = el('button', { class: 'workshop-reset', type: 'button' }, ['↺ Ca la început']);
reset.addEventListener('click', () => {
  if (!armed) {
    reset.textContent = 'Sigur? Mai apasă o dată';
    armed = window.setTimeout(() => { armed = 0; reset.textContent = '↺ Ca la început'; }, 3000);
    return;
  }
  clearTimeout(armed);
  armed = 0;
  reset.textContent = '↺ Ca la început';
  change({ pack: { ...DEFAULT_GEAR.pack }, hat: { ...DEFAULT_GEAR.hat }, dog: DEFAULT_GEAR.dog });
});

workshop.replaceChildren(
  el('div', { class: 'workshop-grid' }, [
    // the picture stays in sight while the child chooses (beside the tools, or stuck at the top)
    el('div', { class: 'workshop-view' }, [el('div', { class: 'workshop-stage' }, [picture]), where]),
    el('div', { class: 'workshop-tools' }, [
      el('div', { class: 'tools', role: 'tablist', 'aria-label': 'Ce alegi' }, tabs),
      panel,
      saved,
      el('div', { class: 'workshop-actions' }, [reset, el('a', { class: 'workshop-other', href: '../' }, ['La drumeții ▶'])]),
    ]),
  ]),
);
showPanel();
drawPicture();

let waiting = false;
addEventListener('resize', () => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => { waiting = false; drawPicture(); });
});
// Bubu's photo: the pictures are drawn again once it has come
loadBubu('../shared/assets/bubu.webp').then(drawPicture, () => {});
