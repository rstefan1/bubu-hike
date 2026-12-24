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
import { el, setText } from '../../../shared/js/ui/dom.js';
import { MemoryMission } from '../../../shared/js/missions/memory-mission.js';
import { LIMESTONE } from '../world/biomes/summer.js';

/** How much finer than its units a card is painted. */
const CARD_RES = 3;
/** The rock of the cave: the ceiling and the floor, and their lit edges. */
const ROCK = { dark: '#4a3f33', mid: '#6b5b48', lit: '#8f7b60' };
/** The limestone of the formations: lit side, middle, shade, and the rings of growth. */
const STONE = { lit: '#f6eedc', mid: '#e3d6ba', shade: '#bba67f', ring: 'rgba(150,125,85,0.45)' };

/** The name written on every card. */
const NAMES = { stalactite: 'stalactită', stalagmite: 'stalagmită', column: 'coloană', bat: 'liliac' };

/** What Bubu says when a pair is found. */
const LEARNT = {
  stalactite: 'Stalactita atârnă din tavan.',
  stalagmite: 'Stalagmita crește din podea.',
  column: 'Stalactita și stalagmita s-au unit: e o coloană!',
  bat: 'Liliacul doarme cu capul în jos.',
};
/** Tries without a pair after which the pair of the card turned lights up. */
const HELP_AFTER = 3;

export class CaveMemoryMission extends MemoryMission {
  start() {
    this.phase = 'running';
    this.ctx.hud.instruct(this.config.title, this.config.text);
    this.ctx.hud.setCounter('🔦', 0, this.config.motifs.length);
    this.buttons = this.cards.map((motif, i) => {
      const front = el('canvas', { class: 'memory-card__front', width: String(120 * CARD_RES), height: String(160 * CARD_RES) });
      this.paintSpoon(/** @type {CanvasRenderingContext2D} */ (front.getContext('2d')), motif);
      const b = /** @type {HTMLButtonElement} */ (el('button', { class: 'memory-card', type: 'button', 'aria-label': `Cartonașul ${i + 1}` }, [
        el('span', { class: 'memory-card__back', 'aria-hidden': 'true' }), front,
      ]));
      b.addEventListener('click', () => this.turn(i));
      return b;
    });
    /** Tries without a pair, in a row. */
    this.missed = 0;
    this.says = el('p', { class: 'program-title' }, ['Uită-te bine unde e fiecare!']);
    this.setPanel(el('div', { class: 'panel memory-panel cave-memory' }, [
      this.says,
      el('div', { class: 'memory-grid', style: `--cols: ${Math.min(4, this.cards.length / 2)}` }, this.buttons),
    ]), false);
    for (const b of this.buttons) b.classList.add('is-up');
  }

  /**
   * Paints a card: a piece of the cave lit by a torch, its rocky ceiling
   * and floor plain to see, the formation drawn with its lit and its
   * shaded side, and its name. (The shared game calls it paintSpoon.) The
   * card is painted three times finer than its 120 × 160 units, so it is
   * sharp on every screen.
   * @param {CanvasRenderingContext2D} c
   * @param {string} motif
   */
  paintSpoon(c, motif) {
    c.save();
    c.scale(CARD_RES, CARD_RES);
    // the cave, lit warm in the middle by the torch
    const light = c.createRadialGradient(60, 62, 6, 60, 62, 90);
    light.addColorStop(0, '#8a7357');
    light.addColorStop(0.55, '#54473a');
    light.addColorStop(1, '#2b241e');
    c.fillStyle = light;
    c.fillRect(0, 0, 120, 128);
    drawCeiling(c);
    drawFloor(c);
    if (motif === 'stalactite') {
      drawFormation(c, 'down', 60, 20, 92, 17);
      // a drop at its tip, one falling, and the little pool it makes on the floor
      drawDropAt(c, 60, 97, 3.2);
      drawDropAt(c, 60, 106, 2.2);
      c.strokeStyle = 'rgba(127,200,255,0.8)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(60, 114, 12, 2.5, 0, 0, Math.PI * 2);
      c.stroke();
    } else if (motif === 'stalagmite') {
      drawFormation(c, 'up', 60, 112, 40, 22);
      // the drop from the ceiling that builds it, falling on its tip
      drawDropAt(c, 60, 26, 2.6);
      drawDropAt(c, 60, 33, 2);
    } else if (motif === 'column') {
      // the two grown into each other: the points overlap in the middle
      drawFormation(c, 'down', 60, 20, 76, 16);
      drawFormation(c, 'up', 60, 112, 56, 22);
    } else if (motif === 'bat') drawBat(c, 60, 20);
    // the name
    c.fillStyle = '#fffaf0';
    c.fillRect(0, 128, 120, 32);
    c.fillStyle = '#1b2440';
    c.font = '800 19px "Baloo 2", system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(NAMES[/** @type {keyof typeof NAMES} */ (motif)] ?? motif, 60, 145);
    c.restore();
  }

