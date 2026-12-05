/**
 * @file Animals of the high mountains, drawn in the game's style (flat
 * colours, round shapes, a lighter belly), for the hikes' missions: the
 * chamois of the crags, the marmot of the alpine meadows, the sheep
 * and the shepherd dogs of a sheepfold, and the brown bear of the forest.
 *
 * Every animal stands with its feet on (0, 0), looks left (or right with
 * `flip`) and is drawn `size` units long, so missions can keep their
 * sizes true to each other (a marmot is about a third of a chamois).
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';

/**
 * A chamois: a goat-like antelope of the crags, stocky, on strong legs.
 * In summer its coat is a warm reddish brown with a dark stripe along the
 * back; the lower legs are black; the face is pale cream, crossed by a
 * black band from the horn over the eye to the muzzle; the throat is pale;
 * the short black horns rise straight up and hook backwards at the tip.
 * Drawn in profile, looking left: 100 units from the nose to the tail,
 * about 100 up to the tips of the horns, the shoulder at about 60.
 * Its eyes are at (−52, −84) (see EYES in the missions that light them).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y     its feet
 * @param {number} size  its length
 * @param {{flip?: boolean, t?: number}} [o]
 */
export function drawChamois(c, x, y, size, o = {}) {
  const s = size / 100;
  const t = o.t ?? 0;
  const coat = '#8d5e3a';
  const coatFar = '#6f4a2e';
  const dark = '#2a1d15';
  const pale = '#f1e6cf';
  c.save();
  c.translate(x, y);
  c.scale(o.flip ? -s : s, s);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const swing = Math.sin(t * 2) * 1.5;
  const nod = Math.sin(t * 1.3) * 1.2;
  // the shadow on the rock
  c.fillStyle = 'rgba(0,0,0,0.18)';
  c.beginPath();
  c.ellipse(0, 0, 40, 4, 0, 0, Math.PI * 2);
  c.fill();
  // the far legs, a little darker
  leg(c, -24 - swing, -40, -26 - swing, 0, coatFar, dark, false);
  leg(c, 26 + swing, -42, 24 + swing, 0, coatFar, dark, true);
  // the body: deep chest, straight back, round rump
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-36, -46);
  c.bezierCurveTo(-38, -58, -32, -64, -24, -64);
  c.bezierCurveTo(-6, -66, 14, -64, 30, -62);
  c.bezierCurveTo(42, -60, 44, -46, 38, -38);
  c.bezierCurveTo(30, -32, 14, -34, 0, -34);
  c.bezierCurveTo(-14, -34, -30, -34, -36, -46);
  c.closePath();
  c.fill();
  // the dark stripe along the back, the darker flank under it
  c.strokeStyle = dark;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-22, -63);
  c.bezierCurveTo(-4, -65, 14, -63, 32, -61);
  c.stroke();
  c.fillStyle = 'rgba(40,25,15,0.25)';
  c.beginPath();
  c.ellipse(4, -38, 30, 5, 0, 0, Math.PI * 2);
  c.fill();
  // the short dark tail
  c.fillStyle = dark;
  c.beginPath();
  c.ellipse(41, -56, 2.6, 4.6, 0.4, 0, Math.PI * 2);
  c.fill();
  // the near legs: the strong thigh and bent hock behind, the straight foreleg in front
  leg(c, 28 - swing, -44, 30 - swing, 0, coat, dark, true);
  leg(c, -28 + swing, -42, -30 + swing, 0, coat, dark, false);
  // the neck, rising forward from the chest
  c.save();
  c.translate(0, nod);
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-22, -62);
  c.bezierCurveTo(-30, -74, -36, -84, -44, -90);
  c.lineTo(-54, -84);
  c.bezierCurveTo(-48, -72, -44, -58, -38, -46);
  c.closePath();
  c.fill();
  // the pale throat
  c.fillStyle = pale;
  c.beginPath();
  c.moveTo(-53, -80);
  c.bezierCurveTo(-50, -72, -46, -66, -42, -60);
  c.lineTo(-46, -72);
  c.closePath();
  c.fill();
  // the head: pale, long, the muzzle pointing down and forward
  c.beginPath();
  c.moveTo(-42, -94);
  c.bezierCurveTo(-50, -96, -58, -88, -62, -78);
  c.bezierCurveTo(-63, -74, -59, -72, -56, -74);
  c.bezierCurveTo(-52, -78, -46, -82, -40, -86);
  c.closePath();
  c.fill();
  // the black band from the horn over the eye down to the muzzle
  c.strokeStyle = dark;
  c.lineWidth = 3.4;
  c.beginPath();
  c.moveTo(-45, -93);
  c.quadraticCurveTo(-51, -86, -58, -77);
  c.stroke();
  c.fillStyle = dark;
  c.beginPath();
  c.ellipse(-60, -75, 2.6, 2, 0.5, 0, Math.PI * 2);
  c.fill();
  // the eye, in the band, with a glint
  c.fillStyle = '#120c08';
  c.beginPath();
  c.arc(-52, -84, 2, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.8)';
  c.beginPath();
  c.arc(-52.6, -84.6, 0.7, 0, Math.PI * 2);
  c.fill();
  // the pointed ear, laid back
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-41, -91);
  c.quadraticCurveTo(-34, -98, -29, -97);
  c.quadraticCurveTo(-33, -91, -39, -88);
  c.closePath();
  c.fill();
  c.fillStyle = pale;
  c.beginPath();
  c.moveTo(-39, -91);
  c.quadraticCurveTo(-34, -95, -31, -96);
  c.quadraticCurveTo(-34, -92, -38, -89.5);
  c.closePath();
  c.fill();
  // the horns: straight up, hooked backwards at the tip (the far one behind)
  c.strokeStyle = '#151010';
  for (const [hx, w] of [[3, 2.2], [0, 2.8]]) {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(-46 + hx, -94);
    c.bezierCurveTo(-48 + hx, -102, -47 + hx, -108, -42 + hx, -109);
    c.quadraticCurveTo(-38 + hx, -109, -38.5 + hx, -104);
    c.stroke();
  }
  c.restore();
  c.restore();
}

