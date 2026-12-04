/**
 * @file Travel mission "Pălăria luată de vânt" (Cârja → Parângu Mare): on
 * the open crest the wind is strong. A gust lifts Bubu's hat and drops it
 * among the dwarf pines below the trail. Bubu waits; the child looks for
 * it: a touch on a dwarf pine parts its branches and shows what hides
 * there (a pine cone, a lizard, a stone… or the hat, whose red band peeks
 * out a little). Nothing hurries: the hat stays where it fell.
 *
 * With the hat back on her head, Bubu learns why it has a cord: the child
 * slides the cord's bead up under her chin (drag it, or touch it). Then a
 * second gust comes, and this time the hat stays on.
 *
 * A dwarf pine without the hat is a gentle mistake (the hat's band was to
 * be looked for), shown with what was found there.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { BUBU_SIZE, drawMountainHat } from '../hiker/bubu-hiker.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/** The dwarf pines below the trail: offsets from the spot, and what each hides. */
const PINES = [
  { dx: -40, finds: 'cone', name: 'Un con de pin' },
  { dx: 80, finds: 'lizard', name: 'O șopârlă de munte' },
  { dx: 200, finds: 'hat', name: '' },
  { dx: 320, finds: 'stone', name: 'O piatră' },
];
/** How far below the trail the dwarf pines grow. */
const BELOW = 70;
/** The hat's flight, in seconds. */
const FLY = 1.9;

