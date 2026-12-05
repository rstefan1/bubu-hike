/**
 * @file Renders the world of a hike: sky, landscape, the trail and its
 * places, and the hiker with Bubu.
 *
 * It plays the part the shared WorldView plays in the train game (that one
 * draws a train, so it is not part of the shared code here): the campaign,
 * the mission director and the shared missions talk to this object with
 * the same names (train, snap, zoomOn, applyZoom, unzoom, lookAhead,
 * showSpan, frameBand, revealDown, trainToStage, bubuAtStage, drawTinted,
 * glowStrength, light, flags…). "train" is the hiker here: whoever carries
 * Bubu along the trail.
 *
 * The camera methods are the shared WorldView's, copied as they are; when
 * the camera is one day split out of the shared WorldView, this file keeps
 * only the drawing.
 *
 * Walking pace: the journey moves at the speed of a train (the shared
 * motion plan); the hiker walks the same journey at {@link PACE} of that
 * on screen, so the trail and the landscape move at a walker's speed while
 * the timetable, the progress bar and the missions' timing stay those of
 * the shared journey. Everything drawn uses "view distances" (journey
 * distance × PACE).
 *
 * Climbing: on the hikes in the high mountains the trail rises and falls
 * (profile.js, drawn by trail.js); the hiker stays at the same height on
 * screen, the trail rises ahead and falls behind, and the far and middle
 * layers of the landscape sink as the hiker climbs (from a summit, the
 * mountains around are seen from above).
 *
 * Drawing order (back to front):
 *
 *   sky → far layer → mid layer → near layer (+ places, trail signs, trail)
 *       → hiker → what lies on the trail (footbridges)
 */

import { approach, clamp, smoothstep } from '../../../shared/js/core/math.js';
import { BandCompositor } from '../../../shared/js/gfx/compositor.js';
import { LAYERS, Landscape } from '../../../shared/js/world/landscape.js';
import { lightAt } from '../../../shared/js/world/lighting.js';
import { Sky } from '../../../shared/js/world/sky.js';
import { TRACK_Y } from '../../../shared/js/world/track.js';
import { SUMMER } from './biomes/summer.js';
import { TrailProfile } from './profile.js';
import { ALPINE_SLOPE, TRAIL_Y, drawTrail, drawTrailBack } from './trail.js';
import { TrailFeatures } from './trail-features.js';

/** How fast the hiker moves on screen, as a share of the journey's (train) speed. */
export const PACE = 0.5;

/** Phones held sideways (as in the CSS): little height. */
const LOW_SCREEN = window.matchMedia?.('(max-height: 520px) and (orientation: landscape)');
/** The most {@link TrailView#frameBand} raises the camera. */
const MAX_FRAME_LIFT = 320;
/** How quickly a limited pan gathers or loses speed (stage units/s²). */
const PAN_EASE = 320;
/** How far the far and the middle layers sink on the highest point of a hike (stage units). */
const SINK = { far: 70, mid: 150 };
/**
 * The middle layer's ground ends at y 800, and the grass behind the trail
 * reaches 22 (half the trail) + about 22 above the trail's middle: the
 * middle layer sinks so its end stays under that grass (sink ≥ the trail's
 * lowest point on screen − this).
 */
const MID_GROUND_END = 800 + 40;
/** The far layer's foot (y 720) must stay behind the middle hills (their lowest edge, about 668). */
const FAR_BELOW_MID = 40;
/** Where the hiker walks on screen, as a share of the visible width: room ahead to see what comes. */
const HIKER_AT = 0.36;

/**
 * Who carries Bubu: what the view needs from a hiker renderer (see
 * mountain/js/hiker/child-hiker.js).
 * @typedef {object} Hiker
 * @property {number} length
 * @property {number} [lamp]  how dark it is, 0..1 (set every frame: a hiker may carry a lantern)
 * @property {(c: CanvasRenderingContext2D, x: number, y: number, groundAt?: (dx: number) => number) => void} [drawLight]
 *   what the hiker's lantern lights, over the darkness of the night
 * @property {number} [behind]  how much room it needs behind its front (stage units: a dog behind Bubu)
 * @property {(dt: number, speed: number, distance: number) => void} update
 * @property {(c: CanvasRenderingContext2D, x: number, y: number, groundAt?: (dx: number) => number) => void} draw
 *   groundAt: the trail's y dx ahead (or behind) of the hiker, relative to y (a companion walks on it)
 * @property {(kind: 'joy' | 'sad') => void} react
 * @property {(visible: boolean, instant?: boolean) => void} setBubuVisible
 * @property {() => boolean} spin
 * @property {(x: number) => void} lookAt
 * @property {(x: number, y: number) => boolean} bubuAt
 */

