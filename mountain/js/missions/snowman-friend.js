/**
 * @file The winter hike's secondary trail mission, "Omul de zăpadă al lui
 * Bubu": all along the way Bubu gathers what she needs for a snowman, to
 * build at the hut at the end of the day, and only things of nature,
 * nothing brought from home: three snowballs rolled from the soft snow by
 * the trail, two dark pebbles for the eyes, a spruce cone for the nose,
 * two fallen dwarf-pine twigs for the arms, small pebbles for the buttons.
 * The parts show up one at a time by the trail ahead, only while the hiker
 * walks with nothing else to touch (as Tomiță does on the autumn hike, see
 * squirrel-friend.js), and slide back as she walks on; a touch picks one
 * up, with one short thing about snow and winter on the mountain. After
 * the whole set, more snowballs and pebbles keep coming (for a bigger
 * snowman, and its friends).
 *
 * The finds are kept in localStorage under `storeKey` (the last stop builds
 * the snowman from them, see snowflake-mission.js); the count starts again
 * when the hike sets off from its first stop.
 *
 * The HikeDirector drives it (update, drawBehind, draw, pointerDown).
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { Particles, SPARKS } from '../../../shared/js/gfx/particles.js';
import { playSound } from '../../../shared/js/audio/effects.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { PACE } from '../world/trail-view.js';
import { TRAIL_Y } from '../world/trail.js';

/** Seconds of walking with nothing to do before a part shows up. */
const IDLE = 0.5;
/** Seconds between two parts (after one is gone). */
const GAP = 0.8;
/** Stage units a part stands from the right edge of the screen when it shows up. */
const FROM_EDGE = 150;
/** The nearest to the hiker a part may show up (stage units, to her right). */
const NEAREST = 320;

/**
 * The parts, in the order they are found, each with the short thing Bubu
 * says when she picks it up.
 */
export const SNOWMAN_PARTS = [
  { id: 'ball', label: 'un bulgăre mare', fact: 'Zăpada umedă, aproape de 0 °C, se lipește cel mai bine: din ea ies bulgării cei mai mari.' },
  { id: 'ball', label: 'încă un bulgăre', fact: 'Zăpada proaspătă are mult aer între fulgi: ține de cald șoarecilor care trăiesc sub ea.' },
  { id: 'ball', label: 'bulgărele pentru cap', fact: 'Când calci, zăpada scârțâie dacă e foarte frig: fulgii înghețați se rup sub talpă.' },
  { id: 'pebble', label: 'o pietricică pentru un ochi', fact: 'Pietrele platoului sunt conglomerat: pietricele vechi, lipite între ele de mii de ani.' },
  { id: 'pebble', label: 'pietricica pentru celălalt ochi', fact: 'Iarna, pe platou trăiesc capre negre: coboară după hrană pe pantele unde vântul a spulberat zăpada.' },
  { id: 'cone', label: 'un con de molid, pentru nas', fact: 'Conurile de molid cad întregi. Pe cele de brad nu le găsești pe jos: se desfac sus, în copac.' },
  { id: 'twig', label: 'o crenguță căzută, pentru o mână', fact: 'Luăm doar crenguțe căzute: jneapănul crește foarte încet, iar sub zăpadă e viu.' },
  { id: 'twig', label: 'încă o crenguță', fact: 'Sub zăpadă, iarba și jneapănul stau la adăpost: zăpada e o pătură care oprește gerul.' },
  { id: 'buttons', label: 'pietricele pentru nasturi', fact: 'Fiecare fulg de nea are șase brațe, dar nu găsești doi fulgi la fel.' },
];
/** After the whole set: more of these, with these facts, in turn. */
const EXTRAS = [
  { id: 'ball', label: 'un bulgăre pentru un prieten de zăpadă', fact: 'Un metru de zăpadă proaspătă se tasează în câteva zile cât jumătate.' },
  { id: 'pebble', label: 'o pietricică', fact: 'Ochelarii de soare apără ochii: zăpada întoarce aproape toată lumina soarelui.' },
  { id: 'cone', label: 'un con', fact: 'Gaița și alunarul ascund semințe toamna și le găsesc iarna, chiar sub zăpadă.' },
];
/** A part is told about on the first finds, then every third. */
const tells = (/** @type {number} */ n) => n <= SNOWMAN_PARTS.length || n % 3 === 0;
/** The part found n-th (0-based). @param {number} n */
const partAt = n => (n < SNOWMAN_PARTS.length ? SNOWMAN_PARTS[n] : EXTRAS[(n - SNOWMAN_PARTS.length) % EXTRAS.length]);

