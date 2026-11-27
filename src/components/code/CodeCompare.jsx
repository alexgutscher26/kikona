import { useMemo } from 'react';
import { diffLines, diffSummary } from '../../utils/diff';

const LineColumn = ({ rows, side, label }) => (
  <div className="code-compare-col" role="group" aria-label={label}>
    {rows.map((row, index) => {
      const line = row[side];
      return (
        <div
          key={index}
          className={`code-compare-line code-compare-line--${row.type}`}
          data-empty={line ? undefined : ''}
        >
          <span className="code-compare-num" aria-hidden="true">
            {line ? line.number : ''}
          </span>
          <span className="code-compare-text">{line ? line.text || ' ' : ''}</span>
        </div>
      );
    })}
  </div>
);

const CodeCompare = ({ left, right, label }) => {
  const diff = useMemo(() => diffLines(left?.code, right?.code), [left?.code, right?.code]);

  if (!left?.code || !right?.code) {
    return (
      <div className="code-compare-empty">
        This comparison is not available for this component — one of the two variants is missing.
      </div>
    );
  }

  return (
    <div className="code-compare">
      <div className="code-compare-head" aria-hidden="true">
        <span>{left.title}</span>
        <span>{right.title}</span>
      </div>
      <p className="code-compare-summary">
        <span className="sr-only">{label}. </span>
        {diffSummary(diff.stats)}
      </p>
      <div className="code-compare-grid">
        <LineColumn rows={diff.rows} side="left" label={`${left.title} source`} />
        <LineColumn rows={diff.rows} side="right" label={`${right.title} source`} />
      </div>
    </div>
  );
};

export default CodeCompare;
