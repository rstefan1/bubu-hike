"""Browser smoke test. Run python3 serve.py first and install Playwright + Chromium."""
import os
import sys
from playwright.sync_api import sync_playwright
from hike import base, begin, errors_of, expose, main

url = base + 'trail-01/'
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
    begin(page)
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
    begin(page, 'Mergem mai departe!')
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
    begin(page, 'Mergem mai departe!')
    page.wait_for_selector('#overlay', state='hidden')
    page.wait_for_function("document.querySelector('#tip').textContent.includes('Lică')")
    page.keyboard.down('ArrowUp')
    page.wait_for_timeout(340)
    page.keyboard.up('ArrowUp')
    page.wait_for_function('s=>JSON.parse(localStorage.getItem("hike/trail-01/lica")).s>s',
                           arg=after['s'], timeout=4000)
    # Direct practice links must never replace a child's saved hike.
    snapshot = progress(page)
    for name in ['sparkles', 'trail-marks', 'recycling', 'echo']:
        page.goto(url + '?preview=' + name)
        begin(page, 'Hai să ne jucăm!')
        page.wait_for_selector('#overlay', state='hidden')
        assert page.is_hidden('#score')
        assert progress(page) == snapshot
    page.keyboard.down('KeyW')
    page.wait_for_selector('#start', timeout=6000)
    page.keyboard.up('KeyW')
    page.tap('#start')
    # Shout towards the nearest wall and stop the clock when the echo is back.
    page.wait_for_function("document.querySelector('#start').textContent.includes('Strigă!')")
    page.wait_for_timeout(500)
    page.tap('#start')
    page.wait_for_function("document.querySelector('#next').textContent.includes('1,0 s')", polling=30)
    page.evaluate("document.querySelector('#start').click()")
    page.wait_for_function("document.querySelector('#next').textContent.includes('1/3')")
    assert progress(page) == snapshot
    assert not errors, errors
    page.close()


def scenery(page):
    """What each finished activity leaves beside the trail."""
    return page.evaluate("""() => {
      const counts = {};
      hikeTest.scene.children.filter(o => o.name.startsWith('trail-') || o.name === 'glavoi-camp')
        .forEach(o => {counts[o.name] = o.children.length;});
      return counts;
    }""")


def test_resumed_scenery(browser):
    """A resumed hike rebuilds what the finished activities left behind."""
    page = browser.new_page()
    errors = errors_of(page)
    expose(page)
    # A practice page never saves over what is written here.
    page.goto(url + '?preview=gift')
    page.evaluate("""key => {
      const stars = [];
      localStorage[key] = JSON.stringify({index: 12, s: 458, x: 0, field: {step: 0}, state: {stars}, finished: true});
    }""", key)
    page.goto(url + '?quality=cpu')
    page.wait_for_function('!!window.hikeTest')
    assert len(scenery(page)) >= 9, scenery(page)
    assert 'Ai ajuns la Focul Viu!' in page.inner_text('article')
    assert not errors, errors
    page.close()


def test_controls():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        test_hike(browser)
        test_resumed_scenery(browser)
        browser.close()
        print('Apuseni controls, orientation and resumed scenery OK')


if __name__ == '__main__':
    if sys.argv[1:] != ['controls']:
        main('Apuseni 6 stop missions, 12 field missions and progress OK', 'trail-01', 'apuseni.js',
             key, 9, 12, 'Ai ajuns la Focul Viu!')
    if sys.argv[1:] in ([], ['controls']):
        test_controls()
