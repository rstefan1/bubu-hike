# Technical notes

For an overview of the game, see the [README](../README.md).

## Code shared with bubu-train

Everything in `shared/` is an exact copy of the same file in
[bubu-train](https://github.com/rstefan1/bubu-train), at the commit recorded in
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

## Adding a hike

Every hike has a folder of its own, uses `shared/` and `mountain/`, and is listed in `home/hikes.js`. Set `ready: true`
there once it can be played; until then its card shows "În curând". The photo on its
card (`home/photos/`, 800 × 450) is a picture taken in the game. On the Lumea lui Bubu site the game lives under
`hike/`, so all its paths must stay relative.

## Graphics

The menu under **Grafică** lets the player override the automatic detail.

- `?quality=low` loads fewer textures, simpler meshes and no shadow maps.
- `?quality=high` selects detailed scenery and always keeps its shadows.
- The renderer adjusts the resolution using measured frame times. On a laptop it never goes below 640,000 pixels with
  detailed scenery, or 380,000 in economy mode.
- Without WebGL 2 the same controls and mission models run on a small software depth buffer, and a message explains why.
  `?quality=cpu` tests it.

The seasons come from `autumn.js`, `winter.js` and `spring.js` in `mountain/three/`. In the Retezat the light follows
the trail, from the afternoon at Poiana Pelegii through the night at Lacul Bucura to the sunrise on Peleaga.

## Saved progress

Each finished mission earns a star and a journal entry. Every 3D hike has its own key in the browser's local storage,
separate from the progress of the earlier 2D version:

| Hike | Key |
|---|---|
| Apuseni | `hike/trail-01/lica` |
| Parâng | `hike/trail-02/creasta` |
| Retezat | `hike/trail-03/bucura` |
| Cheile Nerei | `hike/trail-04/nera` |
| Bucegi | `hike/trail-05/platou` |
| Ceahlău | `hike/trail-06/toaca` |

## Seasons of the home page

The home page follows the calendar: winter in December–February, spring in March–May, summer in June–August and autumn
in September–November. `MODE` in `home/season.js` can fix one season.
