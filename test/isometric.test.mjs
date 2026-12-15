import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIso, depthSort, fit } from '../skills/isometric-technical-drawing/scripts/isometric.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} ≈ ${expected}`);

test('x goes to the lower right, y to the lower left, z up', () => {
  const { iso } = createIso({ scale: 10, origin: [100, 50] });
  assert.deepEqual(iso(0, 0, 0), [100, 50]);
  near(iso(1, 0, 0)[0], 108.660254);
  near(iso(1, 0, 0)[1], 55);
  near(iso(0, 1, 0)[0], 91.339746);
  assert.deepEqual(iso(0, 0, 1), [100, 40]);
});

test('quad writes rounded path data', () => {
  const { quad } = createIso({ scale: 10 });
  assert.equal(quad(0, 0, 2, 2, 0), 'M0 0L17.32 10L0 20L-17.32 10Z');
});

test('fit puts the extremes of the boxes on the padding', () => {
  const box = { x: 0, y: 0, z: 0, w: 10, d: 10, h: 10 };
  const { scale, origin, width, height } = fit([box], { width: 100, pad: 10 });
  const { iso } = createIso({ scale, origin });
  near(iso(0, 10, 0)[0], 10);
  near(iso(10, 0, 0)[0], 90);
  near(iso(0, 0, 10)[1], 10);
  assert.equal(width, 100);
  assert.equal(height, 113);
});

test('depthSort paints what is below and behind first', () => {
  const a = { name: 'a', x: 0, y: 0, z: 0, w: 1, d: 1, h: 1 };
  const onA = { name: 'onA', x: 0, y: 0, z: 1, w: 1, d: 1, h: 1 };
  const front = { name: 'front', x: 2, y: 0, z: 0, w: 1, d: 1, h: 1 };
  assert.deepEqual(
    depthSort([front, onA, a]).map((box) => box.name),
    ['a', 'onA', 'front'],
  );
});

test('extrude draws the walls that face the viewer, whichever way the outline winds', () => {
  const { extrude, face } = createIso();
  const square = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2],
  ];
  const right = face([
    [2, 0, 0],
    [2, 2, 0],
    [2, 2, 1],
    [2, 0, 1],
  ]);
  const left = face([
    [2, 2, 0],
    [0, 2, 0],
    [0, 2, 1],
    [2, 2, 1],
  ]);
  assert.equal(extrude(square, 0, 1).right, right);
  assert.equal(extrude(square, 0, 1).left, left);
  const corners = (path) => path.match(/-?[\d.]+ -?[\d.]+/g).sort();
  const reversed = extrude([...square].reverse(), 0, 1);
  assert.deepEqual(corners(reversed.right), corners(right));
  assert.deepEqual(corners(reversed.left), corners(left));
});

test('shift turns a world move into a screen translate', () => {
  const { shift } = createIso({ scale: 10 });
  assert.deepEqual(shift(0, 0, 1), { x: 0, y: -10 });
  assert.deepEqual(shift(0, 3, 0), { x: -25.98, y: 15 });
});

test('onPlane lays a group flat on the top face', () => {
  const { onPlane } = createIso();
  assert.equal(onPlane('top', [0, 0, 0]), 'matrix(0.866 0.5 -0.866 0.5 0 0)');
});
