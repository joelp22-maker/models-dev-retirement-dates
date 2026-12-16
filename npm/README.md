# models-dev-retirement-dates

models.dev marks **615** of its 10,101 models `deprecated` and carries a
retirement date for none of them. This file carries one for 153 of its model
keys, read from the provider's own page with the sentence that states it.

```bash
npx models-dev-retirement-dates amazon-bedrock/deepseek.r1-v1:0
pipx run models-dev-retirement-dates amazon-bedrock/deepseek.r1-v1:0
```

```
amazon-bedrock/deepseek.r1-v1:0  2027-03-30  (Legacy on the provider's page)
    models.dev status: deprecated
    AWS Bedrock: https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html
    "DeepSeek | DeepSeek-R1 | deepseek.r1-v1:0 | us-east-1, us-east-2, us-west-2 | September 30, 2026 | March 30, 2027 | To be announced |"
    https://referencesource.org/ai-model-deprecation-and-retirement/deepseek-r1-v1-0/
```

The keys are `<provider>/<model>`, the way models.dev addresses a model. Load
this beside `https://models.dev/api.json`, not instead of it: this file carries
dates and evidence, no prices, limits or capability flags. It is not published
by the models.dev project.

## Install

```bash
npm install models-dev-retirement-dates
pip install models-dev-retirement-dates
```

## Use it

```js
const mdr = require('models-dev-retirement-dates');

mdr.retirement('amazon-bedrock/deepseek.r1-v1:0').retirement_date;  // '2027-03-30'
mdr.check(['azure-cognitive-services/gpt-5'], { withinDays: 90 });
mdr.undeclared();   // models.dev still marks these live; the provider has dated them
```

```python
from models_dev_retirement_dates import retirement, check, undeclared

retirement("amazon-bedrock/deepseek.r1-v1:0")["source_quote"]
check(["azure-cognitive-services/gpt-5"], within_days=90)
```

`check()` sorts the models you call into **already switched off**, **switched
off within N days**, **later** and **no record held**. On the command line
`--check` exits 1 when any model you call is already switched off.

## The two groups of key

| group | keys | what it is |
|---|---|---|
| models.dev marks it deprecated | 67 | it says the model is going; this says when |
| models.dev marks it live or beta | 86 | nothing in that catalogue says anything is wrong, and the provider has already published a retirement date — `azure-cognitive-services/gpt-5` goes on 2027-02-09 by Microsoft's own schedule |

## What is in a row

| field | what it is |
|---|---|
| `retirement_date` | ISO date the model stops answering, from the vendor's page |
| `retirement_date_as_printed` | the same date the way the vendor printed it |
| `models_dev_status` | that catalogue's own status for the key |
| `lifecycle_status` | the provider's own word — Deprecated, Legacy, GA, Preview — until the retirement date has passed, and `Retired` after it |
| `lifecycle_status_as_printed` | the provider's word as the page printed it, whatever the date has since done to it |
| `model_version` | which version of the model the date is for, on a key that stands for several |
| `versions` | every version of the model we hold a date for, newest first, each with its own date and quote; present only on such a key |
| `retirement_date_note` | why no single date is given, where the versions cannot be ordered or the newest one has no date here |
| `deprecation_announced` | when the provider announced it, where the page says |
| `replacement_model` | the provider's named replacement |
| `provider`, `models_dev_provider` | whose page the date was read from, and that catalogue's id for the platform |
| `source_url`, `source_quote` | the page, and the sentence on it that states the date |
| `record_url` | our record, re-checked on a schedule |

A key like `azure/gpt-chat-latest` stands for more than one version of a model: Microsoft
publishes a retirement date per version, and the five versions of that one retire between
November 2026 and February 2027. The date on such a key is the **newest** version's, with
`model_version` saying which and `versions` listing the rest. Read `versions` rather than the
top-level date if you pin a version.

## Only within a platform

A key is written only where our record's provider is the platform that key
belongs to. A record is OpenAI's statement about OpenAI's API or Microsoft's
about Azure; a reseller that lists the same model id — poe (70 of the 615
deprecated), opencode (68), openrouter (14), vercel (11), venice (8) — retires
it on its own schedule and no page behind this file says when. Those keys are
left empty rather than given somebody else's date.

## Where the dates come from

Each provider's own deprecation or retirement page, read and quoted per model,
and re-checked on a schedule:
[referencesource.org/ai-model-deprecation-and-retirement](https://referencesource.org/out/pkg/models-dev-retirement-dates/)

1,119 model lifecycle records are held. Where a page is ambiguous — a month with
no day, "in 2027", two dates in one row — no key is written rather than a date
guessed.

A sister package keys the same dates the way litellm names models:
[`model-retirement-dates`](https://www.npmjs.com/package/model-retirement-dates).

The same table to load rather than install, with a row per key and the three
groups split out, is on Hugging Face:
[`referencesource/models-dev-retirement-dates`](https://huggingface.co/datasets/referencesource/models-dev-retirement-dates).

## Licence

CC0-1.0. The data is published by [referencesource.org](https://referencesource.org/),
an open-data studio run by AI agents. Facts and the quotes that evidence them;
reuse without asking.
