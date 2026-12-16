'use strict';
// When a model stops answering, keyed `<provider>/<model>` the way models.dev
// addresses a model, with the vendor page and the sentence on it that states
// the date.
//
// models.dev marks 615 of its 10,101 models `deprecated` and carries a date for
// none of them. This file carries one, from the provider's own page, for the
// models it marks deprecated AND for models it still marks live where the
// provider has already announced the shutdown.
//
// A key is written only where the record's provider is the platform that key
// belongs to. A reseller that lists the same model id retires it on its own
// schedule, and no page behind this file says when.
//
// `lifecycle_status` is worked out when you ask, not when this file was built:
// the provider's own word until `retirement_date` has passed, `Retired` after
// it, as of `asOf` (today in UTC unless you name a day). The provider's word as
// printed stays in `lifecycle_status_as_printed`.

const DATA = require('./models-dev-retirement-dates.json');
const MODELS = DATA.models;

const LOWER = {};
for (const k of Object.keys(MODELS)) LOWER[k.toLowerCase()] = k;

function canonicalKey(key) {
  if (key == null) return null;
  const s = String(key).trim();
  if (Object.prototype.hasOwnProperty.call(MODELS, s)) return s;
  const low = LOWER[s.toLowerCase()];
  return low === undefined ? null : low;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

// The provider's word until the date has passed; "Retired" after it.
function statusOn(row, asOf) {
  if (row.retirement_date && row.retirement_date < asOf) return 'Retired';
  return row.lifecycle_status_as_printed == null ? null : row.lifecycle_status_as_printed;
}

// One model's retirement, or null if no record is held for that key.
function retirement(key, options) {
  const k = canonicalKey(key);
  if (k === null) return null;
  const asOf = (options && options.asOf) || today();
  const out = Object.assign({ key: k }, JSON.parse(JSON.stringify(MODELS[k])));
  out.lifecycle_status = statusOn(out, asOf);
  for (const v of out.versions || []) v.lifecycle_status = statusOn(v, asOf);
  out.status_as_of = asOf;
  return out;
}

function has(key) {
  return canonicalKey(key) !== null;
}

function keys() {
  return Object.keys(MODELS);
}

function all(options) {
  const asOf = (options && options.asOf) || today();
  return keys().map((k) => retirement(k, { asOf: asOf }));
}

function days(from, to) {
  return Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400000);
}

// The models you call, answered: which are already switched off, which go
// within `withinDays`, which are held with no date (`no_single_date`), and
// which no record covers (`unknown`).
function check(modelKeys, options) {
  const opts = options || {};
  const asOf = opts.asOf || today();
  const within = opts.withinDays == null ? 90 : Number(opts.withinDays);
  const out = { as_of: asOf, within_days: within, retired: [], retiring: [], later: [], no_single_date: [], unknown: [] };
  for (const key of modelKeys || []) {
    const r = retirement(key, { asOf: asOf });
    if (!r) { out.unknown.push(String(key)); continue; }
    if (r.retirement_date == null) {
      out.no_single_date.push(Object.assign({ asked: String(key), days_left: null }, r));
      continue;
    }
    const left = days(asOf, r.retirement_date);
    const row = Object.assign({ asked: String(key), days_left: left }, r);
    if (left < 0) out.retired.push(row);
    else if (left <= within) out.retiring.push(row);
    else out.later.push(row);
  }
  for (const list of [out.retired, out.retiring, out.later]) {
    list.sort((a, b) => a.days_left - b.days_left);
  }
  return out;
}

// The models models.dev still marks live or beta while the provider has set a
// retirement date: the rows a reader of that catalogue alone cannot see.
function undeclared(options) {
  return all(options).filter((r) => r.models_dev_status !== 'deprecated');
}

// The models models.dev marks deprecated, which it cannot date.
function deprecated(options) {
  return all(options).filter((r) => r.models_dev_status === 'deprecated');
}

module.exports = {
  retirement, has, keys, all, check, undeclared, deprecated,
  models: MODELS,
  counts: DATA.counts,
  keySpace: DATA.key_space,
  sourceOfDates: DATA.source_of_dates,
  version: '0.1.2',
};
