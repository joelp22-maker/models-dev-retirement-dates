"""When a model stops answering, keyed the way models.dev addresses a model.

models.dev marks 615 of its 10,101 models ``deprecated`` and carries a date for
none of them. This file carries one, read from the provider's own page with the
sentence that states it, for the models it marks deprecated and for models it
still marks live where the provider has already announced the shutdown.

    >>> from models_dev_retirement_dates import retirement
    >>> r = retirement("amazon-bedrock/deepseek.r1-v1:0")
    >>> r["retirement_date"]
    '2027-03-30'

A key is written only where the record's provider is the platform that key
belongs to. A reseller that lists the same model id retires it on its own
schedule, and no page behind this file says when.

``lifecycle_status`` is worked out when you ask, not when this file was built:
it is the provider's own word until ``retirement_date`` has passed and
``Retired`` after it, as of ``as_of`` (today in UTC unless you name a day). The
provider's word as printed stays in ``lifecycle_status_as_printed``.
"""
import copy as _copy
import datetime as _dt
import json as _json
import os as _os

__version__ = "0.1.3"
__all__ = ["retirement", "has", "keys", "all_models", "check", "undeclared",
           "deprecated", "MODELS", "COUNTS", "KEY_SPACE"]

_HERE = _os.path.dirname(_os.path.abspath(__file__))
with open(_os.path.join(_HERE, "models-dev-retirement-dates.json")) as _fh:
    _DATA = _json.load(_fh)

MODELS = _DATA["models"]
COUNTS = _DATA["counts"]
KEY_SPACE = _DATA["key_space"]
SOURCE_OF_DATES = _DATA["source_of_dates"]

_LOWER = {}
for _k in MODELS:
    _LOWER[_k.lower()] = _k


def _canonical(key):
    if key is None:
        return None
    s = str(key).strip()
    if s in MODELS:
        return s
    return _LOWER.get(s.lower())


def _today():
    return _dt.datetime.now(_dt.timezone.utc).date().isoformat()


def _status(row, as_of):
    """The provider's word until the date has passed; "Retired" after it."""
    date = row.get("retirement_date")
    if date and date < as_of:
        return "Retired"
    return row.get("lifecycle_status_as_printed")


def retirement(key, as_of=None):
    """One model's retirement, or None if no record is held for that key.

    ``lifecycle_status`` is worked out for ``as_of`` (today, UTC, by default),
    for the key and for every row in ``versions``; ``status_as_of`` says which
    day it was worked out for.
    """
    k = _canonical(key)
    if k is None:
        return None
    as_of = as_of or _today()
    out = {"key": k}
    out.update(_copy.deepcopy(MODELS[k]))
    out["lifecycle_status"] = _status(out, as_of)
    for v in out.get("versions") or []:
        v["lifecycle_status"] = _status(v, as_of)
    out["status_as_of"] = as_of
    return out


def has(key):
    return _canonical(key) is not None


def keys():
    return list(MODELS)


def all_models(as_of=None):
    as_of = as_of or _today()
    return [retirement(k, as_of) for k in MODELS]


def _days(from_iso, to_iso):
    a = _dt.date(*(int(x) for x in from_iso.split("-")))
    b = _dt.date(*(int(x) for x in to_iso.split("-")))
    return (b - a).days


def check(model_keys, as_of=None, within_days=90):
    """The models you call, answered: which are already switched off, which go
    within ``within_days`` days, which are later, which we hold with no date
    (``no_single_date``), and which no record covers (``unknown``)."""
    as_of = as_of or _today()
    out = {"as_of": as_of, "within_days": within_days,
           "retired": [], "retiring": [], "later": [], "no_single_date": [],
           "unknown": []}
    for key in model_keys or []:
        r = retirement(key, as_of)
        if r is None:
            out["unknown"].append(str(key))
            continue
        if r.get("retirement_date") is None:
            row = {"asked": str(key), "days_left": None}
            row.update(r)
            out["no_single_date"].append(row)
            continue
        left = _days(as_of, r["retirement_date"])
        row = {"asked": str(key), "days_left": left}
        row.update(r)
        if left < 0:
            out["retired"].append(row)
        elif left <= within_days:
            out["retiring"].append(row)
        else:
            out["later"].append(row)
    for name in ("retired", "retiring", "later"):
        out[name].sort(key=lambda r: r["days_left"])
    return out


def undeclared(as_of=None):
    """Models models.dev still marks live or beta while the provider has set a
    retirement date: the rows a reader of that catalogue alone cannot see."""
    return [r for r in all_models(as_of)
            if r["models_dev_status"] != "deprecated"]


def deprecated(as_of=None):
    """Models models.dev marks deprecated, which it cannot date."""
    return [r for r in all_models(as_of)
            if r["models_dev_status"] == "deprecated"]
