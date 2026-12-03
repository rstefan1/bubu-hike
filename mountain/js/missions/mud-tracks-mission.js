/**
 * @file Travel mission "Urmele din noroi" (the portal → Poiana Glăvoi):
 * after the night's rain the trail through the spruce forest is muddy,
 * and the animals of the forest have left their tracks in it. At three
 * patches of mud the hiker stops; the child looks at the tracks and picks
 * the animal that made them (buttons under the HUD).
 *
 * The tracks are drawn after their real shapes: the bear's wide pad with
 * five toes and claws, the deer's split hoof (two halves, like a heart
 * upside down), the fox's small oval pad with four toes, in a straight
 * line. A wrong animal is a gentle mistake; after the second one Bubu says
 * something about the shape. The right animal gets a short word about it.
 *
 * Configuration (besides id/title/text): tracks [{animal, hint, says}],
 * fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/** The animals to choose from (one more than the tracks). */
const ANIMALS = [
  { id: 'bear', label: 'Urs' },
  { id: 'deer', label: 'Cerb' },
  { id: 'fox', label: 'Vulpe' },
  { id: 'boar', label: 'Mistreț' },
];

/**
 * @typedef {{animal: 'bear' | 'deer' | 'fox', hint: string, says: string}} TrackSpec
 */

export class MudTracksMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {tracks: TrackSpec[]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: config.tracks.length, ahead: 260, minSpacing: 2200, closeUp: { left: -300, right: 260, top: -300, bottom: 160 } });
    this.config = config;
    this.icon = '🐾';
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the animals come in a new order every time the hike is played
    this.order ??= shuffled(this.config.tracks);
    spot.data.spec = this.order[spot.index];
    spot.data.wrong = 0;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.offer(ANIMALS.map(a => a.label), i => this.answer(spot, i));
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} i
   */
  answer(spot, i) {
    if (spot.state !== 'here') return;
    /** @type {TrackSpec} */
    const spec = spot.data.spec;
    if (ANIMALS[i].id === spec.animal) {
      this.choices = null;
      this.done(spot);
      this.ctx.world.train.react('joy');
      this.ctx.hud.announce(`Da, un ${ANIMALS[i].label.toLowerCase()}!`, spec.says, 'Urmele din noroi', 4.5);
      return;
    }
    this.mistakes += 1;
    spot.data.wrong += 1;
    this.wrongChoice(i);
    this.oops();
    this.ctx.hud.announce('Mai uită-te o dată', spot.data.wrong >= 2 ? spec.hint : 'Uită-te bine la forma urmei.', 'Urmele din noroi', 4);
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai recunoscut toate urmele din prima!' : 'Ai aflat cine a trecut pe potecă azi-noapte!',
    };
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    // the patch of mud on the trail, under the hiker's boots: it lies along
    // the slope of the trail, not level across it
    const slope = (this.groundY(x + 200) - this.groundY(x - 200)) / 400;
    c.save();
    c.translate(x, y);
    c.transform(1, slope, 0, 1, 0, 0);
    c.translate(-x, -y);
    // the wet dark edge, the soft mud, a puddle shining with the sky, pebbles
    c.fillStyle = '#5a3c24';
    c.beginPath();
    c.ellipse(x, y + 4, 232, 31, 0, 0, Math.PI * 2);
    c.fill();
    const mud = c.createRadialGradient(x - 40, y - 4, 20, x, y + 4, 220);
    mud.addColorStop(0, '#94704c');
    mud.addColorStop(0.7, '#7d583a');
    mud.addColorStop(1, '#684629');
    c.fillStyle = mud;
    c.beginPath();
    c.ellipse(x - 10, y + 2, 214, 25, 0, 0, Math.PI * 2);
    c.fill();
    const pool = c.createLinearGradient(0, y + 6, 0, y + 22);
    pool.addColorStop(0, 'rgba(180,215,240,0.85)');
    pool.addColorStop(1, 'rgba(90,110,120,0.8)');
    c.fillStyle = pool;
    c.beginPath();
    c.ellipse(x + 175, y + 14, 34, 7, 0, 0, Math.PI * 2);
    c.ellipse(x - 200, y + 10, 18, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.fillRect(x + 160, y + 11, 18, 2);
    for (const [px, py, r] of [[-210, -6, 5], [-120, 16, 4], [60, -12, 4], [200, -6, 6], [120, 18, 3]]) {
      c.fillStyle = '#b9ae98';
      c.beginPath();
      c.ellipse(x + px, y + py, r * 1.4, r, 0, 0, Math.PI * 2);
      c.fill();
    }
    // a fallen leaf and grass at the edge
    c.fillStyle = '#d98a2b';
    c.beginPath();
    c.ellipse(x - 60, y - 14, 9, 4, 0.6, 0, Math.PI * 2);
    c.fill();
    /** @type {TrackSpec} */
    const spec = spot.data.spec;
    const ink = '#3a2614';
    c.fillStyle = ink;
    for (let k = 0; k < 3; k++) {
      const tx = x - 140 + k * 140;
      const ty = y + (k % 2 ? 8 : -1);
      // a little bigger than life, so the shape is easy to see on every screen
      c.save();
      c.translate(tx, ty);
      c.scale(1.7, 1.05);
      if (spec.animal === 'bear') drawBearTrack(c, 0, 0);
      else if (spec.animal === 'deer') drawDeerTrack(c, 0, 0);
      else drawFoxTrack(c, 0, 0);
      c.restore();
    }
    if (spot.state === 'here') {
      c.strokeStyle = `rgba(255,207,63,${0.5 + 0.4 * Math.sin(this.time * 5)})`;
      c.lineWidth = 5;
      c.beginPath();
      c.ellipse(x, y + 4, 242, 38, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at);
    this.note(c, x, this.groundY(x) - 40, 'Ce animal a lăsat urmele?');
  }
}

/**
 * The track of a bear's hind foot: a wide pad, five toes and their claws
 * (seen from the side, flattened).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawBearTrack(c, x, y) {
  c.beginPath();
  c.ellipse(x, y + 4, 26, 9, 0, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 5; i++) {
    const tx = x - 24 + i * 12;
    fillCircle(c, tx, y - 9, 4.5);
    c.fillRect(tx - 1, y - 17, 2, 5);
  }
}

/**
 * A deer's split hoof: two pointed halves side by side.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawDeerTrack(c, x, y) {
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + side * 3, y - 10);
    c.quadraticCurveTo(x + side * 16, y - 6, x + side * 13, y + 9);
    c.quadraticCurveTo(x + side * 6, y + 11, x + side * 3, y + 6);
    c.closePath();
    c.fill();
  }
}

/**
 * A fox's track: a small pad and four toes, narrow and neat.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawFoxTrack(c, x, y) {
  c.beginPath();
  c.ellipse(x, y + 4, 8, 5, 0, 0, Math.PI * 2);
  c.fill();
  fillCircle(c, x - 9, y - 3, 3.5);
  fillCircle(c, x + 9, y - 3, 3.5);
  fillCircle(c, x - 4, y - 9, 3.5);
  fillCircle(c, x + 4, y - 9, 3.5);
}
