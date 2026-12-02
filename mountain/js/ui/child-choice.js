/**
 * @file Who carries Bubu on the Apuseni hike: the girl or the boy. The
 * player chooses in the introduction (and may change it on the menu); the
 * choice is kept in the browser, apart from the saved hike (starting the
 * hike over does not forget it).
 *
 * The buttons of the choice (`[data-child="girl"]`, `[data-child="boy"]`)
 * show the children themselves, drawn by the game in a small canvas
 * (`canvas[data-portrait]` inside the button), so the player sees exactly
 * who will walk.
 */

import { ChildHiker } from '../hiker/child-hiker.js';

/** @typedef {import('../hiker/child-hiker.js').ChildKind} ChildKind */

export class ChildChoice {
  /**
   * @param {string} key  localStorage key
   * @param {(kind: ChildKind) => void} onChange
   * @param {ChildKind | null} [forced]  testing: this child, not saved
   */
  constructor(key, onChange, forced = null) {
    this.key = key;
    this.onChange = onChange;
    /** @type {ChildKind} */
    this.kind = forced ?? this.load();
    this.buttons = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('[data-child]')]);
    for (const b of this.buttons) b.addEventListener('click', () => this.choose(/** @type {ChildKind} */ (b.dataset.child)));
    this.mark();
    this.paintPortraits();
  }

  /** @private @returns {ChildKind} */
  load() {
    try {
      return localStorage.getItem(this.key) === 'boy' ? 'boy' : 'girl';
    } catch {
      return 'girl';
    }
  }

  /** @param {ChildKind} kind */
  choose(kind) {
    this.kind = kind;
    try {
      localStorage.setItem(this.key, kind);
    } catch {
      // private browsing: the choice lasts until the page is closed
    }
    this.mark();
    this.onChange(kind);
  }

  /** @private */
  mark() {
    for (const b of this.buttons) b.setAttribute('aria-pressed', String(b.dataset.child === this.kind));
  }

  /** Draws each child, standing, in the canvases of the buttons. */
  paintPortraits() {
    for (const canvas of /** @type {NodeListOf<HTMLCanvasElement>} */ (document.querySelectorAll('canvas[data-portrait]'))) {
      const kind = /** @type {ChildKind} */ (canvas.dataset.portrait);
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth || Number(canvas.getAttribute('width'));
      const h = canvas.clientHeight || Number(canvas.getAttribute('height'));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
      // the child is 300 units tall, Bubu peeks out above the backpack: 340 units in all
      const k = (canvas.height * 0.94) / 340;
      c.setTransform(k, 0, 0, k, canvas.width / 2 + 10 * k, canvas.height - 10 * k);
      const child = new ChildHiker(kind);
      child.update(0, 0, 0);
      child.draw(c, 0, 0);
    }
  }
}
