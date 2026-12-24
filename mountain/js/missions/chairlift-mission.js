/**
 * @file Stop mission "Urcarea pe telescaun" (the Parâng chairlift): Bubu
 * rides the chairlift up to the crest, and the child helps her do it the
 * safe way, one step at a time. Every step is done with the thing itself,
 * in the picture:
 *
 *   1. touch the yellow line on the platform: Bubu waits there;
 *   2. move the backpack from her back to her front (drag it, or touch it):
 *      on the chair it would push her forward off the seat;
 *   3. the chair comes slowly and stops behind her (here it waits: there is
 *      no hurry, no timer): touch it and she sits down;
 *   4. pull the safety bar down (drag it, or touch it).
 *
 * So that no child is left guessing, the four steps are listed on the
 * panel (done, now, next), and a yellow oval label stands over the thing to touch,
 * saying what to do with it. Then the chair rises along the cable. A touch
 * on something else than the step asks for is a gentle mistake, with what
 * comes first.
 *
 * The scene: the lower station of the Parâng chairlift, its building and
 * the big wheel under a steel roof, the platform with its railing, the
 * Parâng mountains in layers behind, a pylon on the slope, empty chairs
 * coming down on the other cable, clouds drifting.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { HikeScene, inBox } from './kit/hike-scene.js';

export function drawCloud(c, x, y, s) {
  c.fillStyle = '#f4f7fb';
  for (const [dx, dy, r] of [[-70, 10, 38], [-25, -12, 50], [30, -5, 46], [75, 12, 34], [0, 20, 40]]) {
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    c.fill();
  }
}

const W = 1000;
const H = 620;
/** Bubu's size in the scene. */
const B = 130;
/** The yellow line where she waits, the platform and the cable. */
const LINE = { x: 520, y: 470 };
const PLATFORM_Y = 480;
const CABLE_Y = 150;
/** How steeply the cable climbs (rise per unit to the right). */
const CABLE_SLOPE = 0.275;
/** The cable's height at an x (the lower, rising cable). @param {number} x */
const cableAt = x => CABLE_Y - (x - 220) * CABLE_SLOPE;
/** The other cable, the one the empty chairs come down on, from the top of the wheel. */
const RETURN_SLOPE = 520 / 1450;
/** @param {number} x */
const returnAt = x => CABLE_Y - 70 - (x - 150) * RETURN_SLOPE;
/** Where the chair starts (out of sight on the right), and how fast it comes. */
const CHAIR_FROM = 1900;
const CHAIR_SPEED = 300;
/** What each step asks for, said by Bubu. */
const ASK = [
  'Aștept scaunul pe linia galbenă.',
  'Cu rucsacul în spate aș aluneca de pe scaun. Mută-l în față!',
  'Mă așez pe scaun.',
  'Bara coborâtă mă ține să nu cad.',
];
/** The steps, short, for the list on the panel. */
const STEPS = ['Linia galbenă', 'Rucsacul în față', 'Pe scaun', 'Bara jos'];
/** What the note on the thing to touch says, at each step. */
const NOTE = ['Atinge linia!', 'Trage rucsacul în față', 'Atinge scaunul', 'Trage bara în jos'];

