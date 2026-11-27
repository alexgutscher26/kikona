import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/** True when `--dry-run` is present in the process arguments. */
export const isDryRun = (argv = process.argv.slice(2)) => argv.includes('--dry-run');

/**
 * Writes a generated file unless the run is a dry run. A dry run logs the target instead.
 *
 * @param {string} file Absolute output path.
 * @param {string} contents File contents.
 * @param {boolean} [dryRun]
 * @returns {boolean} True when the file was written.
 */
export const writeGenerated = (file, contents, dryRun = isDryRun()) => {
  const relative = path.relative(process.cwd(), file);
  if (dryRun) {
    console.log(`[dry-run] would write ${relative}`);
    return false;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
  return true;
};