/**
 * A leg of the chamois: brown above, black below, with a small hoof.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x0 @param {number} y0  where it leaves the body
 * @param {number} x1 @param {number} y1  the hoof
 * @param {string} coat @param {string} dark
 * @param {boolean} hind  a hind leg: a thick thigh and a bent hock
 */
function leg(c, x0, y0, x1, y1, coat, dark, hind) {
  const kx = hind ? x1 + 5 : x1 - 1;
  const ky = hind ? -20 : -18;
  c.strokeStyle = coat;
  c.lineWidth = hind ? 11 : 8;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(kx, ky);
  c.stroke();
  c.strokeStyle = dark;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(kx, ky + 2);
  c.lineTo(x1, y1 - 3);
  c.stroke();
  c.fillStyle = '#111';
  c.beginPath();
  c.moveTo(x1 - 4, y1);
  c.lineTo(x1 + 3, y1);
  c.lineTo(x1 + 1, y1 - 4);
  c.lineTo(x1 - 3, y1 - 4);
  c.closePath();
  c.fill();
}

/**
 * A marmot: a plump, sandy-brown rodent, standing up on its hind legs to
 * look out (or sitting low), with small round ears and a dark tail.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y     its feet
 * @param {number} size  its height when standing
 * @param {{up?: number}} [o]  up: 0 sitting low … 1 standing up on guard
 */
