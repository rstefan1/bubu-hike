# Bubu în drumeție

A browser game for children: Bubu, a plush ladybug, goes hiking in the
summer on real trails of the Romanian mountains and completes missions on
the way and at every stop. Each hike is a game of its own, with its own
trail, stops, landscapes, missions and curiosities.

The game runs entirely in the browser (laptop, tablet and phone, held
upright or sideways) and is published with GitHub Pages. It uses plain
HTML, CSS and JavaScript modules with no build step. Trails 01 to
06 use a local copy of Three.js. It is a sibling of [bubu-train](../bubu-train) ("Bubu în tren") and reuses its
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
| 2 | Parâng | Telescaunul Parâng → Vârful Parângu Mare → Lacul Mândra → Cabana Groapa Seacă | on her own, controlled by the player in 3D |
| 3 | Retezat | Poiana Pelegii → Lacul Bucura (a night at the tent) → Vârful Peleaga | with Bujor, a Carpathian sheepdog, controlled by the player in 3D |
| 4 | Cheile Nerei (autumn) | Sasca Montană → La Tunele → Valea Beiului → Cascada Beușnița | on her own, with Tomiță the squirrel in the trees, controlled by the player in 3D |
| 5 | Bucegi (winter) | Bușteni (cable car) → Babele → Sfinxul → Platoul Bucegilor → Cabana Piatra Arsă | on her own, in a winter hat, gathering a snowman on the way, controlled by the player in 3D |
| 6 | Ceahlău (spring) | Durău → Cascada Duruitoarea → Cabana Dochia (a night at the hut) → Stânca Panaghia → Vârful Toaca | alone, with a hat, noting the signs of spring on the way |

## Apuseni in 3D

Open `trail-01/`. Hold WASD or the arrow keys to walk. Space jumps and
dragging rotates the view. Touchscreens have a joystick and a jump
button. Approach a marked object and use E or the gold action button.
At each of the six stops, approach the sign on the right, then press E or tap its name to open its 2D
mission. Finish it and choose “Mai departe” to resume walking in 3D.
Use the pause menu to leave an unfinished mission and retry it later.
The 12 activities follow Lică the firefly from Padiș to Focul Viu.
Jump for sparks, pause beside flowers, blow dandelion seeds into the wind
and scan the treetops with A/D, the arrows or the joystick.
The main hiking lesson is to match both the shape and the colour of
a trail marker. Mistakes can be retried without losing stars.

Select the star counter to read the journal. Each finished activity earns
one star. Mission progress and the last position are stored under
`hike/trail-01/lica`, separately from the previous adventure.

For a practice run, add `?preview=dandelions`, `?preview=blue`,
`?preview=birds` or `?preview=recycling` to the trail URL. A preview
starts a few steps before that activity and leaves the saved hike untouched.

The menu under **Grafică** lets the player override automatic detail.
`?quality=low` loads fewer textures, simpler meshes and no shadow maps.
`?quality=high` selects detailed scenery and always keeps its shadows.
The renderer adjusts resolution using measured frame times, on a laptop
never below 640,000 pixels with detailed scenery (380,000 in economy mode).
`python3 tests/quality.py` checks these rules. Without WebGL 2 the same
controls and mission models run on a small software depth buffer, and a
message explains why. Use `?quality=cpu` to test it.
See [asset credits](mountain/three/README.md).

With the local server running, Python Playwright and its Chromium browser
installed, run `python3 tests/trail01.py`. The test disables WebGL 2,
uses emulated touch and keyboard input, resizes the viewport, reloads a
saved game and solves all 12 activities with deterministic inputs.

## Parâng in 3D

Open `trail-02/` with the same movement, camera and graphics controls as
Apuseni. At each of the eight stops, walk up to the named sign on the
right and press **E** or tap the name. The original 2D mission opens.
Choose **Mai departe** after the result to return to the trail, or
**Înapoi la plăcuță** from the pause menu to leave without finishing.

Eight activities take place directly on the path. Follow the red bands,
photograph flowers, jump for the hat, choose how to pass the flock, fill
the water bottle, photograph marmots, set the clock and repair the bridge.
Try individual activities with `?preview=fog`, `?preview=herbarium`,
`?preview=windy-hat`, `?preview=sheepfold`, `?preview=spring`,
`?preview=marmots`, `?preview=arrival-clock` or `?preview=footbridge`.

