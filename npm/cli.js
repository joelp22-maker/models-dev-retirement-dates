#!/usr/bin/env node
'use strict';
const d = require('./index.js');

const USAGE = `models-dev-retirement-dates — when a model stops answering, keyed <provider>/<model> the way models.dev addresses it

  models-dev-retirement-dates <key> [<key> ...]   one or more model keys
  models-dev-retirement-dates --check <key> ...   grouped: retired, retiring soon, later, unknown
  models-dev-retirement-dates --within <days>     with --check; default 90
  models-dev-retirement-dates --undeclared        models.dev still marks these live; the provider has dated them
  models-dev-retirement-dates --deprecated        the models it marks deprecated, dated here
  models-dev-retirement-dates --keys              every key held
  --json                                          print the answer as JSON

Example:
  models-dev-retirement-dates amazon-bedrock/deepseek.r1-v1:0
`;

function line(r) {
  const parts = [`${r.key}  ${r.retirement_date}`];
  // The status is worked out from the date, so it is not always the word on
  // the provider's page any more: say which is which when they differ.
  if (r.lifecycle_status) {
    const printed = r.lifecycle_status_as_printed;
    parts[0] += printed && printed !== r.lifecycle_status
      ? `  (${r.lifecycle_status}; the provider's page says ${printed})`
      : `  (${r.lifecycle_status})`;
  }
  parts.push(`    models.dev status: ${r.models_dev_status || 'no status'}`);
  if (r.replacement_model) parts.push(`    replacement: ${r.replacement_model}`);
  parts.push(`    ${r.provider}: ${r.source_url}`);
  if (r.source_quote) parts.push(`    "${r.source_quote}"`);
  if (r.record_url) parts.push(`    ${r.record_url}`);
  return parts.join('\n');
}

function main(argv) {
  const json = argv.includes('--json');
  let within = null;
  const args = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--json') continue;
    if (argv[i] === '--within') { within = Number(argv[i + 1]); i += 1; continue; }
    args.push(argv[i]);
  }

  if (!args.length || args[0] === '-h' || args[0] === '--help') {
    process.stdout.write(USAGE);
    return 0;
  }
  if (args[0] === '--keys') {
    process.stdout.write(d.keys().join('\n') + '\n');
    return 0;
  }
  if (args[0] === '--undeclared' || args[0] === '--deprecated') {
    const rows = args[0] === '--undeclared' ? d.undeclared() : d.deprecated();
    if (json) { process.stdout.write(JSON.stringify(rows, null, 2) + '\n'); return 0; }
    for (const r of rows) process.stdout.write(line(r) + '\n');
    process.stdout.write(`${rows.length} keys\n`);
    return 0;
  }
  if (args[0] === '--check') {
    const r = d.check(args.slice(1), { withinDays: within == null ? 90 : within });
    if (json) { process.stdout.write(JSON.stringify(r, null, 2) + '\n'); return 0; }
    for (const [label, rows] of [['already switched off', r.retired],
      [`switched off within ${r.within_days} days`, r.retiring],
      ['later', r.later]]) {
      if (!rows.length) continue;
      process.stdout.write(`${label}:\n`);
      for (const row of rows) {
        process.stdout.write(`  ${row.asked}  ${row.retirement_date}  (${row.days_left} days)\n`);
      }
    }
    if (r.unknown.length) {
      process.stdout.write(`no record held: ${r.unknown.join(', ')}\n`);
    }
    return r.retired.length ? 1 : 0;
  }

  const rows = [];
  const missing = [];
  for (const key of args) {
    const r = d.retirement(key);
    if (r) rows.push(r); else missing.push(key);
  }
  if (json) {
    process.stdout.write(JSON.stringify({ found: rows, unknown: missing }, null, 2) + '\n');
    return rows.length ? 0 : 1;
  }
  for (const r of rows) process.stdout.write(line(r) + '\n');
  for (const k of missing) process.stdout.write(`${k}  no record held\n`);
  return rows.length ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
