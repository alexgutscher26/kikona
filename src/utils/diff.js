/**
 * Line diff used by the Code tab's side-by-side comparison.
 *
 * The output is aligned rows rather than two independent lists: a replaced
 * line appears once with both sides filled, which keeps the columns in step.
 */

export const splitLines = text =>
  String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n');

const buildRows = (left, right, ops) => {
  const rows = [];
  let removed = [];
  let added = [];

  const flush = () => {
    const count = Math.max(removed.length, added.length);
    for (let index = 0; index < count; index += 1) {
      const leftLine = removed[index];
      const rightLine = added[index];
      if (leftLine && rightLine) rows.push({ type: 'changed', left: leftLine, right: rightLine });
      else if (leftLine) rows.push({ type: 'removed', left: leftLine, right: null });
      else rows.push({ type: 'added', left: null, right: rightLine });
    }
    removed = [];
    added = [];
  };

  for (const op of ops) {
    if (op.type === 'same') {
      flush();
      rows.push({
        type: 'same',
        left: { number: op.left + 1, text: left[op.left] },
        right: { number: op.right + 1, text: right[op.right] }
      });
    } else if (op.type === 'removed') {
      removed.push({ number: op.left + 1, text: left[op.left] });
    } else {
      added.push({ number: op.right + 1, text: right[op.right] });
    }
  }

  flush();
  return rows;
};

const pairRows = (left, right) => {
  const rows = [];
  const count = Math.max(left.length, right.length);
  for (let index = 0; index < count; index += 1) {
    const leftLine = index < left.length ? { number: index + 1, text: left[index] } : null;
    const rightLine = index < right.length ? { number: index + 1, text: right[index] } : null;
    if (leftLine && rightLine) {
      rows.push({
        type: leftLine.text === rightLine.text ? 'same' : 'changed',
        left: leftLine,
        right: rightLine
      });
    } else if (leftLine) rows.push({ type: 'removed', left: leftLine, right: null });
    else rows.push({ type: 'added', left: null, right: rightLine });
  }
  return rows;
};

const summarize = (rows, left, right) => {
  const stats = { same: 0, changed: 0, added: 0, removed: 0 };
  for (const row of rows) stats[row.type] += 1;
  return { rows, stats, leftCount: left.length, rightCount: right.length };
};

/**
 * Long files fall back to index pairing: the LCS table is quadratic, and a
 * code snippet tab has no business allocating tens of megabytes for it.
 */
const MAX_TABLE_CELLS = 1_500_000;

export function diffLines(leftText, rightText) {
  const left = splitLines(leftText);
  const right = splitLines(rightText);

  if (left.length * right.length > MAX_TABLE_CELLS) {
    return summarize(pairRows(left, right), left, right);
  }

  const table = Array.from({ length: left.length + 1 }, () => new Uint32Array(right.length + 1));

  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      table[i][j] = left[i] === right[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const ops = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      ops.push({ type: 'same', left: i, right: j });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      ops.push({ type: 'removed', left: i });
      i += 1;
    } else {
      ops.push({ type: 'added', right: j });
      j += 1;
    }
  }

  while (i < left.length) {
    ops.push({ type: 'removed', left: i });
    i += 1;
  }

  while (j < right.length) {
    ops.push({ type: 'added', right: j });
    j += 1;
  }

  return summarize(buildRows(left, right, ops), left, right);
}

export function diffSummary(stats) {
  const changed = stats.changed + stats.added + stats.removed;
  if (changed === 0) return 'Identical';
  const lines = changed === 1 ? 'line' : 'lines';
  const parts = [];
  if (stats.changed) parts.push(`${stats.changed} changed`);
  if (stats.added) parts.push(`${stats.added} added`);
  if (stats.removed) parts.push(`${stats.removed} removed`);
  return `${changed} ${lines} differ · ${parts.join(' · ')}`;
}