/**
 * The colours of a hike's season: the palette of its landscape and the
 * slope the trail is cut into (fallen leaves, autumn flowers...).
 * @typedef {object} SeasonLook
 * @property {import('../../../shared/js/world/biomes/terrain.js').Palette} palette
 * @property {import('./trail.js').SlopeStyle} slope
 */

export class TrailView {
  /**
   * @param {import('../../../shared/js/core/stage.js').Stage} stage
   * @param {import('../../../shared/js/journey/journey.js').Journey} journey
   * @param {object} parts
   * @param {Hiker} parts.hiker
   * @param {Readonly<Record<string, import('../../../shared/js/world/biomes/index.js').Biome>>} parts.biomes
   * @param {import('./trail-features.js').TrailFeaturesData} parts.features
   * @param {SeasonLook} [parts.look]  the colours of the season (summer by default)
   */
  constructor(stage, journey, { hiker, biomes, features, look }) {
    this.stage = stage;
    this.journey = journey;
    const route = journey.route;
    this.compositor = new BandCompositor();
    this.sky = new Sky(stage);
    // the hike's biomes, in the colours of its season (summer, unless the hike says otherwise)
    const palette = look?.palette ?? SUMMER;
    /** The colours of the slope the trail is cut into. */
    this.slope = look?.slope ?? ALPINE_SLOPE;
    this.landscape = new Landscape(stage, this.compositor, d => route.biomeAt(d / PACE), { biomes, palette: () => palette });
    this.places = new TrailFeatures(route, features, PACE);
    /**
     * Draws what the missions put on the trail or behind it (a rock, a patch
     * of mud, a footbridge): after the landscape and before the hiker, so she
     * walks in front of it, not behind it. Set by the game.
     * @type {((c: CanvasRenderingContext2D) => void) | null}
     */
    this.drawBehindHiker = null;
    this.profile = new TrailProfile(route, features.profile ?? null, PACE);
    /**
     * What stands on the slope behind a sloping trail: drawn by the biome at
     * that point of the trail (its `back()`, see biomes/alpine.js).
     * @type {import('./trail.js').BackDrawer}
     */
    /** @param {number} dx */
    this.groundAt = dx => this.profile.heightAt(this.distance) - this.profile.heightAt(this.distance + dx);
    this.drawBack = (c, x, groundY, r, k, seed) => {
      const biome = /** @type {any} */ (biomes[route.biomeAt((this.distance + x - this.anchorX) / PACE)]);
      biome?.back?.(c, x, groundY, r, k, seed);
    };
    /** The hiker, under the name the shared code uses for whoever carries Bubu. */
    this.train = hiker;
    this.cameraY = 0;
    this.minLift = 0;
    this.pan = 0;
    this.panTarget = 0;
    this.panMax = 0;
    this.panSpeed = 0;
    /** @type {{x: number, y: number, k: number}} */
    this.zoomFocus = { x: 0, y: 0, k: 1 };
    this.zoom = 0;
    this.zoomTarget = 0;
    this.time = 0;
    /** @type {ReadonlySet<string>} */
    this.flags = new Set();
    this.light = lightAt(journey.clock, route.sky);
    /** No snow in summer (the shared missions read it). */
    this.cover = 0;
    this.snow = { intensity: 0 };
  }

  /** How far the hiker has walked, in view units. */
  get distance() {
    return this.journey.distance * PACE;
  }

  /**
   * What the shared code asks of "the features" of the world: the kind of
   * place at a journey distance (no tunnels or viaducts on a trail, so the
   * camera is never lifted over a valley).
   */
  get features() {
    const places = this.places;
    return {
      placeAt: (/** @type {number} */ d) => places.placeAt(d * PACE),
      cameraLift: () => 0,
    };
  }

  /**
   * Where the hiker normally walks on screen: a little left of the middle,
   * with room ahead, but never so far left that a companion walking behind
   * is cut off by the edge (phones held upright).
   */
  get baseAnchorX() {
    const stage = this.stage;
    const width = stage.viewRight - stage.viewLeft;
    return stage.viewLeft + Math.min(width * 0.6, Math.max(width * HIKER_AT, this.train.behind ?? 0));
  }

  /**
   * The lowest point of the trail on screen now (stage units, y downwards;
   * TRAIL_Y where the hiker is): sampled across the screen.
   */
  lowestTrail() {
    if (this.profile.flat) return TRAIL_Y;
    const stage = this.stage;
    const h0 = this.profile.heightAt(this.distance);
    let lowest = 0;
    for (let i = 0; i <= 16; i++) {
      const x = stage.viewLeft - 60 + ((stage.viewRight - stage.viewLeft + 120) * i) / 16;
      lowest = Math.max(lowest, h0 - this.profile.heightAt(this.distance + x - this.anchorX));
    }
    return TRAIL_Y + lowest;
  }

