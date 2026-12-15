# Skills

Agent skills, in the [Agent Skills](https://agentskills.io) format.

## Install

```sh
npx skills add Smintfy/skills
```

From a local checkout, run `npx skills add ./` in the repo root.

## Skills

- [isometric-technical-drawing](skills/isometric-technical-drawing/SKILL.md) draws technical subjects, such as servers, devices and enclosures, as isometric line drawings in SVG. Every point comes from a projection kernel, the drawing takes its colours from the host project, and parts can follow data and animate between states.

## Tests

The geometry kernel has tests that run on Node 22 or later:

```sh
node --test test/isometric.test.mjs
```
