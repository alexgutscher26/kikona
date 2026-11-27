import assert from 'node:assert/strict';
import test from 'node:test';
import { diffLines, diffSummary, splitLines } from './diff.js';

test('splits lines and normalizes CRLF', () => {
  assert.deepEqual(splitLines('a\r\nb\nc'), ['a', 'b', 'c']);
  assert.deepEqual(splitLines(''), ['']);
  assert.deepEqual(splitLines(null), ['']);
});

test('identical sources produce only same rows', () => {
  const diff = diffLines('const a = 1;\nconst b = 2;', 'const a = 1;\nconst b = 2;');

  assert.equal(diff.rows.length, 2);
  assert.equal(diff.stats.same, 2);
  assert.equal(diff.stats.changed, 0);
  assert.equal(diffSummary(diff.stats), 'Identical');
});

test('a replaced line is paired into one changed row', () => {
  const diff = diffLines('const a = 1;\nconst b = 2;', 'const a = 1;\nconst b: number = 2;');

  assert.equal(diff.rows.length, 2);
  assert.equal(diff.rows[1].type, 'changed');
  assert.equal(diff.rows[1].left.text, 'const b = 2;');
  assert.equal(diff.rows[1].right.text, 'const b: number = 2;');
  assert.equal(diff.rows[1].left.number, 2);
  assert.equal(diff.rows[1].right.number, 2);
  assert.equal(diffSummary(diff.stats), '1 line differ · 1 changed');
});

test('added and removed lines keep both columns aligned', () => {
  const added = diffLines('a\nb', 'a\nnew\nb');
  assert.deepEqual(
    added.rows.map(row => row.type),
    ['same', 'added', 'same']
  );
  assert.equal(added.rows[1].left, null);
  assert.equal(added.rows[1].right.text, 'new');

  const removed = diffLines('a\ngone\nb', 'a\nb');
  assert.deepEqual(
    removed.rows.map(row => row.type),
    ['same', 'removed', 'same']
  );
  assert.equal(removed.rows[1].right, null);
  assert.equal(removed.rows[1].left.text, 'gone');
});

test('unbalanced runs leave one side empty', () => {
  const diff = diffLines('a\nb\nc', 'a');
  assert.deepEqual(
    diff.rows.map(row => row.type),
    ['same', 'removed', 'removed']
  );
  assert.equal(diff.stats.removed, 2);
  assert.equal(diffSummary(diff.stats), '2 lines differ · 2 removed');
});
