/**
 * @file The mission director of a hike: the shared one (missions on the way
 * and at the stops), without the train's departure (the doors closing and
 * the whistle): the hiker simply sets off again.
 */

import { CRUISE_SPEED } from '../../../shared/js/journey/route.js';
import { MissionDirector } from '../../../shared/js/missions/director.js';

/** Seconds between the end of a stop and the first step. */
const SET_OFF = 0.6;
/**
 * How fast the hiker goes on to the stop once the missions of the way are
 * done (times the walking speed): briskly, so the child does not wait.
 */
const DASH = 3;

export class HikeDirector extends MissionDirector {
  /**
   * @param {ConstructorParameters<typeof MissionDirector>} args
   */
  constructor(...args) {
    super(...args);
    /**
     * Missions on the way that are over, whose things along the trail (a
     * spring, a flock...) stay on the screen until the hiker has walked
     * past them, instead of vanishing at once (see TrailStopsMission.linger).
     * @type {any[]}
     */
    this.lingering = [];
  }

  /** @override */
  leave() {
    this.departIn = SET_OFF;
  }

  /**
   * @override
   * @param {any} m
   */
  finish(m) {
    // (the shared director disposes of the mission when the child closes its
    // result: a mission on the way then also stays drawn, and lingers)
    if (typeof m.linger === 'function') {
      const dispose = m.dispose.bind(m);
      m.dispose = () => {
        dispose();
        if (!m.outOfSight) this.lingering.push(m);
      };
    }
    super.finish(m);
    // (the shared director hurries a little; a hike hurries more)
    const j = /** @type {any} */ (this.ctx.journey);
    if (m.window && j.state === 'running' && !j.controls && !this.missionsLeftOnSegment()) j.replan(CRUISE_SPEED * DASH, true);
  }

  /** @override */
  reset() {
    this.lingering = [];
    super.reset();
  }

  /**
   * @override
   * @param {number} dt
   */
  update(dt) {
    super.update(dt);
    for (const m of this.lingering) m.linger(dt);
    // (gone once walked past, or once the mission of a stop begins)
    const atStop = this.active.some(x => !x.window);
    this.lingering = atStop ? [] : this.lingering.filter(x => !x.outOfSight);
  }

  /**
   * @override
   * @param {CanvasRenderingContext2D} c
   */
  draw(c) {
    if (this.lingering.length) {
      c.save();
      this.ctx.world.applyZoom(c);
      for (const m of this.lingering) m.draw(c);
      c.restore();
    }
    super.draw(c);
  }

  /**
   * What the missions draw behind the hiker (see TrailView.drawBehindHiker),
   * through the camera's zoom the world has already applied.
   * @param {CanvasRenderingContext2D} c
   */
  drawBehind(c) {
    for (const m of [...this.lingering, ...this.closing, ...this.active]) /** @type {any} */ (m).drawBehind?.(c);
  }
}
