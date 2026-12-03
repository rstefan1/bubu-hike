/**
 * @file Travel mission "Ceața" (the chairlift → Parângul Mic): a cloud
 * sits on the crest and the fog hides the way. The crest of the Parâng is
 * marked with the trail's sign (a white square with a red band), painted on
 * tall poles or on rocks; at every place where the way is lost in the fog,
 * three shapes loom out of it, and only one of them carries the sign: a
 * marked pole or a marked rock, beside a dry stump, a bare rock or an old
 * pole without paint. The child touches the thing with the sign, whatever
 * it is painted on (as on the real crest), and Bubu walks on to it. The
 * places pair a marked thing with a bare one of the same kind, so that the
 * sign is what counts, not the shape.
 *
 * The rocks with the sign that stand along the whole trail are left out
 * round these places, so that the only signs there are the mission's.
 *
 * The fog is a white veil over the world, thinner where the shapes stand,
 * so they can be seen but not too plainly; the signs show through it. A
 * wrong shape is a gentle mistake; after it, the right one is shown a
 * little clearer.
 *
 * Configuration (besides id/title/text): poles, fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { PACE } from '../world/trail-view.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/**
 * The three shapes of a place, in an order that changes: their x from the
 * place. One carries the sign (a marked pole, or a marked rock); the
 * others are a dry stump, a bare rock or an old pole without paint.
 */
const LAYOUTS = [
  ['pole', 'stump', 'rock'],
  ['rock', 'markedRock', 'stump'],
  ['barePole', 'rock', 'pole'],
  ['stump', 'barePole', 'markedRock'],
];
const SPREAD = 190;
/** The shapes with the sign painted on them. */
const MARKED = new Set(['pole', 'markedRock']);
/** What Bubu says about a shape without the sign. */
const NOT_IT = {
  rock: 'Pe bolovanul ăsta nu e niciun semn.',
  stump: 'E doar un ciot uscat, fără semn.',
  barePole: 'Stâlpul ăsta e vechi și nu are semnul.',
};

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
    // the places come in a new order, and their shapes stand in a new order, every time
    this.layouts ??= shuffled(LAYOUTS);
    spot.data.layout = shuffled(this.layouts[spot.index % this.layouts.length]);
    spot.data.wrong = -1;
    spot.data.wrongT = 9;
    spot.data.help = false;
    // no rock of the trail's own markings round this place: the only signs are the mission's
    const from = spot.at * PACE - 260;
    this.ctx.world.places.quiet.push([from, from + 2 * SPREAD + 520]);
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
      if (MARKED.has(spot.data.layout[i])) {
        this.done(spot);
        this.ctx.world.train.react('joy');
      } else {
        this.mistakes += 1;
        spot.data.wrong = i;
        spot.data.wrongT = 0;
        spot.data.help = true;
        this.oops();
        const kind = /** @type {keyof typeof NOT_IT} */ (spot.data.layout[i]);
        this.ctx.hud.announce(NOT_IT[kind], 'Caută pătratul alb cu banda roșie. Poate fi pictat pe un stâlp sau pe o piatră.', 'Ceața', 4);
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
      drawShape(c, spot.data.layout[i], sx + shake, gy);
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
          const kind = s.data.layout[i];
          c.globalAlpha = (s.data.help && MARKED.has(kind) ? 0.75 : 0.45) * this.fog;
          drawShape(c, kind, sx, gy);
          // the sign itself shows through the fog: it is what to look for
          c.globalAlpha = 0.85 * this.fog;
          if (kind === 'pole') drawSign(c, sx - 13, gy - 168, 26, 46);
          else if (kind === 'markedRock') drawSign(c, sx - 34, gy - 82, 32, 32);
          c.restore();
        }
      }
    }
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at) + SPREAD;
    this.note(c, x, this.groundY(x) - 250, 'Atinge semnul roșu!');
  }
}

/**
 * One of the shapes of a place.
 * @param {CanvasRenderingContext2D} c
 * @param {string} kind
 * @param {number} x
 * @param {number} y  its foot
 */
function drawShape(c, kind, x, y) {
  if (kind === 'pole') drawMarkedPole(c, x, y);
  else if (kind === 'barePole') drawBarePole(c, x, y);
  else if (kind === 'stump') drawStump(c, x, y);
  else if (kind === 'markedRock') {
    drawRock(c, x, y + 6);
    drawSign(c, x - 34, y - 82, 32, 32);
  } else drawRock(c, x, y + 6);
}

/**
 * The trail's sign: a white square (or upright oblong) with a red band across it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 */
function drawSign(c, x, y, w, h) {
  c.fillStyle = '#ffffff';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#d32f2f';
  c.fillRect(x, y + h * 0.31, w, h * 0.38);
}

/**
 * An old pole of the crest without any paint, weathered grey, a little crooked.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 */
function drawBarePole(c, x, y) {
  c.fillStyle = '#9e9a90';
  c.beginPath();
  c.ellipse(x, y, 30, 12, 0, Math.PI, 0);
  c.fill();
  c.save();
  c.translate(x, y);
  c.rotate(0.06);
  fillRoundRect(c, -8, -190, 16, 190, 4, '#8a8279');
  c.fillStyle = '#6f685f';
  c.fillRect(2, -186, 4, 182);
  c.restore();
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
  drawSign(c, x - 13, y - 168, 26, 46);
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
