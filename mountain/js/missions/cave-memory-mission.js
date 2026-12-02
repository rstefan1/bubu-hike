/**
 * @file Stop mission "Stalactită sau stalagmită?" (the portal of Cetățile
 * Ponorului): inside the cave's mouth, a memory game with the formations
 * of a cave. Every card shows one, drawn, with its name under it: the
 * stalactite (hanging from the ceiling), the stalagmite (growing from the
 * floor), the column (the two grown together) and a bat (hanging upside
 * down from the ceiling, like a stalactite!). Reading the names while
 * matching the pairs is how the two words stay apart.
 *
 * It is the shared memory game (shared/js/missions/memory-mission.js: the
 * cards shown for a few seconds, then turned; two at a time), with cave
 * cards and the dark cave behind.
 *
 * Configuration (besides id/title/text): motifs (stalactite | stalagmite |
 * column | bat), doneText, fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { el } from '../../../shared/js/ui/dom.js';
import { MemoryMission } from '../../../shared/js/missions/memory-mission.js';
import { LIMESTONE } from '../world/biomes/summer.js';

/** The name written on every card. */
const NAMES = { stalactite: 'stalactită', stalagmite: 'stalagmită', column: 'coloană', bat: 'liliac' };

export class CaveMemoryMission extends MemoryMission {
  start() {
    this.phase = 'running';
    this.ctx.hud.instruct(this.config.title, this.config.text);
    this.ctx.hud.setCounter('🔦', 0, this.config.motifs.length);
    this.buttons = this.cards.map((motif, i) => {
      const front = el('canvas', { class: 'memory-card__front', width: '120', height: '160' });
      this.paintSpoon(/** @type {CanvasRenderingContext2D} */ (front.getContext('2d')), motif);
      const b = /** @type {HTMLButtonElement} */ (el('button', { class: 'memory-card', type: 'button', 'aria-label': `Cartonașul ${i + 1}` }, [
        el('span', { class: 'memory-card__back', 'aria-hidden': 'true' }), front,
      ]));
      b.addEventListener('click', () => this.turn(i));
      return b;
    });
    this.setPanel(el('div', { class: 'panel memory-panel cave-memory' }, [
      el('p', { class: 'program-title' }, ['Întoarce câte două cartonașe și găsește perechile.']),
      el('div', { class: 'memory-grid', style: `--cols: ${Math.min(4, this.cards.length / 2)}` }, this.buttons),
    ]), false);
    for (const b of this.buttons) b.classList.add('is-up');
  }

  /**
   * Paints a card: a piece of the cave with the formation, and its name.
   * (The shared game calls it paintSpoon.)
   * @param {CanvasRenderingContext2D} c
   * @param {string} motif
   */
  paintSpoon(c, motif) {
    c.fillStyle = '#3b342b';
    c.fillRect(0, 0, 120, 160);
    // the ceiling and the floor of the cave
    c.fillStyle = '#5a5044';
    c.fillRect(0, 0, 120, 16);
    c.fillRect(0, 112, 120, 16);
    c.fillStyle = LIMESTONE.light;
    if (motif === 'stalactite' || motif === 'column') {
      c.beginPath();
      c.moveTo(44, 16);
      c.quadraticCurveTo(58, 60, 60, motif === 'column' ? 112 : 92);
      c.quadraticCurveTo(64, 60, 76, 16);
      c.closePath();
      c.fill();
    }
    if (motif === 'stalagmite' || motif === 'column') {
      c.beginPath();
      c.moveTo(38, 112);
      c.quadraticCurveTo(56, 76, 60, motif === 'column' ? 50 : 40);
      c.quadraticCurveTo(66, 76, 82, 112);
      c.closePath();
      c.fill();
    }
    if (motif === 'stalactite') {
      // the drop at its tip
      c.fillStyle = '#7fc8ff';
      fillCircle(c, 60, 100, 4);
    }
    if (motif === 'bat') {
      // a bat hanging upside down from the ceiling, wings folded
      c.fillStyle = '#1c1a1a';
      c.fillRect(57, 16, 2, 8);
      c.fillRect(63, 16, 2, 8);
      c.beginPath();
      c.ellipse(61, 46, 14, 24, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(51, 64);
      c.lineTo(55, 76);
      c.lineTo(61, 68);
      c.lineTo(67, 76);
      c.lineTo(71, 64);
      c.closePath();
      c.fill();
      c.fillStyle = '#ffd54f';
      fillCircle(c, 56, 62, 2.2);
      fillCircle(c, 66, 62, 2.2);
    }
    // the name
    c.fillStyle = '#fffaf0';
    c.fillRect(0, 128, 120, 32);
    c.fillStyle = '#1b2440';
    c.font = '800 19px "Baloo 2", system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(NAMES[/** @type {keyof typeof NAMES} */ (motif)] ?? motif, 60, 145);
  }

  /**
   * Turns a card (the shared game counts spoons: the counter shows a torch here).
   * @param {number} i
   */
  turn(i) {
    const before = this.matched.size;
    super.turn(i);
    if (this.matched.size !== before) this.ctx.hud.setCounter('🔦', this.matched.size / 2, this.config.motifs.length);
  }

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {
    const stage = this.ctx.stage;
    c.save();
    c.globalAlpha = this.fade;
    // the dark mouth of the cave, with the daylight far behind
    const g = c.createRadialGradient(stage.viewRight * 0.8, stage.viewTop + 200, 50, stage.viewRight * 0.8, stage.viewTop + 200, 1400);
    g.addColorStop(0, '#9fc9a0');
    g.addColorStop(0.25, '#4b4438');
    g.addColorStop(1, '#1f1b16');
    c.fillStyle = g;
    c.fillRect(stage.viewLeft, stage.viewTop, stage.viewRight - stage.viewLeft, stage.viewBottom - stage.viewTop);
    c.restore();
  }
}
