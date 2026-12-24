"""Browser smoke test. Run python3 serve.py first and install Playwright + Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv('HIKE_URL', 'http://127.0.0.1:8000/trail-01/')
key = 'hike/trail-01/lica'


def progress(page):
    return page.evaluate('(key) => JSON.parse(localStorage.getItem(key))', key)


def test_hike(browser):
    errors = []
    page = browser.new_page(has_touch=True, viewport={'width': 360, 'height': 640})
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Force the actual fallback path without requesting a specific quality profile.
    page.add_init_script("""const context = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(name, ...opts) {
          return name === 'webgl2' ? null : context.call(this, name, ...opts);
        };""")
    page.goto(url)
    # The simple scenery is explained once per visit.
    page.wait_for_selector('article h1:text("Peisaj simplificat")')
    page.tap('article button')
    page.wait_for_selector('#overlay', state='hidden')
    assert page.locator('#pad').is_visible()
    page.wait_for_timeout(300)
    page.wait_for_function("document.querySelector('#next').textContent.includes('Cabana')")
    # Use a real touch on the upper edge of the pad. Hold until the prompt appears.
    cdp = page.context.new_cdp_session(page)
    pad = page.locator('#pad').bounding_box()
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [
        {'x': pad['x'] + pad['width']/2, 'y': pad['y'] + 6}
    ]})
    page.wait_for_function("document.querySelector('#next').textContent.includes('→')")
    assert page.is_hidden('#start')
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    page.keyboard.down('KeyD')
    page.wait_for_selector('#start.sign', timeout=5000)
    page.keyboard.up('KeyD')
    page.wait_for_function('key=>localStorage.getItem(key)', arg=key)
    before = progress(page)
    assert before['s'] > 3
    page.tap('#start')
    frame = page.frame_locator('iframe')
    frame.locator('#btnBriefingOk').wait_for()
    assert frame.locator('#briefingTitle').inner_text() == 'Harta'
    frame.locator('#btnBriefingOk').click(force=True)
    frame.locator('#pause').click()
    frame.locator('#toggleSound').click()
    page.wait_for_function('key=>JSON.parse(localStorage[key]).muted', arg=key)
    assert frame.locator('#sound').text_content() == '×'
    frame.locator('#btnExit').click()
    page.wait_for_selector('iframe', state='detached')
    assert not progress(page)['field'].get('stopDone')
    assert page.locator('#sound').text_content() == '×'
    page.goto(url + "?preview=gift")
    page.evaluate("key=>{let d=JSON.parse(localStorage[key]);d.field.stopDone=true;d.s=7;d.x=-6.8;localStorage[key]=JSON.stringify(d)}", key)
    page.goto(url)
    page.wait_for_selector('#start')
    before = progress(page)
    page.tap('#start')
    for w,h in [(320,568), (568,320), (1024,768), (768,1024)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(240)
        assert page.evaluate("""() => {
          let r = document.querySelector('#route').getBoundingClientRect();
          const tip = document.querySelector('#tip');
          return r.left >= 0 && r.right <= innerWidth && r.bottom < innerHeight/2
            && parseFloat(getComputedStyle(tip).fontSize) >= 17
            && tip.scrollWidth <= tip.clientWidth;
        }""")
    page.set_viewport_size({'width': 390, 'height': 844})
    page.wait_for_timeout(400)
    after = progress(page)
    assert after['field']['step'] == 1 and after['s'] == before['s']
    page.reload()
    page.wait_for_selector('#overlay', state='hidden')
    page.wait_for_function("document.querySelector('#tip').textContent.includes('Lică')")
    page.keyboard.down('ArrowUp')
    page.wait_for_timeout(340)
    page.keyboard.up('ArrowUp')
    page.wait_for_function('s=>JSON.parse(localStorage.getItem("hike/trail-01/lica")).s>s',
                           arg=after['s'], timeout=4000)
    # Direct practice links must never replace a child's saved hike.
    snapshot = progress(page)
    for name in ['sparkles', 'blue', 'recycling', 'birds']:
        page.goto(url + '?preview=' + name)
        page.wait_for_selector('#overlay', state='hidden')
        assert page.is_hidden('#score')
        assert progress(page) == snapshot
    page.keyboard.down('KeyW')
    page.wait_for_selector('#start', timeout=6000)
    page.keyboard.up('KeyW')
    page.tap('#start')
    page.wait_for_selector('#finder')
    page.tap('#start')
    page.wait_for_function("document.querySelector('#next').textContent.includes('1/3')")
    assert progress(page) == snapshot
    assert not errors, errors
    page.close()


def test_route(browser):
    """Drive the input handlers and simulation in fixed time steps."""
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def expose(route):
        # Expose the simulation clock and read-only state in this page alone.
        response = route.fetch()
        route.fulfill(response=response, body=response.text().rstrip()[:-1] + """
          window.hikeTest = {
            update, get campReady(){
              const camp=scene.getObjectByName('glavoi-camp');
              return !!camp?.getObjectByName('sleeping-bag')?.visible &&
                camp.children.every(model=>model.visible);
            }, get sceneryCounts(){
              const counts={};
              for(const type of ['gift','wings','dandelions','blue','birds','recycling','peek','yellow','party']){
                const root=scene.getObjectByName('trail-'+type);
                if(!root)continue;
                // Simulate returning to each landmark from the finish.
                for(const update of scenery)update(-root.children[0].position.z,time);
                if(root.visible)counts[type]=root.children.filter(o=>o.visible).length;
              }
              for(const update of scenery)update(s,time);
              return counts;
            }, get s(){return s}, get x(){return x}, get active(){return active},
            get index(){return index}, get jump(){return jump}
          };
        }""")

    def expose_mission(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().replace(
            'this.active.push(m);', 'this.active.push(m); window.stopMission=m;'))

    page.route('**/director.js', expose_mission)
    page.route('**/three/trail.js', expose)
    page.goto(url + '?quality=cpu')
    page.wait_for_selector('#overlay', state='hidden')
    script = Path(__file__).with_name('challenges.js').read_text()
    assert page.evaluate(script) == 12
    expected = dict(gift=1, wings=3, dandelions=3, blue=4, birds=4,
                    recycling=2, peek=6, yellow=3, party=1)
    assert progress(page)['finished']
    assert page.evaluate('hikeTest.campReady')
    assert page.evaluate('hikeTest.sceneryCounts') == expected
    page.reload()
    assert page.evaluate('hikeTest.campReady')
    assert page.evaluate('hikeTest.sceneryCounts') == expected
    assert 'Ai ajuns la Focul Viu!' in page.inner_text('article')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        test_hike(browser)
        test_route(browser)
        print('Apuseni controls, orientation, progress and 12 missions OK')
        browser.close()
