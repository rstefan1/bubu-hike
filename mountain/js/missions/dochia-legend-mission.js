/**
 * @file Stop mission "Legenda Babei Dochia" (Cabana Dochia, about 1750 m,
 * the end of the first day): near the hut stand rocks that people have
 * long seen as an old woman with her sheep, turned to stone. The hut has
 * its name from them.
 *
 *   1. The jigsaw: the picture of the rocks at sunset, cut in six pieces
 *      scattered round it; the child drags every piece to its place (a
 *      piece let go near another one's place slides back: a gentle
 *      mistake).
 *   2. The legend, told in three short pages: Baba Dochia climbs the
 *      mountain with her sheep at the start of March in nine sheepskin
 *      coats, sheds them one by one in the sun, the frost comes back and
 *      she and her sheep turn to stone; so the first days of March are
 *      called "zilele Babei".
 *   3. The night at the hut, a short quiet scene: in the bunk room others
 *      are asleep, so Bubu switches her headlamp to its red light (it does
 *      not dazzle and keeps the eyes used to the dark); then sleep, until
 *      the alarm before dawn.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawConglomerateTower } from '../world/biomes/spring.js';
import { choiceButton, choiceRow } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The picture and its six pieces (3 × 2). */
const PIC = { w: 480, h: 300 };
const COLS = 3;
const ROWS = 2;
/** The layouts: where the picture stands, and where the loose pieces wait (their top-left corners). */
const WIDE = {
  w: W, h: H, pic: { x: 260, y: 50 },
  homes: [[40, 40], [810, 60], [40, 230], [810, 250], [300, 410], [560, 430]],
};
const TALL = {
  w: 700, h: 1040, pic: { x: 110, y: 75 },
  homes: [[30, 420], [270, 450], [510, 420], [30, 640], [270, 670], [510, 640]],
};
/** How near its place a piece must be let go to snap in. */
const SNAP = 60;
/** The legend, page by page. */
const LEGEND = [
  'Baba Dochia a urcat pe munte cu oile. Purta nouă cojoace, haine groase din blană.',
  'I s-a făcut cald și le-a dat jos, pe rând. Dar a venit gerul!',
  'Ea și oile au înghețat și s-au făcut stânci. Așa spune povestea!',
];

/**
 * @typedef {object} Piece
 * @property {number} col
 * @property {number} row
 * @property {number} x       its top-left corner now
 * @property {number} y
 * @property {boolean} placed
 * @property {boolean} moved  has the child picked it up (else it waits at its home)
 * @property {number} home    which of the layout's waiting places is its own
 */

