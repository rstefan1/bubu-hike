/**
 * @file Hikers met on the trail (a family, a grandmother...), drawn in
 * code, side on: boots, trousers, a jacket, a backpack, a head with hair
 * and a cap or not. True sizes next to Bubu (150 on the trail, a small
 * plush): a grown-up is about 1.70 m (≈ 430 units at 250 units/m, see the
 * hike's visual rules), a child of ten about 1.40 m.
 *
 * Scenes may draw them smaller, all with the same scale.
 */

/**
 * @typedef {object} HikerLook
 * @property {string} jacket
 * @property {string} trousers
 * @property {string} hair
 * @property {string} [skin]
 * @property {string} [pack]      the backpack's colour
 * @property {'none' | 'cap' | 'beanie' | 'bun' | 'long'} [head]
 * @property {boolean} [stick]    a walking stick (the grandmother)
 */

/**
 * A hiker standing (or walking, with `step`), feet at (x, y), `h` tall,
 * facing right (`facing: -1` mirrors).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} h
 * @param {HikerLook} look
 * @param {{facing?: number, step?: number, wave?: number}} [o]  step: 0..1 of a stride; wave: raise an arm 0..1
 */
export function drawHiker(c, x, y, h, look, o = {}) {
  const s = h / 100;
  const skin = look.skin ?? '#f1c49c';
  const swing = o.step !== undefined ? Math.sin(o.step * Math.PI * 2) : 0;
  c.save();
  c.translate(x, y);
  c.scale((o.facing ?? 1) * s, s);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // the backpack, behind
  if (look.pack) {
    c.fillStyle = look.pack;
    roundRect(c, -19, -74, 14, 30, 5);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)';
    roundRect(c, -19, -56, 14, 8, 3);
    c.fill();
  }
  // the legs, in trousers, with boots
  for (const [k, dark] of [[1, true], [-1, false]]) {
    const a = swing * 0.35 * k;
    c.save();
    c.translate(0, -46);
    c.rotate(a);
    c.strokeStyle = dark ? shade(look.trousers) : look.trousers;
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, 40);
    c.stroke();
    c.fillStyle = '#4a3324';
    roundRect(c, -5, 38, 15, 8, 3);
    c.fill();
    c.restore();
  }
  // the jacket
  c.fillStyle = look.jacket;
  roundRect(c, -12, -78, 24, 36, 9);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(c, -9, -75, 6, 28, 3);
  c.fill();
  // the arms (one waving, maybe), the stick
  const wave = o.wave ?? 0;
  c.strokeStyle = shade(look.jacket);
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(4, -72);
  if (wave > 0) c.lineTo(10 + 6 * wave, -92 - 10 * wave + Math.sin(Date.now() / 120) * 3 * wave);
  else c.lineTo(6 - swing * 6, -48);
  c.stroke();
  if (look.stick) {
    c.strokeStyle = '#7a5532';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(9, -50);
    c.lineTo(14, 0);
    c.stroke();
  }
  // the neck and the head
  c.fillStyle = skin;
  c.fillRect(-3, -84, 6, 7);
  c.beginPath();
  c.arc(2, -92, 10, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#2a1d14';
  c.beginPath();
  c.arc(7, -93, 1.4, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#a5523a';
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(7, -89, 2.4, 0.2, 1.4);
  c.stroke();
  // the hair, and a cap or a beanie
  c.fillStyle = look.hair;
  c.beginPath();
  c.arc(0, -95, 10, Math.PI * 0.95, Math.PI * 2.05);
  c.fill();
  if (look.head === 'long') {
    roundRect(c, -11, -96, 8, 22, 4);
    c.fill();
  } else if (look.head === 'bun') {
    c.beginPath();
    c.arc(-8, -100, 5, 0, Math.PI * 2);
    c.fill();
  } else if (look.head === 'cap') {
    c.fillStyle = look.pack ?? '#c0392b';
    c.beginPath();
    c.arc(1, -96, 10.5, Math.PI, Math.PI * 2);
    c.fill();
    c.fillRect(6, -97, 10, 3);
  } else if (look.head === 'beanie') {
    c.fillStyle = shade(look.jacket);
    c.beginPath();
    c.arc(1, -96, 11, Math.PI, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(1, -108, 3.5, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

/** A darker shade of a #rrggbb colour. @param {string} hex */
function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (/** @type {number} */ v) => Math.round(v * 0.72);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} w @param {number} h @param {number} r */
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
