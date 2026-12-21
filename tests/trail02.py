"""Parâng integration test. Start serve.py and install Playwright + Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = os.getenv('HIKE_URL', 'http://127.0.0.1:8000/trail-02/')
key = 'hike/trail-02/creasta'


def test_route(browser):
    page = browser.new_page(viewport={'width': 960, 'height': 620})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)

    def expose(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().rstrip()[:-1] + """
          window.hikeTest = {
            update, view, get pointer(){return scene.getObjectByName('stop-pointer')},
            get s(){return s}, get x(){return x}, get active(){return active},
            get index(){return index}
          };
        }""")

    def expose_mission(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().replace(
            'this.active.push(m);', 'this.active.push(m); window.stopMission=m;'))

    page.route('**/director.js', expose_mission)
    page.route('**/three/trail.js', expose)
    page.goto(url + '?quality=cpu')
    page.wait_for_function('!!window.hikeTest')
    script = Path(__file__).with_name('parang.js').read_text()
    assert page.evaluate(script) == 1
    page.reload()
    page.wait_for_function('!!window.hikeTest')
    assert page.evaluate('hikeTest.active.state.step') == 1
    assert page.evaluate(script) == 16
    saved = page.evaluate('key=>JSON.parse(localStorage[key])', key)
    assert saved['finished'] and len(saved['state']['stars']) == 16
    page.reload()
    page.wait_for_function('!!window.hikeTest')
    assert 'Ai ajuns la Cabana Groapa Seacă!' in page.inner_text('article')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        test_route(browser)
        print('Parâng signs, 8 stop missions, 8 field missions and progress OK')
        browser.close()