export class DochiaLegendMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {'jigsaw' | 'legend' | 'night'} */
    this.part = 'jigsaw';
    /** @type {Piece[]} */
    this.pieces = [];
    /** @type {{piece: Piece, dx: number, dy: number} | null} */
    this.held = null;
    /** The picture, painted once. @type {HTMLCanvasElement | null} */
    this.picture = null;
    /** The piece last let go in a wrong place. @type {Piece | null} */
    this.astray = null;
    /** The button that goes on with the legend. @type {HTMLElement | null} */
    this.next = null;
    this.page = 0;
    /** Seconds since the red light went on, or -1. */
    this.redT = -1;
    this.lay = WIDE;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.lay = (bottom - top) / (right - left) > 1.05 ? TALL : WIDE;
    this.W = this.lay.w;
    this.H = this.lay.h;
    super.layout();
  }

  begin() {
    this.picture = paintPicture();
    // the pieces in a jumbled order round the picture
    const order = [4, 0, 5, 2, 1, 3];
    for (let i = 0; i < COLS * ROWS; i++) {
      this.pieces.push({ col: i % COLS, row: Math.floor(i / COLS), x: 0, y: 0, placed: false, moved: false, home: order[i] });
    }
    this.ctx.hud.setCounter('🪨', 0, this.pieces.length);
    this.say('Trage fiecare bucată la locul ei din ramă.');
  }

  /** Where a piece stands now (its home if it waits, else where it was left). @private @param {Piece} p */
  at(p) {
    if (p.placed) return this.slot(p);
    if (!p.moved) {
      const [x, y] = this.lay.homes[p.home];
      return { x, y };
    }
    return { x: p.x, y: p.y };
  }

  /** The top-left corner of a piece's place in the frame. @private @param {Piece} p */
  slot(p) {
    const pic = this.lay.pic;
    return { x: pic.x + (p.col * PIC.w) / COLS, y: pic.y + (p.row * PIC.h) / ROWS };
  }

  /** The piece the help is about: the one gone astray, else the first one still loose. @private */
  helped() {
    return this.held?.piece ?? this.astray ?? this.pieces.find(p => !p.placed);
  }

  /** @override */
  guide() {
    if (this.part !== 'jigsaw') return this.redT < 0 ? { id: `next${this.page}${this.part}`, nodes: [this.next], always: true } : null;
    const p = this.pieces.find(q => !q.placed);
    if (!p || this.held) return null;
    const a = this.at(p);
    return { id: this.pieceStep(), x: a.x + PIC.w / COLS / 2, y: a.y - 8, text: 'Trage bucata în ramă' };
  }

  /** @override The piece's place in the frame. */
  solution() {
    const p = this.part === 'jigsaw' ? this.helped() : null;
    if (!p) return null;
    const s = this.slot(p);
    const w = PIC.w / COLS;
    const h = PIC.h / ROWS;
    return { id: this.pieceStep(), x: s.x + w / 2, y: s.y + 6, text: 'Locul ei e aici', ring: { x: s.x + w / 2, y: s.y + h / 2, rx: w * 0.46, ry: h * 0.44 } };
  }

  /** One step for every piece put in its place. @private */
  pieceStep() {
    return `piece${this.pieces.filter(q => q.placed).length}`;
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part !== 'jigsaw') return;
    const pw = PIC.w / COLS;
    const ph = PIC.h / ROWS;
    // the topmost loose piece under the finger
    for (let i = this.pieces.length - 1; i >= 0; i--) {
      const piece = this.pieces[i];
      if (piece.placed) continue;
      const a = this.at(piece);
      const m = this.px(8);
      if (p.x >= a.x - m && p.x <= a.x + pw + m && p.y >= a.y - m && p.y <= a.y + ph + m) {
        piece.x = a.x;
        piece.y = a.y;
        piece.moved = true;
        this.held = { piece, dx: p.x - a.x, dy: p.y - a.y };
        // (held on top of the others)
        this.pieces.splice(i, 1);
        this.pieces.push(piece);
        this.sound('tock');
        return;
      }
    }
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.held) return;
    this.held.piece.x = p.x - this.held.dx;
    this.held.piece.y = p.y - this.held.dy;
  }

  release() {
    const h = this.held;
    this.held = null;
    if (!h || this.part !== 'jigsaw') return;
    const piece = h.piece;
    const own = this.slot(piece);
    if (Math.hypot(piece.x - own.x, piece.y - own.y) < SNAP) {
      piece.placed = true;
      this.astray = null;
      this.sound('collect');
      const n = this.pieces.filter(q => q.placed).length;
      this.ctx.hud.setCounter('🪨', n, this.pieces.length);
      if (n === this.pieces.length) this.later(() => this.tellLegend(), 900);
      return;
    }
    // let go on another piece's place: it goes back to wait
    const other = this.pieces.find(q => q !== piece && !q.placed && Math.hypot(piece.x - this.slot(q).x, piece.y - this.slot(q).y) < SNAP);
    if (other) {
      this.mistakes += 1;
      this.oops();
      piece.moved = false;
      this.astray = piece;
      this.sayAgain('Nu se potrivește aici. Uită-te la margini!');
    }
  }

  /** @private The picture is whole: the legend, page by page. */
  tellLegend() {
    this.part = 'legend';
    this.sound('success');
    this.showPage();
  }

  /** @private */
  showPage() {
    const last = this.page === LEGEND.length - 1;
    const next = choiceButton(last ? 'Se lasă noaptea' : 'Mai departe', {
      icon: last ? '🕯' : '📖',
      onPick: () => {
        if (this.part !== 'legend') return;
        if (last) this.night();
        else {
          this.page += 1;
          this.showPage();
        }
      },
    });
    this.next = next;
    this.say(LEGEND[this.page], [choiceRow([next])]);
  }

  /** @private The night at the hut. */
  night() {
    this.part = 'night';
    const red = choiceButton('Lumină roșie', { icon: '🔦', onPick: () => this.redLight() });
    this.next = red;
    this.say('Ceilalți drumeți dorm deja. Lumina roșie a lanternei nu-i trezește.', [choiceRow([red])]);
  }

  /** @private */
  redLight() {
    if (this.redT >= 0) return;
    this.redT = 0;
    this.sound('click');
    this.say('Noapte bună! Mâine vedem răsăritul de pe munte.');
    this.finishScene({
      doneText: 'Bubu doarme la Cabana Dochia!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai pus la loc stâncile Babei Dochia din prima!' : 'Ai pus la loc stâncile Babei Dochia!',
      delay: 3.2,
    });
  }

  /** @param {number} dt */
  step(dt) {
    if (this.redT >= 0) this.redT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const night = this.part === 'night';
    const g = c.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, night ? '#0b1433' : '#4b62b0');
    g.addColorStop(0.6, night ? '#1d2b5c' : '#ea8c7a');
    g.addColorStop(1, night ? '#1e3328' : '#5d7a3e');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    if (this.part === 'night') {
      this.drawNight(c, t);
      return;
    }
    const pic = this.lay.pic;
    const pw = PIC.w / COLS;
    const ph = PIC.h / ROWS;
    // the frame, and the faint picture showing where the pieces go
    fillRoundRect(c, pic.x - 16, pic.y - 16, PIC.w + 32, PIC.h + 32, 12, '#6b4526');
    c.fillStyle = '#efe6cf';
    c.fillRect(pic.x, pic.y, PIC.w, PIC.h);
    if (this.picture) {
      c.save();
      c.globalAlpha *= this.part === 'jigsaw' ? 0.18 : 1;
      c.drawImage(this.picture, pic.x, pic.y, PIC.w, PIC.h);
      c.restore();
    }
    if (this.part === 'jigsaw') {
      c.strokeStyle = 'rgba(107,69,38,0.35)';
      c.lineWidth = 2;
      c.setLineDash([8, 6]);
      for (let i = 1; i < COLS; i++) {
        c.beginPath();
        c.moveTo(pic.x + i * pw, pic.y);
        c.lineTo(pic.x + i * pw, pic.y + PIC.h);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(pic.x, pic.y + ph);
      c.lineTo(pic.x + PIC.w, pic.y + ph);
      c.stroke();
      c.setLineDash([]);
      // the pieces: placed ones flat in the frame, loose ones with a shadow
      for (const p of this.pieces) {
        const a = this.at(p);
        if (!p.placed) fillRoundRect(c, a.x + 6, a.y + 8, pw, ph, 6, 'rgba(0,0,0,0.25)');
        if (this.picture) c.drawImage(this.picture, (p.col * this.picture.width) / COLS, (p.row * this.picture.height) / ROWS, this.picture.width / COLS, this.picture.height / ROWS, a.x, a.y, pw, ph);
        // (after two mistakes, the piece the help is about has a golden edge)
        const lit = this.helping && p === this.helped();
        c.strokeStyle = p.placed ? 'rgba(107,69,38,0.25)' : lit ? '#ffcf3f' : '#fff8e6';
        c.lineWidth = p.placed ? 1 : lit ? 9 : 4;
        c.strokeRect(a.x, a.y, pw, ph);
      }
    } else {
      // the legend: Dochia's nine coats, shed one by one, under the picture
      const n = this.page === 0 ? 9 : this.page === 1 ? Math.max(0, 9 - Math.floor(this.time * 2) % 10) : 0;
      const y = pic.y + PIC.h + 70;
      for (let i = 0; i < 9; i++) {
        const x = pic.x + 20 + i * (PIC.w - 40) / 8;
        c.save();
        c.globalAlpha *= i < n ? 1 : 0.2;
        drawCoat(c, x, y, 34);
        c.restore();
      }
      if (this.page === 2) {
        c.fillStyle = 'rgba(220,235,255,0.5)';
        for (let i = 0; i < 24; i++) fillCircle(c, pic.x + ((i * 97) % PIC.w), pic.y + ((i * 53 + this.time * 40) % PIC.h), 3);
      }
    }
  }

  /** The night: the hut under the stars, its bunk-room window, Bubu with her red light. @private */
  drawNight(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const box = this.visible();
    // stars
    for (let i = 0; i < 60; i++) {
      const x = box.left + ((i * 173) % Math.max(1, box.right - box.left));
      const y = box.top + ((i * 97) % 360);
      c.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 2 + i)})`;
      fillCircle(c, x, y, i % 7 === 0 ? 2.4 : 1.4);
    }
    const cx = this.W / 2;
    const gy = this.H * 0.82;
    // the dark slope and the tower of Dochia against the sky
    c.fillStyle = '#1b2d24';
    c.fillRect(box.left, gy, box.right - box.left, Math.max(box.bottom, this.H) - gy + 10);
    c.save();
    c.globalAlpha *= 0.55;
    drawConglomerateTower(c, cx + 280, gy, 140, 280, 3);
    c.restore();
    // the hut: wooden walls, the roof, one window lit red (Bubu's bunk room)
    const hw = 420;
    const hx = cx - 60;
    c.fillStyle = '#3b2a1c';
    c.fillRect(hx - hw / 2, gy - 220, hw, 220);
    c.fillStyle = '#2a1d13';
    c.beginPath();
    c.moveTo(hx - hw / 2 - 30, gy - 210);
    c.lineTo(hx, gy - 330);
    c.lineTo(hx + hw / 2 + 30, gy - 210);
    c.closePath();
    c.fill();
    for (let i = 0; i < 3; i++) {
      const wx = hx - hw / 2 + 50 + i * 120;
      c.fillStyle = i === 1 && this.redT >= 0 ? '#c4372e' : i === 2 ? '#ffd27a' : '#1c2440';
      c.fillRect(wx, gy - 170, 80, 80);
      c.fillStyle = '#2a1d13';
      c.fillRect(wx + 38, gy - 170, 4, 80);
      c.fillRect(wx, gy - 132, 80, 4);
    }
    // inside the red window: Bubu in her bunk (big enough to be seen), her headlamp red
    const bx = hx - hw / 2 + 50 + 120 + 40;
    const by = gy - 100;
    c.save();
    c.beginPath();
    c.rect(bx - 40, gy - 170, 80, 80);
    c.clip();
    drawBubu(c, bx, by - 20, 60, 0.4);
    c.restore();
    if (this.redT >= 0) {
      const g = c.createRadialGradient(bx, by - 20, 4, bx, by - 20, 120);
      g.addColorStop(0, 'rgba(255,80,60,0.45)');
      g.addColorStop(1, 'rgba(255,80,60,0)');
      c.fillStyle = g;
      c.fillRect(bx - 120, by - 140, 240, 240);
      // the Zs of sleep, after a moment
      if (this.redT > 1.2) {
        this.font(c, 22);
        c.fillStyle = 'rgba(255,255,255,0.85)';
        c.textAlign = 'center';
        for (let k = 0; k < 3; k++) {
          const u = ((this.redT * 0.5 + k / 3) % 1);
          c.globalAlpha = 1 - u;
          c.fillText('z', bx + 40 + u * 50, gy - 190 - u * 70 - k * 4);
        }
        c.globalAlpha = 1;
      }
    }
  }
}

/**
 * The picture of the rocks of Dochia at sunset, painted once on its own
 * canvas (the jigsaw draws its pieces from it).
 * @returns {HTMLCanvasElement}
 */
function paintPicture() {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 450;
  const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
  const g = c.createLinearGradient(0, 0, 0, 450);
  g.addColorStop(0, '#4b62b0');
  g.addColorStop(0.45, '#ea8c7a');
  g.addColorStop(0.7, '#ffc46b');
  c.fillStyle = g;
  c.fillRect(0, 0, 720, 450);
  // the sun going down, the far ridges
  c.fillStyle = '#fff1c4';
  fillCircle(c, 120, 230, 34);
  c.fillStyle = '#8d7fa8';
  c.beginPath();
  c.moveTo(0, 290);
  for (let x = 0; x <= 720; x += 40) c.lineTo(x, 270 + 20 * Math.sin(x * 0.012) + 10 * Math.sin(x * 0.05));
  c.lineTo(720, 450);
  c.lineTo(0, 450);
  c.closePath();
  c.fill();
  // the meadow of the top
  c.fillStyle = '#6f9e48';
  c.beginPath();
  c.moveTo(0, 360);
  c.quadraticCurveTo(360, 320, 720, 350);
  c.lineTo(720, 450);
  c.lineTo(0, 450);
  c.closePath();
  c.fill();
  // Dochia: a tall stooped rock, a round "head" bent forward, a "staff"
  drawConglomerateTower(c, 470, 360, 120, 240, 5);
  c.fillStyle = '#b1a58e';
  fillCircle(c, 420, 128, 34);
  c.fillStyle = '#8f846f';
  c.beginPath();
  c.arc(420, 128, 34, -0.4, Math.PI * 0.6);
  c.fill();
  c.strokeStyle = '#8f846f';
  c.lineWidth = 10;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(390, 360);
  c.lineTo(372, 170);
  c.stroke();
  // her sheep: round grey rocks with a small head each
  for (const [x, y, r] of [[220, 372, 34], [290, 384, 28], [600, 378, 32], [660, 392, 24], [160, 392, 24]]) {
    c.fillStyle = '#a99d86';
    c.beginPath();
    c.ellipse(x, y - r * 0.6, r, r * 0.65, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#8f846f';
    c.beginPath();
    c.ellipse(x - r * 0.95, y - r * 0.75, r * 0.32, r * 0.26, 0, 0, Math.PI * 2);
    c.fill();
  }
  return canvas;
}

/**
 * A sheepskin coat (cojoc), front on: a wide shape with sleeves, cream
 * fleece at the edges.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y   its middle
 * @param {number} s   its height
 */
function drawCoat(c, x, y, s) {
  c.fillStyle = '#a0703e';
  c.beginPath();
  c.moveTo(x - s * 0.3, y - s * 0.5);
  c.lineTo(x + s * 0.3, y - s * 0.5);
  c.lineTo(x + s * 0.62, y - s * 0.1);
  c.lineTo(x + s * 0.44, y + s * 0.04);
  c.lineTo(x + s * 0.36, y - s * 0.08);
  c.lineTo(x + s * 0.4, y + s * 0.5);
  c.lineTo(x - s * 0.4, y + s * 0.5);
  c.lineTo(x - s * 0.36, y - s * 0.08);
  c.lineTo(x - s * 0.44, y + s * 0.04);
  c.lineTo(x - s * 0.62, y - s * 0.1);
  c.closePath();
  c.fill();
  c.fillStyle = '#f3e8d0';
  c.fillRect(x - s * 0.06, y - s * 0.5, s * 0.12, s);
  c.fillRect(x - s * 0.4, y + s * 0.4, s * 0.8, s * 0.1);
}