  /** @param {number} dt */
  update(dt) {
    const wasLocked = this.locked;
    super.update(dt);
    // the cards shown at the start have just been turned down
    if (wasLocked && !this.locked && this.tries === 0) setText(this.says, 'Întoarce două cartonașe la fel.');
  }

  /**
   * Turns a card (the shared game counts spoons: the counter shows a torch
   * here). A pair found says what it is; after a few tries without a pair,
   * the pair of the card just turned lights up.
   * @param {number} i
   */
  turn(i) {
    const before = this.matched.size;
    const tries = this.tries;
    super.turn(i);
    for (const b of this.buttons) b.classList.remove('is-next');
    if (this.matched.size !== before) {
      this.missed = 0;
      this.ctx.hud.setCounter('🔦', this.matched.size / 2, this.config.motifs.length);
      setText(this.says, LEARNT[/** @type {keyof typeof LEARNT} */ (this.cards[i])]);
    } else if (this.tries !== tries) {
      this.missed += 1;
      setText(this.says, 'Nu sunt la fel. Mai încearcă!');
    } else if (this.missed >= HELP_AFTER && this.open.length === 1) {
      const pair = this.cards.findIndex((motif, k) => k !== this.open[0] && motif === this.cards[this.open[0]]);
      this.buttons[pair].classList.add('is-next');
      setText(this.says, 'Perechea lui e cartonașul luminat.');
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {
    const stage = this.ctx.stage;
    c.save();
    c.globalAlpha = this.fade;
    // the dark mouth of the cave, with the daylight far behind
    const L = stage.viewLeft;
    const R = stage.viewRight;
    const T = stage.viewTop;
    const B = stage.viewBottom;
    const lx = L + (R - L) * 0.82;
    const g = c.createRadialGradient(lx, T + 220, 40, lx, T + 220, Math.max(900, (R - L) * 0.9));
    g.addColorStop(0, '#cfe8c8');
    g.addColorStop(0.12, '#8fb88a');
    g.addColorStop(0.3, '#5a4e40');
    g.addColorStop(1, '#1f1b16');
    c.fillStyle = g;
    c.fillRect(L, T, R - L, B - T);
    // the ceiling of the cave's mouth, with stalactites hanging from it,
    // and stalagmites rising from the floor, dark against the light
    c.fillStyle = '#2a231c';
    c.beginPath();
    c.moveTo(L, T);
    for (let x = L, k = 0; x <= R + 60; x += 60, k++) {
      const y = T + 70 + ((k * 37) % 40);
      c.lineTo(x - 20, y);
      const long = k % 3 === 0 ? 120 : 40 + ((k * 23) % 50);
      c.lineTo(x - 6, y + long);
      c.lineTo(x + 8, y);
    }
    c.lineTo(R, T);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(L, B);
    for (let x = L, k = 0; x <= R + 80; x += 80, k++) {
      const y = B - 50 - ((k * 29) % 30);
      c.lineTo(x - 30, y);
      const tall = k % 4 === 1 ? 110 : 30 + ((k * 17) % 40);
      c.lineTo(x - 8, y - tall);
      c.lineTo(x + 14, y);
    }
    c.lineTo(R, B);
    c.closePath();
    c.fill();
    c.restore();
  }
}

/**
 * The ceiling of the cave: a band of rough rock across the top, with a
 * lit lower edge.
 * @param {CanvasRenderingContext2D} c
 */
function drawCeiling(c) {
  const edge = [[0, 18], [14, 22], [26, 16], [40, 21], [52, 18], [68, 20], [82, 15], [96, 21], [108, 17], [120, 20]];
  c.fillStyle = ROCK.mid;
  c.beginPath();
  c.moveTo(0, 0);
  for (const [x, y] of edge) c.lineTo(x, y);
  c.lineTo(120, 0);
  c.closePath();
  c.fill();
  c.strokeStyle = ROCK.lit;
  c.lineWidth = 2;
  c.beginPath();
  edge.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}

/**
 * The floor of the cave: a band of rough rock across the bottom, its
 * top lit, with a few pebbles.
 * @param {CanvasRenderingContext2D} c
 */
function drawFloor(c) {
  const edge = [[0, 112], [12, 109], [28, 113], [44, 110], [60, 112], [76, 109], [92, 113], [106, 110], [120, 112]];
  c.fillStyle = ROCK.mid;
  c.beginPath();
  c.moveTo(0, 128);
  for (const [x, y] of edge) c.lineTo(x, y);
  c.lineTo(120, 128);
  c.closePath();
  c.fill();
  c.strokeStyle = ROCK.lit;
  c.lineWidth = 2;
  c.beginPath();
  edge.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.fillStyle = ROCK.dark;
  for (const [x, y, r] of [[16, 120, 3], [96, 121, 4], [36, 123, 2.5]]) fillCircle(c, x, y, r);
}

/**
 * A formation of limestone, like an icicle of stone: hanging down from
 * the ceiling, or growing up from the floor. Its left side is lit by the
 * torch, its right side in shade, with rings where it grew.
 * @param {CanvasRenderingContext2D} c
 * @param {'down' | 'up'} dir
 * @param {number} x     its middle
 * @param {number} base  where it grows from (the ceiling or the floor)
 * @param {number} tip   where its point is
 * @param {number} half  half its width at the base
 */
function drawFormation(c, dir, x, base, tip, half) {
  const g = c.createLinearGradient(x - half, 0, x + half, 0);
  g.addColorStop(0, STONE.lit);
  g.addColorStop(0.5, STONE.mid);
  g.addColorStop(1, STONE.shade);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - half, base);
  c.quadraticCurveTo(x - half * 0.35, base + (tip - base) * 0.45, x, tip);
  c.quadraticCurveTo(x + half * 0.35, base + (tip - base) * 0.45, x + half, base);
  c.closePath();
  c.fill();
  // its outline, so it stands out from the dark
  c.strokeStyle = 'rgba(70,55,35,0.6)';
  c.lineWidth = 1.2;
  c.stroke();
  // the rings of growth
  c.strokeStyle = STONE.ring;
  c.lineWidth = 1.4;
  for (const k of [0.18, 0.38, 0.58]) {
    const y = base + (tip - base) * k;
    const w = half * (1 - k) * 0.9;
    c.beginPath();
    c.moveTo(x - w, y);
    c.quadraticCurveTo(x, y + (dir === 'down' ? 2.5 : -2.5), x + w, y);
    c.stroke();
  }
}

/**
 * A drop of water.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} r
 */
function drawDropAt(c, x, y, r) {
  c.fillStyle = '#7fc8ff';
  c.beginPath();
  c.moveTo(x, y - r * 1.8);
  c.quadraticCurveTo(x + r, y - r * 0.2, x, y + r);
  c.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.8);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.7)';
  fillCircle(c, x - r * 0.3, y - r * 0.2, r * 0.3);
}

