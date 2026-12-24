/**
 * @file Base class of the hikes' stop missions that take over the screen
 * with a scene of their own (a map on the hut's table, a cave, a lake…).
 *
 * The scene is drawn in its own "design" units, a box of a fixed size
 * (say 1000 × 640) that every frame is fitted, as large as it goes, into
 * the free part of the screen: below the HUD (and the mission's "?" and
 * counter) and beside the mission's panel, if there is one: above it on
 * phones and narrow screens, where it sits at the bottom, and to its left
 * on laptops and tablets held sideways, where it stands in a column on the
 * right (mountain/css/missions.css), so the scene gets the whole height.
 * So the same scene fills a laptop, a tablet held either way and a phone
 * held upright or sideways, and nothing to touch ever sits under a panel.
 *
 * Text drawn on the canvas keeps one size on screen, whatever the device:
 * {@link HikeScene#px} turns CSS pixels into design units (the same text
 * is 18 px tall on a phone and on a laptop), so it is never tiny on a
 * phone nor huge on a big screen. Longer texts go in the HTML panels
 * (mountain/css/missions.css), which size their text with clamp().
 *
 * Subclasses draw the background over the whole screen (`drawBack`) and
 * the scene in design units (`drawScene`), and get touches in design units
 * (`tap`, `drag`, `release`).
 *
 * No child is left guessing (see {@link HikeScene#guide} and
 * {@link HikeScene#solution}): a yellow label stands over the first thing to
 * touch, comes back when nothing was touched for a while, and after two
 * mistakes in a row the right thing itself lights up.
 */

import { SceneMission } from '../../../../shared/js/missions/scene-mission.js';
import { el, setText } from '../../../../shared/js/ui/dom.js';
import { drawHintPill } from '../../gfx/hint-pill.js';

/** Room kept free around the scene (CSS pixels). */
const MARGIN = 10;
/** Seconds without a touch after which the label comes back. */
const IDLE = 8;
/** Mistakes in a row after which the right thing lights up. */
const HELP_AFTER = 2;

/**
 * What to touch next: a place in the scene (design units) with the label
 * over it, or buttons of the panel.
 * @typedef {object} Guide
 * @property {string} [id]      which step it belongs to (the text, if omitted)
 * @property {number} [x]
 * @property {number} [y]       where the label's bottom stands
 * @property {string} [text]
 * @property {{x: number, y: number, rx: number, ry?: number}} [ring]  what lights up in the scene
 * @property {Array<HTMLElement | null | undefined>} [nodes]  what lights up on the panel
 * @property {boolean} [always] the label stays until the step is done
 */

/**
 * @typedef {{x: number, y: number, k: number}} SceneView
 *   where the design box's top-left corner is (stage units) and its scale
 */

export class HikeScene extends SceneMission {
  /**
   * @param {import('../../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../../shared/js/missions/mission.js').MissionConfig} config
   * @param {{width: number, height: number}} size  the design box
   */
  constructor(ctx, config, size) {
    super(ctx, config);
    this.W = size.width;
    this.H = size.height;
    /** @type {SceneView} */
    this.view = { x: 0, y: 0, k: 1 };
    this.freeTop = 0;
    this.time = 0;
    /** Touches are ignored (between two steps, or once the scene is done). */
    this.locked = false;
    /** @type {HTMLElement | null} the panel at the bottom, if any */
    this.bottomPanel = null;
    /** @type {HTMLElement | null} what Bubu says on the panel */
    this.saysText = null;
    this.mistakes = 0;
    /** Seconds since the last touch. */
    this.idle = 0;
    /** The child has touched something since the scene opened. */
    this.touched = false;
    /** Mistakes in a row at the current step. */
    this.missed = 0;
    /** The step the mistakes were made at. */
    this.guideStep = '';
    /** @type {Set<HTMLElement>} the panel's buttons lit now */
    this.litNodes = new Set();
    /** A touch on the panel counts as a touch too. @private */
    this.onPanelTouch = () => { this.idle = 0; this.touched = true; };
    ctx.panel.addEventListener('pointerdown', this.onPanelTouch);
  }

  /**
   * How the current step is done: where to touch or what to drag. It may
   * name the kind of thing, but does not give away the answer of a puzzle.
   * @protected
   * @returns {Guide | null}
   */
  guide() {
    return null;
  }

  /**
   * The right answer of the current step, lit after two mistakes in a row.
   * @protected
   * @returns {Guide | null}
   */
  solution() {
    return null;
  }

  /** True once the child needs to be shown the right answer. */
  get helping() {
    return this.missed >= HELP_AFTER;
  }

  /** @override A mistake also brings the help nearer. */
  oops() {
    super.oops();
    this.followStep();
    this.missed += 1;
  }