/**
 * @typedef {object} Find
 * @property {number} at       journey position
 * @property {number} n        the part's place in the order of finds
 * @property {'here' | 'found' | 'gone'} state
 * @property {number} t        seconds since its state changed
 */

export class SnowmanFriend {
  /**
   * @param {any} ctx   the director's context (stage, journey, world, hud, audio)
   * @param {{storeKey: string}} o
   */
  constructor(ctx, o) {
    this.ctx = ctx;
    this.storeKey = o.storeKey;
    /** @type {Find | null} */
    this.find = null;
    this.idleT = 0;
    this.gapT = GAP;
    this.time = 0;
    this.particles = new Particles();
    /** @type {string[]} the ids of the parts found, this hike */
    this.found = this.load();
    this.idle = false;
    this.wasAtStart = false;
  }

  /** @private */
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(this.storeKey) || '[]');
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }

  /** @private */
  save() {
    try {
      localStorage.setItem(this.storeKey, JSON.stringify(this.found));
    } catch {
      // (private browsing: the finds live only in this visit)
    }
  }

  /** @private @param {number} at */
  screenX(at) {
    return (at - this.ctx.journey.distance) * PACE + this.ctx.world.anchorX;
  }

  /** @private @param {number} x */
  groundY(x) {
    const w = this.ctx.world;
    return TRAIL_Y + w.groundAt(x - w.anchorX) - w.cameraY;
  }

  reset() {
    this.find = null;
    this.idleT = 0;
  }

  /**
   * @param {number} dt
   * @param {{idle: boolean, roomTo: number}} o  see SquirrelFriend#update
   */
  update(dt, o) {
    this.time += dt;
    this.idle = o.idle;
    this.particles.update(dt);
    const j = this.ctx.journey;
    if (j.state !== 'running' && j.station?.index === 0) this.wasAtStart = true;
    if (j.state === 'running' && this.wasAtStart) {
      this.wasAtStart = false;
      this.found = [];
      this.save();
    }
    const f = this.find;
    if (f) {
      f.t += dt;
      const x = this.screenX(f.at);
      // (when the hiker stops for something else, the part is left for later)
      if (f.state === 'here' && !o.idle && f.t > 0.3) {
        f.state = 'gone';
        f.t = 0;
      }
      if ((f.state !== 'here' && f.t > 1.2) || x < this.ctx.stage.viewLeft - 200) {
        this.find = null;
        this.gapT = 0;
      }
      return;
    }
    this.gapT += dt;
    this.idleT = o.idle ? this.idleT + dt : 0;
    if (this.idleT < IDLE || this.gapT < GAP) return;
    const stage = this.ctx.stage;
    const ax = this.ctx.world.anchorX;
    const x = Math.min(stage.viewRight - FROM_EDGE, o.roomTo - 480);
    if (x < ax + NEAREST) return;
    this.find = { at: j.distance + (x - ax) / PACE, n: this.found.length, state: 'here', t: 0 };
  }

  /**
   * @param {{x: number, y: number}} p   in the missions' units (unzoomed)
   * @returns {boolean} true if it picked up the part
   */
  pointerDown(p) {
    const f = this.find;
    if (!f || f.state !== 'here') return false;
    const x = this.screenX(f.at);
    const y = this.groundY(x) - 20;
    const m = 30 * this.ctx.stage.zoomedUi;
    if (Math.abs(p.x - x) > 80 + m || p.y < y - 120 - m || p.y > y + 30 + m) return false;
    f.state = 'found';
    f.t = 0;
    const part = partAt(f.n);
    this.found.push(part.id);
    this.save();
    this.particles.burst(x, y - 30, SPARKS, 14, 180);
    playSound(this.ctx.audio, part.id === 'ball' ? 'snowPlop' : 'collect');
    const n = this.found.length;
    if (tells(n)) this.ctx.hud.announce(`Bubu a găsit ${part.label}!`, part.fact, 'Omul de zăpadă', 3.4);
    return true;
  }

  /** @param {CanvasRenderingContext2D} c */
  drawBehind(c) {
    const f = this.find;
    if (!f) return;
    const x = this.screenX(f.at);
    const g = this.groundY(x) - 20;
    const id = partAt(f.n).id;
    // it rises out of the snow when it shows up, and flies off to Bubu's pack when picked up
    const out = Math.min(1, f.t * 3);
    const away = f.state !== 'here' ? Math.min(1, f.t / 0.9) : 0;
    c.save();
    c.globalAlpha *= f.state === 'gone' ? 1 - away : 1;
    const lift = f.state === 'found' ? -Math.sin(away * Math.PI) * 60 - away * 40 : 0;
    const drift = f.state === 'found' ? -away * (x - this.ctx.world.anchorX) : 0;
    c.translate(x + drift, g + lift + (1 - out) * 12);
    if (f.state === 'found') c.scale(1 - away * 0.6, 1 - away * 0.6);
    // a soft glow on the snow under it, so it is seen
    c.fillStyle = `rgba(255,236,170,${0.35 + 0.15 * Math.sin(this.time * 4)})`;
    c.beginPath();
    c.ellipse(0, 4, 64, 14, 0, 0, Math.PI * 2);
    c.fill();
    drawSnowmanPart(c, id);
    c.restore();
  }

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {
    this.particles.draw(c);
    const f = this.find;
    if (!f) return;
    const x = this.screenX(f.at);
    const y = this.groundY(x) - 20;
    const ui = this.ctx.stage.zoomedUi;
    if (f.state === 'here' && this.found.length < 2 && this.idle) {
      drawHintPill(c, this.ctx.stage, x, y - 130 + Math.sin(this.time * 4) * 4, 'Atinge, pentru omul de zăpadă!');
    }
    if (f.state === 'found') {
      // how many parts so far, floating up
      const a = Math.max(0, 1 - f.t / 1.2);
      const fy = y - 120 - f.t * 40;
      const done = Math.min(this.found.length, SNOWMAN_PARTS.length);
      const text = this.found.length <= SNOWMAN_PARTS.length ? `${done} / ${SNOWMAN_PARTS.length}` : `${this.found.length}`;
      c.save();
      c.globalAlpha *= a;
      c.font = `800 ${24 * ui}px "Baloo 2", system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const w = c.measureText(text).width + 52 * ui;
      fillRoundRect(c, x - w / 2, fy - 20 * ui, w, 40 * ui, 18 * ui, 'rgba(255,250,235,0.95)');
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#9fb3cc';
      c.lineWidth = 2 * ui;
      c.beginPath();
      c.arc(x - w / 2 + 20 * ui, fy + 4 * ui, 8 * ui, 0, Math.PI * 2);
      c.moveTo(x - w / 2 + 25 * ui, fy - 8 * ui);
      c.arc(x - w / 2 + 20 * ui, fy - 8 * ui, 5 * ui, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#2f4a5a';
      c.fillText(text, x + 10 * ui, fy + 2 * ui);
      c.restore();
    }
  }
}

/**
 * One part of the snowman lying on the snow, its middle bottom at (0, 0).
 * @param {CanvasRenderingContext2D} c
 * @param {string} id
 * @param {number} [k=1]  size
 */
export function drawSnowmanPart(c, id, k = 1) {
  c.save();
  c.scale(k, k);
  if (id === 'ball') {
    // a rolled snowball and the track it left behind
    fillRoundRect(c, -90, -6, 70, 10, 5, 'rgba(160,185,215,0.45)');
    c.fillStyle = '#ffffff';
    fillCircle(c, 0, -30, 32);
    c.fillStyle = '#d3deee';
    c.beginPath();
    c.arc(0, -30, 32, 0.2 * Math.PI, 0.9 * Math.PI);
    c.arc(0, -36, 26, 0.9 * Math.PI, 0.2 * Math.PI, true);
    c.fill();
    c.strokeStyle = '#b9c8dc';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, -30, 32, 0, Math.PI * 2);
    c.stroke();
  } else if (id === 'pebble' || id === 'buttons') {
    const n = id === 'buttons' ? 3 : 1;
    for (let i = 0; i < n; i++) {
      c.fillStyle = '#3b3f45';
      c.beginPath();
      c.ellipse((i - (n - 1) / 2) * 26, -10, 12, 9, 0.2 * i, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.beginPath();
      c.ellipse((i - (n - 1) / 2) * 26 - 4, -14, 4, 2.5, 0, 0, Math.PI * 2);
      c.fill();
    }
  } else if (id === 'cone') {
    c.fillStyle = '#8a5a2c';
    c.beginPath();
    c.ellipse(0, -14, 26, 12, -0.15, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#5e3c1c';
    c.lineWidth = 2;
    c.beginPath();
    for (let i = -2; i <= 2; i++) {
      c.moveTo(i * 9 - 4, -24);
      c.lineTo(i * 9 + 4, -4);
    }
    c.stroke();
  } else if (id === 'twig') {
    c.strokeStyle = '#6b4a2a';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-44, -6);
    c.lineTo(40, -16);
    c.moveTo(10, -12);
    c.lineTo(26, -30);
    c.moveTo(-14, -9);
    c.lineTo(-24, -26);
    c.stroke();
    c.fillStyle = '#2f5a45';
    for (const [x, y] of [[40, -16], [26, -30], [-24, -26]]) {
      c.beginPath();
      c.ellipse(x, y, 8, 4, 0.4, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}

/**
 * The snowman built from the parts found: the snowballs stacked (two at
 * least, three if found), then the eyes, the nose, the arms and the
 * buttons that were found. Its feet at (x, y), `h` tall when whole.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} h
 * @param {string[]} found  the ids of the parts found
 * @param {number} [built=Infinity]  how many of its parts are in place yet (for building it up)
 */
export function drawSnowman(c, x, y, h, found, built = Infinity) {
  const have = (/** @type {string} */ id) => found.filter(f => f === id).length;
  const balls = Math.max(2, Math.min(3, have('ball')));
  const radii = balls === 3 ? [0.22, 0.16, 0.12] : [0.24, 0.17];
  let cy = y;
  /** @type {Array<{x: number, y: number, r: number}>} */
  const spheres = [];
  for (const k of radii) {
    const r = k * h;
    cy -= r * 0.92;
    spheres.push({ x, y: cy, r });
    cy -= r * 0.92;
  }
  let step = 0;
  const show = () => step++ < built;
  c.fillStyle = 'rgba(120,140,170,0.3)';
  c.beginPath();
  c.ellipse(x + 10, y, radii[0] * h * 1.2, 12, 0, 0, Math.PI * 2);
  c.fill();
  for (const s of spheres) {
    if (!show()) return;
    c.fillStyle = '#ffffff';
    fillCircle(c, s.x, s.y, s.r);
    c.fillStyle = '#dbe5f1';
    c.beginPath();
    c.arc(s.x, s.y, s.r, 0.15 * Math.PI, 0.85 * Math.PI);
    c.arc(s.x - s.r * 0.1, s.y - s.r * 0.18, s.r * 0.86, 0.85 * Math.PI, 0.15 * Math.PI, true);
    c.fill();
  }
  const head = spheres[spheres.length - 1];
  const body = spheres[spheres.length - 2];
  const eyes = Math.min(2, have('pebble'));
  for (let i = 0; i < eyes; i++) {
    if (!show()) return;
    c.fillStyle = '#2b2f35';
    fillCircle(c, head.x + (i ? 1 : -1) * head.r * 0.36, head.y - head.r * 0.18, head.r * 0.16);
  }
  if (have('cone')) {
    if (!show()) return;
    c.fillStyle = '#8a5a2c';
    c.beginPath();
    c.moveTo(head.x, head.y + head.r * 0.02);
    c.lineTo(head.x - head.r * 0.75, head.y + head.r * 0.18);
    c.lineTo(head.x, head.y + head.r * 0.3);
    c.closePath();
    c.fill();
  }
  const arms = Math.min(2, have('twig'));
  for (let i = 0; i < arms; i++) {
    if (!show()) return;
    const side = i ? 1 : -1;
    c.strokeStyle = '#6b4a2a';
    c.lineWidth = Math.max(3, body.r * 0.08);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(body.x + side * body.r * 0.85, body.y - body.r * 0.2);
    c.lineTo(body.x + side * body.r * 2, body.y - body.r * 0.9);
    c.moveTo(body.x + side * body.r * 1.6, body.y - body.r * 0.66);
    c.lineTo(body.x + side * body.r * 1.8, body.y - body.r * 1.15);
    c.stroke();
  }
  if (have('buttons')) {
    if (!show()) return;
    c.fillStyle = '#3b3f45';
    for (let i = 0; i < 3; i++) fillCircle(c, body.x, body.y - body.r * 0.5 + i * body.r * 0.45, body.r * 0.09);
  }
}
