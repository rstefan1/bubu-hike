# Hiking renderer

Three.js r170 is vendored under the MIT license (vendor/LICENSE).
The plush model, drawing helpers, fabric and adaptive resolution code come
from bubu-christmas. The model faces local +Z. One unit in the hiking
world is roughly a metre. Path distance increases towards world -Z.

## Missions on the trail

A mission is a function `(f, config)` in its own file under `trail-NN/js/`,
registered in that hike's `missions.js`, with its words in
`missions-data.js`. `f` is the frame made by `field.js`:

* `at(s, d, …)` places a model `d` metres beside the trail; `set(text,
  targets, limit, counter)` says what to do next; `next(total)` finishes a
  step and saves it.
* `tick(x, s, dt)` runs on every frame, `interact(target)` when she uses a
  target, `settle()` leaves the place tidy after the mission.
* `solid` is what she walks round, `goal` where the arrow leads, `begin`
  where a practice run starts.
* `carry = {s, x, y, turn}` moves her. With `once` it lasts one frame; with
  `walk` her legs keep moving.
* `view` takes the camera: `aim(camera)` points it, `showPlayer` keeps Bubu
  in the picture, `wide` and `closeup` choose the frame and the buttons,
  `leap` is the jump, `exitLabel` or `locked` say how it ends. `at: {s, x,
  light}` shows another place, in the light of another part of the trail.

Helpers:

* `play.js`: smooth movement (`chase`, `smooth`, `turnTo`), puffs of dust,
  a meter, rings, shadows and pictures.
* `people.js`: hikers and rescuers, sculpted from soft volumes.
* `shepherd.js`: the sculpted Carpathian shepherd; `pale` lightens its coat
  and `vest` dresses it for rescue.
* `dog.js`: a dog that walks beside Bubu. Missions lead it through one
  object: `errand` sends it somewhere, `heel` keeps it behind her, `dig` and
  `happy` are its moods, and `shown` keeps it visible in a view that leads
  it. `size` in its build makes a smaller or bigger dog.
* `water.js`, `sky.js` and `nature.js`: rivers, the hours of the day, plants
  and the slopes. `path.js` of a hike may leave places free with `open` and
  `swept`, and shape them with `terrainHeight`.

Every mission has a solver in `tests/`, which plays it with the same keys as
a child.

## Assets

The following [Poly Haven](https://polyhaven.com) assets are CC0. Local
copies were encoded as WebP for offline use.

* [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock)
* [Bark Willow](https://polyhaven.com/a/bark_willow)
* [Forest Ground 04](https://polyhaven.com/a/forest_ground_04)
* [Grass Path 2](https://polyhaven.com/a/grass_path_2)
* [Rock Face 03](https://polyhaven.com/a/rock_face_03)
* [Kloppenheim 05](https://polyhaven.com/a/kloppenheim_05) (sky.webp)
