"""Ceahlău integration test. Start serve.py and install Playwright + Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv('HIKE_URL', 'http://127.0.0.1:8000/trail-06/')
key = 'hike/trail-06/toaca'


def open_hike(page, resumed):
    page.wait_for_function('!!window.hikeTest')
    page.evaluate('resumed => Object.assign(hikeTest, {resumed})', resumed)


def test_route(browser):
    page = browser.new_page(viewport={'width': 480, 'height': 320})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)

    def expose(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().rstrip()[:-1] + """
          window.hikeTest = {
            update(dt){time+=dt;update(dt);}, view, get s(){return s}, get x(){return x},
            get time(){return time}, get heading(){return bubu.root.rotation.y},
            get active(){return active}, get index(){return index}
          };
        }""")

    def expose_mission(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().replace(
            'this.active.push(m);', 'this.active.push(m); window.stopMission=m;'))

    page.route('**/director.js', expose_mission)
    page.route('**/three/trail.js', expose)
    page.goto(url)
    page.evaluate("localStorage['hike/trail-06'] = 'old 2D progress'")
    page.goto(url + '?quality=cpu')
    open_hike(page, False)
    script = Path(__file__).with_name('ceahlau.js').read_text()
    # Leave after the first brook and resume from the save.
    assert page.evaluate(script) == 3
    page.reload()
    open_hike(page, True)
    assert page.evaluate('hikeTest.active.state.step') == 1
    assert page.evaluate(script) == 10
    saved = page.evaluate('key=>JSON.parse(localStorage[key])', key)
    assert saved['finished'] and len(saved['state']['stars']) == 10
    assert page.evaluate("localStorage['hike/trail-06']") == 'old 2D progress'
    page.reload()
    open_hike(page, True)
    assert 'Ai ajuns pe Vârful Toaca!' in page.inner_text('article')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        test_route(browser)
        print('Ceahlău signs, 5 stop missions, 5 field missions, 12 signs of spring and progress OK')
        browser.close()