/**
 * A bat asleep, hanging upside down from the ceiling by its feet, its
 * wings folded round it like a cloak; its big ears point down, its eyes
 * are open a little.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} top  the ceiling
 */
function drawBat(c, x, top) {
  // the feet gripping the rock
  c.strokeStyle = '#2a201d';
  c.lineWidth = 2;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 4, top);
  c.lineTo(x - 3, top + 9);
  c.moveTo(x + 4, top);
  c.lineTo(x + 3, top + 9);
  c.stroke();
  // the folded wings, a cloak with the bones of the wings showing
  c.fillStyle = '#3d302b';
  c.beginPath();
  c.moveTo(x, top + 8);
  c.quadraticCurveTo(x + 24, top + 16, x + 18, top + 52);
  c.quadraticCurveTo(x + 8, top + 62, x, top + 60);
  c.quadraticCurveTo(x - 8, top + 62, x - 18, top + 52);
  c.quadraticCurveTo(x - 24, top + 16, x, top + 8);
  c.fill();
  c.strokeStyle = '#5c4a42';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(x - 4, top + 12);
  c.quadraticCurveTo(x - 16, top + 30, x - 13, top + 52);
  c.moveTo(x + 4, top + 12);
  c.quadraticCurveTo(x + 16, top + 30, x + 13, top + 52);
  c.stroke();
  // the furry belly between the wings
  c.fillStyle = '#7a5f50';
  c.beginPath();
  c.ellipse(x, top + 34, 7, 16, 0, 0, Math.PI * 2);
  c.fill();
  // the head at the bottom, upside down: the ears point down
  c.fillStyle = '#4a3a33';
  fillCircle(c, x, top + 62, 9);
  c.beginPath();
  c.moveTo(x - 8, top + 64);
  c.lineTo(x - 11, top + 78);
  c.lineTo(x - 3, top + 69);
  c.closePath();
  c.moveTo(x + 8, top + 64);
  c.lineTo(x + 11, top + 78);
  c.lineTo(x + 3, top + 69);
  c.closePath();
  c.fill();
  c.fillStyle = '#ffd54f';
  fillCircle(c, x - 3.5, top + 64, 1.8);
  fillCircle(c, x + 3.5, top + 64, 1.8);
  c.fillStyle = '#e58a8a';
  fillCircle(c, x, top + 58, 1.4);
}
