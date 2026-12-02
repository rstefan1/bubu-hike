/**
 * @file Small builders for the choice buttons of the hikes' mission panels
 * (styled in mountain/css/missions.css).
 */

import { el } from '../../../../shared/js/ui/dom.js';

/**
 * A choice button: an icon (an emoji in a label, or a small canvas
 * drawing) and its words.
 * @param {string} label
 * @param {{icon?: string, canvas?: HTMLCanvasElement, onPick: (b: HTMLButtonElement) => void}} o
 * @returns {HTMLButtonElement}
 */
export function choiceButton(label, o) {
  const b = /** @type {HTMLButtonElement} */ (el('button', { class: 'hike-choice', type: 'button' }, [
    o.canvas ?? (o.icon ? el('span', { class: 'hike-choice__icon', 'aria-hidden': 'true' }, [o.icon]) : null),
    el('span', {}, [label]),
  ]));
  b.addEventListener('click', () => o.onPick(b));
  return b;
}

/**
 * Shakes a button that was a wrong choice (the animation starts again on every wrong touch).
 * @param {HTMLElement} b
 */
export function shakeWrong(b) {
  b.classList.remove('is-wrong');
  void b.offsetWidth;
  b.classList.add('is-wrong');
}

/**
 * A row (or a grid with `cols`) of choice buttons.
 * @param {HTMLButtonElement[]} buttons
 * @param {number} [cols]  a grid of this many columns
 */
export function choiceRow(buttons, cols) {
  return el('div', { class: cols ? 'hike-choices hike-choices--grid' : 'hike-choices', style: cols ? `--cols: ${cols}` : '' }, buttons);
}

/**
 * A small canvas for a choice button, painted by `paint` in a 100 × 100 box.
 * @param {(c: CanvasRenderingContext2D) => void} paint
 * @returns {HTMLCanvasElement}
 */
export function choiceCanvas(paint) {
  const canvas = /** @type {HTMLCanvasElement} */ (el('canvas', { width: '120', height: '120', 'aria-hidden': 'true' }));
  const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  c.scale(1.2, 1.2);
  paint(c);
  return canvas;
}
