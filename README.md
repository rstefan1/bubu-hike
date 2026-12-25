# Bubu în drumeție

**A 3D hiking game for children, on real trails of the Romanian mountains.**

Bubu, a plush ladybug, goes on six hikes, through all four seasons. The child walks with her along the trail, plays the
missions met on the way and at every stop, and learns how to read trail markers, respect nature and stay safe in the
mountains. The game is in Romanian.

![The home page: a trail sign with a photo of Bubu for every hike](docs/home.jpg)

| | |
|---|---|
| ![Bubu sails a leaf boat on a brook in the Apuseni](docs/apuseni.jpg) | ![Bubu rides a glacier that carves the lakes of the Retezat](docs/retezat.jpg) |
| ![Bubu catches falling leaves in the autumn forest at Cheile Nerei](docs/nera.jpg) | ![Bubu rolls snowballs on the winter plateau of the Bucegi](docs/bucegi.jpg) |

## Highlights

- **Six hikes, 78 missions.** Read the dance of a bee, chase a hat the wind stole, ride a glacier that carves a lake,
  balance a cable car, search under the snow with a beacon.
- **Real trails**, with their own places, markers and altitudes, and a true fact after the missions.
- **Friends on the way.** Lică the firefly, Bujor the Carpathian sheepdog and Tomiță the squirrel.
- **Music and the sounds of the mountain.** Seven original tunes, birds, wind, water, footsteps and an effect for every
  mission, all made by code while the game runs: there are no recordings.
- **A journal and stars.** Mistakes can be retried, and progress is kept from one visit to the next.
- **Works on laptops, tablets and phones**, upright or sideways, and adapts its graphics to the device. Without WebGL 2
  it draws a simpler landscape.
- **No build step and no packages to install.** Plain HTML, CSS and JavaScript modules; Three.js is included in the repository.
- **Private.** No accounts and no tracking; progress stays in the browser. The only outside request is for the fonts, from Google Fonts.

## Getting started

You need Python 3, only to serve the files. There is nothing to install or build.

```sh
git clone https://github.com/rstefan1/bubu-hike.git
cd bubu-hike
python3 serve.py
```

Open <http://localhost:8000>. To play on a phone or tablet in the same network, run `python3 serve.py 8000 0.0.0.0`
and open `http://<your computer's address>:8000` on it.

### Controls

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Walk | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or the arrows | the joystick |
| Look around | drag | drag |
| Jump | <kbd>Space</kbd> | the jump button |
| Use, or open the mission of a stop | <kbd>E</kbd> | the gold button, or the name on the sign |
| Pause | <kbd>Esc</kbd> | the menu button |

## The hikes

| | Mountains | Season | Trail | Missions on the trail | Missions at stops |
|--:|---|---|---|--:|--:|
| 1 | Apuseni | summer | Cabana Padiș → Cetățile Ponorului → Ghețarul Focul Viu | 12 | 6 |
| 2 | Parâng | summer | Telescaunul Parâng → Vârful Parângu Mare → Lacul Mândra → Cabana Groapa Seacă | 8 | 8 |
| 3 | Retezat | summer | Poiana Pelegii → Lacul Bucura → Vârful Peleaga | 6 | 7 |
| 4 | Cheile Nerei | autumn | Sasca Montană → La Tunele → Valea Beiului → Cascada Beușnița | 5 | 6 |
| 5 | Bucegi | winter | Bușteni → Babele → Sfinxul → Cabana Piatra Arsă | 5 | 5 |
| 6 | Ceahlău | spring | Durău → Cascada Duruitoarea → Cabana Dochia → Vârful Toaca | 5 | 5 |

Missions on the trail are played in 3D; the sign of every stop opens a 2D one. Some hikes also hide things to find
beside the path: Tomiță in ten places, nine things for a snowman, twelve signs of spring.

## Project structure

```text
index.html, home/      the home page and the list of hikes (home/hikes.js)
gear/                  Bubu's backpack and hat
trail-01/ … trail-06/  one folder for every hike: its trail, chapters and missions
mountain/three/        the 3D trail: terrain, seasons, animals, Bubu, graphics quality
mountain/js/           the 2D missions of the stops, their landscapes and hikers
mountain/js/audio/     the tunes, the instruments and the sounds, all made by code
shared/                the engine copied from bubu-train, never edited here
tests/                 browser checks
tools/shared_sync.py   compares shared/ with bubu-train
docs/                  technical notes and the pictures on this page
```

[Technical notes](docs/technical-notes.md) explain the shared engine, the graphics levels, the sound, the saved progress
and how to add a hike.

## Development

There is nothing to compile: edit a file and reload the page. These parameters help with testing.

| Address | Effect |
|---|---|
| `trail-04/?preview=leaf-rain` | starts just before one mission and saves nothing |
| `trail-01/?quality=low`, `high` or `cpu` | economy graphics, detailed graphics, or drawing without WebGL |
| `?mode=winter`, `spring`, `summer` or `autumn` | the home page in that season |

Names for `?preview=`:

| Hike | Missions on the trail |
|--:|---|
| 1 | `gift`, `sparkles`, `bee-dance`, `leaf-boat`, `trail-marks`, `echo`, `kite`, `recycling`, `hide`, `camp`, `firefly-train`, `party` |
| 2 | `cairns`, `photographer`, `windy-hat`, `sheepfold`, `spring`, `marmots`, `arrival-clock`, `footbridge` |
| 3 | `mountain-garden`, `bujor-nose`, `glacier`, `stars`, `night-eyes`, `one-by-one` |
| 4 | `leaf-rain`, `tortoise`, `stag`, `jay-flight`, `logs` |
| 5 | `cable-car`, `gusts`, `snowballs`, `beacon`, `sledge` |
| 6 | `piano`, `brook-stones`, `calm-bear`, `shadow-play`, `sunrise-race` |

How a mission is built is described in the [notes of the hiking renderer](mountain/three/README.md).

### Checks

The checks play the hikes in a real browser through [Playwright](https://playwright.dev/python/).

```sh
pip install playwright
playwright install chromium
```

Start `python3 serve.py`, then, in another terminal:

| Command | What it checks |
|---|---|
| `python3 tests/trail01.py` … `trail06.py` | every mission of a hike, leaving it midway and coming back |
| `python3 tests/trail04.py leaf-rain` | one mission only; works for hikes 1, 4, 5 and 6 |
| `python3 tests/stops.py` | the 2D mission of every stop: its short start text, two mistakes, the help that follows |
| `python3 tests/stops.py trail-04 babele` | only the stops of a hike, or only some stops |
| `python3 tests/quality.py` | the rules of the automatic graphics |
| `python3 tests/sound.py` | every sound and tune, what is heard along the trails, and that the game really plays them |

## Credits

- The ground, rock and bark textures and the sky come from [Poly Haven](https://polyhaven.com), under CC0. They are
  listed in [`mountain/three/README.md`](mountain/three/README.md).
- [Three.js](https://threejs.org) r170, under the [MIT license](mountain/three/vendor/LICENSE).
- The fonts are Baloo 2 and Fredoka, under the SIL Open Font License 1.1.

## License

- **Code**, including the 3D models, drawings, music and sound effects it makes: [MIT](LICENSE).
- **Pictures and texts:** [CC BY-NC-ND 4.0](LICENSE-CONTENT.txt). They may be shared with attribution, but not
  sold or published in a modified form.
- **Not covered:** the likeness of Bubu, which is based on a commercially sold plush toy; and the
  Poly Haven textures and Three.js, which keep their own licenses.

Created by Robert Ștefan.
