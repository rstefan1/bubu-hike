/**
 * @file The mission director of a hike: the shared one (missions on the way
 * and at the stops), without the train's departure (the doors closing and
 * the whistle): the hiker simply sets off again.
 */

import { CRUISE_SPEED } from '../../../shared/js/journey/route.js';
import { MissionDirector } from '../../../shared/js/missions/director.js';
import { SceneMission } from '../../../shared/js/missions/scene-mission.js';

/** Seconds between the end of a stop and the first step. */
const SET_OFF = 0.6;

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
    /**
     * Travel missions whose window opened while another travel mission of
     * the segment was still on (or its result still open): they start as
     * soon as the child closes that result, never two at once.
     * @type {Array<[string, any, any]>}
     */
    this.queued = [];
    /**
     * The hike's secondary trail mission (e.g. "Unde e Tomiță?"), if it has
     * one: it fills the walks where there is nothing else to touch.
     * @type {import('./squirrel-friend.js').SquirrelFriend | null}
     */
    this.secondary = null;
  }

  /**
   * Is the hiker walking with nothing else to touch, and where is the next
   * thing of a travel mission ahead (screen x; the secondary mission shows
   * up before it)?
   * @private
   */
  walkState() {
    const j = this.ctx.journey;
    let roomTo = Infinity;
    if (j.state !== 'running' || this.covered) return { idle: false, roomTo };
    for (const m of /** @type {any[]} */ ([...this.active, ...this.closing])) {
      if (!m.window) return { idle: false, roomTo };
      if (m.choices) return { idle: false, roomTo };
      const cur = m.current;
      if (!cur || m.phase === 'finished') continue;
      if (cur.state === 'here' || m.options?.early) return { idle: false, roomTo };
      roomTo = Math.min(roomTo, m.screenX(cur.at));
    }
    return { idle: true, roomTo };
  }

  /**
   * Does a mission's scene cover the trail (a stop's scene, or a travel
   * mission played in a scene of its own, like the cable car ride)? The
   * secondary mission then neither shows up nor takes touches.
   */
  get covered() {
    return [...this.active, ...this.closing].some(x => !x.window || x instanceof SceneMission);
  }

  /** Is a travel mission running, or its result still open? */
  get travelBusy() {
    return [...this.active, ...this.closing].some(x => x.window);
  }

  /**
   * @override
   * @param {string} type
   * @param {any} config
   * @param {{duration?: number, window?: any}} hints
   */
  launch(type, config, hints) {
    if (hints.window && this.travelBusy) {
      this.queued.push([type, config, hints]);
      return null;
    }
    return super.launch(type, config, hints);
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
    // (the shared director hurries the train on once the missions of a trip
    // are done; the hiker keeps her own pace: hurrying on looked odd)
    const j = /** @type {any} */ (this.ctx.journey);
    if (m.window && j.state === 'running' && !j.controls) j.replan(CRUISE_SPEED, !this.queued.length && !this.missionsLeftOnSegment());
  }

  /** @override */
  reset() {
    this.lingering = [];
    this.queued = [];
    this.secondary?.reset();
    super.reset();
  }

  /**
   * @override
   * @param {number} dt
   */
  update(dt) {
    super.update(dt);
    // the next mission of the segment, once the last one's result is closed
    const j = this.ctx.journey;
    if (this.queued.length && j.state === 'running') {
      this.queued = this.queued.filter(([, , h]) => h.window.segment === j.segment.index);
      if (this.queued.length && !this.travelBusy) {
        const [type, config, hints] = /** @type {[string, any, any]} */ (this.queued.shift());
        super.launch(type, config, hints);
      }
    }
    // a second mission on the same segment follows the first at once, even
    // before its window opens (no long walk with nothing to do in between)
    if (j.state === 'running' && !this.travelBusy) {
      const seg = j.segment.index;
      const mine = this.plan.travel.map((t, i) => ({ t, i })).filter(x => x.t.segment === seg);
      const next = mine.find(x => !this.started.has(x.i));
      if (next && mine.some(x => this.started.has(x.i)) && j.segmentProgress < next.t.to) {
        this.started.add(next.i);
        super.launch(next.t.type, next.t.config, { duration: (next.t.to - next.t.from) * j.segment.profile.duration, window: next.t });
      }
    }
    for (const m of this.lingering) m.linger(dt);
    this.secondary?.update(dt, this.walkState());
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
    if (this.secondary && !this.covered) {
      c.save();
      this.ctx.world.applyZoom(c);
      this.secondary.draw(c);
      c.restore();
    }
  }

  /**
   * @override
   * @param {import('../../../shared/js/core/input.js').PointerInfo} p
   */
  pointerDown(p) {
    if (!this.covered && this.secondary?.pointerDown(this.ctx.world.unzoom(p))) return;
    super.pointerDown(p);
  }

  /**
   * What the missions draw behind the hiker (see TrailView.drawBehindHiker),
   * through the camera's zoom the world has already applied.
   * @param {CanvasRenderingContext2D} c
   */
  drawBehind(c) {
    if (!this.covered) this.secondary?.drawBehind(c);
    for (const m of [...this.lingering, ...this.closing, ...this.active]) /** @type {any} */ (m).drawBehind?.(c);
  }
}