export class ChairliftMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.stepIndex = 0;
    /** Bubu's place (feet), and where she goes. */
    this.bx = 230;
    this.by = PLATFORM_Y;
    this.toX = 230;
    /** The chair: how far it has come along the cable (x of its hanger), and where it stops. */
    this.chairX = CHAIR_FROM;
    this.chairStop = LINE.x;
    /** The chair rising up the line at the end, 0..1. */
    this.rise = 0;
    /** The backpack: 0 on her back … 1 in front; a drag moves it. */
    this.pack = 0;
    /** @type {{x: number} | null} */
    this.dragging = null;
    /** The safety bar: 0 up … 1 down. */
    this.bar = 0;
    this.seated = false;
    /** Has the chair come and stopped behind her (said once)? */
    this.chairHere = false;
    /** @type {HTMLLIElement[]} the steps on the panel */
    this.stepItems = [];
  }

  begin() {
    this.stepItems = STEPS.map((s, i) => /** @type {HTMLLIElement} */ (el('li', {}, [`${i + 1}. ${s}`])));
    this.say(ASK[0], [el('ol', { class: 'hike-order hike-steps' }, this.stepItems)]);
    this.markSteps();
    this.ctx.hud.setCounter('🚡', 0, ASK.length);
  }

  /** @private Shows on the panel which steps are done and which one is now. */
  markSteps() {
    this.stepItems.forEach((li, i) => {
      li.classList.toggle('is-filled', i < this.stepIndex);
      li.classList.toggle('is-current', i === this.stepIndex);
    });
  }

  /** @private Next step. */
  next() {
    this.stepIndex += 1;
    this.sound('collect');
    this.ctx.hud.setCounter('🚡', this.stepIndex, ASK.length);
    this.markSteps();
    if (this.stepIndex === 2) this.sayAgain('Vine scaunul! Îl așteptăm.');
    else if (this.stepIndex < ASK.length) this.sayAgain(ASK[this.stepIndex]);
    else {
      this.sayAgain('Gata! Urcăm spre creasta Parângului.');
      this.finishScene({
        doneText: 'Bubu urcă în siguranță cu telescaunul!',
        stars: this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1,
        result: this.mistakes === 0 ? 'Ai făcut toți pașii, în ordine!' : 'Ai ajutat-o pe Bubu să urce în siguranță!',
        delay: 3.2,
      });
    }
  }

  /** The backpack's box (design units), wherever it is now. */
  get packBox() {
    const x = this.bx - B * 0.62 + this.pack * B * 0.92;
    return { x, y: this.by - B * 0.7, w: B * 0.34, h: B * 0.5 };
  }

  /** The chair's seat box, where it stands. */
  get chairBox() {
    return { x: this.chairX - 90, y: PLATFORM_Y - 170, w: 180, h: 170 };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = this.px(16);
    const onLine = Math.abs(p.x - LINE.x) < 110 && Math.abs(p.y - LINE.y) < 40 + m;
    const onPack = inBox(p, this.packBox, m + 10);
    const onChair = this.chairHere && inBox(p, this.chairBox, m);
    const onBar = this.seated && Math.abs(p.x - (this.chairX + 60)) < 110 && p.y > PLATFORM_Y - 330 && p.y < PLATFORM_Y - 120;
    const s = this.stepIndex;
    if (s === 0 && onLine) {
      this.toX = LINE.x - 10;
      this.sound('hop');
      this.next();
    } else if (s === 1 && onPack) {
      this.dragging = { x: p.x };
    } else if (s === 2 && onChair) {
      this.seated = true;
      this.sound('thud');
      this.next();
    } else if (s === 3 && onBar) {
      this.dragging = { x: p.y };
    } else if (onLine || onPack || onChair || onBar) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(`Nu încă! ${ASK[s]}`);
    }
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.dragging) return;
    if (this.stepIndex === 1) this.pack = Math.max(0, Math.min(1, (p.x - this.dragging.x) / (B * 0.92)));
    else if (this.stepIndex === 3) this.bar = Math.max(0, Math.min(1, (p.y - this.dragging.x) / 120));
  }

  /** @param {{x: number, y: number}} p */
  release(p) {
    if (!this.dragging) return;
    this.dragging = null;
    // a touch without a drag does the step too; a drag only part of the way finishes it
    if (this.stepIndex === 1) {
      this.pack = 1;
      this.next();
      // the chair sets off towards her
    } else if (this.stepIndex === 3) {
      this.bar = 1;
      this.sound('tock');
      this.next();
    }
  }

  /** @param {number} dt */
  step(dt) {
    this.bx += Math.sign(this.toX - this.bx) * Math.min(Math.abs(this.toX - this.bx), dt * 260);
    // the chair comes slowly once the backpack is in front, and waits behind her
    if (this.stepIndex >= 2 && this.chairX > this.chairStop) {
      this.chairX = Math.max(this.chairStop, this.chairX - dt * CHAIR_SPEED);
      if (this.chairX === this.chairStop && !this.chairHere) {
        this.chairHere = true;
        this.sound('tock');
        this.sayAgain('Scaunul a venit și mă așteaptă.');
      }
    }
    if (this.stepIndex >= ASK.length) this.rise = Math.min(1, this.rise + dt / 3);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const ground = v.y + PLATFORM_Y * v.k;
    const g = c.createLinearGradient(0, r.top, 0, ground);
    g.addColorStop(0, '#3f8fd6');
    g.addColorStop(0.55, '#8cc4ec');
    g.addColorStop(1, '#d9eef8');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, ground - r.top);
    // the concrete under the platform
    const f = c.createLinearGradient(0, ground, 0, r.bottom);
    f.addColorStop(0, '#9a9ea3');
    f.addColorStop(1, '#6f7479');
    c.fillStyle = f;
    c.fillRect(r.left, ground, r.right - r.left, r.bottom - ground);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    drawMountains(c, t);
    drawPylon(c, 1010);
    drawStation(c, t);
    // the two cables: the rising one, and the one the empty chairs come down on
    c.strokeStyle = '#25292d';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(150, CABLE_Y - 70);
    c.lineTo(1800, returnAt(1800));
    c.moveTo(220, CABLE_Y);
    c.lineTo(1800, cableAt(1800));
    c.stroke();
    // empty chairs coming down to the station, a little smaller (on the far cable)
    for (let i = 0; i < 6; i++) {
      const x = 1800 - ((t * 45 + i * 300) % 1650);
      if (x < 240) continue;
      c.save();
      c.translate(x, returnAt(x));
      c.scale(0.62, 0.62);
      c.globalAlpha = 0.9;
      drawChairAt(c, 0, 0, 0, false);
      c.restore();
    }
    drawPlatform(c, this.stepIndex === 0 ? 0.5 + 0.5 * Math.sin(t * 6) : -1);
    // the chair, hanging from the cable (and rising with Bubu at the end)
    const rise = this.rise;
    const cx = this.chairX + rise * 700;
    const cy = -rise * 700 * CABLE_SLOPE;
    drawChair(c, cx, cy, this.bar);
    // Bubu: on the platform, then on the seat
    const seatY = PLATFORM_Y - 70;
    const bubuX = this.seated ? cx - 10 : this.bx;
    const bubuY = this.seated ? seatY + cy : this.by;
    const hop = !this.seated && Math.abs(this.toX - this.bx) > 2 ? Math.abs(Math.sin(t * 10)) * 16 : 0;
    const mid = bubuY - B / 2 - hop;
    if (!this.seated) {
      c.fillStyle = 'rgba(0,0,0,0.2)';
      c.beginPath();
      c.ellipse(bubuX, PLATFORM_Y + 2, B * 0.42, 9, 0, 0, Math.PI * 2);
      c.fill();
    }
    // the backpack (behind her on the back, on her lap in front)
    const pb = this.packBox;
    const px = this.seated ? bubuX + B * 0.2 : pb.x;
    const py = this.seated ? mid - B * 0.05 : pb.y - hop;
    if (this.pack < 0.5 || this.seated) drawPack(c, px, py, pb.w, pb.h);
    drawBubu(c, bubuX, mid, B, 0);
    c.save();
    c.translate(bubuX, mid);
    drawMountainHat(c, B);
    c.restore();
    if (this.pack >= 0.5 && !this.seated) drawPack(c, px, py, pb.w, pb.h);
    // the safety bar in front of her, when down
    if (this.seated) drawBar(c, cx, cy, this.bar, true);
    this.drawHint(c, pb);
  }

  /** @override The label over the thing the step is done with: it stays until the step is done. */
  guide() {
    const s = this.stepIndex;
    const id = `step${s}`;
    if (this.dragging || (s === 2 && !this.chairHere)) return { id };
    const pb = this.packBox;
    const seatY = PLATFORM_Y - 70;
    const at = [[LINE.x, LINE.y - 8], [pb.x + pb.w / 2, pb.y - 34], [this.chairX - 85, seatY - 132], [this.chairX + 2, seatY - 200]][s];
    return at ? { id, x: at[0], y: at[1], text: NOTE[s], always: true } : null;
  }

  /** @override */
  solution() {
    const pb = this.packBox;
    const ring = [
      { x: LINE.x, y: LINE.y + 12, rx: 120, ry: 26 },
      { x: pb.x + pb.w / 2, y: pb.y + pb.h / 2, rx: pb.w * 0.8, ry: pb.h * 0.7 },
      { x: this.chairX, y: PLATFORM_Y - 110, rx: 115, ry: 95 },
      { x: this.chairX + 50, y: PLATFORM_Y - 225, rx: 90, ry: 60 },
    ][this.stepIndex];
    const how = this.guide();
    return how?.text ? { ...how, ring } : how;
  }

  /**
   * What to touch now glows.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {{x: number, y: number, w: number, h: number}} pb
   */
  drawHint(c, pb) {
    const s = this.stepIndex;
    if (s >= ASK.length || this.dragging || this.locked) return;
    // (the label itself is the base scene's: see guide)
    const pulse = 0.6 + 0.4 * Math.sin(this.time * 6);
    const seatY = PLATFORM_Y - 70;
    if (s === 1) {
      // the backpack, and where it goes (a dashed place in front of her)
      c.strokeStyle = `rgba(255,207,63,${pulse})`;
      c.lineWidth = 5;
      c.setLineDash([10, 8]);
      c.strokeRect(this.bx + B * 0.3, pb.y, pb.w, pb.h);
      c.setLineDash([]);
      arrow(c, pb.x + pb.w + 6, pb.y + pb.h / 2, this.bx + B * 0.3 - 6, pulse);
    } else if (s === 2 && this.chairHere) {
      c.strokeStyle = `rgba(255,207,63,${pulse})`;
      c.lineWidth = 6;
      c.beginPath();
      c.roundRect(this.chairX - 104, seatY - 128, 200, 152, 16);
      c.stroke();
    }
  }
}

