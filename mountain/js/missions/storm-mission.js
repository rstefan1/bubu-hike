/**
 * @file Travel mission "Furtuna de după-amiază" (Poiana Glăvoi → the ice
 * cave): summer afternoons in the mountains often bring a storm. On the
 * way, the sky darkens, thunder rolls, the rain starts, and the hiker
 * stops: where do we shelter? Four places to choose from, each drawn on
 * its button: under the lone tall tree of the meadow, up on the open
 * hilltop, by the brook, or down in the thick forest. Only the forest is
 * safe; every other choice is a gentle mistake with the reason (lightning
 * strikes what stands tall and alone, and high open places; water carries
 * it). Then the hiker walks on into the forest, and the storm passes.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { el } from '../../../shared/js/ui/dom.js';
import { showPanel } from '../../../shared/js/ui/panel.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { choiceButton, choiceCanvas, shakeWrong } from './kit/choices.js';
import { shuffled } from './kit/shuffle.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { drawTinySpruce } from './drop-path-mission.js';

/** The places to shelter: the drawing on the button, and why it is (not) safe. */
const SHELTERS = [
  { id: 'tree', label: 'Sub copacul singur din poiană', ok: false, why: 'Fulgerul lovește des copacii înalți și singuri. Nu ne adăpostim sub ei!' },
  { id: 'hill', label: 'Sus, pe vârful dealului', ok: false, why: 'Pe vârfuri și pe creste fulgerul lovește mai ușor. Pe furtună coborâm.' },
  { id: 'brook', label: 'Lângă pârâu', ok: false, why: 'Apa duce fulgerul, iar pârâul poate crește repede. Ne depărtăm de apă.' },
  { id: 'forest', label: 'Jos, în pădurea deasă', ok: true, why: '' },
];

export class StormMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 300, closeUp: null });
    this.icon = '⛈️';
    /** How stormy it is, 0..1 (the sky darkens, the rain falls). */
    this.storm = 0;
    this.stormTarget = 0;
    this.flash = 0;
    this.nextFlash = 2;
    /** @type {HTMLElement | null} */
    this.reply = null;
    this.endDelay = 3.5;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.stormTarget = 1;
    this.sound('gust');
    this.later(() => this.ask(spot), 1400);
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   */
  ask(spot) {
    if (spot.state !== 'here') return;
    const buttons = shuffled(SHELTERS).map(s => choiceButton(s.label, { canvas: choiceCanvas(c => drawShelter(c, s.id)), onPick: b => this.pick(spot, s, b) }));
    this.reply = el('span', {}, ['Vine furtuna! Unde ne adăpostim?']);
    showPanel(this.ctx.panel, el('div', { class: 'panel panel--wide hike-says-panel' }, [
      el('p', { class: 'bubu-says' }, [el('img', { src: '../shared/assets/bubu.webp', alt: '', width: '48', height: '48' }), this.reply]),
      el('div', { class: 'hike-choices hike-choices--grid', style: '--cols: 2' }, buttons),
    ]));
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {typeof SHELTERS[number]} s
   * @param {HTMLButtonElement} b
   */
  pick(spot, s, b) {
    if (spot.state !== 'here') return;
    if (!s.ok) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      if (this.reply) this.reply.textContent = s.why;
      return;
    }
    b.classList.add('is-right');
    showPanel(this.ctx.panel, null);
    this.done(spot);
    this.ctx.world.train.react('joy');
    // the storm passes while the hiker walks on under the spruces
    this.later(() => { this.stormTarget = 0; }, 2500);
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai ales din prima locul sigur!' : 'Am stat la adăpost până a trecut furtuna.',
    };
  }

  /** @param {number} dt */
  tick(dt) {
    this.storm += (this.stormTarget - this.storm) * Math.min(1, dt * 1.2);
    this.flash = Math.max(0, this.flash - dt * 3);
    if (this.storm > 0.6 && (this.nextFlash -= dt) <= 0) {
      this.flash = 1;
      this.nextFlash = 3 + Math.random() * 3;
      this.later(() => this.sound('thud'), 500);
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    if (this.storm < 0.01) return;
    const stage = this.ctx.stage;
    const { left, right } = this.visibleX();
    c.fillStyle = `rgba(30,40,60,${0.45 * this.storm})`;
    c.fillRect(left, stage.viewTop - 200, right - left, stage.viewBottom - stage.viewTop + 400);
    // the rain: slanted lines, placed by time (nothing is allocated)
    c.strokeStyle = `rgba(200,220,255,${0.55 * this.storm})`;
    c.lineWidth = 2;
    c.beginPath();
    const w = right - left;
    const h = stage.viewBottom - stage.viewTop;
    for (let i = 0; i < 90; i++) {
      const x = left + ((i * 97.3 + this.time * 60) % w);
      const y = stage.viewTop + ((i * 53.7 + this.time * 900) % h);
      c.moveTo(x, y);
      c.lineTo(x - 8, y + 26);
    }
    c.stroke();
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${0.5 * this.flash})`;
      c.fillRect(left, stage.viewTop - 200, w, h + 400);
    }
  }

  dispose() {
    super.dispose();
    showPanel(this.ctx.panel, null);
  }
}

/**
 * The little picture of a place to shelter, in a 100 × 100 box.
 * @param {CanvasRenderingContext2D} c
 * @param {string} id
 */
function drawShelter(c, id) {
  c.fillStyle = '#5b6b80';
  c.fillRect(0, 0, 100, 100);
  c.fillStyle = '#7fae5c';
  if (id === 'hill') {
    c.beginPath();
    c.moveTo(0, 100);
    c.lineTo(50, 34);
    c.lineTo(100, 100);
    c.closePath();
    c.fill();
    c.fillStyle = '#e53935';
    fillCircle(c, 50, 30, 6);
  } else {
    c.fillRect(0, 74, 100, 26);
  }
  if (id === 'tree') {
    c.fillStyle = '#5d4027';
    c.fillRect(46, 30, 8, 46);
    c.fillStyle = '#3f7d3a';
    fillCircle(c, 50, 30, 22);
  } else if (id === 'brook') {
    c.fillStyle = '#4c9ad9';
    c.beginPath();
    c.moveTo(0, 86);
    c.quadraticCurveTo(50, 70, 100, 88);
    c.lineTo(100, 96);
    c.quadraticCurveTo(50, 80, 0, 96);
    c.closePath();
    c.fill();
  } else if (id === 'forest') {
    for (const [x, h] of [[14, 60], [34, 70], [54, 62], [74, 72], [92, 58]]) drawTinySpruce(c, x, 80, h);
  }
  // the lightning
  c.fillStyle = '#ffd54f';
  c.beginPath();
  c.moveTo(78, 2);
  c.lineTo(66, 22);
  c.lineTo(74, 22);
  c.lineTo(64, 40);
  c.lineTo(84, 16);
  c.lineTo(76, 16);
  c.closePath();
  c.fill();
}
