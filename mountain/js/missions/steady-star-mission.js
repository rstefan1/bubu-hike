/**
 * @file Travel mission "Steaua care nu clipește" (Cabana Dochia → Panaghia,
 * in the dark before dawn): the sky over the top of Ceahlău is full of
 * lights. The stars twinkle: they are so far that each is a mere point,
 * and the moving air makes its light tremble. A planet shines steady: it
 * is much nearer, a tiny disc, and its light does not tremble. Three
 * times the hiker stops and looks at a patch of sky; the child watches
 * the lights and taps the one that does not twinkle. The third time a
 * plane crosses too, its lights blinking red and white: it blinks, but it
 * also moves, and a planet stays among the stars.
 *
 * Which planet it is depends on the year and the month, so the game only
 * says "a planet" (Venus, Jupiter, Mars or Saturn can all be seen so).
 * A twinkling star tapped is a gentle mistake with a hint.
 *
 * Configuration (besides id/title/text): fact, notBefore?, at?.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/**
 * The three patches of sky, seen through Bubu's binoculars: their lights
 * (u across and v up, in radii of one eyepiece from the middle of the
 * view; the steady one marked), whether a plane crosses, what Bubu says
 * once the planet is found.
 */
const SKIES = [
  {
    lights: [{ u: -1.05, v: -0.2 }, { u: -0.45, v: 0.45, planet: true }, { u: 0.15, v: -0.5 }, { u: 0.65, v: 0.5 }, { u: 1.1, v: -0.05 }],
    plane: false,
    yes: 'Da! Lumina ei stă liniștită: e o planetă, nu o stea.',
  },
  {
    lights: [{ u: -1.15, v: 0.25 }, { u: -0.7, v: -0.45 }, { u: -0.15, v: 0.55 }, { u: 0.35, v: -0.15, planet: true }, { u: 0.85, v: 0.4 }, { u: 1.2, v: -0.35 }],
    plane: false,
    yes: 'Bravo! Planetele nu au lumina lor: strălucesc pentru că le luminează Soarele, ca pe Lună.',
  },
  {
    lights: [{ u: -1.1, v: 0.35 }, { u: -0.55, v: -0.4 }, { u: 0.0, v: 0.5 }, { u: 0.5, v: -0.55 }, { u: 1.05, v: 0.3, planet: true }],
    plane: true,
    yes: 'Exact! Avionul clipește, dar se și mișcă. Planeta stă pe loc printre stele și nu clipește.',
  },
];