/**
 * A small arrow along the platform, from the backpack to its place in front.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x0
 * @param {number} y
 * @param {number} x1
 * @param {number} alpha
 */
function arrow(c, x0, y, x1, alpha) {
  if (x1 - x0 < 30) return;
  c.strokeStyle = `rgba(255,207,63,${alpha})`;
  c.fillStyle = c.strokeStyle;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x0, y);
  c.lineTo(x1 - 14, y);
  c.stroke();
  c.beginPath();
  c.moveTo(x1, y);
  c.lineTo(x1 - 18, y - 12);
  c.lineTo(x1 - 18, y + 12);
  c.closePath();
  c.fill();
}

/**
 * The Parâng behind the station: a far grey-blue crest with rocks, green
 * alpine slopes rising to the right (where the line goes), a dark band of
 * spruces at the foot, and clouds drifting.
 * @param {CanvasRenderingContext2D} c
 * @param {number} t
 */
function drawMountains(c, t) {
  for (let i = 0; i < 5; i++) {
    const x = ((i * 520 + t * (6 + i * 1.5)) % 2600) - 800;
    drawCloud(c, x, 30 + ((i * 61) % 110), 0.5 + ((i * 29) % 30) / 100);
  }
  // the far crest
  jagged(c, '#a9b9cc', 300, [[-800, 250], [-400, 170], [-100, 210], [200, 120], [420, 160], [640, 60], [820, 110], [1000, 20], [1200, 70], [1500, 0], [1900, 80]]);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (const [x, y] of [[640, 64], [1000, 26], [200, 124]]) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 34, y + 30);
    c.lineTo(x - 26, y + 26);
    c.closePath();
    c.fill();
  }
  // the green slope the line climbs, with grey rocks and lighter meadows
  jagged(c, '#7fae6a', 400, [[-800, 330], [-300, 300], [100, 300], [400, 250], [700, 200], [1000, 140], [1300, 80], [1600, 30], [1900, 0]]);
  c.fillStyle = 'rgba(255,255,255,0.12)';
  for (const [x, y, w] of [[520, 270, 160], [880, 210, 200], [1250, 130, 220]]) {
    c.beginPath();
    c.ellipse(x, y, w, 18, -0.26, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#8f9aa3';
  for (const [x, y, s] of [[640, 250, 22], [940, 190, 30], [1180, 140, 18], [760, 300, 16]]) {
    c.beginPath();
    c.moveTo(x - s, y + s * 0.4);
    c.lineTo(x - s * 0.3, y - s * 0.6);
    c.lineTo(x + s * 0.6, y - s * 0.3);
    c.lineTo(x + s, y + s * 0.4);
    c.closePath();
    c.fill();
  }
  // a band of spruces at the foot of the slope
  jagged(c, '#4f8a4a', 420, [[-800, 400], [300, 395], [700, 370], [1100, 330], [1900, 290]]);
  for (let x = -760; x < 1900; x += 30) {
    const base = x < 300 ? 402 : x < 700 ? 402 - ((x - 300) / 400) * 30 : x < 1100 ? 372 - ((x - 700) / 400) * 40 : 332 - ((x - 1100) / 800) * 40;
    spruce(c, x + ((x * 7) % 9), base + 12, 44 + ((x * 13) % 22), x % 60 ? '#2f6b3a' : '#3d7d45');
  }
}

/**
 * A mountain line through points, filled down to the foot of the scene.
 * @param {CanvasRenderingContext2D} c
 * @param {string} colour
 * @param {number} _base
 * @param {number[][]} pts
 */
function jagged(c, colour, _base, pts) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(pts[0][0], H + 400);
  for (const [x, y] of pts) c.lineTo(x, y);
  c.lineTo(pts[pts.length - 1][0], H + 400);
  c.closePath();
  c.fill();
}

