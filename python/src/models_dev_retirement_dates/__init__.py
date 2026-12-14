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
"""
import datetime as _dt
import json as _json
import os as _os

__version__ = "0.1.0"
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


def retirement(key):
    """One model's retirement, or None if no record is held for that key."""
    k = _canonical(key)
    if k is None:
        return None
    out = {"key": k}
    out.update(MODELS[k])
    return out


def has(key):
    return _canonical(key) is not None


def keys():
    return list(MODELS)


def all_models():
    return [retirement(k) for k in MODELS]


def _days(from_iso, to_iso):
    a = _dt.date(*(int(x) for x in from_iso.split("-")))
    b = _dt.date(*(int(x) for x in to_iso.split("-")))
    return (b - a).days


def check(model_keys, as_of=None, within_days=90):
    """The models you call, answered: which are already switched off, which go
    within ``within_days`` days, and which no record covers."""
    as_of = as_of or _dt.date.today().isoformat()
    out = {"as_of": as_of, "within_days": within_days,
           "retired": [], "retiring": [], "later": [], "unknown": []}
    for key in model_keys or []:
        r = retirement(key)
        if r is None:
            out["unknown"].append(str(key))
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


def undeclared():
    """Models models.dev still marks live or beta while the provider has set a
    retirement date: the rows a reader of that catalogue alone cannot see."""
    return [r for r in all_models() if r["models_dev_status"] != "deprecated"]


def deprecated():
    """Models models.dev marks deprecated, which it cannot date."""
    return [r for r in all_models() if r["models_dev_status"] == "deprecated"]
