# Changelog

## 0.1.3 — 2026-12-19

Data rebuilt from the records as they stand today. No code change.

- `gpt-image-2` moved from 2027-10-21 to 2027-03-01 (Microsoft's row now prints
  that date), and the three Google TTS preview keys from 18 December 2026 to
  30 January 2027.
- One key's printed status is now overtaken by its date; `retirement()` derives
  `Retired` from the date on the day it is called, as it has since 0.1.2.
- 153 keys, 1,147 lifecycle records read.

## 0.1.2 — 2026-12-16

**The lifecycle status is now worked out when you ask, not when the file was
built.** 0.1.1 stopped a *wrong* status shipping; it did not stop a *right* one
going stale in an installed copy. A package's data file is written once and then
sits on a reader's disk for months while dates pass, so `Preview` or `Available`
stayed printed beside a date that had already gone by.

From this release `retirement(key)` derives the word from the date on the day it
is called: the provider's own word until `retirement_date` has passed, `Retired`
after it, for the key and for every row under `versions`. `status_as_of` says
which day it was worked out for, and `as_of` (Python) or `{ asOf }`
(JavaScript) asks about any other day. The provider's word as printed stays in
`lifecycle_status_as_printed`, so nothing a caller reads today disappears, and
both command lines now say which is which — `(Retired; the provider's page says
Preview)` — instead of attributing the derived word to the page.

No key in this file has passed its date yet: all 153 are in the future, the
nearest in 2027. This release is what makes the first one that passes answer
correctly without a new version having to be published that week.

Two smaller things follow. `check()` gains a `no_single_date` group, for a key
we hold with no date at all, which previously would have thrown; and asking
about a far-off day can no longer change the data the package holds, because
each answer is now a copy. Both halves have a test that fails if the status ever
goes back to being baked in at build time.

## 0.1.1 — 2026-12-16

Six keys answered with the wrong version's date, and two of those also carried a
lifecycle word the date had overtaken. Both faults are fixed.

`azure/gpt-chat-latest` (and the same model under `azure-cognitive-services/`) said
**2026-11-17**, a date already five weeks past, with the status `Preview`. Microsoft's table
has a Version column, and we hold a dated row for each of that model's five versions; 0.1.0
picked whichever record sorted first by id, which was one of the oldest. The key means the
newest version, so it now says **2027-02-02**, the date for version `2026-10-07`, and the
other four versions are listed beside it under `versions`, each with its own date and quote.

The six keys and what they now say:

| key | 0.1.0 | 0.1.1 | version the date is for |
|---|---|---|---|
| `azure/gpt-4o`, `azure-cognitive-services/gpt-4o` | 2027-01-14 | 2027-04-14 | 2024-11-20 |
| `azure/gpt-chat-latest`, `azure-cognitive-services/gpt-chat-latest` | 2026-11-17 | 2027-02-02 | 2026-10-07 |
| `azure/model-router`, `azure-cognitive-services/model-router` | 2027-01-27 | 2027-05-20 | 2025-11-18 |

Both dates in each pair now agree with `model-retirement-dates`, the overlay on litellm's key
space, which was fixed for the same fault on 15 December; the two packages are checked against
each other.

Two fields follow from the fix. `model_version` says which version of the model the key's date
is for, on any key that stands for several. `lifecycle_status` is now the vendor's word only
until the retirement date has passed, and `Retired` after it, with the vendor's own word kept
in the new `lifecycle_status_as_printed` — so a status can no longer outlive its date as
`Preview` did. Where a key stood for several versions whose labels cannot be ordered, or where
the provider names a newer version we hold no date for, the key would carry no date and a
`retirement_date_note` saying why; no key is in that state today.

Nothing was removed and no other date changed. The counts are unchanged at 153 keys, 67 of
them models models.dev marks `deprecated` and 86 it marks live or beta.

## 0.1.0 — 2026-12-14

First release. 153 keys in models.dev's `<provider>/<model>` space, each with a
retirement date read from the provider's own page and the sentence on that page:
67 are models that catalogue marks `deprecated` and cannot date, and 86 are
models it still marks live or beta while the provider has already published a
date.

Built from 1,119 model lifecycle records by
`ops/packages/models-dev-retirement-dates/build_data.py`, against a committed
snapshot of models.dev's key list (`models-dev-keys.json`, read 2026-12-14:
10,101 models over 330 providers, 615 marked deprecated, 0 carrying a date of
their own) so the build is reproducible offline.