/**
 * A slim spruce.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} h
 * @param {string} colour
 */
function spruce(c, x, y, h, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(x, y - h);
  c.lineTo(x + h * 0.22, y - h * 0.45);
  c.lineTo(x + h * 0.14, y - h * 0.45);
  c.lineTo(x + h * 0.3, y - h * 0.08);
  c.lineTo(x - h * 0.3, y - h * 0.08);
  c.lineTo(x - h * 0.14, y - h * 0.45);
  c.lineTo(x - h * 0.22, y - h * 0.45);
  c.closePath();
  c.fill();
}

/**
 * A steel pylon of the line on the slope, with its cross-arm and wheels
 * under the cables.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 */
function drawPylon(c, x) {
  const top = cableAt(x) - 14;
  const foot = 300;
  c.fillStyle = '#6d757d';
  c.beginPath();
  c.moveTo(x - 22, foot);
  c.lineTo(x - 8, top);
  c.lineTo(x + 8, top);
  c.lineTo(x + 22, foot);
  c.closePath();
  c.fill();
  c.strokeStyle = '#4c535a';
  c.lineWidth = 3;
  for (let y = top + 30; y < foot; y += 40) {
    c.beginPath();
    c.moveTo(x - 14, y);
    c.lineTo(x + 14, y + 30);
    c.stroke();
  }
  // the cross-arm, from one cable to the other
  const rt = returnAt(x);
  c.fillStyle = '#4c535a';
  c.fillRect(x - 6, rt - 4, 12, top - rt + 10);
  for (const y of [top + 8, rt + 6]) {
    c.fillStyle = '#3a4046';
    fillCircle(c, x, y, 9);
  }
}

