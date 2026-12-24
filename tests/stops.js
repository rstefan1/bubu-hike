// Solvers for the 2D missions at the stops. Each touches the real canvas and
// buttons, first making the same mistake twice where one is possible, so the
// help that lights the right thing is checked too.
const wait = ms => new Promise(done => requestAnimationFrame(() => setTimeout(done, ms * 8)));
const assert = (value, message) => { if (!value) throw new Error(message); };
const m = () => window.stopMission;
const snap = name => window.snap(name ?? '');

async function until(test, what) {
  for (let i = 0; i < 400; i++) {
    const value = test();
    if (value) return value;
    await wait(25);
  }
  throw new Error('Waited in vain for ' + what);
}
/** The mission takes touches again. */
const free = () => until(() => !m().locked || m().phase === 'finished', 'the next step');

/** Sends a pointer event at a point of the scene, in its design units. */
function point(type, x, y) {
  const { view: v, ctx: { stage } } = m();
  const canvas = document.querySelector('#game');
  const box = canvas.getBoundingClientRect();
  const a = stage.toStage(0, 0), b = stage.toStage(100, 100);
  const clientX = box.left + (v.x + x * v.k - a.x) / (b.x - a.x) * 100;
  const clientY = box.top + (v.y + y * v.k - a.y) / (b.y - a.y) * 100;
  assert(clientX >= 0 && clientY >= 0 && clientX <= innerWidth && clientY <= innerHeight, `Off the screen: ${x}, ${y}`);
  canvas.dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerId: 1, isPrimary: true, bubbles: true, buttons: type === 'pointerup' ? 0 : 1, pointerType: 'touch' }));
}
async function tap(x, y) {
  await free();
  point('pointerdown', x, y);
  point('pointerup', x, y);
  await wait(30);
}
async function drag(...points) {
  await free();
  point('pointerdown', ...points[0]);
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    for (let k = 1; k <= 8; k++) {
      point('pointermove', ax + (bx - ax) * k / 8, ay + (by - ay) * k / 8);
      await wait(8);
    }
  }
  point('pointerup', ...points.at(-1));
  await wait(30);
}
const button = text => [...document.querySelectorAll('#missionPanel > :not(.is-leaving) button')].find(b => b.textContent.includes(text) && !b.disabled);
async function press(text) {
  await free();
  const b = await until(() => button(text), `the button ${text}`);
  b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  b.click();
  await wait(30);
}
/** Makes a mistake twice; the right thing must light up. */
async function mistake(wrong) {
  const before = m().mistakes;
  await wrong();
  assert(m().mistakes === before + 1, 'The mistake was not noticed');
  await free();
  await wrong();
  await free();
  await wait(60);
  assert(m().helping, 'No help after two mistakes');
  const shown = m().shownGuide();
  assert(shown && (shown.ring || shown.nodes?.length), 'The help shows nothing');
  await snap('-help');
}

export const solvers = {
  async toaca() {
    for (let i = 0; i < 3; i++) {
      await until(() => m().wait <= 0, 'the sun');
      const from = m().sunAt(), track = m().track();
      await drag([from.x, from.y], [track.x, track.top]);
      await until(() => m().next === i + 1, 'the shadow at its place');
      await snap('-place');
    }
    await until(() => m().part === 'page', 'the spring page');
    await wait(200);
    await snap('-page');
  },
  async duruitoarea() {
    const o = () => m().shift;
    const walk = async x => {
      await tap(x + o().x, 590 + o().y);
      await until(() => Math.abs(m().x - m().to) < 2, 'Bubu at her place');
    };
    await mistake(() => press('Fă poza'));
    for (const x of [230, 800]) {
      await walk(x);
      await until(() => m().told, 'the rainbow');
      await snap('-bow');
      await press('Fă poza');
      await wait(700);
    }
  },
  async durau() {
    const dx = () => m().dx;
    await mistake(() => tap(258 + dx(), 226));
    await tap(822 + dx(), 226);
    await wait(120);
    await snap('-steep');
    await tap(425 + dx(), 226);
    await wait(120);
    await snap('-flat');
  },
  async platou() {
    // (each slope stands somewhere else on a phone held upright)
    const slope = (i, x, y) => () => { const o = m().move(i); return tap(x + o.x, y + o.y); };
    const steep = slope(0, 180, 400), lip = slope(1, 500, 430), gentle = slope(2, 830, 440);
    await steep();
    await wait(120);
    await snap('-slide');
    await lip();
    await wait(120);
    await snap('-lip');
    await gentle();
    await until(() => m().part === 'choose', 'the choice');
    await mistake(steep);
    await gentle();
    await wait(180);
    await snap('-climb');
  },
};

export async function run(stop) {
  assert(solvers[stop], 'No solver for ' + stop);
  if (m().shownGuide) {
    const first = await until(() => m().shownGuide(), 'the first label');
    assert(first.text || first.nodes, 'The first label is empty');
  }
  await snap();
  await solvers[stop]();
}
