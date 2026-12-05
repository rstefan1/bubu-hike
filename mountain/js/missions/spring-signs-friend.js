/**
 * @file The spring hike's secondary trail mission, "Semnele primăverii":
 * all along the way the mountain shows that it is waking up, and Bubu
 * notes every sign of it on the spring page of her hiker's book. Each sign
 * is a different one (a brimstone butterfly, snowdrops by the snow, beech
 * buds opening, a fern uncurling, a bee, an icicle dripping, frog spawn in
 * a puddle…), so it never becomes "the same flower again".
 *
 * The signs show up one at a time by the trail ahead, only while the
 * hiker walks with nothing else to touch (as the snowman's parts do on the
 * winter hike, see snowman-friend.js), and slide back as she walks on; a
 * touch notes one, with its name and one short thing about it. A missed
 * one simply goes by. After the whole set, the commonest signs keep
 * coming, now and then.
 *
 * What was noted is kept in localStorage under `storeKey` (the summit's
 * mission shows the spring page, see mountain-shadow-mission.js); the
 * count starts again when the hike sets off from its first stop.
 *
 * The HikeDirector drives it (update, drawBehind, draw, pointerDown).
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { Particles, SPARKS } from '../../../shared/js/gfx/particles.js';
import { playSound } from '../../../shared/js/audio/effects.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { PACE } from '../world/trail-view.js';
import { TRAIL_Y } from '../world/trail.js';

/** Seconds of walking with nothing to do before a sign shows up. */
const IDLE = 0.5;
/** Seconds between two signs (after one is gone). */
const GAP = 0.8;
/** Stage units a sign stands from the right edge of the screen when it shows up. */
const FROM_EDGE = 150;
/** The nearest to the hiker a sign may show up (stage units, to her right). */
const NEAREST = 320;

/**
 * The signs of spring, in the order they are found (lower down first,
 * near the snow higher up), each with its name and the short thing Bubu
 * says when she notes it.
 */
export const SPRING_SIGNS = [
  { id: 'brimstone', name: 'Fluturele lămâiță', fact: 'Lămâița e primul fluture al primăverii: iernează ca fluture, ascunsă între frunze, și zboară la primele zile calde.' },
  { id: 'squill', name: 'Viorelele', fact: 'Viorelele înfloresc în pădurea de fag înainte să iasă frunzele, cât încă ajunge lumina până jos.' },
  { id: 'beech-buds', name: 'Mugurii de fag', fact: 'Mugurii de fag sunt lungi și ascuțiți. În mai se desfac, și frunzele noi sunt moi și pufoase pe margini.' },
  { id: 'fern', name: 'Feriga care se desface', fact: 'Frunza nouă de ferigă iese strânsă ca un melc și se desface încet, zi de zi.' },
  { id: 'bee', name: 'O albină', fact: 'Albinele ies din stup când sunt peste 10 grade. Florile de primăvară le dau primul polen și primul nectar.' },
  { id: 'catkins', name: 'Mâțișorii de salcie', fact: 'Mâțișorii sunt florile salciei, pufoase ca o lăbuță de pisică. Sunt printre primele flori pentru albine.' },
  { id: 'snowdrops', name: 'Ghioceii', fact: 'Ghioceii pot străpunge zăpada subțire. Nu-i rupem: lăsăm florile muntelui pentru albine și pentru cei care vin după noi.' },
  { id: 'melting', name: 'Zăpada care se topește', fact: 'Zăpada topită umple pârâurile: primăvara apa e mare, rece și repede.' },
  { id: 'crocus', name: 'Brândușele', fact: 'Brândușele de primăvară înfloresc imediat ce se topește zăpada. Pe pajiștile de munte sunt uneori mii, mov și albe.' },
  { id: 'icicle', name: 'Țurțurele care picură', fact: 'Sus pe munte, ziua țurțurii picură, iar noaptea apa îngheață din nou: primăvara vine aici mai târziu decât în sat.' },
  { id: 'frogspawn', name: 'Ponta de broască', fact: 'Broasca roșie de munte își lasă ouăle în bălți, primăvara devreme. Din fiecare ou iese un mormoloc.' },
  { id: 'globeflower', name: 'Bulbucii de munte', fact: 'Bulbucii de munte au florile galbene și rotunde ca niște mingi. Cresc pe pajiștile umede de sus.' },
];
/** After the whole set: more of these, in turn. */
const EXTRAS = ['crocus', 'brimstone', 'snowdrops', 'bee'];
/** The sign found n-th (0-based). @param {number} n */
export const signAt = n => (n < SPRING_SIGNS.length
  ? SPRING_SIGNS[n]
  : /** @type {typeof SPRING_SIGNS[0]} */ (SPRING_SIGNS.find(s => s.id === EXTRAS[(n - SPRING_SIGNS.length) % EXTRAS.length])));