  /** @private A new step starts with no mistakes. */
  followStep() {
    const g = this.guide() ?? this.solution();
    const step = g?.id ?? g?.text ?? '';
    if (step === this.guideStep) return;
    this.guideStep = step;
    this.missed = 0;
    this.idle = 0;
  }

  /** @private What is shown now, if anything. @returns {Guide | null} */
  shownGuide() {
    if (this.locked || this.phase !== 'running') return null;
    const how = this.guide();
    const right = this.solution();
    this.followStep();
    if (this.helping && right) return right;
    return how && (how.always || !this.touched || this.idle > IDLE || this.helping) ? how : null;
  }

  /** @private @param {CanvasRenderingContext2D} c */
  drawGuide(c) {
    const g = this.shownGuide();
    const nodes = new Set((g?.nodes ?? []).filter(n => !!n));
    for (const n of this.litNodes) if (!nodes.has(n)) n.classList.remove('is-next');
    for (const n of nodes) /** @type {HTMLElement} */ (n).classList.add('is-next');
    this.litNodes = /** @type {Set<HTMLElement>} */ (nodes);
    if (!g) return;
    if (g.ring) {
      const { x, y, rx, ry = rx } = g.ring;
      const grow = this.px(4) * Math.sin(this.time * 4);
      c.save();
      c.beginPath();
      c.ellipse(x, y, rx + grow, ry + grow, 0, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(70,45,0,0.45)';
      c.lineWidth = this.px(8);
      c.stroke();
      c.strokeStyle = '#ffcf3f';
      c.lineWidth = this.px(5);
      c.stroke();
      c.restore();
    }
    if (g.text && g.x !== undefined && g.y !== undefined) {
      // (never under the panel)
      const free = this.freeArea();
      const v = this.view;
      drawHintPill(c, this.ctx.stage, g.x, g.y + Math.sin(this.time * 4) * 4, g.text, { size: 1 / v.k, left: (free.left - v.x) / v.k, right: (free.right - v.x) / v.k });
    }
  }

  /** Shows the pausing briefing; the scene is drawn behind it. */
  start() {
    this.phase = 'running';
    this.ctx.hud.instruct(this.config.title, this.config.text);
    this.begin();
  }

  /** @protected Sets the scene up (called once, at the start). */
  begin() {}

  /**
   * Fits the design box into the free part of the screen.
   * @protected
   */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    const k = Math.max(0.05, Math.min((right - left) / this.W, (bottom - top) / this.H));
    this.view = { x: (left + right - this.W * k) / 2, y: (top + bottom - this.H * k) / 2, k };
    /** The top of the free part of the screen (under the HUD), in design units. */
    this.freeTop = (top - this.view.y) / k;
  }

  /**
   * The free part of the screen (stage units): under the HUD, beside the
   * mission's panel (above it, or to its left when it stands in a column).
   * @protected
   */
  freeArea() {
    const { stage, hud } = this.ctx;
    const unit = 1 / stage.scale;
    const top = stage.toStage(0, Math.max(hud.controlsBottom, hud.cardBottom)).y + MARGIN * unit;
    let bottom = stage.viewBottom - MARGIN * unit;
    let right = stage.viewRight - MARGIN * unit;
    const node = this.bottomPanel;
    if (node?.isConnected && !node.classList.contains('is-leaving')) {
      const r = node.getBoundingClientRect();
      // a panel in a column on the right (wide screens), or at the bottom
      if (r.height && r.left > window.innerWidth / 2) right = Math.min(right, stage.toStage(r.left, 0).x - MARGIN * unit);
      else if (r.height) bottom = Math.min(bottom, stage.toStage(0, r.top).y - MARGIN * unit);
    }
    const left = stage.viewLeft + MARGIN * unit;
    return { left, right, top, bottom };
  }

  /**
   * The whole screen, in design units: where a landscape behind the scene
   * has to reach so that it fills the screen past the design box.
   * @protected
   */
  visible() {
    const { stage } = this.ctx;
    const v = this.view;
    return {
      left: (stage.viewLeft - v.x) / v.k,
      right: (stage.viewRight - v.x) / v.k,
      top: (stage.viewTop - v.y) / v.k,
      bottom: (stage.viewBottom - v.y) / v.k,
    };
  }

  /**
   * Design units for a length of `n` CSS pixels on screen (text, lines, touch margins).
   * @param {number} n
   */
  px(n) {
    return n / (this.ctx.stage.scale * this.view.k);
  }

  /**
   * Sets the canvas font to a size in CSS pixels on screen.
   * @param {CanvasRenderingContext2D} c
   * @param {number} size   CSS pixels
   * @param {number} [weight=800]
   */
  font(c, size, weight = 800) {
    c.font = `${weight} ${this.px(size)}px "Baloo 2", system-ui, sans-serif`;
  }

