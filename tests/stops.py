"""Plays every 2D stop mission, with its mistakes and hints.

python3 tests/stops.py [trail-NN] [stop ...]    (serve.py running, like the other tests)
STOP_SHOTS=<folder> also saves a picture at each step marked in stops.js.
"""
import os
import sys
import time
from playwright.sync_api import sync_playwright
from hike import base, errors_of

TRAILS = {
    'trail-01': 'cabana-padis poiana-ponor balcoanele portalul poiana-glavoi focul-viu',
    'trail-02': 'telescaun parangul-mic carja parangu-mare saua-gruiu lacul-mandra zanoaga-stanei groapa-seaca',
    'trail-03': 'poiana-pelegii lacul-lia lacul-bucura lacul-ana tabara curmatura-bucurei peleaga',
    'trail-04': 'sasca pod-suspendat tunele podul-beiului ochiul-beiului beusnita',
    'trail-05': 'busteni babele sfinxul platou piatra-arsa',
    'trail-06': 'durau duruitoarea dochia panaghia toaca',
}
SPEED = 8
MAX_WORDS = 15
shots = os.getenv('STOP_SHOTS')
width, height = (int(n) for n in os.getenv('STOP_SIZE', '1100x620').split('x'))


def director(route):
    response = route.fetch()
    route.fulfill(response=response, body=response.text().replace(
        'this.active.push(m);', 'this.active.push(m); window.stopMission=m;'))


def solve(context, trail, stop):
    page = context.new_page()
    page.set_default_timeout(20000)
    errors = errors_of(page)
    page.route('**/director.js', director)
    # Timers run as fast as the game does.
    page.add_init_script(f'const wait=setTimeout;window.setTimeout=(f,ms,...a)=>wait(f,ms/{SPEED},...a);')
    count = [0]

    def snap(name=''):
        if shots:
            count[0] += 1
            page.screenshot(path=f'{shots}/{trail}-{stop}-{count[0]}{name}.png')
    page.expose_function('snap', snap)
    page.goto(f'{base}{trail}/stop.html?from={stop}&muted=1&speed={SPEED}', wait_until='commit')
    page.wait_for_selector('#briefing.is-visible')
    words = len([w for w in page.inner_text('#briefingText').split() if any(ch.isalnum() for ch in w)])
    assert words <= MAX_WORDS, f'{stop}: the start text has {words} words'
    page.evaluate("document.querySelector('#btnBriefingOk').click()")
    page.wait_for_timeout(250)
    page.evaluate("async stop => (await import('../tests/stops.js')).run(stop)", stop)
    page.wait_for_selector('#missionResult.is-visible')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    wanted = sys.argv[1:]
    failed = 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--disable-gpu'])
        context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=width < 700)
        for trail, stops in TRAILS.items():
            for stop in stops.split():
                if wanted and trail not in wanted and stop not in wanted:
                    continue
                start = time.time()
                try:
                    solve(context, trail, stop)
                    print(f'{trail} {stop} OK {time.time() - start:.1f}s', flush=True)
                except Exception as error:
                    failed += 1
                    print(f'{trail} {stop} FAILED {str(error)[:600]}', flush=True)
        browser.close()
    sys.exit(failed > 0)