export function drawMarmot(c, x, y, size, o = {}) {
  const s = size / 100;
  const up = o.up ?? 1;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const h = 60 + 40 * up;
  c.fillStyle = '#8a6a48';
  c.beginPath();
  c.ellipse(0, -h / 2, 26, h / 2, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#b8936a';
  c.beginPath();
  c.ellipse(0, -h / 2 + 8, 16, h / 2 - 12, 0, 0, Math.PI * 2);
  c.fill();
  // head, ears, eyes and nose
  c.fillStyle = '#7a5c3e';
  fillCircle(c, 0, -h - 6, 18);
  fillCircle(c, -14, -h - 18, 6);
  fillCircle(c, 14, -h - 18, 6);
  c.fillStyle = '#d9c3a3';
  c.beginPath();
  c.ellipse(0, -h, 10, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1b1b1b';
  fillCircle(c, -7, -h - 10, 2.6);
  fillCircle(c, 7, -h - 10, 2.6);
  fillCircle(c, 0, -h - 2, 3);
  // front paws held up while standing
  c.fillStyle = '#5e452f';
  if (up > 0.5) {
    fillCircle(c, -9, -h * 0.66, 5);
    fillCircle(c, 9, -h * 0.66, 5);
  }
  c.restore();
}

/**
 * A sheep of the Carpathian sheepfolds (a țurcană): a thick, curly cream
 * fleece, a dark face with drooping ears, thin dark legs with small hooves.
 * Drawn looking left (right with `flip`), 100 units long, about 70 tall.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} size  its length
 * @param {{flip?: boolean, t?: number}} [o]
 */
export function drawSheep(c, x, y, size, o = {}) {
  const s = size / 100;
  const t = o.t ?? 0;
  c.save();
  c.translate(x, y);
  c.scale(o.flip ? -s : s, s);
  c.lineCap = 'round';
  // the shadow on the grass
  c.fillStyle = 'rgba(0,0,0,0.16)';
  c.beginPath();
  c.ellipse(0, 0, 40, 4, 0, 0, Math.PI * 2);
  c.fill();
  // thin dark legs (the far ones darker), small hooves
  for (const [lx, far] of [[-22, true], [26, true], [-28, false], [20, false]]) {
    c.strokeStyle = far ? '#1d1a18' : '#2e2925';
    c.lineWidth = 5.5;
    c.beginPath();
    c.moveTo(lx, -28);
    c.lineTo(lx + (far ? 1 : -1), -3);
    c.stroke();
    c.fillStyle = '#111';
    c.fillRect(lx - 3.5, -4, 7, 4);
  }
  // the fleece: a deep body of curls, a shade under the belly
  c.fillStyle = '#d9d1c0';
  for (const [bx, by, r] of [[-26, -34, 15], [-8, -30, 16], [12, -30, 16], [30, -34, 14]]) {
    c.beginPath();
    c.arc(bx, by, r, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#f4efe3';
  for (const [bx, by, r] of [[-30, -44, 14], [-14, -50, 16], [4, -52, 17], [22, -49, 16], [36, -42, 12], [-20, -38, 14], [14, -38, 15]]) {
    c.beginPath();
    c.arc(bx, by, r, 0, Math.PI * 2);
    c.fill();
  }
  // the curls of the fleece
  c.strokeStyle = 'rgba(170,155,130,0.55)';
  c.lineWidth = 1.6;
  for (const [cx, cy] of [[-20, -52], [-2, -56], [16, -54], [30, -46], [-28, -40], [6, -42], [22, -38], [-12, -40]]) {
    c.beginPath();
    c.arc(cx, cy, 4, 0.4, Math.PI * 1.6);
    c.stroke();
  }
  // the short tail
  c.fillStyle = '#efe8da';
  c.beginPath();
  c.ellipse(46, -40, 5, 9, 0.3, 0, Math.PI * 2);
  c.fill();
  // the head, grazing or looking up now and then: dark, long, with drooping ears
  const nod = Math.max(0, Math.sin(t * 0.9)) * 10;
  c.save();
  c.translate(-38, -46 + nod);
  c.rotate(nod * 0.03);
  c.fillStyle = '#2b2622';
  c.beginPath();
  c.moveTo(4, -10);
  c.bezierCurveTo(-4, -14, -14, -8, -18, 4);
  c.bezierCurveTo(-20, 10, -14, 14, -8, 12);
  c.bezierCurveTo(-2, 8, 6, 2, 8, -4);
  c.closePath();
  c.fill();
  c.beginPath();
  c.ellipse(2, -10, 9, 4, 0.5, 0, Math.PI * 2);
  c.fill();
  // the ear, hanging down, and the eye
  c.fillStyle = '#3a332d';
  c.beginPath();
  c.ellipse(6, -2, 3.5, 9, -0.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#d8cfa0';
  c.beginPath();
  c.arc(-6, -4, 1.8, 0, Math.PI * 2);
  c.fill();
  // the curly wool on the top of its head
  c.fillStyle = '#f4efe3';
  c.beginPath();
  c.arc(2, -12, 6, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.restore();
}

/**
 * A big Carpathian shepherd dog of a sheepfold: grey-and-cream, with a
 * thick coat and a heavy tail.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} size  its length
 * @param {{flip?: boolean, alert?: number}} [o]  alert: 0 lying calm … 1 standing, barking
 */
export function drawSheepdog(c, x, y, size, o = {}) {
  const s = size / 100;
  const alert = o.alert ?? 0;
  c.save();
  c.translate(x, y);
  c.scale(o.flip ? -s : s, s);
  const lift = alert * 16;
  const by = -30 - lift;
  // legs: short under the thick coat when lying, longer when standing
  c.fillStyle = '#6e6c64';
  for (const lx of [-30, -16, 20, 32]) fillRoundRect(c, lx - 5, by + 6, 11, -by - 6, 4, '#6e6c64');
  // the thick coat, in fluffy lumps
  c.fillStyle = '#8c8a80';
  for (const [fx, fy, r] of [[-26, 0, 22], [-4, -4, 24], [18, -2, 23], [34, 4, 18], [0, 10, 20]]) fillCircle(c, fx, by + fy, r);
  c.fillStyle = '#d8d0bc';
  c.beginPath();
  c.ellipse(-6, by + 16, 28, 9, 0, 0, Math.PI * 2);
  c.fill();
  // head with a dark muzzle and hanging ears
  c.fillStyle = '#8c8a80';
  fillCircle(c, -44, by - 14, 18);
  c.fillStyle = '#3d3b37';
  c.beginPath();
  c.ellipse(-59, by - 9, 10, 8, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(-36, by - 22, 7, 12, 0.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1b1b1b';
  fillCircle(c, -50, by - 18, 2.5);
  if (alert > 0.5) {
    // barking: the mouth open
    c.fillStyle = '#7a2a2a';
    c.beginPath();
    c.ellipse(-60, by - 2, 6, 3 + alert * 2, 0, 0, Math.PI * 2);
    c.fill();
  }
  // the tail
  c.strokeStyle = '#8c8a80';
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(44, by);
  c.quadraticCurveTo(62, by - 6 - alert * 22, 58, by + 22 - alert * 10);
  c.stroke();
  c.restore();
}

/**
 * A brown bear (urs brun), walking on all fours: a heavy body with the hump
 * of muscle over the shoulders, a big round head with small round ears, a
 * long muzzle, thick legs and wide paws; the coat a deep brown, lighter on
 * the back. Drawn in profile, looking left: 100 units from the nose to
 * the rump, the shoulder at about 55 (a grown bear: about 2 m long and 1 m
 * at the shoulder; a cub of its first spring: about a third of that).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y     its feet
 * @param {number} size  its length
 * @param {{flip?: boolean, t?: number, walk?: number, up?: number}} [o]
 *   walk: 0..1 how much it walks (legs swing); up: 0..1 its head raised to look
 */
export function drawBear(c, x, y, size, o = {}) {
  const s = size / 100;
  const t = o.t ?? 0;
  const swing = Math.sin(t * 5) * 4 * (o.walk ?? 0);
  const up = o.up ?? 0;
  const coat = '#6b4526';
  const far = '#563720';
  const light = '#86592f';
  c.save();
  c.translate(x, y);
  c.scale(o.flip ? -s : s, s);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,0.18)';
  c.beginPath();
  c.ellipse(0, 0, 50, 5, 0, 0, Math.PI * 2);
  c.fill();
  // the far legs
  c.fillStyle = far;
  fillRoundRect(c, -30 + swing, -34, 15, 34, 6);
  fillRoundRect(c, 24 - swing, -34, 15, 34, 6);
  // the body: the hump of muscle over the shoulders, the back sloping to a round rump
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(-36, -28);
  c.bezierCurveTo(-42, -46, -30, -58, -16, -62);
  c.bezierCurveTo(-6, -66, 6, -60, 20, -54);
  c.bezierCurveTo(38, -52, 54, -44, 50, -26);
  c.bezierCurveTo(46, -16, 20, -16, -6, -18);
  c.bezierCurveTo(-20, -18, -32, -20, -36, -28);
  c.closePath();
  c.fill();
  // the lighter fur along the hump and the back, and the shaded belly
  c.strokeStyle = light;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-26, -58);
  c.bezierCurveTo(-14, -64, -2, -62, 18, -53);
  c.stroke();
  c.fillStyle = far;
  c.beginPath();
  c.ellipse(8, -20, 34, 5, 0, 0, Math.PI * 2);
  c.fill();
  // the near legs and paws
  c.fillStyle = coat;
  fillRoundRect(c, -24 - swing, -34, 17, 34, 7);
  fillRoundRect(c, 30 + swing, -32, 17, 32, 7);
  c.fillStyle = '#3e2715';
  fillRoundRect(c, -27 - swing, -5, 21, 6, 3);
  fillRoundRect(c, 27 + swing, -5, 21, 6, 3);
  // the head, a little raised when it looks up
  c.save();
  c.translate(-34, -40 - 6 * up);
  c.rotate(-0.35 * up);
  c.fillStyle = coat;
  fillCircle(c, -6, -2, 15);
  c.beginPath();
  c.ellipse(-22, 4, 13, 8, 0.15, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#c9a27a';
  c.beginPath();
  c.ellipse(-26, 6, 8, 5, 0.15, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1f140c';
  fillCircle(c, -33, 4, 3.5);
  fillCircle(c, -12, -6, 2.2);
  c.fillStyle = coat;
  fillCircle(c, 2, -15, 6);
  c.fillStyle = '#3e2715';
  fillCircle(c, 2, -15, 3);
  c.restore();
  c.restore();
}
