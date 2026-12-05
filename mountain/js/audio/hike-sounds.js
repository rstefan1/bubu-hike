/**
 * @file Sounds that only the hikes need, made in code like the shared
 * effects (shared/js/audio/effects.js): the call of a tulnic (the long
 * wooden horn of the Apuseni), the dog's bark and the marmot's whistle.
 *
 * Each plays at once through the engine's mix (`voice`), is short, and is
 * bright enough to be heard on a phone's small speaker. Nothing plays if
 * the sound is off or not yet allowed by the browser.
 */

/**
 * @param {import('../../../shared/js/audio/audio.js').AudioEngine | undefined} audio
 * @returns {audio is import('../../../shared/js/audio/audio.js').AudioEngine & {ctx: AudioContext}}
 */
const canPlay = audio => !!audio?.ready && !!audio.ctx;

/**
 * One note of a tulnic: a soft, breathy horn (a sawtooth through a low-pass
 * filter that opens as the note swells), long or short.
 * @param {import('../../../shared/js/audio/audio.js').AudioEngine | undefined} audio
 * @param {number} seconds
 * @param {number} [pitch=233]  Hz
 * @param {number} [pan=0]
 */
export function tulnicNote(audio, seconds, pitch = 233, pan = 0) {
  if (!canPlay(audio)) return;
  const ctx = audio.ctx;
  const t = ctx.currentTime + 0.01;
  const out = audio.voice(0.22, pan);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + 0.09);
  env.gain.setValueAtTime(1, t + seconds - 0.12);
  env.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 2;
  filter.frequency.setValueAtTime(500, t);
  filter.frequency.linearRampToValueAtTime(2400, t + 0.12);
  filter.frequency.linearRampToValueAtTime(1600, t + seconds);
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(pitch * 0.97, t);
  osc.frequency.linearRampToValueAtTime(pitch, t + 0.08);
  // a slow vibrato, like a breath
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  lfo.frequency.value = 5;
  depth.gain.value = pitch * 0.008;
  lfo.connect(depth).connect(osc.frequency);
  osc.connect(filter).connect(env).connect(out);
  osc.start(t);
  lfo.start(t);
  osc.stop(t + seconds + 0.05);
  lfo.stop(t + seconds + 0.05);
}

/**
 * A short, high whistle (a marmot on guard): a sine that rises and falls.
 * @param {import('../../../shared/js/audio/audio.js').AudioEngine | undefined} audio
 * @param {number} [pan=0]
 * @param {number} [gain=1]
 */
export function marmotWhistle(audio, pan = 0, gain = 1) {
  if (!canPlay(audio)) return;
  const ctx = audio.ctx;
  const t = ctx.currentTime + 0.01;
  const out = audio.voice(0.2 * gain, pan);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2300, t);
  osc.frequency.linearRampToValueAtTime(3100, t + 0.08);
  osc.frequency.linearRampToValueAtTime(2500, t + 0.36);
  osc.connect(env).connect(out);
  osc.start(t);
  osc.stop(t + 0.4);
}

/**
 * A dog's single bark: a short burst of a low, rough tone.
 * @param {import('../../../shared/js/audio/audio.js').AudioEngine | undefined} audio
 * @param {number} [pan=0]
 */
export function bark(audio, pan = 0) {
  if (!canPlay(audio)) return;
  const ctx = audio.ctx;
  const t = ctx.currentTime + 0.01;
  const out = audio.voice(0.3, pan);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  filter.Q.value = 1.2;
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(420, t);
  osc.frequency.exponentialRampToValueAtTime(260, t + 0.16);
  osc.connect(filter).connect(env).connect(out);
  osc.start(t);
  osc.stop(t + 0.2);
}

/**
 * One whistled note: a sine gliding between two pitches, with a quick
 * swell and fade (the notes of the birds' songs below).
 * @param {AudioContext} ctx
 * @param {AudioNode} out
 * @param {number} t      start time
 * @param {number} from   Hz
 * @param {number} to     Hz
 * @param {number} length seconds
 */
function whistle(ctx, out, t, from, to, length) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + Math.min(0.03, length / 4));
  env.gain.setValueAtTime(1, t + length * 0.6);
  env.gain.exponentialRampToValueAtTime(0.0001, t + length);
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  osc.connect(env).connect(out);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

/**
 * The cuckoo's call, "cu-cu", twice: two soft, hollow notes, the second a
 * third lower (a sine with a touch of its octave, through a low filter).
 * @param {import('../../../shared/js/audio/audio.js').AudioEngine | undefined} audio
 * @param {number} [pan=0]
 */
export function cuckooCall(audio, pan = 0) {
  if (!canPlay(audio)) return;
  const ctx = audio.ctx;
  const t = ctx.currentTime + 0.01;
  const out = audio.voice(0.3, pan);
  for (let k = 0; k < 2; k++) {
    const at = t + k * 0.95;
    whistle(ctx, out, at, 700, 680, 0.24);
    whistle(ctx, out, at + 0.34, 570, 540, 0.36);
  }
}

/**
 * The chiffchaff's song: two notes, high and a little lower, in turn and
 * evenly, "țilp-țalp-țilp-țalp" (its English name says the same).
 * @param {import('../../../shared/js/audio/audio.js').AudioEngine | undefined} audio
 * @param {number} [pan=0]
 */
export function chiffchaffSong(audio, pan = 0) {
  if (!canPlay(audio)) return;
  const ctx = audio.ctx;
  const t = ctx.currentTime + 0.01;
  const out = audio.voice(0.14, pan);
  for (let k = 0; k < 8; k++) {
    const high = k % 2 === 0;
    whistle(ctx, out, t + k * 0.3, high ? 5200 : 4300, high ? 4700 : 3900, 0.11);
  }
}

/**
 * The great tit's song: "ți-ți-pu, ți-ți-pu", a high note twice and a lower
 * one, three times, bright like a bicycle pump.
 * @param {import('../../../shared/js/audio/audio.js').AudioEngine | undefined} audio
 * @param {number} [pan=0]
 */
export function greatTitSong(audio, pan = 0) {
  if (!canPlay(audio)) return;
  const ctx = audio.ctx;
  const t = ctx.currentTime + 0.01;
  const out = audio.voice(0.15, pan);
  for (let k = 0; k < 3; k++) {
    const at = t + k * 0.62;
    whistle(ctx, out, at, 5600, 5300, 0.1);
    whistle(ctx, out, at + 0.15, 5600, 5300, 0.1);
    whistle(ctx, out, at + 0.32, 3700, 3500, 0.18);
  }
}
