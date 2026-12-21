# Bubu în drumeție

A browser game for children: Bubu, a plush ladybug, goes hiking in the
summer on real trails of the Romanian mountains and completes missions on
the way and at every stop. Each hike is a game of its own, with its own
trail, stops, landscapes, missions and curiosities.

The game runs entirely in the browser (laptop, tablet and phone, held
upright or sideways) and is published with GitHub Pages. It uses plain
HTML, CSS and JavaScript modules with no build step. Trail 01 uses a local copy of Three.js. It
is a sibling of [bubu-train](../bubu-train) ("Bubu în tren") and reuses its
engine.

## Structure

```
index.html       home page: the list of hikes, each on a trail sign
home/            the home page's script, style, landscape, season and the list of hikes (hikes.js)
shared/          the engine copied from bubu-train, unchanged (see below)
mountain/        what only the hikes need: the trail view and its rise and fall
                 (profile.js), the summer and alpine landscapes, the hikers
                 (Bubu on her own, Bujor), the hike's HUD and screens
mountain/three/  3D terrain, plush model, graphics assets and renderers
trail-01/        the Apuseni hike (its page, trail, chapters and missions)
trail-02/        the Parâng hike
trail-03/        the Retezat hike
trail-04/        the autumn Cheile Nerei hike (Banat)
trail-05/        the winter Bucegi hike (cable car, plateau, Piatra Arsă)
trail-06/        the spring Ceahlău hike (Duruitoarea, a night at Dochia, sunrise on Toaca)
tools/           shared_sync.py: compares shared/ with bubu-train
```

Every hike has a folder of its own (`trail-01/`, `trail-02/`, …): on the
Lumea lui Bubu site the game lives under `hike/`, so a hike's address is
`hike/trail-01/` (like `train/route-02/` for the train). It uses `shared/`
and `mountain/`, and is listed in `home/hikes.js` (set `ready: true` there once it
can be played: until then its sign shows "În curând"). The hikes:

| Hike | Mountains | Trail | Bubu travels |
|------|-----------|-------|--------------|
| 1 | Apuseni | Cabana Padiș → Cetățile Ponorului → Ghețarul Focul Viu | on her own, controlled by the player in 3D |
| 2 | Parâng | Telescaunul Parâng → Vârful Parângu Mare → Lacul Mândra → Cabana Groapa Seacă | alone, with a hat and a backpack |
| 3 | Retezat | Poiana Pelegii → Lacul Bucura (a night at the tent) → Vârful Peleaga | with Bujor, a Carpathian sheepdog |
| 4 | Cheile Nerei (autumn) | Sasca Montană → La Tunele → Valea Beiului → Cascada Beușnița | alone, with Tomiță the squirrel in the treetops |
| 5 | Bucegi (winter) | Bușteni (cable car) → Babele → Sfinxul → Platoul Bucegilor → Cabana Piatra Arsă | alone, in a winter hat, gathering a snowman on the way |
| 6 | Ceahlău (spring) | Durău → Cascada Duruitoarea → Cabana Dochia (a night at the hut) → Stânca Panaghia → Vârful Toaca | alone, with a hat, noting the signs of spring on the way |

## Apuseni in 3D

Open `trail-01/`. Hold WASD or the arrow keys to walk. Space jumps and
dragging rotates the view. Touchscreens have a joystick and a jump
button. Approach a marked object and use E or the gold action button.
At each of the six stops, approach the sign on the right, then press E or tap its name to open its 2D
mission. Finish it and choose “Mai departe” to resume walking in 3D.
Use the back arrow to leave an unfinished mission and retry it later.
The 14 outdoor activities follow Lică the firefly from Padiș to Focul Viu.
Jump for sparks, pause beside flowers, blow dandelion seeds into the wind
and scan the treetops with A/D, the arrows or the joystick.
Before Poiana Ponor, take the turquoise paddle to the waterwheel at the
bridge. Before Glăvoi, watch the two owls light up, then visit them in
the order shown by the arrows and use E to repeat their calls.
The main hiking lesson is to match both the shape and the colour of
a trail marker. Mistakes can be retried without losing stars.

Select the star counter to read the journal. Each finished 3D activity earns
one star. Mission progress and the last position are stored under
`hike/trail-01/lica`, separately from the previous adventure.
Existing saves resume at the same activity. New activities behind the
player are skipped until the next hike and can be tried in preview mode.

For a practice run, add `?preview=wheel`, `?preview=owls`,
`?preview=birds` or `?preview=recycling` to the trail URL. A preview
starts a few steps before that activity and leaves the saved hike untouched.

The menu under **Grafică** lets the player override automatic detail.
`?quality=low` loads fewer textures, simpler meshes and no shadow maps.
`?quality=high` selects detailed scenery. The renderer adjusts resolution
using measured frame times. Without WebGL 2 the same controls and mission
models run on a small software depth buffer. Use `?quality=cpu` to test it.
See [asset credits](mountain/three/README.md).

With the local server running, Python Playwright and its Chromium browser
installed, run `python3 tests/trail01.py`. The test disables WebGL 2,
uses emulated touch and keyboard input, resizes the viewport, reloads a
saved game and solves all 14 outdoor activities with deterministic inputs.
It opens each original 2D mission via its sign, checks the mission ID
and simulates completion to verify the return to 3D.

## Code shared with bubu-train

Everything in `shared/` is an exact copy of the same file in
[bubu-train](../bubu-train), at the commit recorded in
`shared/upstream.json` (with the list of copied files). Nothing in
`shared/` is edited in this repository: code that only this game needs
lives in `mountain/` and in the hike folders. A change to a shared file is
made in bubu-train first and then copied here. This keeps the two games
ready for the shared code to move to a repository of its own: `shared/` is
then simply replaced by it.

```sh
python3 tools/shared_sync.py          # what differs from bubu-train (and broken imports)
python3 tools/shared_sync.py pull     # take the files that changed only in bubu-train
python3 tools/shared_sync.py add shared/js/missions/saw-mission.js   # copy one more file
```

## Seasons of the home page

The hikes all happen in summer, but the home page follows the season of the
calendar (winter: December–February, spring: March–May, summer: June–August,
autumn: September–November): the same mountain landscape with snow, spring
crocuses, summer flowers and tents, or autumn beeches and fog. `MODE` in
`home/season.js` can fix one season; to see a season without changing the
file, add it to the address: `?mode=winter`, `?mode=spring`, `?mode=summer`
or `?mode=autumn`.

## Running locally

The game uses JavaScript modules, so it must be served over HTTP (opening
`index.html` directly from disk does not work). The small development server
in the repository also turns off the browser cache, so a changed file is
always loaded fresh:

```sh
python3 serve.py
```

Then open <http://localhost:8000/>.

To try it on a phone or tablet in the same Wi-Fi network, start it with
`python3 serve.py 8000 0.0.0.0` and open `http://<computer IP>:8000/` on the
device.

The game is meant to be published inside [lumea-lui-bubu](../lumea-lui-bubu):
the "← Lumea lui Bubu" button of the home page goes back to it.