/** The name and fact of a sign by its id. @param {string} id */
export const signById = id => SPRING_SIGNS.find(s => s.id === id);

/**
 * @typedef {object} Find
 * @property {number} at       journey position
 * @property {number} n        the sign's place in the order of finds
 * @property {'here' | 'found' | 'gone'} state
 * @property {number} t        seconds since its state changed
 */

export class SpringSignsFriend {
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
    /** @type {string[]} the ids of the signs noted, this hike */
    this.found = loadSigns(this.storeKey);
    this.idle = false;
    this.wasAtStart = false;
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
      // (when the hiker stops for something else, the sign is left behind)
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
   * @returns {boolean} true if it noted the sign
   */
  pointerDown(p) {
    const f = this.find;
    if (!f || f.state !== 'here') return false;
    const x = this.screenX(f.at);
    const y = this.groundY(x) - 20;
    const m = 30 * this.ctx.stage.zoomedUi;
    if (Math.abs(p.x - x) > 80 + m || p.y < y - 130 - m || p.y > y + 30 + m) return false;
    f.state = 'found';
    f.t = 0;
    const sign = signAt(f.n);
    this.found.push(sign.id);
    this.save();
    this.particles.burst(x, y - 30, SPARKS, 14, 180);
    playSound(this.ctx.audio, 'collect');
    const n = this.found.length;
    if (n <= SPRING_SIGNS.length) this.ctx.hud.announce(sign.name, sign.fact, 'Semnele primăverii', 3.4);
    else if (n % 3 === 0) this.ctx.hud.announce(`Încă un semn: ${sign.name.toLowerCase()}`, 'Pagina de primăvară se umple!', 'Semnele primăverii', 2.5);
    return true;
  }