  /**
   * A stage point in design units.
   * @param {{x: number, y: number}} p
   */
  toLocal(p) {
    const v = this.view;
    return { x: (p.x - v.x) / v.k, y: (p.y - v.y) / v.k };
  }

  /**
   * Shows what Bubu says on a panel at the bottom, with buttons if given.
   * @protected
   * @param {string} text
   * @param {HTMLElement[]} [extra]  buttons or anything else under the words
   */
  say(text, extra = []) {
    this.saysText = el('span', {}, [text]);
    this.bottomPanel = el('div', { class: 'panel panel--bottom hike-says-panel hike-scene-panel' }, [
      el('p', { class: 'bubu-says' }, [el('img', { src: '../shared/assets/bubu.webp', alt: '', width: '48', height: '48' }), this.saysText]),
      ...extra,
    ]);
    this.setPanel(this.bottomPanel, true);
  }

  /**
   * Changes Bubu's words on the panel (or shows the panel).
   * @protected
   * @param {string} text
   */
  sayAgain(text) {
    if (this.saysText?.isConnected) setText(this.saysText, text);
    else this.say(text);
  }

  /**
   * Shows a panel of the mission's own at the bottom (its layout is the subclass's).
   * @protected
   * @param {HTMLElement} node
   */
  showBottom(node) {
    this.bottomPanel = node;
    this.saysText = node.querySelector('.bubu-says span');
    this.setPanel(node, true);
  }

  /**
   * The scene is done: a moment to see it, then the end with the fact.
   * @protected
   * @param {{doneText: string, stars: number, result: string, delay?: number}} o
   */
  finishScene(o) {
    if (this.locked && this.phase === 'finished') return;
    this.locked = true;
    this.showEnding({ doneText: o.doneText, fact: this.config.fact ?? '', stars: o.stars, result: o.result, delay: o.delay ?? 1.4 });
  }

  /** @param {number} dt */
  update(dt) {
    this.updateFade(dt);
    this.time += dt;
    if (!this.locked) this.idle += dt;
    this.step(dt);
  }

  /**
   * @protected
   * @param {number} dt
   */
  step(dt) {}

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {
    this.layout();
    const stage = this.ctx.stage;
    c.save();
    c.globalAlpha = this.fade;
    this.drawBack(c, { left: stage.viewLeft, top: stage.viewTop, right: stage.viewRight, bottom: stage.viewBottom });
    const v = this.view;
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    this.drawScene(c);
    this.drawGuide(c);
    c.restore();
  }

  /**
   * The background over the whole screen (stage units).
   * @protected
   * @param {CanvasRenderingContext2D} c
   * @param {{left: number, top: number, right: number, bottom: number}} r
   */
  drawBack(c, r) {
    const g = c.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, '#7fc1ef');
    g.addColorStop(0.55, '#cfe9f7');
    g.addColorStop(0.56, '#8cc36a');
    g.addColorStop(1, '#5d9b45');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /**
   * The scene, in design units.
   * @protected
   * @param {CanvasRenderingContext2D} c
   */
  drawScene(c) {}

  /** @param {import('../../../../shared/js/core/input.js').PointerInfo} p */
  pointerDown(p) {
    if (this.locked || this.phase !== 'running' || this.fade < 0.5) return;
    this.idle = 0;
    this.touched = true;
    this.tap(this.toLocal(p));
  }

  /** @param {import('../../../../shared/js/core/input.js').PointerInfo} p */
  pointerMove(p) {
    if (this.locked || this.phase !== 'running') return;
    this.drag(this.toLocal(p), p);
  }

  /** @param {import('../../../../shared/js/core/input.js').PointerInfo} p */
  pointerUp(p) {
    if (this.phase !== 'running') return;
    this.release(this.toLocal(p));
  }

  /**
   * @protected
   * @param {{x: number, y: number}} p  design units
   */
  tap(p) {}

  /**
   * @protected
   * @param {{x: number, y: number}} p  design units
   * @param {import('../../../../shared/js/core/input.js').PointerInfo} raw
   */
  drag(p, raw) {}

  /**
   * @protected
   * @param {{x: number, y: number}} p  design units
   */
  release(p) {}

  dispose() {
    this.ctx.panel.removeEventListener('pointerdown', this.onPanelTouch);
    super.dispose();
  }
}

/**
 * Is a point inside a box (with a margin)?
 * @param {{x: number, y: number}} p
 * @param {{x: number, y: number, w: number, h: number}} b
 * @param {number} [m=0]
 */
export const inBox = (p, b, m = 0) => p.x >= b.x - m && p.x <= b.x + b.w + m && p.y >= b.y - m && p.y <= b.y + b.h + m;

export { shuffled } from './shuffle.js';
