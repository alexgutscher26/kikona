import assert from 'node:assert/strict';
import test from 'node:test';

import { componentPath, pickRandomComponent, visibleComponentKeys } from './componentPath.js';

test('componentPath builds the docs route from a metadata key', () => {
  assert.equal(componentPath('Micro/WakeSlider'), '/micro/wake-slider');
  assert.equal(componentPath('TextAnimations/TechText'), '/text-animations/tech-text');
  assert.equal(componentPath('Micro/WakeSlider', '/c'), '/c/micro/wake-slider');
  assert.equal(componentPath('broken'), '/');
});

test('pickRandomComponent stays inside the visible catalogue', () => {
  const keys = visibleComponentKeys();
  assert.ok(keys.length > 100);
  assert.equal(
    pickRandomComponent(() => 0),
    keys[0]
  );
  assert.equal(
    pickRandomComponent(() => 0.999999),
    keys[keys.length - 1]
  );
  assert.equal(
    pickRandomComponent(() => 1),
    keys[keys.length - 1]
  );
});
