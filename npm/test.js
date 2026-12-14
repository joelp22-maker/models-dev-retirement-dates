'use strict';
// Run: node test.js
const assert = require('assert');
const d = require('./index.js');

let n = 0;
function t(name, fn) { fn(); n += 1; process.stdout.write(`ok ${name}\n`); }

t('every entry carries a date, a provider page and the sentence on it', () => {
  for (const r of d.all()) {
    assert.match(r.retirement_date, /^\d{4}-\d{2}-\d{2}$/, r.key);
    assert.ok(r.source_url && /^https?:\/\//.test(r.source_url), r.key);
    assert.ok(r.source_quote && r.source_quote.length > 3, r.key);
    assert.ok(r.record_url && r.record_url.startsWith('https://referencesource.org/'), r.key);
    assert.ok(r.provider, r.key);
  }
});

t('every key is <provider>/<model>, with a provider models.dev names', () => {
  for (const r of d.all()) {
    assert.ok(r.key.indexOf('/') > 0, r.key);
    assert.strictEqual(r.key.split('/')[0], r.models_dev_provider, r.key);
  }
});

t('lookup is case-insensitive and unknown keys answer null', () => {
  const first = d.keys()[0];
  assert.ok(d.retirement(first.toUpperCase()));
  assert.strictEqual(d.retirement('no-such-provider/no-such-model'), null);
  assert.strictEqual(d.has('no-such-provider/no-such-model'), false);
});

t('the two groups of key add up to the whole file', () => {
  const c = d.counts;
  assert.strictEqual(c.keys_models_dev_marks_deprecated + c.keys_models_dev_marks_live_or_beta,
    c.keys);
  assert.strictEqual(d.keys().length, c.keys);
  assert.strictEqual(d.deprecated().length, c.keys_models_dev_marks_deprecated);
  assert.strictEqual(d.undeclared().length, c.keys_models_dev_marks_live_or_beta);
});

t('an undeclared row really is one models.dev does not mark deprecated', () => {
  for (const r of d.undeclared()) {
    assert.notStrictEqual(r.models_dev_status, 'deprecated', r.key);
  }
  for (const r of d.deprecated()) {
    assert.strictEqual(r.models_dev_status, 'deprecated', r.key);
  }
});

t('check groups by how long is left', () => {
  const key = d.keys()[0];
  const r = d.check([key, 'no-such/model'], { asOf: '2026-12-14', withinDays: 30 });
  assert.deepStrictEqual(r.unknown, ['no-such/model']);
  assert.strictEqual(r.retired.length + r.retiring.length + r.later.length, 1);
});

process.stdout.write(`${n} tests passed\n`);