  /** @param {number | null} share */
  lookAhead(share) {
    const stage = this.stage;
    this.panTarget = share === null ? 0 : Math.max(0, this.baseAnchorX - (stage.viewLeft + (stage.viewRight - stage.viewLeft) * share));
  }

  /**
   * @param {{left: number, right: number} | null} span
   * @param {number} [keepFront]
   */
  showSpan(span, keepFront) {
    if (!span) {
      this.panTarget = 0;
      return;
    }
    const stage = this.stage;
    const lo = stage.viewLeft - span.left;
    const hi = stage.viewRight - span.right;
    const base = this.baseAnchorX;
    let anchor = lo > hi ? (lo + hi) / 2 : clamp(base, lo, hi);
    if (keepFront !== undefined) anchor = clamp(anchor, stage.viewLeft + keepFront, stage.viewRight - 40);
    this.panTarget = base - anchor;
  }

  /**
   * @param {{top: number, bottom: number} | null} band
   * @param {{top: number, bottom: number}} [free]
   * @param {boolean} [anyScreen]
   */
  frameBand(band, free, anyScreen = false) {
    if (!band || !free || !(anyScreen || LOW_SCREEN?.matches)) {
      this.minLift = 0;
      return;
    }
    const lift = (band.top + band.bottom) / 2 - (free.top + free.bottom) / 2;
    this.minLift = clamp(lift, 0, MAX_FRAME_LIFT);
  }

  /**
   * @param {number | null} bottom
   * @param {boolean} [anyScreen]
   */
  revealDown(bottom, anyScreen = false) {
    if (bottom === null || !(anyScreen || LOW_SCREEN?.matches)) {
      this.minLift = 0;
      return;
    }
    this.minLift = clamp(bottom - this.stage.viewBottom, 0, MAX_FRAME_LIFT);
  }

  /** @param {{left: number, right: number, top: number, bottom: number} | null} region */
  zoomOn(region) {
    if (!region) {
      this.zoomTarget = 0;
      return;
    }
    const stage = this.stage;
    const k = Math.max(1, Math.min(
      (stage.viewRight - stage.viewLeft) / (region.right - region.left),
      (stage.viewBottom - stage.viewTop) / (region.bottom - region.top),
    ));
    this.zoomFocus = { x: (region.left + region.right) / 2, y: (region.top + region.bottom) / 2, k };
    this.zoomTarget = 1;
  }

  /** @returns {{k: number, ox: number, oy: number}} */
  get zoomTransform() {
    const f = this.zoomFocus;
    const z = smoothstep(0, 1, this.zoom);
    const k = 1 + (f.k - 1) * z;
    const stage = this.stage;
    const cx = f.x + ((stage.viewLeft + stage.viewRight) / 2 - f.x) * z;
    const cy = f.y + ((stage.viewTop + stage.viewBottom) / 2 - f.y) * z;
    const ox = clamp(cx - f.x * k, stage.viewRight * (1 - k), stage.viewLeft * (1 - k));
    const oy = clamp(cy - f.y * k, stage.viewBottom * (1 - k), stage.viewTop * (1 - k));
    return { k, ox, oy };
  }

  /** @param {CanvasRenderingContext2D} c */
  applyZoom(c) {
    if (this.zoom <= 0) return;
    const { k, ox, oy } = this.zoomTransform;
    c.translate(ox, oy);
    c.scale(k, k);
  }

  /**
   * @template {{x: number, y: number}} P
   * @param {P} p
   * @returns {P}
   */
  unzoom(p) {
    if (this.zoom <= 0) return p;
    const { k, ox, oy } = this.zoomTransform;
    return { ...p, x: (p.x - ox) / k, y: (p.y - oy) / k };
  }

  /** Screen x of the hiker. */
  get anchorX() {
    return this.baseAnchorX - this.pan;
  }

  /** Jumps to the journey's current situation without transitions. */
  snap() {
    this.cameraY = this.liftNow();
    this.train.update(0, 0, this.distance);
  }

  /** How much the camera rises on screens no taller than the stage (as in the shared WorldView). */
  get baseLift() {
    const tall = this.stage.viewBottom - this.stage.viewTop;
    return clamp((1050 - tall) * 0.5, 0, 75) * (1 - smoothstep(0, 1, this.zoom));
  }

  /** @private */
  liftNow() {
    return Math.max(this.minLift, this.baseLift);
  }

  /** @param {{x: number, y: number}} p  relative to the hiker's feet */
  trainToStage(p) {
    return { x: this.anchorX + p.x, y: TRACK_Y + p.y - this.cameraY };
  }

  /** @param {{x: number, y: number}} p */
  bubuAtStage(p) {
    return this.train.bubuAt(p.x - this.anchorX, p.y - TRAIL_Y + this.cameraY);
  }