/**
 * The lower station: a building of stone and wood on the left with its
 * name, a red steel roof over the platform, the big wheel turning the
 * cable under it, held up by a steel column.
 * @param {CanvasRenderingContext2D} c
 * @param {number} t
 */
function drawStation(c, t) {
  // the building
  c.fillStyle = '#8a8f96';
  c.fillRect(-500, 300, 420, PLATFORM_Y - 300);
  c.fillStyle = '#b98a5a';
  c.fillRect(-500, 120, 420, 180);
  c.strokeStyle = '#9a6e43';
  c.lineWidth = 3;
  for (let x = -490; x < -80; x += 22) {
    c.beginPath();
    c.moveTo(x, 120);
    c.lineTo(x, 300);
    c.stroke();
  }
  for (const x of [-440, -320, -200]) {
    fillRoundRect(c, x, 170, 70, 80, 6, '#e8f3fa');
    c.fillStyle = '#7fb3d6';
    c.fillRect(x + 6, 176, 58, 68);
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fillRect(x + 10, 180, 14, 60);
  }
  fillRoundRect(c, -240, 340, 90, PLATFORM_Y - 340, 6, '#5a3a22');
  // the roof: one long sheet of red steel over the building and the wheel
  c.fillStyle = '#8e2a20';
  c.beginPath();
  c.moveTo(-540, 120);
  c.lineTo(380, 76);
  c.lineTo(380, 96);
  c.lineTo(-540, 140);
  c.closePath();
  c.fill();
  c.fillStyle = '#c0392b';
  c.beginPath();
  c.moveTo(-540, 120);
  c.lineTo(-520, 92);
  c.lineTo(370, 50);
  c.lineTo(380, 76);
  c.closePath();
  c.fill();
  // the name on the front of the roof
  c.save();
  c.translate(-200, 112);
  c.rotate(-0.048);
  c.fillStyle = '#fff6e0';
  c.font = '800 24px "Baloo 2", system-ui, sans-serif';
  c.textAlign = 'center';
  c.fillText('TELESCAUN PARÂNG', 0, 0);
  c.restore();
  // the steel column under the wheel
  c.fillStyle = '#5c6670';
  c.fillRect(140, 90, 22, PLATFORM_Y - 90);
  c.fillStyle = '#4a535c';
  c.fillRect(120, PLATFORM_Y - 16, 62, 16);
  // the big wheel, turning slowly with the cable
  const a = t * 0.9;
  c.strokeStyle = '#3a4148';
  c.lineWidth = 14;
  c.beginPath();
  c.arc(150, CABLE_Y - 35, 52, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 5;
  for (let k = 0; k < 6; k++) {
    const ang = a + (k * Math.PI) / 3;
    c.beginPath();
    c.moveTo(150, CABLE_Y - 35);
    c.lineTo(150 + Math.cos(ang) * 50, CABLE_Y - 35 + Math.sin(ang) * 50);
    c.stroke();
  }
  c.fillStyle = '#ffcf3f';
  fillCircle(c, 150, CABLE_Y - 35, 11);
}

/** Where the top of the platform's deck starts (seen a little from above). */
const DECK_TOP = PLATFORM_Y - 32;

/**
 * The platform: its deck (its top seen a little from above, its front
 * edge), a railing at the back on the left (where the people come from),
 * the yellow line on the deck where to wait, with the words painted on the
 * edge, and the alpine meadow in front of it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} glow  0..1 the line glows (it is the step now), −1 not
 */
function drawPlatform(c, glow) {
  // the meadow in front of the platform, down to the bottom of the screen
  const m = c.createLinearGradient(0, PLATFORM_Y + 40, 0, H + 200);
  m.addColorStop(0, '#6aa652');
  m.addColorStop(1, '#4d8a3d');
  c.fillStyle = m;
  c.fillRect(-700, PLATFORM_Y + 40, 2600, H + 400);
  c.strokeStyle = '#3f7a32';
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < 40; i++) {
    const x = -600 + ((i * 173) % 2300);
    const y = PLATFORM_Y + 70 + ((i * 67) % 140);
    for (const dx of [-5, 0, 5]) {
      c.moveTo(x + dx, y);
      c.lineTo(x + dx * 1.8, y - 14);
    }
  }
  c.stroke();
  for (const [x, y, r] of [[120, PLATFORM_Y + 90, 22], [760, PLATFORM_Y + 120, 30], [980, PLATFORM_Y + 80, 18]]) {
    c.fillStyle = '#8d949b';
    fillCircle(c, x, y, r);
    c.fillStyle = '#a9b0b6';
    fillCircle(c, x - r * 0.3, y - r * 0.3, r * 0.5);
  }
  // the railing behind, on the left
  c.strokeStyle = '#7b848c';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-500, DECK_TOP - 50);
  c.lineTo(330, DECK_TOP - 50);
  c.moveTo(-500, DECK_TOP - 24);
  c.lineTo(330, DECK_TOP - 24);
  for (let x = -480; x <= 330; x += 90) {
    c.moveTo(x, DECK_TOP - 54);
    c.lineTo(x, DECK_TOP + 2);
  }
  c.stroke();
  // the deck: its top, then its front edge
  const top = c.createLinearGradient(0, DECK_TOP, 0, PLATFORM_Y);
  top.addColorStop(0, '#b3b7bc');
  top.addColorStop(1, '#cfd2d6');
  c.fillStyle = top;
  c.fillRect(-700, DECK_TOP, 2600, PLATFORM_Y - DECK_TOP);
  const g = c.createLinearGradient(0, PLATFORM_Y, 0, PLATFORM_Y + 40);
  g.addColorStop(0, '#9da2a7');
  g.addColorStop(1, '#80858a');
  c.fillStyle = g;
  c.fillRect(-700, PLATFORM_Y, 2600, 40);
  c.fillStyle = '#e9ebed';
  c.fillRect(-700, PLATFORM_Y - 2, 2600, 3);
  // the yellow line on the deck, with a black edge like the real ones
  if (glow >= 0) {
    c.fillStyle = `rgba(255,207,63,${0.25 + 0.35 * glow})`;
    c.beginPath();
    c.ellipse(LINE.x, LINE.y - 4, 140, 24, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#1d1d1f';
  c.fillRect(LINE.x - 106, LINE.y - 12, 212, 16);
  c.fillStyle = '#ffcf3f';
  c.fillRect(LINE.x - 102, LINE.y - 9, 204, 10);
  // the words painted on the edge, under the line
  c.fillStyle = '#ffe58a';
  c.font = '800 21px "Baloo 2", system-ui, sans-serif';
  c.textAlign = 'center';
  c.fillText('AȘTEAPTĂ AICI SCAUNUL', LINE.x, PLATFORM_Y + 27);
}

/**
 * A chair of the chairlift: the hanger from the cable, the seat and the
 * backrest (the bar is drawn apart, so it can come down in front of Bubu).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x   the hanger's x
 * @param {number} dy  how far it has risen
 * @param {number} bar 0 up … 1 down
 */
function drawChair(c, x, dy, bar) {
  const seatY = PLATFORM_Y - 70 + dy;
  drawHanger(c, x, cableAt(x), seatY);
  drawSeat(c, x, seatY);
  drawBar(c, x, dy, bar, false);
}

/**
 * A chair drawn at its seat (for the empty chairs on the far cable): the
 * hanger up to the cable's point (0, 0) of the transform.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  the cable
 * @param {number} bar
 * @param {boolean} front
 */
function drawChairAt(c, x, y, bar, front) {
  const seatY = y + 300;
  drawHanger(c, x, y, seatY);
  drawSeat(c, x, seatY);
  if (!front) {
    // its bar up, over the seat
    c.strokeStyle = '#d32f2f';
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 70, seatY - 150);
    c.lineTo(x + 2, seatY - 187);
    c.stroke();
  }
}