export class WindyHatMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 260, closeUp: { left: -330, right: 400, top: -300, bottom: 170 } });
    this.icon = '👒';
    /** @type {'walk' | 'fly' | 'search' | 'back' | 'tie' | 'gust' | 'over'} */
    this.stage = 'walk';
    this.stageT = 0;
    /** @type {Set<number>} the dwarf pines looked into */
    this.opened = new Set();
    /** The cord's bead: 0 loose … 1 under the chin. */
    this.bead = 0;
    /** @type {number | null} where a drag of the bead started (y) */
    this.beadFrom = null;
    /** Where the hat flew from (screen), for the flight. */
    this.from = { x: 0, y: 0 };
    /** The dwarf pines and what hides under each: the hat is under a new one every time. */
    const finds = shuffled(PINES);
    this.pines = PINES.map((p, i) => ({ ...finds[i], dx: p.dx }));
  }

  /** The hiker. */
  get hiker() {
    return /** @type {import('../hiker/bubu-hiker.js').BubuHiker} */ (this.ctx.world.train);
  }

  /** Where the hat sits on Bubu's head (screen). */
  headAt() {
    const x = this.ctx.world.anchorX;
    return { x, y: this.groundY(x) - BUBU_SIZE / 2 - BUBU_SIZE * 0.3 };
  }

  /** A dwarf pine's place. @param {number} x the spot @param {number} i */
  pineAt(x, i) {
    const px = x + this.pines[i].dx;
    return { x: px, y: this.groundY(px) + BELOW };
  }

  /** @param {string} stage @private */
  go(stage) {
    this.stage = /** @type {any} */ (stage);
    this.stageT = 0;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.from = this.headAt();
    this.hiker.hat = false;
    this.hiker.react('sad');
    this.sound('gust');
    this.go('fly');
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    if (this.stage !== 'search') return false;
    const k = Math.max(1, this.ui * 0.8);
    for (let i = 0; i < PINES.length; i++) {
      const q = this.pineAt(x, i);
      if (Math.abs(p.x - q.x) > 70 * k || p.y < q.y - 110 * k || p.y > q.y + 30 * k) continue;
      if (this.opened.has(i)) return true;
      this.opened.add(i);
      this.sound('brush', q.x);
      if (this.pines[i].finds === 'hat') {
        this.from = { x: q.x, y: q.y - 50 };
        this.go('back');
      } else {
        this.mistakes += 1;
        this.ctx.hud.announce(this.pines[i].name, 'Pălăria nu e aici. Uită-te după banda ei roșie.', 'Printre jnepeni', 3.2);
      }
      return true;
    }
    return false;
  }

  /** The bead of the cord, while it is to be tied. @param {{x: number, y: number}} p */
  tapAny(p) {
    if (this.stage !== 'tie') return false;
    const h = this.headAt();
    const bead = this.beadAt(h);
    const r = 40 * Math.max(1, this.ui * 0.8);
    if (Math.hypot(p.x - bead.x, p.y - bead.y) > r && Math.hypot(p.x - h.x, p.y - (h.y + BUBU_SIZE * 0.45)) > BUBU_SIZE * 0.5) return false;
    this.beadFrom = p.y;
    return true;
  }

  /** @param {import('../../../shared/js/core/input.js').PointerInfo} p */
  pointerMove(p) {
    if (this.beadFrom === null) return;
    this.bead = Math.max(0, Math.min(1, (this.beadFrom - p.y) / 70));
  }

  pointerUp() {
    if (this.beadFrom === null) return;
    this.beadFrom = null;
    // a touch without a drag ties it too
    this.bead = 1;
    this.sound('tock');
    this.go('gust');
    this.ctx.hud.announce('Șnurul e strâns', 'Vine iar vântul… dar acum pălăria rămâne pe cap!', 'Pălăria', 3);
    setTimeout(() => this.sound('gust'), 400);
  }

  /**
   * The bead's place: hanging low under Bubu, or up under her chin (the
   * bottom of her round body; the cord never crosses her face).
   * @param {{x: number, y: number}} h
   */
  beadAt(h) {
    return { x: h.x, y: h.y + BUBU_SIZE * (1.02 - this.bead * 0.24) };
  }

  /** @param {number} dt */
  tick(dt) {
    this.stageT += dt;
    if (this.stage === 'fly' && this.stageT > FLY) {
      this.go('search');
      this.ctx.hud.instruct('Pălăria a zburat!', 'Vântul i-a luat pălăria lui Bubu și a dus-o printre jnepeni, pinii mici și deși de pe creastă. Atinge-i ca să te uiți sub crengi.');
    } else if (this.stage === 'back' && this.stageT > 0.8) {
      this.hiker.hat = true;
      this.hiker.react('joy');
      this.sound('collect');
      this.go('tie');
      this.ctx.hud.instruct('Șnurul pălăriei', 'Ca să nu mai zboare, trage mărgeaua roșie a șnurului în sus, sub bărbie.');
    } else if (this.stage === 'gust' && this.stageT > 2.2) {
      this.go('over');
      this.hiker.react('joy');
      const s = this.current;
      if (s) this.done(s);
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: 'Pălăria e la locul ei, legată cu șnurul!',
    };
  }

  /**
   * The dwarf pines, and what is under the opened ones.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpot(c, spot, x) {
    const sway = this.stage === 'fly' || this.stage === 'gust' ? Math.sin(this.time * 9) * 4 : Math.sin(this.time * 1.6) * 1.5;
    for (let i = 0; i < PINES.length; i++) {
      const q = this.pineAt(x, i);
      const finds = this.pines[i].finds;
      // (the hat's pine closes again once the hat is taken out of it)
      const open = this.opened.has(i) && !(finds === 'hat' && this.stage !== 'search');
      // what hides there (in front of the opened pine)
      drawDwarfPine(c, q.x, q.y, open, sway);
      if (open && finds !== 'hat') drawFind(c, finds, q.x, q.y - 10, this.time);
    }
    const hat = this.pines.findIndex(p => p.finds === 'hat');
    if (this.stage === 'search' && !this.opened.has(hat)) {
      // the crown and the red band of the hat peek out over the branches
      const q = this.pineAt(x, hat);
      c.save();
      c.beginPath();
      c.rect(q.x - 80, q.y - 200, 160, 128);
      c.clip();
      c.translate(q.x + 14 + sway, q.y - 34);
      c.rotate(0.3);
      drawMountainHat(c, 120);
      c.restore();
    }
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const h = this.headAt();
    if (this.stage === 'fly' || this.stage === 'back') {
      const s = this.current;
      if (!s) return;
      const pine = this.pineAt(this.screenX(s.at), this.pines.findIndex(p => p.finds === 'hat'));
      const u = Math.min(1, this.stageT / (this.stage === 'fly' ? FLY : 0.8));
      const a = this.from;
      const b = this.stage === 'fly' ? { x: pine.x + 34, y: pine.y - 30 } : h;
      const x = a.x + (b.x - a.x) * u;
      const y = a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * 180;
      c.save();
      c.translate(x, y + BUBU_SIZE * 0.3);
      c.rotate(this.stage === 'fly' ? u * Math.PI * 3 : 0);
      c.translate(0, -BUBU_SIZE * 0.3);
      drawMountainHat(c, BUBU_SIZE);
      c.restore();
    }
    if (this.stage === 'search') {
      const s = this.current;
      if (s) {
        const x = this.screenX(s.at) + 160;
        this.note(c, x, this.groundY(x) - 60, 'Unde e pălăria?');
      }
    }
    if (this.stage === 'tie' || this.stage === 'gust' || this.stage === 'over') this.drawCord(c, h);
  }

  /**
   * The hat's cord, from the brim down both cheeks to the bead.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {{x: number, y: number}} h  the hat on her head
   */
  drawCord(c, h) {
    const wobble = this.stage === 'gust' ? Math.sin(this.stageT * 20) * 3 * (1 - this.stageT / 2.2) : 0;
    const bead = this.beadAt(h);
    const s = BUBU_SIZE;
    // from the brim down round the sides of her body (outside her face) to the bead under her
    c.strokeStyle = '#6b3d1f';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(h.x - s * 0.4 + wobble, h.y + s * 0.02);
    c.bezierCurveTo(h.x - s * 0.58, h.y + s * 0.35, h.x - s * 0.5, bead.y - s * 0.04, bead.x, bead.y);
    c.bezierCurveTo(h.x + s * 0.5, bead.y - s * 0.04, h.x + s * 0.58, h.y + s * 0.35, h.x + s * 0.4 + wobble, h.y + s * 0.02);
    c.stroke();
    c.fillStyle = '#c0392b';
    fillCircle(c, bead.x, bead.y, 8);
    if (this.stage === 'tie') {
      c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(bead.x, bead.y, 20, 0, Math.PI * 2);
      c.stroke();
      // an arrow: up
      c.beginPath();
      c.moveTo(bead.x + 34, bead.y + 10);
      c.lineTo(bead.x + 34, bead.y - 40);
      c.moveTo(bead.x + 24, bead.y - 30);
      c.lineTo(bead.x + 34, bead.y - 40);
      c.lineTo(bead.x + 44, bead.y - 30);
      c.stroke();
    }
  }
}

