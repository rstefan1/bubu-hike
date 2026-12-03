/**
 * @file Travel mission "Ceața" (the chairlift → Parângul Mic): a cloud
 * sits on the crest and the fog hides the way. The crest of the Parâng is
 * marked with tall poles painted with the trail's red band; at every place
 * where the way is lost in the fog, three shapes loom out of it: the
 * marked pole, a dry stump and a boulder. The child touches the pole with
 * the red band and Bubu walks on to it.
 *
 * The fog is a white veil over the world, thinner where the shapes stand,
 * so they can be seen but not too plainly. A wrong shape is a gentle
 * mistake; after it, the right pole is shown a little clearer.
 *
 * Configuration (besides id/title/text): poles, fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The three shapes of a place, in an order that changes: their x from the place. */
const LAYOUTS = [
  ['pole', 'stump', 'rock'],
  ['rock', 'pole', 'stump'],
  ['stump', 'rock', 'pole'],
  ['rock', 'stump', 'pole'],
];
const SPREAD = 190;

export class FogMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {poles: number}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: config.poles ?? 4, ahead: 200, minSpacing: 1800, closeUp: { left: -200, right: 470, top: -380, bottom: 140 } });
    this.icon = '🌫️';
    /** How thick the fog is, 0..1 (it thins out after the last pole). */
    this.fog = 0;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.layout = LAYOUTS[spot.index % LAYOUTS.length];
    spot.data.wrong = -1;
    spot.data.wrongT = 9;
    spot.data.help = false;
    return spot;
  }

  /**
   * Where a shape of a place stands, and its height.
   * @param {number} x
   * @param {number} i
   */
  shapeX(x, i) {
    return x + i * SPREAD;
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   * @param {number} y
   */
  tapSpot(spot, p, x, y) {
    const k = Math.max(1, this.ui * 0.8);
    for (let i = 0; i < 3; i++) {
      const sx = this.shapeX(x, i);
      const sy = this.groundY(sx) - 30;
      if (Math.abs(p.x - sx) > 70 * k || p.y < sy - 200 || p.y > sy + 40) continue;
      if (spot.data.layout[i] === 'pole') {
        this.done(spot);
        this.ctx.world.train.react('joy');
      } else {
        this.mistakes += 1;
        spot.data.wrong = i;
        spot.data.wrongT = 0;
        spot.data.help = true;
        this.oops();
        this.ctx.hud.announce(spot.data.layout[i] === 'rock' ? 'E doar un bolovan' : 'E doar un ciot', 'Caută stâlpul cu banda roșie a marcajului.', 'Ceața', 3.5);
      }
      return true;
    }
    return false;
  }

  /** @param {number} dt */
  tick(dt) {
    const want = this.current ? 1 : 0;
    this.fog += (want - this.fog) * Math.min(1, dt * (want ? 0.8 : 0.5));
    for (const s of this.spots) s.data.wrongT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai găsit fiecare stâlp marcat prin ceață!' : 'Am ieșit din ceață pe poteca bună!',
    };
  }

  /**
   * The shapes of a place, before the fog.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpotBehind(c, spot, x) {
    for (let i = 0; i < 3; i++) {
      const sx = this.shapeX(x, i);
      const gy = this.groundY(sx) - 26;
      const shake = spot.data.wrong === i && spot.data.wrongT < 0.45 ? Math.sin(spot.data.wrongT * 40) * 5 : 0;
      const kind = spot.data.layout[i];
      if (kind === 'pole') drawMarkedPole(c, sx + shake, gy);
      else if (kind === 'stump') drawStump(c, sx + shake, gy);
      else drawRock(c, sx + shake, gy + 6);
    }
  }

  /** The fog over everything, thinner round the shapes; then the note. @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    if (this.fog > 0.01) {
      const stage = this.ctx.stage;
      const { left, right } = this.visibleX();
      c.fillStyle = `rgba(232,236,240,${0.66 * this.fog})`;
      c.fillRect(left, stage.viewTop - 300, right - left, stage.viewBottom - stage.viewTop + 600);
      // the shapes of the place ahead come out of the fog, a little
      const s = this.current;
      if (s) {
        const x = this.screenX(s.at);
        for (let i = 0; i < 3; i++) {
          const sx = this.shapeX(x, i);
          const gy = this.groundY(sx) - 26;
          c.save();
          c.globalAlpha = (s.data.help && s.data.layout[i] === 'pole' ? 0.75 : 0.45) * this.fog;
          const kind = s.data.layout[i];
          if (kind === 'pole') drawMarkedPole(c, sx, gy);
          else if (kind === 'stump') drawStump(c, sx, gy);
          else drawRock(c, sx, gy + 6);
          c.restore();
        }
      }
    }
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at) + SPREAD;
    this.note(c, x, this.groundY(x) - 250, 'Unde e marcajul?');
  }
}

/**
 * A tall wooden pole of the crest's marking: white with a red band, a
 * small heap of stones round its foot.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 */
export function drawMarkedPole(c, x, y) {
  c.fillStyle = '#9e9a90';
  c.beginPath();
  c.ellipse(x, y, 34, 14, 0, Math.PI, 0);
  c.fill();
  fillRoundRect(c, x - 8, y - 200, 16, 200, 4, '#7a5a3a');
  // the marking: a white square with the red band across it
  c.fillStyle = '#ffffff';
  c.fillRect(x - 13, y - 168, 26, 46);
  c.fillStyle = '#d32f2f';
  c.fillRect(x - 13, y - 154, 26, 18);
}

/**
 * A dry, grey stump about as tall as a pole, without any paint.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawStump(c, x, y) {
  c.fillStyle = '#8b8378';
  c.beginPath();
  c.moveTo(x - 18, y);
  c.lineTo(x - 10, y - 150);
  c.lineTo(x - 26, y - 190);
  c.lineTo(x - 4, y - 160);
  c.lineTo(x + 6, y - 196);
  c.lineTo(x + 10, y - 140);
  c.lineTo(x + 20, y);
  c.closePath();
  c.fill();
}

/**
 * A grey granite boulder of the crest, as tall as Bubu.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawRock(c, x, y) {
  c.fillStyle = '#6f747a';
  c.beginPath();
  c.moveTo(x - 70, y);
  c.lineTo(x - 58, y - 70);
  c.lineTo(x - 18, y - 118);
  c.lineTo(x + 40, y - 100);
  c.lineTo(x + 72, y - 30);
  c.lineTo(x + 66, y);
  c.closePath();
  c.fill();
  c.fillStyle = '#8b9096';
  c.beginPath();
  c.moveTo(x - 58, y - 70);
  c.lineTo(x - 18, y - 118);
  c.lineTo(x + 6, y - 60);
  c.lineTo(x - 40, y - 30);
  c.closePath();
  c.fill();
}
