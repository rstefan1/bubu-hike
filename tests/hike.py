"""Shared runner for the 3D hike tests. Start serve.py and install Playwright + Chromium."""
import os
import sys
from playwright.sync_api import sync_playwright

base = os.getenv('HIKE_URL', 'http://127.0.0.1:8000/')


def expose(page):
    """Expose the simulation clock and read-only state in this page alone."""
    def trail(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().rstrip()[:-1] + """
          window.hikeTest = {
            update(dt){time+=dt;update(dt);}, view, scene, camera, renderer,
            get s(){return s}, get x(){return x}, get time(){return time}, get jump(){return jump},
            get heading(){return bubu.root.rotation.y}, get active(){return active}, get index(){return index}
          };
        }""")

    def director(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().replace(
            'this.active.push(m);', 'this.active.push(m); window.stopMission=m;'))

    page.route('**/director.js', director)
    page.route('**/three/trail.js', trail)


def play(page, script, resumed=False, only=False):
    page.wait_for_function('!!window.hikeTest')
    return page.evaluate("""async ([script, resumed, only]) => {
      hikeTest.resumed = resumed;
      return (await import('../tests/' + script)).default(only);
    }""", [script, resumed, only])


def begin(page, button='Hai la drum!'):
    """Touches the button of the card every visit starts with."""
    page.locator('article button.primary', has_text=button).click()


def errors_of(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    return errors


def full_run(browser, trail, script, key, leave, total, finish):
    """Plays the hike, leaves it once in the middle and resumes from the save."""
    page = browser.new_page(viewport={'width': 480, 'height': 320})
    errors = errors_of(page)
    expose(page)
    url = f'{base}{trail}/'
    page.goto(url)
    page.evaluate("trail => localStorage['hike/' + trail] = 'old 2D progress'", trail)
    page.goto(url + '?quality=cpu')
    assert play(page, script) == leave
    page.reload()
    page.wait_for_function('!!window.hikeTest')
    assert page.evaluate('hikeTest.index') == leave
    assert play(page, script, resumed=True) == total
    saved = page.evaluate('key=>JSON.parse(localStorage[key])', key)
    assert saved['finished'] and len(saved['state']['stars']) == total
    assert page.evaluate("trail => localStorage['hike/' + trail]", trail) == 'old 2D progress'
    page.reload()
    page.wait_for_function('!!window.hikeTest')
    assert finish in page.inner_text('article')
    assert not errors, errors
    page.close()


def practice(browser, trail, script, kinds):
    """Plays single missions through their practice links."""
    for kind in kinds:
        page = browser.new_page(viewport={'width': 480, 'height': 320})
        errors = errors_of(page)
        expose(page)
        page.goto(f'{base}{trail}/?quality=cpu&preview={kind}')
        play(page, script, only=True)
        assert not errors, errors
        page.close()
        print(kind, 'OK')


def main(message, *hike):
    with sync_playwright() as pw:
        # With the sound on, as after the first touch.
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                                     args=['--autoplay-policy=no-user-gesture-required'])
        if len(sys.argv) > 1:
            practice(browser, hike[0], hike[1], sys.argv[1:])
        else:
            full_run(browser, *hike)
            print(message)
        browser.close()