/**
 * A dwarf pine (jneapăn): a low, dense mound of dark needles; opened, its
 * branches lean apart.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {boolean} open
 * @param {number} sway
 */
function drawDwarfPine(c, x, y, open, sway) {
  const part = open ? 30 : 0;
  for (const side of [-1, 1]) {
    const cx = x + side * (24 + part);
    c.fillStyle = '#2c5a2e';
    c.beginPath();
    c.ellipse(cx + sway, y - 40, 44, 42, side * (open ? 0.4 : 0), 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#3d7a3c';
    for (let j = 0; j < 5; j++) fillCircle(c, cx + sway + side * (j * 7 - 14), y - 62 + (j % 2) * 16, 14);
    c.strokeStyle = '#1f4522';
    c.lineWidth = 2;
    c.beginPath();
    for (let j = 0; j < 9; j++) {
      const nx = cx + sway - 30 + j * 7.5;
      const ny = y - 30 - (j % 3) * 18;
      c.moveTo(nx, ny);
      c.lineTo(nx + 6, ny - 10);
      c.moveTo(nx, ny);
      c.lineTo(nx - 6, ny - 10);
    }
    c.stroke();
  }
  if (!open) {
    c.fillStyle = '#2c5a2e';
    c.beginPath();
    c.ellipse(x + sway, y - 52, 30, 40, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/**
 * What was found under a dwarf pine.
 * @param {CanvasRenderingContext2D} c
 * @param {string} kind
 * @param {number} x
 * @param {number} y
 * @param {number} t
 */
function drawFind(c, kind, x, y, t) {
  if (kind === 'cone') {
    c.fillStyle = '#7a4a26';
    c.beginPath();
    c.ellipse(x, y - 14, 11, 18, 0.3, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#4e2e16';
    c.lineWidth = 2;
    for (let j = -2; j <= 2; j++) {
      c.beginPath();
      c.moveTo(x - 9, y - 14 + j * 6);
      c.lineTo(x + 9, y - 12 + j * 6);
      c.stroke();
    }
  } else if (kind === 'lizard') {
    const w = Math.sin(t * 6) * 4;
    c.strokeStyle = '#5b7f2a';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 30, y - 6 + w);
    c.quadraticCurveTo(x - 10, y - 14, x + 14, y - 8);
    c.stroke();
    c.fillStyle = '#5b7f2a';
    c.beginPath();
    c.ellipse(x + 20, y - 9, 9, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1b1b1b';
    fillCircle(c, x + 23, y - 11, 1.8);
  } else {
    c.fillStyle = '#7d848b';
    c.beginPath();
    c.ellipse(x, y - 12, 22, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
}