  /** @param {CanvasRenderingContext2D} c */
  drawBehind(c) {
    const f = this.find;
    if (!f) return;
    const x = this.screenX(f.at);
    const g = this.groundY(x) - 20;
    const id = signAt(f.n).id;
    // it grows out of the ground when it shows up, and flies to Bubu's book when noted
    const out = Math.min(1, f.t * 3);
    const away = f.state !== 'here' ? Math.min(1, f.t / 0.9) : 0;
    c.save();
    c.globalAlpha *= f.state === 'gone' ? 1 - away : 1;
    const lift = f.state === 'found' ? -Math.sin(away * Math.PI) * 60 - away * 40 : 0;
    const drift = f.state === 'found' ? -away * (x - this.ctx.world.anchorX) : 0;
    c.translate(x + drift, g + lift + (1 - out) * 12);
    if (f.state === 'found') c.scale(1 - away * 0.6, 1 - away * 0.6);
    // a soft glow on the ground under it, so it is seen
    c.fillStyle = `rgba(255,236,170,${0.4 + 0.15 * Math.sin(this.time * 4)})`;
    c.beginPath();
    c.ellipse(0, 4, 64, 14, 0, 0, Math.PI * 2);
    c.fill();
    drawSpringSign(c, id, this.time);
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
      drawHintPill(c, this.ctx.stage, x, y - 140 + Math.sin(this.time * 4) * 4, 'Un semn al primăverii: atinge-l!');
    }
    if (f.state === 'found') {
      // how many signs so far, floating up
      const a = Math.max(0, 1 - f.t / 1.2);
      const fy = y - 130 - f.t * 40;
      const total = SPRING_SIGNS.length;
      const text = this.found.length <= total ? `${this.found.length} / ${total}` : `${this.found.length}`;
      c.save();
      c.globalAlpha *= a;
      c.font = `800 ${24 * ui}px "Baloo 2", system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const w = c.measureText(text).width + 52 * ui;
      fillRoundRect(c, x - w / 2, fy - 20 * ui, w, 40 * ui, 18 * ui, 'rgba(255,250,235,0.95)');
      // a small crocus beside the count
      c.save();
      c.translate(x - w / 2 + 20 * ui, fy + 12 * ui);
      c.scale(ui * 0.5, ui * 0.5);
      drawSpringSign(c, 'crocus', 0);
      c.restore();
      c.fillStyle = '#3d5a2a';
      c.fillText(text, x + 10 * ui, fy + 2 * ui);
      c.restore();
    }
  }
}

/**
 * The signs noted on this hike, as kept in localStorage.
 * @param {string} key
 * @returns {string[]}
 */
export function loadSigns(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/**
 * A stem with leaves, for the flowers.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} h
 * @param {number} [bend=0]
 */
function stem(c, x, h, bend = 0) {
  c.strokeStyle = '#4f9a3a';
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, 0);
  c.quadraticCurveTo(x + bend * 0.3, -h * 0.6, x + bend, -h);
  c.stroke();
}

/**
 * One sign of spring by the trail, its middle bottom at (0, 0), in stage
 * units at about its true size next to Bubu (150 tall), a little bigger
 * for the smallest ones so they can be seen and touched.
 * @param {CanvasRenderingContext2D} c
 * @param {string} id
 * @param {number} t  seconds (wings flap, a drop falls)
 */
export function drawSpringSign(c, id, t) {
  c.save();
  if (id === 'brimstone' || id === 'bee') {
    // on a flower: a dandelion for the butterfly, a crocus for the bee
    stem(c, 0, 46, 4);
    if (id === 'brimstone') {
      c.fillStyle = '#f5c51c';
      fillCircle(c, 4, -48, 9);
      const flap = 0.55 + 0.45 * Math.abs(Math.sin(t * 6));
      c.translate(4, -64);
      c.fillStyle = '#e9e64a';
      c.strokeStyle = '#a8a12a';
      c.lineWidth = 1.5;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(side * 30 * flap, -26, side * 26 * flap, 2);
        c.quadraticCurveTo(side * 24 * flap, 18, 0, 6);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#e07a1a';
        fillCircle(c, side * 14 * flap, -4, 2.5);
        c.fillStyle = '#e9e64a';
      }
      c.fillStyle = '#5a4a2a';
      c.fillRect(-2, -10, 4, 18);
    } else {
      drawCrocusHead(c, 4, -46, 1, '#9a6ad6');
      const hover = Math.sin(t * 9) * 2;
      c.translate(26, -70 + hover);
      c.fillStyle = 'rgba(255,255,255,0.7)';
      c.beginPath();
      c.ellipse(-4, -9, 7, 4, -0.5, 0, Math.PI * 2);
      c.ellipse(4, -9, 7, 4, 0.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e8a91f';
      c.beginPath();
      c.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#3a2a18';
      c.fillRect(-4, -6, 3, 12);
      c.fillRect(3, -6, 3, 12);
    }
  } else if (id === 'squill') {
    for (const [dx, h] of [[-14, 40], [0, 50], [14, 36]]) {
      stem(c, dx, h, dx * 0.2);
      for (let k = 0; k < 3; k++) {
        c.fillStyle = '#4a6fd8';
        const fx = dx + dx * 0.2 + (k - 1) * 6;
        const fy = -h + k * 8;
        c.beginPath();
        for (let p = 0; p < 6; p++) {
          const a = (p * Math.PI) / 3;
          c.moveTo(fx, fy);
          c.ellipse(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 4, 2, a, 0, Math.PI * 2);
        }
        c.fill();
      }
    }
  } else if (id === 'beech-buds') {
    // a low beech twig, its long buds opening into soft new leaves
    c.strokeStyle = '#6f5a46';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-50, 0);
    c.quadraticCurveTo(-20, -40, 40, -70);
    c.stroke();
    for (const [x, y, open] of [[-30, -24, 0], [-4, -46, 1], [22, -60, 1], [40, -70, 0]]) {
      if (open) {
        c.fillStyle = '#a6dc6c';
        c.strokeStyle = '#5e9a36';
        c.lineWidth = 1.5;
        c.beginPath();
        c.ellipse(x - 6, y - 14, 7, 15, -0.5, 0, Math.PI * 2);
        c.ellipse(x + 8, y - 12, 7, 14, 0.5, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      c.fillStyle = '#9a6b3e';
      c.beginPath();
      c.ellipse(x, y - 6, 3, 10, 0.3, 0, Math.PI * 2);
      c.fill();
    }
  } else if (id === 'fern') {
    // a fiddlehead uncurling beside an open frond
    c.strokeStyle = '#5aa33f';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-10, 0);
    c.quadraticCurveTo(-14, -40, -2, -62);
    c.arc(8, -62, 10, Math.PI, Math.PI * 2.6);
    c.stroke();
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(14, 0);
    c.quadraticCurveTo(26, -40, 54, -56);
    for (let k = 1; k < 6; k++) {
      const u = k / 6;
      const px = 14 + u * 40;
      const py = -u * 56 + u * u * 6;
      c.moveTo(px, py);
      c.lineTo(px - 8, py - 12);
      c.moveTo(px, py);
      c.lineTo(px + 10, py + 2);
    }
    c.stroke();
  } else if (id === 'catkins') {
    c.strokeStyle = '#7a5a3e';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-20, 0);
    c.lineTo(10, -90);
    c.moveTo(-2, -50);
    c.lineTo(28, -70);
    c.stroke();
    for (const [x, y] of [[-12, -32], [4, -70], [10, -96], [24, -74], [-6, -52]]) {
      c.fillStyle = '#eee6d2';
      c.beginPath();
      c.ellipse(x + 6, y, 7, 11, 0.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(240,210,60,0.8)';
      fillCircle(c, x + 6, y - 3, 3);
    }
  } else if (id === 'snowdrops') {
    // by a last bit of snow
    c.fillStyle = '#eef3f8';
    c.beginPath();
    c.ellipse(-24, -2, 40, 10, 0, Math.PI, 0);
    c.fill();
    for (const [dx, h] of [[-6, 48], [10, 42], [24, 50]]) {
      c.strokeStyle = '#4f9a3a';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(dx, 0);
      c.quadraticCurveTo(dx, -h, dx + 8, -h + 4);
      c.stroke();
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#c8d4c0';
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(dx + 9, -h + 14, 5, 10, 0.15, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#7ccf5a';
      c.fillRect(dx + 7, -h + 22, 4, 2);
    }
  } else if (id === 'melting') {
    // a patch of old snow with water running from it in a thin rill
    c.fillStyle = '#eef3f8';
    c.beginPath();
    c.moveTo(-60, 0);
    c.quadraticCurveTo(-40, -26, 0, -22);
    c.quadraticCurveTo(40, -30, 60, 0);
    c.closePath();
    c.fill();
    c.fillStyle = '#d4dde8';
    c.beginPath();
    c.moveTo(0, -4);
    c.quadraticCurveTo(40, -26, 60, 0);
    c.closePath();
    c.fill();
    c.strokeStyle = '#7fb4d6';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(56, 0);
    c.quadraticCurveTo(70, 6, 90, 4);
    c.stroke();
    const d = (t * 1.5) % 1;
    c.fillStyle = '#9fd0ee';
    fillCircle(c, 60 + d * 30, 2 + Math.sin(d * 6) * 2, 3);
  } else if (id === 'crocus') {
    for (const [dx, h, col] of [[-14, 30, '#9a6ad6'], [2, 38, '#b98ae6'], [16, 28, '#ffffff']]) {
      stem(c, dx, h, 0);
      drawCrocusHead(c, dx, -h, 1, col);
    }
  } else if (id === 'icicle') {
    // icicles under a rock ledge, dripping
    c.fillStyle = '#9b948a';
    c.beginPath();
    c.moveTo(-60, 0);
    c.lineTo(-56, -80);
    c.lineTo(50, -96);
    c.lineTo(60, -76);
    c.lineTo(20, -70);
    c.lineTo(10, 0);
    c.closePath();
    c.fill();
    c.fillStyle = '#e6f3fb';
    c.strokeStyle = '#a9cbe0';
    c.lineWidth = 1.5;
    for (const [x, len] of [[24, 26], [34, 38], [46, 22]]) {
      c.beginPath();
      c.moveTo(x - 5, -76 + (x - 20) * -0.15);
      c.lineTo(x + 5, -76 + (x - 20) * -0.15);
      c.lineTo(x, -76 + len);
      c.closePath();
      c.fill();
      c.stroke();
    }
    const d = (t * 1.2) % 1;
    c.fillStyle = '#9fd0ee';
    fillCircle(c, 34, -38 + d * 36, 3.5);
  } else if (id === 'frogspawn') {
    // a puddle with a clump of eggs, black dots in clear jelly
    c.fillStyle = '#6d9ea0';
    c.beginPath();
    c.ellipse(0, -4, 62, 14, 0, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 16; i++) {
      const ex = -24 + (i % 6) * 9 + (i > 5 ? 4 : 0);
      const ey = -8 - Math.floor(i / 6) * 7;
      c.fillStyle = 'rgba(230,240,235,0.85)';
      fillCircle(c, ex, ey, 5);
      c.fillStyle = '#1e2420';
      fillCircle(c, ex, ey, 2);
    }
  } else if (id === 'globeflower') {
    for (const [dx, h] of [[-12, 52], [10, 44]]) {
      stem(c, dx, h, 0);
      c.fillStyle = '#f4cf2a';
      fillCircle(c, dx, -h - 8, 12);
      c.fillStyle = '#ffe577';
      fillCircle(c, dx - 4, -h - 12, 4.5);
      c.strokeStyle = 'rgba(190,150,20,0.6)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(dx, -h - 20);
      c.lineTo(dx, -h + 4);
      c.stroke();
    }
  }
  c.restore();
}

/**
 * A crocus flower: an upright cup of six petals.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  where it sits on its stem
 * @param {number} k  size
 * @param {string} colour
 */
function drawCrocusHead(c, x, y, k, colour) {
  c.fillStyle = colour;
  c.strokeStyle = colour === '#ffffff' ? '#c8c0d8' : 'rgba(70,40,110,0.5)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(x - 9 * k, y - 18 * k);
  c.quadraticCurveTo(x - 10 * k, y + 2 * k, x, y + 2 * k);
  c.quadraticCurveTo(x + 10 * k, y + 2 * k, x + 9 * k, y - 18 * k);
  c.lineTo(x + 3 * k, y - 11 * k);
  c.lineTo(x, y - 21 * k);
  c.lineTo(x - 3 * k, y - 11 * k);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#f2a51c';
  fillCircle(c, x, y - 9 * k, 2 * k);
}

/**
 * The spring page of the hiker's book: a sheet with a square for every
 * sign of spring, the ones noted drawn in it with their name, the others
 * left as a faint outline.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x   left
 * @param {number} y   top
 * @param {number} w
 * @param {number} h
 * @param {string[]} found  ids noted
 * @param {number} t
 * @param {number} [shown=Infinity]  how many squares are filled in so far (for filling it up)
 */
export function drawSpringPage(c, x, y, w, h, found, t, shown = Infinity) {
  fillRoundRect(c, x + 6, y + 8, w, h, 14, 'rgba(60,50,30,0.25)');
  fillRoundRect(c, x, y, w, h, 14, '#fbf6e6');
  c.strokeStyle = '#d9cfae';
  c.lineWidth = 2;
  c.strokeRect(x + 10, y + 10, w - 20, h - 20);
  c.fillStyle = '#3d5a2a';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `800 ${h * 0.07}px "Baloo 2", system-ui, sans-serif`;
  c.fillText('Semnele primăverii', x + w / 2, y + h * 0.08);
  const cols = 4;
  const rows = 3;
  const cw = (w - 40) / cols;
  const ch = (h * 0.84) / rows;
  SPRING_SIGNS.forEach((s, i) => {
    const cx = x + 20 + (i % cols) * cw + cw / 2;
    const cy = y + h * 0.15 + Math.floor(i / cols) * ch;
    const has = found.includes(s.id) && i < shown;
    c.strokeStyle = has ? '#b9a97c' : '#e4dcc2';
    c.setLineDash(has ? [] : [5, 5]);
    c.strokeRect(cx - cw / 2 + 5, cy + 2, cw - 10, ch - 8);
    c.setLineDash([]);
    if (!has) return;
    c.save();
    c.translate(cx, cy + ch * 0.68);
    const k = Math.min(cw, ch) / 150;
    c.scale(k, k);
    drawSpringSign(c, s.id, t);
    c.restore();
    c.fillStyle = '#4b3b22';
    // (the name shrunk until it fits in its square)
    let size = Math.min(ch * 0.13, cw * 0.11);
    c.font = `700 ${size}px "Baloo 2", system-ui, sans-serif`;
    const room = cw - 18;
    const wide = c.measureText(s.name).width;
    if (wide > room) {
      size *= room / wide;
      c.font = `700 ${size}px "Baloo 2", system-ui, sans-serif`;
    }
    c.fillText(s.name, cx, cy + ch * 0.82);
  });
}
