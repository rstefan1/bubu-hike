/**
 * @file Tomiță, the red squirrel of the autumn hike (Sciurus vulgaris): a
 * rusty-red coat, a cream belly, the ear tufts it grows in autumn, a big
 * bushy tail. He is always the same red (no gear option).
 *
 * Size: Tomiță is drawn as big as Bubu (the user's choice): give `size`
 * the size Bubu has in the same scene (150 on the trail).
 *
 * Poses: sitting up (holding a nut, or not), running along a branch, and
 * clinging head down to a trunk. Drawn facing right; `facing: -1` mirrors.
 */

/** His body's share of the size given (see drawSquirrel). */
const BODY = 0.8;
const FUR = '#b9552a';
const FUR_LIGHT = '#d9773c';
const FUR_DARK = '#8a3a1a';
const BELLY = '#f3e6cf';
const NUT = '#9a6a35';

/**
 * @typedef {object} SquirrelOptions
 * @property {'sit' | 'run' | 'cling'} [pose='sit']
 * @property {number} [facing=1]   1 right, -1 left
 * @property {number} [t=0]        seconds, for the tail and the ears
 * @property {boolean} [nut=false] a hazelnut in his paws (sitting) or mouth (running)
 * @property {number} [step=0]     0..1, the stride while running
 */

/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x     his feet (sitting), the middle of his belly line (running)
 * @param {number} y
 * @param {number} size  the height of a sitting squirrel, without the tail
 * @param {SquirrelOptions} [o]
 */
export function drawSquirrel(c, x, y, size, o = {}) {
  // (Bubu's picture has a margin round her: her plush body is about 4/5 of
  // her size, and so is his body, ears included, without the tail)
  const s = (size * BODY) / 100;
  c.save();
  c.translate(x, y);
  c.scale((o.facing ?? 1) * s, s);
  if (o.pose === 'run') drawRunning(c, o);
  else if (o.pose === 'cling') {
    c.rotate(Math.PI / 2);
    drawRunning(c, { ...o, step: 0.3 });
  } else drawSitting(c, o);
  c.restore();
}

/**
 * The bushy tail: a plume curling up from the rump, its tip bent forward,
 * lighter hairs along it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} sway  radians
 */
function drawTail(c, sway) {
  c.save();
  c.translate(-14, -14);
  c.rotate(sway);
  c.fillStyle = FUR_DARK;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-46, -6, -52, -64, -30, -98);
  c.bezierCurveTo(-18, -116, 10, -118, 16, -100);
  c.bezierCurveTo(4, -104, -10, -96, -12, -84);
  c.bezierCurveTo(-18, -52, -8, -20, 12, -8);
  c.closePath();
  c.fill();
  c.fillStyle = FUR;
  c.beginPath();
  c.moveTo(-2, -4);
  c.bezierCurveTo(-40, -10, -44, -62, -26, -92);
  c.bezierCurveTo(-16, -108, 4, -110, 10, -100);
  c.bezierCurveTo(-2, -100, -12, -92, -14, -80);
  c.bezierCurveTo(-18, -50, -8, -22, 10, -10);
  c.closePath();
  c.fill();
  // the long hairs of the plume
  c.strokeStyle = FUR_LIGHT;
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const px = -30 * Math.sin(u * 2.6) - 6;
    const py = -10 - u * 88;
    c.moveTo(px, py);
    c.lineTo(px - 10, py - 6);
  }
  c.stroke();
  c.restore();
}

/** The ears with their autumn tufts. @param {CanvasRenderingContext2D} c @param {number} hx @param {number} hy @param {number} t */
function drawEars(c, hx, hy, t) {
  const flick = Math.max(0, Math.sin(t * 1.7)) ** 8 * 0.25;
  for (const [dx, tilt] of [[-7, -0.15], [4, 0.1 + flick]]) {
    c.save();
    c.translate(hx + dx, hy - 12);
    c.rotate(tilt);
    c.fillStyle = FUR;
    c.beginPath();
    c.moveTo(-6, 4);
    c.lineTo(0, -14);
    c.lineTo(6, 4);
    c.closePath();
    c.fill();
    c.fillStyle = '#e9b48c';
    c.beginPath();
    c.moveTo(-3, 2);
    c.lineTo(0, -8);
    c.lineTo(3, 2);
    c.closePath();
    c.fill();
    // the tufts
    c.strokeStyle = FUR_DARK;
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -13);
    c.lineTo(-3, -22);
    c.moveTo(0, -13);
    c.lineTo(1, -23);
    c.moveTo(0, -13);
    c.lineTo(4, -21);
    c.stroke();
    c.restore();
  }
}