/**
 * The hanger: the grip on the cable, and the bent steel tube down to the seat.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} top   the cable
 * @param {number} seatY
 */
function drawHanger(c, x, top, seatY) {
  fillRoundRect(c, x - 18, top - 10, 36, 22, 6, '#4a535c');
  c.strokeStyle = '#59626b';
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(x, top + 8);
  c.lineTo(x, seatY - 160);
  c.quadraticCurveTo(x, seatY - 168, x - 20, seatY - 166);
  c.lineTo(x - 72, seatY - 152);
  c.lineTo(x - 84, seatY);
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.25)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x - 2, top + 10);
  c.lineTo(x - 2, seatY - 160);
  c.stroke();
}

/**
 * The seat and the backrest: padded, blue, with a lighter top.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} seatY
 */
function drawSeat(c, x, seatY) {
  fillRoundRect(c, x - 100, seatY - 124, 28, 126, 10, '#174a96');
  fillRoundRect(c, x - 96, seatY - 120, 14, 116, 7, '#2f74d0');
  fillRoundRect(c, x - 100, seatY - 8, 188, 26, 10, '#174a96');
  fillRoundRect(c, x - 94, seatY - 6, 176, 10, 5, '#2f74d0');
  // the armrest
  c.strokeStyle = '#59626b';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x - 80, seatY - 60);
  c.lineTo(x - 30, seatY - 60);
  c.lineTo(x - 30, seatY - 8);
  c.stroke();
}

