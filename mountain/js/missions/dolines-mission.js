/**
 * @file Travel mission "Dolinele" (Poiana Ponor → the balconies): the
 * Padiș plateau is full of dolines, round hollows like funnels made by the
 * rain that slowly dissolves the limestone. At three places the hiker
 * stops, the child counts the dolines in the meadow and picks the number.
 *
 * Only whole dolines count: at every place one more doline is mostly
 * hidden behind a bush (as the arches of the train's viaducts, which had
 * to be whole to be counted). A wrong number is a gentle mistake, with a
 * reminder to count only the whole ones.
 *
 * Configuration (besides id/title/text): counts (whole dolines at every
 * place), fact.
 */

import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBush } from '../world/biomes/summer.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** Where the dolines of a place can lie: [dx from the place, dy below the trail, width]. */
const SPOTS = [[-200, 88, 110], [-40, 68, 96], [110, 104, 124], [235, 74, 100], [20, 132, 90]];

export class DolinesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {counts: number[]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, {
      count: config.counts.length, ahead: 420, minSpacing: 2600,
      closeUp: { left: -270, right: 300, top: -260, bottom: 190 },
    });
    this.config = config;
    this.icon = '🔢';
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    const whole = this.config.counts[spot.index];
    // which of the places hold a doline, and which one hides behind a bush
    const order = [[0, 2, 3, 1, 4], [1, 3, 0, 4, 2], [2, 0, 4, 3, 1]][spot.index % 3];
    spot.data.whole = order.slice(0, whole);
    spot.data.hidden = order[whole];
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.choices = {
      labels: ['1', '2', '3', '4', '5'],
      onPick: i => this.answer(spot, i + 1),
    };
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} n
   */
  answer(spot, n) {
    if (spot.state !== 'here') return;
    if (n === spot.data.whole.length) {
      this.choices = null;
      this.done(spot);
      this.ctx.world.train.react('joy');
      return;
    }
    this.mistakes += 1;
    this.wrongChoice(n - 1);
    this.oops();
    this.ctx.hud.announce('Mai numără o dată', 'Numără numai dolinele întregi, nu și pe cea ascunsă după tufă.', 'Dolinele', 4);
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai numărat corect toate dolinele!' : 'Ai numărat dolinele platoului Padiș!',
    };
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpot(c, spot, x, y) {
    for (const i of spot.data.whole) {
      const [dx, dy, w] = SPOTS[i];
      drawDoline(c, x + dx, y + dy, w);
    }
    const [dx, dy, w] = SPOTS[spot.data.hidden];
    drawDoline(c, x + dx, y + dy, w);
    // the bush in front hides most of it
    drawBush(c, x + dx - w * 0.15, y + dy + w * 0.22, w * 1.1, 0.4);
    if (spot.state === 'done' && spot.t < 2) {
      // a tick on every doline counted
      c.fillStyle = '#2e9d57';
      c.font = '800 34px "Baloo 2", system-ui, sans-serif';
      c.textAlign = 'center';
      for (const i of spot.data.whole) c.fillText('✓', x + SPOTS[i][0], y + SPOTS[i][1] - 6);
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at);
    this.note(c, x, this.groundY(x) + 40, 'Câte doline întregi vezi?');
  }
}

/**
 * A doline seen from the trail: a round hollow in the meadow, its far side
 * lit, its near side in shade, with grass round the rim.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y   its middle
 * @param {number} w   its width
 */
export function drawDoline(c, x, y, w) {
  const h = w * 0.3;
  c.fillStyle = '#5e9a45';
  c.beginPath();
  c.ellipse(x, y, w / 2 + 8, h / 2 + 5, 0, 0, Math.PI * 2);
  c.fill();
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, '#3f6e2e');
  g.addColorStop(0.7, '#6aa84f');
  g.addColorStop(1, '#8fc46c');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  c.fill();
  // a few limestone stones at the bottom, where the water drains away
  c.fillStyle = '#d9d2bf';
  c.beginPath();
  c.ellipse(x - w * 0.08, y + h * 0.05, w * 0.06, h * 0.12, 0, 0, Math.PI * 2);
  c.ellipse(x + w * 0.07, y + h * 0.12, w * 0.045, h * 0.09, 0, 0, Math.PI * 2);
  c.fill();
}
