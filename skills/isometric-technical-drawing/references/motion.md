# Motion

Read this when the drawing changes between states or animates.

## Keep one drawing

Mount one SVG and change its parts between states. A crossfade between two drawings of the same object hides that it is one object. When a part leaves in one state and returns in the next, keep it mounted and move it.

## Move along world axes

Move parts with `shift(dx, dy, dz)`, so they travel along the object's own axes. A rise is `shift(0, 0, dz)`. A drawer that pulls out toward the viewer is `shift(0, pull, 0)`. Animate `transform` and `opacity`. Recompute path data on each frame only when a shape itself changes, such as teeth cut into a blade, and compute it from a pure function of elapsed time.

## Height means state

Give each height a fixed meaning and keep it in every view. For example, hovering high means not added, resting just above the surface means added, and flush means installed. A part that goes back up after it was added reads as undone.

## Rising and seating

Parts that rise out of a surface with `rising()` stagger by about 30 ms each, in reading order. A part with a light on it turns the light on when it seats, not when it starts to move.

## Arrivals and exits

A part that arrives from above turns opaque early in its fall, so it reads as an object coming down and not as a fade. A part that would hang over what the viewer came back to see leaves at once, with no exit animation.

## Exploded assembly

The ground layer never moves. Every other layer only travels down onto the one below it, one layer per stage. Centre the frame on the assembled object, so the result lands in the middle, and pass `fit()` each layer at both its apart and landed positions. Parts that the next layer closes over must fit inside its footprint and below its walls, or they show through once it lands.

## Timing

Use the project's motion tokens. With none, move parts with a spring with no bounce that settles in 0.3 to 0.5 s, and change tones with a 0.3 s colour transition. When stages stand for real work, make each stage's length follow the work it stands for, not an even split.

## Reduced motion

With `prefers-reduced-motion: reduce`, jump every part to its end position and keep the tone changes.
