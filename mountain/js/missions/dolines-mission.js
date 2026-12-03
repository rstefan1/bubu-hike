/**
 * @file Travel mission "Dolinele" (Poiana Ponor → the balconies): the
 * Padiș plateau is full of dolines, round hollows like funnels made by the
 * rain that slowly dissolves the limestone. At three places the hiker
 * stops, the child counts the dolines in the meadow and picks the number.
 *
 * So that the child knows which things are dolines, every doline of the
 * place gets a golden rim that pulses while the hiker waits there. No
 * doline is half hidden (a doline behind a bush that must not be counted
 * only confused the children): every one seen is counted. A wrong number
 * is a gentle mistake, with a reminder to count the golden rims.
 *
 * Configuration (besides id/title/text): counts (dolines at every
 * place), fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/** Where the dolines of a place can lie: [dx from the place, dy below the trail, width]. */
const SPOTS = [[-260, 92, 146], [-95, 106, 140], [70, 92, 150], [235, 106, 142], [400, 92, 146]];

export class DolinesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {counts: number[]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, {
      count: config.counts.length, ahead: 420, minSpacing: 2600,
      closeUp: { left: -350, right: 490, top: -260, bottom: 170 },
    });
    this.config = config;
    this.icon = '🔢';
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the numbers come in a new order every time the hike is played
    this.counts ??= shuffled(this.config.counts);
    const whole = this.counts[spot.index];
    // which of the places hold a doline
    const order = [[0, 2, 3, 1, 4], [1, 3, 0, 4, 2], [2, 0, 4, 3, 1]][spot.index % 3];
    spot.data.whole = order.slice(0, whole);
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
    this.ctx.hud.announce('Mai numără o dată', 'Numără gropile cu contur auriu din iarba de sub potecă.', 'Dolinele', 4);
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
    const pulse = spot.state === 'here' ? 0.55 + 0.45 * Math.sin(this.time * 5) : 0;
    for (const i of spot.data.whole) {
      const [dx, dy, w] = SPOTS[i];
      drawDoline(c, x + dx, y + dy, w);
      if (pulse) dolineRim(c, x + dx, y + dy, w, pulse);
    }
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
    this.note(c, x, this.groundY(x) + 40, 'Câte doline vezi?');
  }
}

/**
 * The golden rim round a doline, showing the child that this is one.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} alpha
 */
function dolineRim(c, x, y, w, alpha) {
  c.strokeStyle = `rgba(255,207,63,${alpha})`;
  c.lineWidth = 5;
  c.setLineDash([12, 8]);
  c.beginPath();
  c.ellipse(x, y, w / 2 + 18, w * 0.2 + 14, 0, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
}

/**
 * A doline seen from the trail: a round hollow in the meadow, like a funnel.
 * A ring of light grass marks its rim; inside, its far wall slopes down in
 * the light, its walls get darker step by step towards the bottom, where a
 * few limestone stones lie in the dark, where the water drains away. Drawn
 * deep and dark enough to be told at once from the patches of the meadow.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y   its middle
 * @param {number} w   its width
 */
export function drawDoline(c, x, y, w) {
  const h = w * 0.4;
  const ring = (/** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ rx, /** @type {number} */ ry, /** @type {string} */ colour) => {
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  };
  // the rim: light grass, with a soft shadow round it
  ring(x, y + 3, w / 2 + 12, h / 2 + 8, 'rgba(40,70,25,0.25)');
  ring(x, y, w / 2 + 10, h / 2 + 7, '#a6d477');
  // the walls of the funnel: a smooth slope from sunny grass at the far rim
  // down into the shadow at the bottom (the near wall is hidden behind the rim)
  const funnel = c.createRadialGradient(x, y + h * 0.3, w * 0.04, x, y + h * 0.05, w * 0.52);
  funnel.addColorStop(0, '#1d3814');
  funnel.addColorStop(0.35, '#33602a');
  funnel.addColorStop(0.75, '#5a9440');
  funnel.addColorStop(1, '#7fb85a');
  ring(x, y, w / 2, h / 2 * 0.95, /** @type {any} */ (funnel));
  // the shade of the near rim falling on the far wall
  c.save();
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2 * 0.95, 0, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = 'rgba(20,40,10,0.35)';
  c.beginPath();
  c.ellipse(x, y + h * 0.5, w * 0.52, h * 0.32, 0, 0, Math.PI * 2);
  c.fill();
  // grass and a few flowers growing on the sunny far wall
  c.strokeStyle = 'rgba(150,200,100,0.6)';
  c.lineWidth = 2;
  c.beginPath();
  for (let k = 0; k < 14; k++) {
    const a = Math.PI * (1.08 + 0.84 * ((k * 0.618) % 1));
    const r = 0.62 + 0.3 * ((k * 0.382) % 1);
    const gx = x + Math.cos(a) * (w / 2) * r;
    const gy = y + Math.sin(a) * (h / 2) * r;
    c.moveTo(gx, gy + 3);
    c.lineTo(gx + 1.5, gy - 4);
  }
  c.stroke();
  c.restore();
  for (const [a, col] of [[1.25, '#f5f0ff'], [1.55, '#ffd23f'], [1.8, '#c792ea']]) {
    c.fillStyle = /** @type {string} */ (col);
    fillCircle(c, x + Math.cos(Math.PI * /** @type {number} */ (a)) * w * 0.36, y + Math.sin(Math.PI * /** @type {number} */ (a)) * h * 0.34, 2.6);
  }
  // the bottom: dark, with stones of limestone where the water sinks
  const by = y + h * 0.3;
  ring(x, by, w * 0.15, h * 0.13, '#22401a');
  c.fillStyle = '#e3dccb';
  c.beginPath();
  c.ellipse(x - w * 0.06, by, w * 0.045, h * 0.07, 0, 0, Math.PI * 2);
  c.ellipse(x + w * 0.05, by + h * 0.03, w * 0.035, h * 0.055, 0, 0, Math.PI * 2);
  c.fill();
  // tufts of grass hanging over the rim
  c.strokeStyle = '#4c8c3a';
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  for (const a of [0.15, 0.4, 0.62, 0.88]) {
    const ang = Math.PI * (1 + a);
    const tx = x + Math.cos(ang) * (w / 2 + 6);
    const ty = y + Math.sin(ang) * (h / 2 + 5);
    c.moveTo(tx - 4, ty + 3);
    c.lineTo(tx - 7, ty - 9);
    c.moveTo(tx + 3, ty + 3);
    c.lineTo(tx + 5, ty - 10);
  }
  c.stroke();
}
