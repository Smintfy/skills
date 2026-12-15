---
name: isometric-technical-drawing
description: Draws technical subjects (servers, hardware, devices, enclosures, infrastructure, machines, component stacks) as isometric line drawings in SVG, with every point computed from world coordinates by a bundled projection kernel. Covers boxes, rounded slabs, cylinders, open enclosures, parts that rise out of surfaces, extruded outlines, face details, labels, framing, exploded views and state-driven motion. Use when asked for an isometric drawing, illustration or diagram of a technical object or system, a cutaway or exploded view, or an isometric graphic that reacts to product data. Not for flat node-and-edge diagrams (Mermaid, D2, Graphviz), data charts, or real-time 3D.
---

# Isometric technical drawing

This skill draws one kind of picture: a technical subject in isometric line art, as SVG, computed from world coordinates. It brings no palette, framework or subject of its own. Those come from the project and the request.

## Hard rules

1. **Compute every point.** Every point comes from `iso(x, y, z)`. A screen coordinate typed by hand drifts from the projection, and the next change to the geometry breaks it.
2. **One stroke width.** Bake the scale into the projection with `fit()` and `createIso()`, so no group scales its strokes. If a group must scale, give every stroke in it `vector-effect: non-scaling-stroke`.
3. **Draw only what faces the viewer.** A solid paints its left face, right face, edges, then top. Paint solids back to front with `depthSort()`.
4. **Shade by role, never by hue.** Faces take tones from the roles in [Shading](#shading). A hue appears only as the accent, and only on parts the data controls.
5. **Bring no palette.** Take colours from the project's tokens or from the request. With neither, stay grayscale and let the accent default to the ink.
6. **Frame from geometry.** The viewBox comes from `fit()` over every box at every place it can reach, plus room for labels. Never guess it.
7. **Look at the render.** Render to PNG at the display width, at the extremes of the data, and look at it before you report.

## World coordinates

x runs to the lower right on screen, y to the lower left, z straight up. The viewer looks down from the corner with the largest x and y. A box shows three faces: its top, its "left" face at its largest y (facing +y) and its "right" face at its largest x (facing +x).

Keep the subject's real proportions, and choose the unit so its longest side is about 100 to 200 units. Size every other part in the same units. Units are not pixels. `fit()` maps them to pixels.

Turn the subject so its long side runs along x and the face with the most to read, such as ports, a panel or a display, is the left face.

## Workflow

1. **List the parts and what drives them.** Name the subject and its parts. If data changes the drawing, write the mapping as one sentence a viewer could check, such as "one raised drive is one drive in use". A count maps to a count of parts, filled in the order a viewer reads them. A state maps to a position or a line style.
2. **Block out in boxes.** Give each part a box `{ x, y, z, w, d, h }` before any detail, and render it. Proportions are cheap to change at this stage.
3. **Frame and project.** Pass every box, at every position it can reach, to `fit()`. Create the projection from its scale and origin, and use its width and height for the viewBox.
4. **Paint the solids** with the kernel, back to front.
5. **Add detail on faces.** See [Detail](#detail).
6. **Apply the shading roles.**
7. **Label, if the context needs it.** See [Labels](#labels).
8. **Render and check.** See [Check before you report](#check-before-you-report).
9. **Animate, if asked.** Read [references/motion.md](references/motion.md) first.

## The kernel

[scripts/isometric.js](scripts/isometric.js) is a dependency-free ES module. Copy it into the project, or port it to the project's language, and keep its function names. Its JSDoc gives each signature.

| Function | Use it for |
| --- | --- |
| `fit(boxes, { width, pad })` | The scale and origin that fit the boxes into `width` px |
| `createIso({ scale, origin })` | The projection, with every helper below bound to it |
| `iso(x, y, z)` | One world point on screen |
| `slab(box)` | A solid box, square or rounded by `r` |
| `cylinder({ x, y, z, radius, h })` | Disks, platters, databases, posts |
| `openBox({ ...box, wall, floor })` | Enclosures, trays, anything with its lid off |
| `rising(box)` | A part that rises out of the surface under it |
| `extrude(points, z, h)` | Any outline on the ground, raised: keys, brackets, L-shaped parts |
| `face(corners)` | Any flat polygon, given in world points, on a side face or a top |
| `quad(x, y, w, d, z)` | A flat rectangle on a top |
| `seg(iso(...), iso(...))` | A line. It takes screen points, so project both ends first |
| `ring(plane, centre, r)` | Circles on a face: fans, ports, dials |
| `onPlane(plane, point)` | Text or any 2D group laid flat on a face |
| `shift(dx, dy, dz)` | The screen translate that moves a part along world axes |
| `depthSort(items, boxOf)` | Paint order |

[assets/example.mjs](assets/example.mjs) is a complete drawing built with the kernel: an open enclosure whose bays fill from data, a stacked database, a connector and two labels. Run `node assets/example.mjs 5 2 > example.svg` to see it. Start from it when the subject has an enclosure.

## Shading

Light comes from one direction for the whole drawing. With the kernel's faces, tops are lightest, left faces are next and right faces are darkest. Keep the steps small, so the drawing reads as line art with tone and not as rendered 3D.

| Role | Paints | Grayscale default |
| --- | --- | --- |
| top | top faces | the surface |
| left | left faces, floors, inner walls that face +y | surface with 3% ink |
| right | right faces, inner walls that face +x | surface with 7% ink |
| edge | outlines and edges | surface with 32% ink |
| etch | detail on faces | surface with 16% ink |
| accent | parts that show data or state | the ink |

A solid in the accent state swaps its roles for mixes of the accent, in the same order: top 8%, left 16%, right 26%, and the accent itself for edges. Flat detail in the accent state, such as a lit port or a filled cell, takes the accent mix of the face it sits on, with the accent as its stroke, and stays in the etch role when off. Only a small light is solid accent. A large solid patch of accent or ink outweighs everything else in the drawing.

Keep the accent on what the data controls, so the eye goes there first. Give a second state a line style (a dashed top) or a position (half risen) before you give it a second hue.

Write the roles as CSS custom properties, as the example does, so the host page can restyle the drawing without touching its geometry. Map the project's tokens onto three inputs: its surface colour to `--iso-surface`, its text colour to `--iso-ink` and its accent to `--iso-accent`. Leave the SVG without a background, so it sits on the host's surface. On a dark surface, set the face roles by hand so the top stays lightest. Mixing the faces toward a light ink would light them from below.

## Detail

Detail is what makes a box read as a machine. Put it on faces with `face()` and `seg()`, with a fixed x for a right face or a fixed y for a left face, and draw it in the etch role.

- Vents are rows of short upright lines.
- Panels, doors and bays are rectangles inset 3 to 6 units from the face's edges.
- A status light is a small square. It is the one detail that may take the accent.
- Handles, rails, seams and screws are short lines and small quads.
- Chips, cells and keys are grids of small quads on a top.
- Fans and ports are a `ring()` with a smaller ring for the hub.
- A hole through a top is its outline appended to the top's path with `fill-rule: evenodd`, plus the two far walls of the hole, the ones that face +x and +y.

Check the smallest repeated part at the display width. At about 4 px on its short side it stops reading as a part, so use fewer and larger parts instead.

## Interiors and rising parts

An open box paints `outer`, then everything inside it clipped to `rim`, then `rim` as a stroke on top. Keep its contents inside the opening and below the wall's height, or they show through when a lid closes over them.

A rising part draws at its raised position, inside a group translated down by `drop` times how sunk it is, from 0 (raised) to 1 (flush). Clip that group to `silhouette` and draw `base` outside the clip. Fully sunk, it hides its side faces and keeps its top as a slot outline.

## Labels

Put labels outside the object, in a row above or beside it, each joined to its part by a straight leader. Text on the object shrinks with the drawing and is hard to read at an angle. Label only what the surrounding interface does not already say.

- Run each leader straight up from an anchor on the part to the label row, and mark the anchor with a small ring.
- Set a name over a value, in the host interface's font at its small text size.
- Set the text on the side of its leader that faces into the frame. `fit()` does not measure text, so make room for the longest label.

If text must sit on a face, lay it there with `onPlane()`. Its font size is then in world units.

## Connectors and exploded views

Connectors between parts run along world axes with square turns, on the ground or on a face. Paint them before the solids they join, so the solids cover their ends.

An exploded view stacks layers along z with gaps. The ground layer stays where it is and every other layer hangs above where it lands. A layer that hangs g units above a layer with the same footprint hides all of it except a strip g units deep along its two front edges. Put the lower layer's detail in that strip, or let it stand up into the gap, and keep each gap no deeper than that detail needs, so the assembled object sits near the centre of the frame.

In an exploded view a leader that runs straight up crosses the layers above. Set the labels in a column beside the stack instead, each level with its layer, with a leader running out sideways.

## Check before you report

Render at the display width and zoomed in, for the empty state, the full state and one in between. Any headless browser can render the SVG file. With Chrome or Chromium:

```sh
chrome --headless=new --hide-scrollbars --force-device-scale-factor=2 \
  --window-size=WIDTH,HEIGHT --screenshot=drawing.png file:///absolute/path/drawing.svg
```

Then check each of these:

- Every stroke has the same width on screen.
- Nothing shows through a face that should hide it. If something does, the paint order or a clip is wrong.
- The viewBox clips nothing, including labels and parts at the far end of their travel.
- The smallest repeated part still reads as a part.
- The accent marks only what the data controls.
- The mapping from data to parts holds in every state you rendered.
