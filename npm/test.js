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

t('the status is worked out on the day it is asked, not the day it was built', () => {
  // The point of 0.1.2: an installed copy must not age. The status is the
  // provider's word until the retirement date has passed and Retired after
  // it, decided when the caller asks; asking must not change what the
  // package holds.
  const dated = d.keys().filter((k) => d.models[k].retirement_date);
  assert.ok(dated.length > 0, 'no key carries a date');
  for (const key of dated.slice(0, 40)) {
    const raw = d.models[key];
    const printed = raw.lifecycle_status_as_printed == null ? null : raw.lifecycle_status_as_printed;
    const before = new Date(Date.parse(raw.retirement_date + 'T00:00:00Z') - 86400000)
      .toISOString().slice(0, 10);
    assert.strictEqual(d.retirement(key, { asOf: before }).lifecycle_status, printed, key);
    const after = d.retirement(key, { asOf: '2099-01-01' });
    assert.strictEqual(after.lifecycle_status, 'Retired', key);
    assert.strictEqual(after.lifecycle_status_as_printed, printed, key);
    assert.strictEqual(after.status_as_of, '2099-01-01');
    for (const v of after.versions || []) {
      if (v.retirement_date) assert.strictEqual(v.lifecycle_status, 'Retired', key);
    }
  }
  const withVersions = d.keys().find((k) => d.models[k].versions);
  const held = JSON.stringify(d.models[withVersions]);
  d.retirement(withVersions, { asOf: '2099-01-01' });
  assert.strictEqual(JSON.stringify(d.models[withVersions]), held,
    'asking changed the data the package holds');
});

t('check groups by how long is left', () => {
  const key = d.keys()[0];
  const r = d.check([key, 'no-such/model'], { asOf: '2026-12-14', withinDays: 30 });
  assert.deepStrictEqual(r.unknown, ['no-such/model']);
  assert.strictEqual(r.retired.length + r.retiring.length + r.later.length, 1);
});

process.stdout.write(`${n} tests passed\n`);
