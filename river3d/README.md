# The 3D river on the first page

Source of `docs/javascripts/river3d.js`. Needs `three` 0.169 and `esbuild`:

`npx esbuild river3d/main.js --bundle --minify --format=iife --target=es2020 --loader:.webp=dataurl --outfile=docs/javascripts/river3d.js`

- `lib.js`: shapes, and one surface for everything: 14 materials (wood, straw, clay, skin, cloth and so on) with noise for the grain, relief, roughness, light through leaves and skin, and soft shade in corners
- `things.js`: the 10 project things, the lotuses that are only there to look at, the people, the dogs, the sailing boat, the theatre on the bank, and how each one moves
- `world.js`: ground, water, sky, plants, the 5 landings, the water wheel (the river turns it, its tubes fill a trough, a pipe on legs leads the water to the highest of 5 levels of rice fields that follow the steps of the hill, each field lets it out into the next one below and the last ones into the river; 1 person hoes the bank, 1 sets out rice), the village gate. The sky is a formula, not a photo, because the hour changes along the river; the same formula is what wet and polished things mirror
- `source.js`: the wall of rock and the waterfall where the river begins
- `life.js`: the buffalo, the hens and chicks, fish that jump, butterflies and dragonflies
- Trees in `world.js`: a trunk that forks into limbs, a clump of the crown at the end of each limb, and sprays of oval leaves laid across the clump. One flat card shows a whole spray: the shader cuts the leaves out of it (`sprig` in `lib.js`), so a full crown costs few triangles. Palms (`crown()` in `lib.js`) are strips bent over a rib, and the leaflets are cut out of them the same way
- Mountains in `world.js` (`peakGeo`): limestone towers with buttresses, ledges and a broken top, bushes on the ledges. `rock.webp` is their normal map, laid on from 3 sides so steep walls are not stretched; the wall of the waterfall and the ground use the same one. `rock.py` makes it
- Colours: a light grade right after the tone mapping (`lib.js`), a little more contrast and warmer lights, on every device
- `?fps` in the address shows how fast a device draws: pictures per second, the slowest one, the sharpness and the step of quality it chose
- `air.js`: dust, leaves, mist, smoke and light shafts; glow and sun rays on strong graphics cards only. No motion blur
- `gate.py` makes `gate.js`: the village gate and its banyan, modelled in Blender 5.3. `blender -b --factory-startup -P river3d/gate.py -- <full path>/gate.js 6 7 0`
- `craft.js`: the small pictures of How I work and Skills (`docs/images/river/way-*.webp`, `skill-*.webp`). Not part of the page
- `crowd.js`: for speed. Small moving parts of one material are drawn in one call, and matrices are worked out only for what is seen. A shape that changes, or shows only a part of itself, needs `geometry.userData.live = 1`. `weld()` keeps equal corners once, so the chip works out about 60% fewer of them
- `fields.js`: for speed. All plants and peaks of 1 kind are drawn in 1 call, and only those in view, the near ones first
- Water (`waterMat` in `lib.js`): 3 layers of 1 wave normal map, the live sky with its clouds as a small round picture (`dome()` in `world.js`), rings with the speed of real ones round hulls, ducks and fish (`stirrer()`), a dark wet strip along the banks. Strong graphics cards also mirror the banks and boats (`mirror()`)
- Waves that travel: `roll()` in `lib.js` adds up 10 waves once per picture in a small repeating square, and the river looks them up. Foam: a thin line round hulls and piers in `waterMat`, points in `drops()` (waterfall, sluice) and `air.js`, the trail of a boat under way in `trail()`. All of it moves on the graphics chip
- `main.js`: camera, scrolling, tapping, the river behind a project page, lighter levels for slow machines (a coarser picture first, never fewer things). The camera and the boat each have a speed of their own, so a fast scroll does not throw them about. The camera follows 1 calm line (`ease()`): it looks up the river and never turns to a house in passing; only a tap on the house (`look()`) goes close to it. An upright screen sees the river part through a wider lens (`WIDE`), so more of both banks fits. `WINDS` lets the river bend round each house, so the camera looks straight up the river all the way and only slides a little: no turning to and fro. `beside()` puts each card next to its thing. `COURSE` is the way of the boat, in long bends round everything on the water. It is made in small steps so that the page can say how far it is (event `river3d:load`); `docs/javascripts/home.js` leads the camera from place to place through `__river.want`

The music (`docs/javascripts/music.js`) is written by hand and made in the browser: no build step, no recordings. It is only fetched when the Music button is pressed.
