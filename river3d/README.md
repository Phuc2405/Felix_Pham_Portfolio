# The 3D river on the first page

Source of `docs/javascripts/river3d.js`. Needs `three` 0.169 and `esbuild`:

`npx esbuild river3d/main.js --bundle --minify --format=iife --target=es2020 --outfile=docs/javascripts/river3d.js`

- `lib.js`: shapes, and one surface for everything: 14 materials (wood, straw, clay, skin, cloth and so on) with noise for the grain, relief, roughness, light through leaves and skin, and soft shade in corners
- `things.js`: the 10 project things, the lotuses that are only there to look at, the people, the dogs, the sailing boat, the theatre on the bank, and how each one moves
- `world.js`: ground, water, sky, plants, the 5 landings, the water wheel (the river turns it, its tubes fill a tank, the tank fills a small rice field, 2 people carry the rest up to the terrace), the village gate. The sky is a formula, not a photo, because the hour changes along the river; the same formula is what wet and polished things mirror
- `source.js`: the wall of rock and the waterfall where the river begins
- `life.js`: the buffalo, the hens and chicks, fish that jump, butterflies and dragonflies
- `air.js`: dust, leaves, mist, smoke, strokes of wind and light shafts; glow and sun rays on strong graphics cards only. No motion blur
- `gate.py` makes `gate.js`: the village gate and its banyan, modelled in Blender 5.3. `blender -b --factory-startup -P river3d/gate.py -- <full path>/gate.js 6 7 0`
- `craft.js`: the small pictures of How I work and Skills (`docs/images/river/way-*.webp`, `skill-*.webp`). Not part of the page
- `crowd.js`: for speed. Small moving parts of one material are drawn in one call, and matrices are worked out only for what is seen. A shape that changes, or shows only a part of itself, needs `geometry.userData.live = 1`
- `main.js`: camera, scrolling, tapping, the river behind a project page, lighter levels for slow machines (a coarser picture first, never fewer things). The camera and the boat each have a speed of their own, so a fast scroll does not throw them about. The camera follows 1 calm line (`ease()`): it looks up the river and never turns to a house in passing; only a tap on the house (`look()`) goes close to it. An upright screen sees the river part through a wider lens (`WIDE`), so more of both banks fits. `WINDS` lets the river bend round each house, so the camera looks straight up the river all the way and only slides a little: no turning to and fro. `beside()` puts each card next to its thing. `COURSE` is the way of the boat, in long bends round everything on the water. It is made in small steps so that the page can say how far it is (event `river3d:load`); `docs/javascripts/home.js` leads the camera from place to place through `__river.want`

The music (`docs/javascripts/music.js`) is written by hand and made in the browser: no build step, no recordings. It is only fetched when the Music button is pressed.
