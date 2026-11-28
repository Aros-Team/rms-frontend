#!/usr/bin/env node
/**
 * Docblock gate.
 *
 * The two-stage harness treats docstrings as the documentation source, so every
 * exported symbol must carry a JSDoc block. Legacy code predates the rule, so
 * the known debt lives in `docs/harness/docblock-baseline.txt` and only new or
 * changed symbols fail this gate.
 *
 * Usage:
 *   node scripts/check-docblocks.mjs                 # fail on new violations
 *   node scripts/check-docblocks.mjs --write-baseline # grandfather current debt
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(ROOT, 'docs/harness/docblock-baseline.txt');
const SCAN_ROOTS = ['src'];
const SKIP = [/(^|\/)node_modules\//, /\.d\.ts$/, /\.spec\.ts$/, /\.test\.ts$/];

const DECLARATION =
  /^\s*export\s+(?:default\s+)?(?:abstract\s+)?(?:async\s+)?(class|interface|type|enum|function|const|let|var)\s+(?:function\s+)?([A-Za-z_$][\w$]*)/;

/** Walk a directory and return every TypeScript source file. */
function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = relative(ROOT, full) + (entry.isDirectory() ? '/' : '');
    if (SKIP.some((pattern) => pattern.test(rel))) continue;
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && full.endsWith('.ts')) out.push(full);
  }
  return out;
}

/** True when the previous non-blank line closes a JSDoc block. */
function hasDocblockAbove(lines, index) {
  for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
    const line = lines[cursor].trim();
    if (line === '') continue;
    return line.endsWith('*/');
  }
  return false;
}

/** Collect `path#symbol` for every export without a docblock. */
function collectViolations() {
  const violations = [];
  for (const root of SCAN_ROOTS) {
    const base = join(ROOT, root);
    if (!existsSync(base)) continue;
    for (const file of walk(base)) {
      const lines = readFileSync(file, 'utf8').split('\n');
      for (let index = 0; index < lines.length; index += 1) {
        const match = DECLARATION.exec(lines[index]);
        if (!match) continue;
        if (hasDocblockAbove(lines, index)) continue;
        violations.push(`${relative(ROOT, file)}#${match[2]}`);
      }
    }
  }
  return violations.sort();
}

function readBaseline() {
  if (!existsSync(BASELINE)) return new Set();
  return new Set(
    readFileSync(BASELINE, 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '' && !line.startsWith('#')),
  );
}

const violations = collectViolations();

if (process.argv.includes('--write-baseline')) {
  writeFileSync(
    BASELINE,
    [
      '# Docblock baseline — legacy debt, not a pass.',
      '# Regenerate: node scripts/check-docblocks.mjs --write-baseline',
      '# Owned by the "burn down the docblock baseline" backlog story.',
      '',
      ...violations,
      '',
    ].join('\n'),
  );
  console.log(`[OK] docblocks: baseline written with ${violations.length} legacy symbols`);
  process.exit(0);
}

const baseline = readBaseline();
const fresh = violations.filter((entry) => !baseline.has(entry));

if (fresh.length > 0) {
  console.error(`[FAIL] docblocks: ${fresh.length} new exported symbol(s) without a docstring:`);
  for (const entry of fresh) console.error(`  ${entry}`);
  console.error('Add a JSDoc block, or regenerate the baseline if the debt is intentional.');
  process.exit(1);
}

console.log(
  `[OK] docblocks: no new violations (${violations.length} legacy symbols grandfathered)`,
);