/**
 * The safety bar with its footrest: up over the chair, or down in front.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} dy
 * @param {number} bar  0 up … 1 down
 * @param {boolean} front  draw only when down (in front of Bubu)
 */
function drawBar(c, x, dy, bar, front) {
  if (front !== bar > 0.5) return;
  const seatY = PLATFORM_Y - 70 + dy;
  const a = -1.2 + bar * 1.2;
  const px = x - 70;
  const py = seatY - 150;
  const len = 200;
  const ex = px + Math.cos(a) * len;
  const ey = py + Math.sin(a) * len * 0.2 + bar * 70;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [colour, width] of [['#8e1c1c', 11], ['#e53935', 7]]) {
    c.strokeStyle = /** @type {string} */ (colour);
    c.lineWidth = /** @type {number} */ (width);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(ex, ey);
    c.lineTo(ex, ey + 90 * bar);
    c.lineTo(ex - 40 * bar, ey + 90 * bar);
    c.stroke();
  }
  c.fillStyle = '#8e1c1c';
  fillCircle(c, px, py, 7);
}

/**
 * Bubu's red backpack with its flap and rolled mat.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 */
function drawPack(c, x, y, w, h) {
  fillRoundRect(c, x, y, w, h, w * 0.22, '#c0392b');
  fillRoundRect(c, x - w * 0.05, y - h * 0.08, w * 0.9, h * 0.28, w * 0.15, '#962d22');
  fillRoundRect(c, x + w * 0.05, y - h * 0.32, w * 0.9, h * 0.24, w * 0.18, '#3f7fbf');
}