/** The head: round, a short snout, a shiny dark eye. @param {CanvasRenderingContext2D} c @param {number} hx @param {number} hy @param {number} t */
function drawHead(c, hx, hy, t) {
  drawEars(c, hx, hy, t);
  c.fillStyle = FUR;
  c.beginPath();
  c.arc(hx, hy, 15, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(hx + 13, hy + 4, 10, 8, 0.2, 0, Math.PI * 2);
  c.fill();
  // the cream cheek and chin
  c.fillStyle = BELLY;
  c.beginPath();
  c.ellipse(hx + 10, hy + 9, 8, 5, 0.2, 0, Math.PI * 2);
  c.fill();
  // the eye, with a blink now and then
  const blink = (t % 4.3) < 0.12;
  c.fillStyle = '#1d120c';
  c.beginPath();
  if (blink) c.ellipse(hx + 6, hy - 2, 4, 1, 0, 0, Math.PI * 2);
  else c.arc(hx + 6, hy - 2, 4, 0, Math.PI * 2);
  c.fill();
  if (!blink) {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(hx + 7.4, hy - 3.4, 1.4, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#3a1f12';
  c.beginPath();
  c.arc(hx + 22, hy + 2, 2.6, 0, Math.PI * 2);
  c.fill();
}

/** A hazelnut. @param {CanvasRenderingContext2D} c @param {number} x @param {number} y */
function drawNut(c, x, y) {
  c.fillStyle = NUT;
  c.beginPath();
  c.ellipse(x, y, 6, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#c99a5c';
  c.beginPath();
  c.ellipse(x - 2, y - 2, 2, 3, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#6e4a24';
  c.fillRect(x - 4, y - 8, 8, 3);
}

/** Sitting up, the tail curled up behind his back. @param {CanvasRenderingContext2D} c @param {SquirrelOptions} o */
function drawSitting(c, o) {
  const t = o.t ?? 0;
  drawTail(c, Math.sin(t * 2.2) * 0.05);
  // the haunch and the long hind foot
  c.fillStyle = FUR_DARK;
  c.beginPath();
  c.ellipse(6, -3, 16, 5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = FUR;
  c.beginPath();
  c.ellipse(-2, -40, 22, 32, -0.18, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(-6, -14, 19, 14, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = BELLY;
  c.beginPath();
  c.ellipse(9, -38, 11, 24, -0.18, 0, Math.PI * 2);
  c.fill();
  drawHead(c, 12, -76, t);
  // the front paws, at the chest, holding the nut
  if (o.nut) drawNut(c, 22, -52);
  c.fillStyle = FUR;
  c.beginPath();
  c.ellipse(17, -50, 6, 4, 0.4, 0, Math.PI * 2);
  c.ellipse(22, -46, 6, 4, -0.2, 0, Math.PI * 2);
  c.fill();
}

/** Running along a branch, the tail streaming out behind. @param {CanvasRenderingContext2D} c @param {SquirrelOptions} o */
function drawRunning(c, o) {
  const t = o.t ?? 0;
  const st = o.step ?? 0;
  const bound = Math.sin(st * Math.PI * 2);
  c.save();
  c.translate(0, -18 - Math.abs(bound) * 8);
  // the tail, out behind and a little up, waving
  c.fillStyle = FUR;
  c.beginPath();
  c.moveTo(-28, -6);
  c.bezierCurveTo(-60, -10 + bound * 6, -96, -30, -100, -56 + bound * 8);
  c.bezierCurveTo(-84, -44, -66, -30, -44, 4);
  c.closePath();
  c.fill();
  c.strokeStyle = FUR_LIGHT;
  c.lineWidth = 2.4;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    c.moveTo(-34 - u * 58, -6 - u * 36);
    c.lineTo(-40 - u * 58, -14 - u * 36);
  }
  c.stroke();
  // the legs, stretched and gathered by turns
  c.fillStyle = FUR_DARK;
  c.beginPath();
  c.ellipse(20 + bound * 8, 12, 9, 4, 0, 0, Math.PI * 2);
  c.ellipse(-22 - bound * 8, 12, 10, 4, 0, 0, Math.PI * 2);
  c.fill();
  // the long body, the cream belly under it
  c.fillStyle = FUR;
  c.beginPath();
  c.ellipse(0, -4, 34, 15, -0.05, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = BELLY;
  c.beginPath();
  c.ellipse(4, 5, 24, 6, -0.05, 0, Math.PI * 2);
  c.fill();
  drawHead(c, 36, -14, t);
  if (o.nut) drawNut(c, 58, -10);
  c.restore();
}