export class SteadyStarMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: SKIES.length, ahead: 260, minSpacing: 1100, closeUp: { left: -280, right: 420, top: -640, bottom: 150 } });
    this.icon = '⭐';
    this.endDelay = 1.4;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.sky = SKIES[spot.index];
    /** Seconds since the planet was found, or -1. */
    spot.data.found = -1;
    /** The light tapped wrong last, and how long ago. */
    spot.data.wrong = -1;
    spot.data.wrongT = 9;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    if (spot.index === 0) {
      this.ctx.hud.announce('Prin binoclu', 'Bubu se uită la cer prin binoclu. Stelele clipesc: lumina lor tremură. Una dintre lumini stă liniștită. Pe aceea o cauți.', this.config.title, 5);
    }
  }

  /**
   * The binocular view over the hiker's head: its middle and the radius
   * of one eyepiece (the two circles stand 1.1 radii apart), as big as
   * fits between the HUD and the hiker's hat.
   * @private
   * @param {number} x  where the spot is drawn
   */
  view(x) {
    const { left, right } = this.visibleX();
    const top = this.skyTop() + 10;
    const bottom = this.groundY(this.ctx.world.anchorX) - 150 * Math.max(1, this.ui * 0.7);
    const r = Math.max(70, Math.min(260, (bottom - top) / 2, (right - left - 30) / 3.2));
    const cx = Math.min(right - 1.65 * r - 10, Math.max(left + 1.65 * r + 10, x + 40));
    return { cx, cy: top + Math.max(r, (bottom - top) / 2), r };
  }

  /** Where a light is drawn. @private */
  lightAt(/** @type {{cx: number, cy: number, r: number}} */ v, /** @type {{u: number, v: number}} */ l) {
    return { x: v.cx + l.u * v.r, y: v.cy - l.v * v.r };
  }

  /** Where the plane is, at a time. @private */
  planeAt(/** @type {{cx: number, cy: number, r: number}} */ v, /** @type {number} */ t) {
    const u = (t * 0.07) % 1;
    return { x: v.cx + (-1.5 + 3 * u) * v.r, y: v.cy - (0.1 + 0.15 * u) * v.r };
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    const d = spot.data;
    if (spot.state !== 'here' || d.found >= 0) return;
    const v = this.view(x);
    const r = Math.max(34 + 14 * this.ui, v.r * 0.22);
    const pl = this.planeAt(v, this.time);
    if (d.sky.plane && Math.hypot(p.x - pl.x, p.y - pl.y) < r) {
      this.mistakes += 1;
      this.oops();
      this.ctx.hud.announce('Un avion!', 'Luminile lui clipesc roșu și alb, dar uite: se mișcă pe cer. Caută lumina care stă pe loc și nu clipește.', this.config.title, 4.5);
      return;
    }
    const i = d.sky.lights.findIndex((/** @type {{u: number, v: number}} */ l) => {
      const q = this.lightAt(v, l);
      return Math.hypot(p.x - q.x, p.y - q.y) < r;
    });
    if (i < 0) return;
    if (!d.sky.lights[i].planet) {
      this.mistakes += 1;
      this.oops();
      d.wrong = i;
      d.wrongT = 0;
      this.ctx.hud.announce('Asta clipește', 'Privește-o puțin: lumina ei tremură și se schimbă. E o stea. Caută lumina care stă liniștită.', this.config.title, 4);
      return;
    }
    d.found = 0;
    this.sound('sparkle');
    this.ctx.hud.announce('Planeta!', d.sky.yes, this.config.title, 3.5);
    this.later(() => this.done(spot), 2200);
  }

  /** @param {number} dt */
  tick(dt) {
    for (const s of this.spots) {
      if (s.data.found >= 0) s.data.found += dt;
      s.data.wrongT += dt;
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai găsit planetele dintre stele!' : 'Acum deosebești o planetă de o stea!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || s.data.found >= 0 || this.mistakes > 0 || s.index > 0) return;
    const v = this.view(this.screenX(s.at));
    this.note(c, v.cx, v.cy + v.r + 30, 'Atinge lumina care nu clipește');
  }

  /**
   * The lights of the patch of sky: stars that twinkle (their size, their
   * brightness and their colour trembling, each at its own pace), the
   * planet steady and a little golden, and the plane, blinking as it goes.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpotBehind(c, spot, x) {
    const d = spot.data;
    const t = this.time;
    // only while the hiker looks (as she walks up, and a moment after)
    const show = spot.state === 'here' ? 1 : spot.state === 'done' ? Math.max(0, 1 - spot.t / 1.5) : Math.max(0, 1 - Math.abs(this.screenX(spot.at) - this.ctx.world.anchorX - this.ahead) / 500);
    if (show <= 0) return;
    const v = this.view(x);
    // the binoculars: two round views of a dark, clear sky (hiding the stars and rocks behind)
    const eyes = () => {
      c.beginPath();
      c.arc(v.cx - 0.55 * v.r, v.cy, v.r, 0, Math.PI * 2);
      c.moveTo(v.cx + 1.55 * v.r, v.cy);
      c.arc(v.cx + 0.55 * v.r, v.cy, v.r, 0, Math.PI * 2);
    };
    c.save();
    c.globalAlpha *= show;
    eyes();
    c.lineWidth = Math.max(10, v.r * 0.09);
    c.strokeStyle = '#151515';
    c.stroke();
    const g = c.createRadialGradient(v.cx, v.cy, v.r * 0.2, v.cx, v.cy, v.r * 1.6);
    g.addColorStop(0, '#16224a');
    g.addColorStop(1, '#070b1e');
    c.fillStyle = g;
    c.fill();
    c.clip();
    // a dust of faint, far stars, so it is a real sky
    c.fillStyle = 'rgba(255,255,255,0.35)';
    for (let k = 0; k < 40; k++) fillCircle(c, v.cx + (((k * 0.6180339) % 1) * 3.2 - 1.6) * v.r, v.cy + (((k * 0.7548776) % 1) * 2 - 1) * v.r, 1.1);
    const big = Math.max(1, v.r / 160);
    d.sky.lights.forEach((/** @type {{u: number, v: number, planet?: boolean}} */ l, /** @type {number} */ i) => {
      const q = this.lightAt(v, l);
      if (l.planet) {
        const glow = c.createRadialGradient(q.x, q.y, 1, q.x, q.y, 22 * big);
        glow.addColorStop(0, 'rgba(255,240,200,0.9)');
        glow.addColorStop(1, 'rgba(255,240,200,0)');
        c.fillStyle = glow;
        fillCircle(c, q.x, q.y, 22 * big);
        c.fillStyle = '#fff3d0';
        fillCircle(c, q.x, q.y, 6.5 * big);
        if (d.found >= 0) {
          c.strokeStyle = `rgba(255,207,63,${Math.max(0.3, 1 - d.found / 2)})`;
          c.lineWidth = 4;
          c.beginPath();
          c.arc(q.x, q.y, 26 + d.found * 6, 0, Math.PI * 2);
          c.stroke();
        }
        return;
      }
      // twinkling: fast, uneven flicker of size and brightness, a touch of colour
      const f = 0.5 + 0.5 * Math.sin(t * (13 + i * 3.7)) * Math.sin(t * (7.1 + i * 1.9) + i);
      const r = (2.5 + 4.5 * f) * big;
      const colour = Math.sin(t * (9 + i)) > 0.6 ? '#cfe0ff' : Math.sin(t * (11 + i)) > 0.7 ? '#ffd9d0' : '#ffffff';
      c.fillStyle = `rgba(255,255,255,${0.15 + 0.3 * f})`;
      fillCircle(c, q.x, q.y, r * 2.4);
      c.fillStyle = colour;
      fillCircle(c, q.x, q.y, r);
      // the sparkle's rays, when it flares
      if (f > 0.7) {
        c.strokeStyle = 'rgba(255,255,255,0.8)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(q.x - r * 3, q.y);
        c.lineTo(q.x + r * 3, q.y);
        c.moveTo(q.x, q.y - r * 3);
        c.lineTo(q.x, q.y + r * 3);
        c.stroke();
      }
      if (d.wrong === i && d.wrongT < 1.2) {
        c.strokeStyle = 'rgba(229,57,53,0.8)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(q.x, q.y, 22, 0, Math.PI * 2);
        c.stroke();
      }
    });
    if (d.sky.plane && spot.state !== 'done') {
      const pl = this.planeAt(v, t);
      const blink = (t * 1.3) % 1;
      c.fillStyle = 'rgba(255,255,255,0.7)';
      fillCircle(c, pl.x, pl.y, 3);
      if (blink < 0.15) {
        c.fillStyle = '#ff4a3a';
        fillCircle(c, pl.x - 8, pl.y, 5);
      } else if (blink > 0.5 && blink < 0.6) {
        c.fillStyle = '#ffffff';
        fillCircle(c, pl.x + 8, pl.y, 5);
      }
    }
    c.restore();
  }
}