  /** The hiker is not made of cars. */
  carAtStage() {
    return null;
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {number} top
   * @param {number} bottom
   * @param {(c: CanvasRenderingContext2D) => void} paint
   */
  drawTinted(c, top, bottom, paint) {
    c.save();
    c.translate(0, -this.cameraY);
    this.compositor.draw(c, top, bottom, paint, [this.light.wash]);
    c.restore();
  }

  get glowStrength() {
    return smoothstep(0.25, 0.8, this.light.night);
  }

  /** @param {number} dt */
  update(dt) {
    this.time += dt;
    const j = this.journey;
    this.train.update(dt, j.speed * PACE, this.distance);
    this.cameraY = approach(this.cameraY, this.liftNow(), 1.6, dt);
    const pan = approach(this.pan, this.panTarget, 1.6, dt);
    if (this.panMax > 0 && dt > 0) {
      const max = Math.min(this.panMax, Math.sqrt(2 * PAN_EASE * Math.abs(this.panTarget - this.pan)));
      const want = clamp((pan - this.pan) / dt, -max, max);
      this.panSpeed += clamp(want - this.panSpeed, -PAN_EASE * dt, PAN_EASE * dt);
      this.pan += this.panSpeed * dt;
    } else {
      this.panSpeed = dt > 0 ? (pan - this.pan) / dt : 0;
      this.pan = pan;
    }
    this.zoom = approach(this.zoom, this.zoomTarget, 2.2, dt);
    if (Math.abs(this.zoom - this.zoomTarget) < 0.002) this.zoom = this.zoomTarget;
    this.stage.zoom = this.zoomTransform.k;
  }

  /** @param {CanvasRenderingContext2D} c  in stage units */
  draw(c) {
    const j = this.journey;
    const light = lightAt(j.clock, j.route.sky);
    this.light = light;
    const stage = this.stage;
    this.compositor.resize(stage.canvas);
    c.save();
    this.applyZoom(c);

    this.sky.draw(c, light, this.time);

    const view = { distance: this.distance + this.pan, cameraY: this.cameraY, cover: 0, light, viewBottom: stage.viewBottom };
    const glow = smoothstep(0.25, 0.8, light.night);
    const tview = {
      distance: this.distance,
      anchorX: this.anchorX,
      left: stage.viewLeft,
      right: stage.viewRight,
      top: Math.min(120, stage.viewTop + this.cameraY - 4),
      bottom: stage.viewBottom + this.cameraY + 4,
      profile: this.profile,
      h0: this.profile.heightAt(this.distance),
      back: this.drawBack,
      time: this.time,
      glow,
    };

    // the far layers sink as the hiker climbs (a camera "lower" for them: dy = −cameraY × parallaxY)
    // and wherever the trail on screen goes down below the hiker, the middle
    // layer goes down with it (its ground ends at y 800: it must always reach
    // down behind the trail, or the sky would show under it), and the far
    // layer with the middle one (its foot must stay behind the middle hills)
    const climb = this.profile.climbAt(this.distance);
    const mid = Math.max(climb * SINK.mid, this.lowestTrail() - MID_GROUND_END);
    const far = Math.max(climb * SINK.far, mid - FAR_BELOW_MID);
    const sinkFar = { ...view, cameraY: this.cameraY - far / LAYERS[0].parallaxY };
    const sinkMid = { ...view, cameraY: this.cameraY - mid / LAYERS[1].parallaxY };
    this.landscape.drawLayer(c, LAYERS[0], far ? sinkFar : view);
    this.landscape.drawLayer(c, LAYERS[1], mid ? sinkMid : view);
    this.landscape.drawLayer(c, LAYERS[2], view, {
      // tall places (the cliff of the cave portal) rise above the near layer, up to the top of the screen
      bandTop: Math.min(120, stage.viewTop + this.cameraY - 4),
      extra: b => {
        drawTrailBack(b, tview, this.slope);
        this.places.drawBack(b, tview);
        drawTrail(b, tview, this.slope);
        this.places.drawOverTrail(b, tview);
      },
      extraLights: l => this.places.drawLights(l, tview, glow),
    });

    this.drawBehindHiker?.(c);

    // the hiker shares the camera and the tint of the near layer
    c.save();
    c.translate(0, -this.cameraY);
    this.train.lamp = glow;
    this.compositor.draw(c, TRAIL_Y - 480, TRAIL_Y + 180, b => this.train.draw(b, this.anchorX, TRAIL_Y, this.groundAt), [light.wash]);
    if (glow > 0.05) this.train.drawLight?.(c, this.anchorX, TRAIL_Y, this.groundAt);
    c.restore();

    c.restore();
  }
}
