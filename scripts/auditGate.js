#!/usr/bin/env node
/**
 * Dependency audit gate.
 *
 * `npm audit` already reports every advisory, but the repo carries known, reviewed debt (mostly
 * transitive packages behind the demo toolchain). A plain `npm audit --audit-level=high` would fail
 * on day one, so this gate compares the current report against `security/audit-baseline.json`:
 *
 *   - a high/critical advisory that is not in the baseline fails the build;
 *   - a baseline entry past its `expires` date fails the build, forcing a re-review;
 *   - a baseline entry that no longer appears is reported as stale (safe to prune).
 *
 * Run `node scripts/auditGate.js --update` after reviewing new output to re-baseline.
 * Baseline entries are intentionally time-boxed: silence must be renewed, not inherited.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_PATH = path.join(ROOT, 'security', 'audit-baseline.json');
const BLOCKING_SEVERITIES = new Set(['high', 'critical']);
const BASELINE_DAYS = 90;

export const findAdvisories = report => {
  const found = new Map();
  for (const [name, vuln] of Object.entries(report.vulnerabilities ?? {})) {
    for (const via of vuln.via ?? []) {
      if (typeof via !== 'object') continue; // a string points at another package's advisory
      const severity = via.severity ?? vuln.severity;
      if (!BLOCKING_SEVERITIES.has(severity)) continue;
      const advisory = via.url ?? `npm:${via.source ?? via.title}`;
      found.set(`${name}::${advisory}`, {
        package: name,
        advisory,
        title: via.title ?? '',
        severity,
        range: via.range ?? vuln.range ?? ''
      });
    }
  }
  return [...found.values()].sort((a, b) => a.package.localeCompare(b.package));
};

export const evaluateAudit = ({ advisories, baseline, now = new Date() }) => {
  const byKey = new Map(baseline.map(entry => [`${entry.package}::${entry.advisory}`, entry]));
  const blocking = [];
  const allowed = [];
  const expired = [];
  const seen = new Set();
  for (const advisory of advisories) {
    const key = `${advisory.package}::${advisory.advisory}`;
    const entry = byKey.get(key);
    seen.add(key);
    if (!entry) {
      blocking.push(advisory);
      continue;
    }
    if (new Date(entry.expires) < now) {
      expired.push({ ...advisory, expires: entry.expires });
      continue;
    }
    allowed.push({ ...advisory, expires: entry.expires });
  }
  const stale = baseline.filter(entry => !seen.has(`${entry.package}::${entry.advisory}`));
  return { blocking, allowed, expired, stale };
};

const readBaseline = () => {
  if (!fs.existsSync(BASELINE_PATH)) return [];
  return JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
};

const writeBaseline = advisories => {
  const previous = new Map(readBaseline().map(entry => [`${entry.package}::${entry.advisory}`, entry]));
  const expires = new Date(Date.now() + BASELINE_DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const entries = advisories.map(advisory => {
    const key = `${advisory.package}::${advisory.advisory}`;
    const existing = previous.get(key);
    return {
      package: advisory.package,
      advisory: advisory.advisory,
      severity: advisory.severity,
      title: advisory.title,
      expires: existing?.expires ?? expires,
      reason: existing?.reason ?? 'Pre-existing advisory reviewed when the audit gate was introduced'
    };
  });
  fs.mkdirSync(path.dirname(BASELINE_PATH), { recursive: true });
  fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(entries, null, 2)}\n`);
  return entries;
};

const runAudit = () => {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npm, ['audit', '--json', '--omit=dev'], {
    cwd: ROOT,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    timeout: 120000
  });
  const output = result.stdout?.trim();
  if (!output) {
    throw new Error(result.stderr?.trim() || 'npm audit produced no JSON output');
  }
  return JSON.parse(output);
};

const formatAdvisory = advisory => {
  const expires = advisory.expires ? ` (baseline expires ${advisory.expires})` : '';
  return `  ${advisory.severity.toUpperCase().padEnd(8)} ${advisory.package}${expires}\n    ${advisory.title}\n    ${advisory.advisory}`;
};

const main = () => {
  const report = runAudit();
  const advisories = findAdvisories(report);
  const update = process.argv.includes('--update');

  if (update) {
    const entries = writeBaseline(advisories);
    console.log(
      `Audit baseline written: ${entries.length} high/critical production advisories in security/audit-baseline.json`
    );
    return;
  }

  const { blocking, allowed, expired, stale } = evaluateAudit({
    advisories,
    baseline: readBaseline()
  });

  console.log(
    `Dependency audit: ${advisories.length} high/critical production advisories — ${allowed.length} baselined, ${blocking.length} new, ${expired.length} expired`
  );

  if (expired.length) {
    console.error(`\nBaselined advisories past their review date (${expired.length}):`);
    for (const advisory of expired) console.error(formatAdvisory(advisory));
  }
  if (blocking.length) {
    console.error(`\nNew high/critical advisories (${blocking.length}):`);
    for (const advisory of blocking) console.error(formatAdvisory(advisory));
  }
  if (stale.length) {
    console.warn(`\nStale baseline entries (safe to prune with --update): ${stale.length}`);
  }

  if (blocking.length || expired.length) {
    console.error(
      '\nAudit gate failed. Upgrade the dependency, or re-review and re-baseline with: node scripts/auditGate.js --update'
    );
    process.exit(1);
  }

  console.log('Audit gate passed.');
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`Audit gate error: ${error.message}`);
    process.exit(1);
  }
}
