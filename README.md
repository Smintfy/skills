# Skills

Agent skills in the [Agent Skills](https://agentskills.io) format.

## Install the skills

```sh
npx skills add Smintfy/skills
```

To install from a local checkout, run `npx skills add ./` in the repo root.

## Skills

- [isometric-technical-drawing](skills/isometric-technical-drawing/SKILL.md) draws technical subjects, such as servers, devices, and enclosures, as isometric line drawings in SVG. A projection kernel computes every point. The drawing takes its colours from the host project, and its parts can follow data and animate between states.

## Run the tests

The tests for the geometry kernel run on Node 22 or later:

```sh
node --test test/isometric.test.mjs
```
