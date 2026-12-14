# Changelog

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