Each stop and each field activity adds one star and one journal entry.
The 3D hike saves under `hike/trail-02/creasta`, leaving earlier 2D saves
untouched. Run `python3 tests/trail02.py` with the same setup as the
Apuseni test. It plays all eight field activities, checks the mission
at every sign and simulates 2D puzzle completion to test the return trip.

## Retezat in 3D

Open `trail-03/` with the same movement, camera and graphics controls.
Bujor, a Carpathian shepherd, walks beside Bubu. At each of
the seven stops, walk up to the named sign and press **E** or tap the name
to open its original 2D mission.

Six activities take place on the path. Pick the plant of each vegetation
belt, send Bujor to follow a scent, find the edelweiss with a magnifying
glass, join the stars of three constellations, turn the headlamp towards
eyes in the dark and test the stones of the scree. Try them one by one with
`?preview=vegetation`, `?preview=search`, `?preview=edelweiss`,
`?preview=stars`, `?preview=night-eyes` or `?preview=scree`.

The light follows the trail, from the afternoon at Poiana Pelegii through
the night at Lacul Bucura to the sunrise on Peleaga (`trail-03/js/sky.js`).
The 3D hike saves under `hike/trail-03/bucura`, leaving earlier 2D saves
untouched. Run `python3 tests/trail03.py` with the same setup as the
Apuseni test.

## Cheile Nerei in 3D

Open `trail-04/` with the same movement, camera and graphics controls.
The October forest comes from `mountain/three/autumn.js`. Bubu crosses the
hanging bridge over the Nera, walks through two tunnels with her headlamp
on and follows the Beu to the Beușnița waterfall. At each of the six stops,
walk up to the named sign and press **E** or tap the name to open its
original 2D mission.

Five activities take place on the path. Name the tree of every fallen leaf
with yes or no questions, follow the tracks of a tortoise and stand still
until it crosses, compare a mushroom with the one in the guide, remember
where a jay hides its acorns and measure a beech with a stick. Try them one
by one with `?preview=leaf-key`, `?preview=tortoise`, `?preview=mushroom`,
`?preview=jay` or `?preview=tree-height`.

Tomiță the squirrel waits beside the path in ten places
(`trail-04/js/tomita.js`). Come close to find him. The last stop tells how
many times he was found. The 3D hike saves under `hike/trail-04/nera`,
leaving earlier 2D saves untouched. Run `python3 tests/trail04.py` with the
same setup as the Apuseni test.

## Bucegi in 3D

Open `trail-05/` with the same movement, camera and graphics controls.
The snow, the frosted spruces and the snowfall come from
`mountain/three/winter.js`. The cable car carries Bubu from Bușteni up to
the plateau, where the trail passes Babele and the Sphinx on its way to
Cabana Piatra Arsă. At each of the five stops, walk up to the named sign and
press **E** or tap the name to open its original 2D mission.

Five activities take place on the path. Read the thermometer in the cable
car and guess the cold at Babele, find where the wind comes from by the rime
on the rocks, strap on the snowshoes, tell the time from a shadow in the snow
and help a girl with the first sign of frostbite reach the hut. Try them one
by one with `?preview=cable-car`, `?preview=rime`, `?preview=snowshoes`,
`?preview=sundial` or `?preview=frostnip`.

Nine things for a snowman lie beside the path (`trail-05/js/snowman.js`).
Come close to gather them. At the last stop the snowman is built from what
was found. The 3D hike saves under `hike/trail-05/platou`, leaving earlier 2D
saves untouched. Run `python3 tests/trail05.py` with the same setup as the
Apuseni test.

## Ceahlău in 3D

Open `trail-06/` with the same movement, camera and graphics controls. The
spring forest, the last snow and the conglomerate rock come from
`mountain/three/spring.js` and `stone.js`. The trail climbs past the
Duruitoarea waterfall to Cabana Dochia, crosses the night and reaches Vârful
Toaca on wooden stairs at sunrise. At each of the five stops, walk up to the
named sign and press **E** or tap the name to open its original 2D mission.

Five activities take place on the path. Name the birds by their songs, cross
two swollen brooks from stone to stone, step back from a bear and her cub,
find the planet that does not twinkle and learn who goes first on the narrow
stairs. Try them one by one with `?preview=birdsong`,
`?preview=brook-stones`, `?preview=bear`, `?preview=steady-star` or
`?preview=right-of-way`.

Twelve signs of spring grow beside the path (`trail-06/js/signs.js`). Come
close to note them; they fill a page at the last stop. The 3D hike saves
under `hike/trail-06/toaca`, leaving earlier 2D saves untouched. Run
`python3 tests/trail06.py` with the same setup as the Apuseni test.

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
