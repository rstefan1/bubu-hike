// Solvers for the 2D missions at the stops. Each touches the real canvas and
// buttons, first making the same mistake twice where one is possible, so the
// help that lights the right thing is checked too.
const wait = ms => new Promise(done => requestAnimationFrame(() => setTimeout(done, ms * 8)));
const assert = (value, message) => { if (!value) throw new Error(message); };
const m = () => window.stopMission;
const snap = name => window.snap(name ?? '');

async function until(test, what) {
  for (let i = 0; i < 120; i++) {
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
  async dochia() {
    const loose = () => m().pieces.filter(p => !p.placed);
    /** Drags a piece by its middle until it lies over another one's place (or its own). */
    const put = (piece, over) => {
      const a = m().at(piece), b = m().slot(over);
      return drag([a.x + 80, a.y + 75], [b.x + 80, b.y + 75]);
    };
    await mistake(() => { const [p, q] = loose(); return put(p, q); });
    while (loose().length) await put(loose()[0], loose()[0]);
    await until(() => m().part === 'legend', 'the legend');
    for (let page = 0; page < 3; page++) {
      await wait(60);
      if (page === 1) await snap('-legend');
      await press(page < 2 ? 'Mai departe' : 'noaptea');
    }
    await press('roșie');
    await wait(200);
    await snap('-night');
  },
  async panaghia() {
    const crate = i => () => { const { x, y } = m().crate(i); return tap(x, y); };
    await mistake(crate(0));
    for (const i of [1, 3, 4]) { await crate(i)(); await wait(40); }
    await wait(80);
    await snap('-mix');
    for (let i = 1; i <= 3; i++) {
      await until(() => m().part === 'press' && m().time - m().pressAt > 1.1, 'the button');
      await press('milioane');
      assert(m().presses === i, 'Time did not go by');
    }
    await wait(100);
    await snap('-layers');
    await until(() => m().part === 'cut', 'the tower');
    await snap('-tower');
    const { x, y } = m().tower();
    await tap(x, y + 150);
    await wait(100);
    await snap('-cut');
  },
  async busteni() {
    // (the rack is drawn bigger on a phone held upright)
    const cloth = (x, y) => () => tap(x * m().gk, y * m().gk + m().dy);
    await mistake(cloth(110, 330));
    const order = [cloth(390, 330), cloth(245, 455), cloth(110, 330), cloth(515, 455), cloth(250, 330), cloth(530, 330)];
    for (const [i, put] of order.entries()) {
      await until(() => !m().flying && m().worn.size === i, 'the last garment');
      await put();
      if (i === 3) await snap('-dressed');
    }
  },
  async sfinxul() {
    await mistake(async () => { await until(() => m().photoT > 3, 'the last photo'); await press('Fotografiază'); });
    await until(() => m().photoT > 3, 'the last photo');
    for (let i = 0; i < 9; i++) {
      await press('La dreapta');
      if (i === 3) { await wait(100); await snap('-side'); }
    }
    await until(() => m().seen, 'the face');
    await wait(80);
    await snap('-face');
    await press('Fotografiază');
    await wait(80);
    await snap('-photo');
  },
  async 'piatra-arsa'() {
    const { x, y } = m().flake, dy = m().dy;
    await drag([x + 10, y + dy - 190], [x + 60, y + dy - 150], [x + 10, y + dy - 110]);
    await drag([x + 10, y + dy - 150], [x + 70, y + dy - 100], [x + 10, y + dy - 60]);
    await drag([x + 10, y + dy - 90], [x + 40, y + dy - 90]);
    await snap('-flake');
    await press('gata');
    await snap('-snowman');
    while (m().part === 'snowman') await tap(905, 500 + dy);
    await wait(100);
    await snap('-tea');
  },
  async sasca() {
    const thing = id => { const th = m().things.find(x => x.def.id === id); return tap(th.x, th.y - 40); };
    const settled = () => until(() => m().heavyT === null && m().things.every(x => x.at === 'table' || x.at === 'in'), 'the scale');
    await mistake(async () => { await settled(); await thing('pan'); await wait(140); await settled(); });
    for (const id of ['headlamp', 'jacket', 'fleece', 'water']) { await thing(id); await wait(90); if (id === 'fleece') await snap('-three'); }
  },
  async tunele() {
    await mistake(async () => { await until(() => m().stirred[0] > 2.1, 'the bats asleep'); await tap(350, 144); await wait(60); await tap(130, 460); await wait(200); });
    for (const [k, x] of [270, 430, 590, 750].entries()) {
      await drag([x - 40, 500], [x, 466]);
      if (k === 1) await snap('-way');
      await until(() => m().next > k, 'the next step');
    }
    await wait(200);
    await snap('-out');
  },
  async 'podul-beiului'() {
    for (const [x, y] of [[290, 430], [480, 480], [670, 420], [850, 490]]) {
      await tap(x, y);
      await wait(80);
      if (x === 480) await snap('-up');
      await tap(x, y);
    }
    await mistake(() => press('Murdară'));
    await press('Foarte curată');
  },
  async beusnita() {
    await tap(100, 200);
    for (const [k, [x, y]] of [[470, 380], [600, 450], [740, 520]].entries()) {
      await tap(x, y);
      if (k === 1) { await wait(100); await snap('-grow'); }
      await until(() => m().built > k, 'the new step');
    }
    await wait(30);
    await snap('-stamp');
    await tap(170, 430);
    await wait(200);
    await snap('-pressed');
  },
  async 'poiana-pelegii'() {
    const say = ok => press(ok ? 'Voie' : 'Interzis');
    await mistake(() => say(!m().rules[0].ok));
    while (m().index < 6) {
      const { index, rules } = m();
      await say(rules[index].ok);
      if (index === 0) await snap('-why');
      if (index === 4) { await free(); await wait(60); await snap('-last'); }
      await until(() => !m().locked || m().index === 6, 'the next rule');
    }
  },
  async 'lacul-lia'() {
    const bags = { plastic: 230, paper: 500, glass: 770 };
    const kinds = ['plastic', 'paper', 'glass', 'plastic', 'paper', 'glass'];
    const put = async (i, bag) => { const { x, y } = m().items[i]; await drag([x, y], [bags[bag], 480]); };
    await mistake(async () => { await put(0, 'glass'); await wait(120); });
    for (let i = 0; i < 6; i++) {
      if (i === 3) { await tap(m().items[3].x, m().items[3].y); await tap(230, 500); }
      else await put(i, kinds[i]);
      if (i === 3) await snap('-half');
    }
  },
  async 'lacul-ana'() {
    await mistake(() => press('direct'));
    await press('filtrăm');
    await wait(40);
    await snap('-pump');
    for (let k = 0; k < 7; k++) {
      if (k % 2) await tap(330, m().handleY());
      else await drag([330, m().handleY()], [330, m().handleY() + 95]);
      await wait(30);
      if (k === 4) await snap('-bowl');
    }
  },
  async 'curmatura-bucurei'() {
    await mistake(() => press('Urcăm'));
    for (const [round, name] of [[0, 'Așteptăm'], [1, 'Așteptăm'], [2, 'Urcăm']]) {
      await until(() => m().round === round && m().wait < 0, 'the next sky');
      await wait(100);
      if (round) await snap('-sky');
      await press(name);
    }
  },
  async peleaga() {
    const spots = { bucura: [420, 452], retezat: [210, 250], parang: [840, 250] };
    await mistake(() => tap(640, 440));
    while (m().stage === 'look') await tap(...spots[m().steps[m().sight].id]);
    await wait(40);
    await snap('-stamp');
    await tap(500, 300);
    await wait(300);
    await snap('-diploma');
  },
  async telescaun() {
    const line = () => tap(520, 480);
    const pack = () => tap(m().packBox.x + 20, m().packBox.y + 30);
    await mistake(pack);
    await line();
    await until(() => Math.abs(m().toX - m().bx) < 2, 'Bubu on the line');
    await snap('-pack');
    await pack();
    await until(() => m().chairHere, 'the chair');
    await wait(20);
    await snap('-chair');
    await tap(520, 390);
    await snap('-bar');
    await drag([570, 250], [570, 380]);
    await wait(150);
    await snap('-up');
  },
  async 'parangul-mic'() {
    const hole = (side, row) => tap(m().eyelet(side, row).x, m().eyelet(side, row).y);
    await mistake(() => hole(0, 3));
    for (let row = 1; row < 5; row++) for (const side of [0, 1]) await hole(side, row);
    await wait(20);
    await snap('-bow');
    await tap(m().rowMiddle(4).x, m().rowMiddle(4).y);
    await wait(40);
    await snap('-tied');
  },
  async carja() {
    await tap(420, 480);
    await mistake(() => press('Fotografiază'));
    for (const [x, y] of [[170, 293], [560, 229], [830, 352]]) {
      await drag([x + 60, y + 90], [x, y]);
      assert(m().shownGuide().nodes, 'The photo button does not light up');
      if (x === 560) await snap('-found');
      await press('Fotografiază');
    }
  },
  async 'parangu-mare'() {
    const peak = (x, metres) => tap(x, 560 - (metres - 2460) * 4.6 + 20);
    await press('Moldoveanu');
    await mistake(() => peak(580, 2509));
    await peak(740, 2544);
    await press('Negoiu');
    await snap('-negoiu');
    await peak(250, 2535);
    await press('Viștea');
    await peak(900, 2527);
    await press('Peleaga');
    await peak(580, 2509);
    await wait(120);
    await snap('-rank');
  },
  async 'saua-gruiu'() {
    const arm = i => { const b = m().plate(i); return tap(b.x + b.w / 2, b.y + b.h / 2); };
    await mistake(() => arm(4));
    for (const i of [0, 3, 2, 1]) await arm(i);
    await wait(60);
    await snap('-go');
  },
  async 'zanoaga-stanei'() {
    const food = i => { const { x, y } = m().items[i]; return drag([x, y], [840, 400]); };
    await mistake(async () => { await food(3); await wait(80); });
    for (const i of [0, 2, 5]) await food(i);
    await snap('-bag');
    await tap(m().items[7].x, m().items[7].y);
  },
  async 'groapa-seaca'() {
    const stamp = i => { const s = m().slots[i]; return tap(120 + (s % 3) * 175, s < 3 ? 210 : 440); };
    await mistake(() => stamp(3));
    for (const i of [1, 4, 5]) await stamp(i);
    await wait(30);
    await snap('-second');
    for (const i of [2, 0]) await stamp(i);
    await wait(40);
    await snap('-last');
    await stamp(3);
    await wait(130);
    await snap('-pressed');
  },
  async 'cabana-padis'() {
    const cell = i => { const { x, y } = m().centre(i); return m().ctx.stage.toStage ? [x, y] : null; };
    const canvas = document.querySelector('#game'), box = canvas.getBoundingClientRect(), { stage } = m().ctx;
    const a = stage.toStage(0, 0), b = stage.toStage(100, 100);
    m().idle = 20;
    await wait(40);
    await snap('-help');
    for (let k = 0; k < 400 && !m().reached; k++) {
      if (!m().path.length) {
        const [x, y] = cell(m().nextSquare());
        const o = { clientX: box.left + (x - a.x) / (b.x - a.x) * 100, clientY: box.top + (y - a.y) / (b.y - a.y) * 100, pointerId: 1, isPrimary: true, bubbles: true, buttons: 1, pointerType: 'touch' };
        canvas.dispatchEvent(new PointerEvent('pointerdown', o));
        canvas.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 }));
      }
      await wait(10);
      if (k === 25) await snap('-way');
    }
    assert(m().found === 3, 'Not every spring was found');
  },
  async balcoanele() {
    await mistake(() => { m().photoT = 9; return press('Fotografiază'); });
    m().photoT = 9;
    for (let k = 0; k < 3; k++) await press('Depărtează');
    await wait(40);
    await snap('-fits');
    await press('Fotografiază');
  },
  async portalul() {
    await until(() => !m().locked, 'the cards turned down');
    await snap('-down');
    const { cards, buttons } = m();
    const pairOf = i => cards.findIndex((c, k) => k !== i && c === cards[i]);
    const other = cards.findIndex(c => c !== cards[0]);
    for (let k = 0; k < 3; k++) {
      buttons[0].click();
      buttons[other].click();
      await until(() => !m().locked, 'the cards turned back');
    }
    buttons[0].click();
    assert(buttons[pairOf(0)].classList.contains('is-next'), 'The pair does not light up');
    await wait(30);
    await snap('-help');
    buttons[pairOf(0)].click();
    for (let i = 1; i < cards.length; i++) {
      if (m().matched.has(i)) continue;
      buttons[i].click();
      buttons[pairOf(i)].click();
      if (i === 1) { await wait(20); await snap('-pair'); }
    }
  },
  async 'poiana-glavoi'() {
    const turn = () => until(() => !m().playing && !m().waitBriefing && !m().locked, 'my turn');
    const play = n => press(n === 'L' ? 'lung' : 'scurt');
    await until(() => m().playing && m().noteIndex > 0, 'the call');
    await snap('-listen');
    for (let k = 0; k < 2; k++) { await turn(); await play('S'); }
    await turn();
    await wait(60);
    assert(m().helping && m().shownGuide().nodes.length === 1, 'The next note does not light up');
    await snap('-help');
    while (m().round < 3) {
      const r = m().round;
      for (const n of m().call) { await turn(); await play(n); }
      await until(() => m().round > r, 'the next call');
    }
  },
  async 'lacul-bucura'() {
    await mistake(() => press('5'));
    for (const k of ['1', '1', '2']) await press(k);
    await snap('-ask');
    await mistake(() => press('Pe munte'));
    for (const text of ['Lacul Bucura', 'Și-a sucit glezna', 'Doi și un câine']) await press(text);
    await snap('-wait');
    await press('Stau cu el');
    await wait(450);
    await snap('-end');
  },
  async babele() {
    const at = (x, y) => (m().tall ? [(x - 100) * 1.3, y * 1.3 + 280] : [x, y]);
    const tools = [330, 530, 730];
    for (let i = 0; i < 30 && m().part === 'carve'; i++) {
      await tap(...at(tools[i % 3], 578));
      if (i === 1) await snap('-rain');
      await drag(at(520, 200), at(520, 480), at(500, 250), at(520, 480));
    }
    await until(() => m().part === 'ask', 'the question');
    await mistake(() => press('Au tăiat-o'));
    await press('Jos piatra');
  },
  async tabara() {
    await mistake(() => tap(880, 300));
    await tap(630, 440);
    for (const [dx, dy] of [[-130, 4], [-82, 14], [82, 14], [130, 4]]) await tap(630 + dx, 445 + dy);
    await mistake(() => press('foc de tabără'));
    await press('arzătorul');
    await snap('-flame');
    for (let i = 0; i < 3; i++) await press('Mai mică');
    await until(() => m().stage === 'food', 'dinner');
    await mistake(() => press('La intrarea'));
    await press('departe de cort');
    await until(() => m().barked, 'the bear');
    await snap('-bear');
  },
  async 'pod-suspendat'() {
    const pick = async (...names) => {
      for (const name of names) {
        const p = m().people.find(q => q.name === name);
        await tap(p.x, p.y - p.h / 2);
      }
    };
    await pick('Ana', 'Matei');
    await mistake(() => press('Treceți'));
    await pick('Ana', 'Matei', 'Mama', 'Tata', 'Bunica');
    await snap('-three');
    await press('Treceți');
    await wait(150);
    await snap('-cross');
    await until(() => m().crossT === null && m().people[0].at === 'wait', 'the mother back');
    await pick('Mama', 'Ana', 'Matei');
    await press('Treceți');
    await until(() => m().crossT === null, 'the second crossing');
    await pick('Bubu');
    await press('Treceți');
    await until(() => m().people.every(p => p.at === 'over'), 'all over');
    await snap('-over');
  },
  async 'poiana-ponor'() {
    await mistake(() => press('Izbuc'));
    await press('Ponor');
    await until(() => m().travel >= 1, 'the drop at the ponor');
    await tap(610, 420);
    await until(() => m().travel >= 1, 'the drop in the cave');
    await snap('-cave');
    await press('Izbuc');
    await wait(1600);
    await snap('-end');
  },
  async 'lacul-mandra'() {
    assert(m().placed.size === 1, 'Bubu did not fill the first gap');
    const x = c => 90 + c * 90, y = row => 330 + row * 48;
    await mistake(() => tap(x(2), y(3)));
    for (const [col, row] of [[2, 5], [4, 4], [5, 6]]) await tap(x(col), y(row));
    await wait(500);
    await snap('-end');
  },
  async 'focul-viu'() {
    const turn = i => {
      const p = m().centre(m().mirrors[i].col, m().mirrors[i].row);
      return tap(p.x, p.y);
    };
    for (let i = 0; i < 6; i++) await turn(0);
    assert(m().shownGuide()?.always, 'No help after many turns');
    await snap('-help');
    await turn(0);
    await turn(1);
    await snap('-lit');
    await until(() => m().round === 1 && !m().locked, 'the four mirrors');
    await snap('-four');
    for (let i = 0; i < 4; i++) await turn(i);
    await snap('-end');
  },
  async 'ochiul-beiului'() {
    for (const season of ['-autumn', '-winter']) {
      for (const at of [[150, 330], [560, 430]]) {
        const n = m().readings.filter(r => r !== null).length;
        await tap(...at);
        await until(() => m().readings.filter(r => r !== null).length > n, 'the reading');
      }
      await snap(season);
      await until(() => !m().locked, 'what comes next');
    }
    await mistake(() => press('Din zăpadă'));
    await press('De sub pământ');
    await wait(400);
    await snap('-end');
  },
  async toaca() {
    // (the sun goes on to the next place if it is still held after its wait)
    while (m().next < 3) {
      const before = m().next;
      await until(() => m().wait <= 0, 'the sun');
      const from = m().sunAt(), track = m().track();
      await drag([from.x, from.y], [track.x, track.top]);
      await until(() => m().next > before, 'the shadow at its place');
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
