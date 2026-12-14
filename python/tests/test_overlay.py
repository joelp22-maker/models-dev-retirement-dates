"""Run: python3 tests/test_overlay.py (adds ../src to the path itself)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))

import models_dev_retirement_dates as m  # noqa: E402


def test_every_entry_carries_its_evidence():
    for r in m.all_models():
        assert len(r["retirement_date"]) == 10 and r["retirement_date"][4] == "-", r["key"]
        assert r["source_url"].startswith("http"), r["key"]
        assert r["source_quote"] and len(r["source_quote"]) > 3, r["key"]
        assert r["record_url"].startswith("https://referencesource.org/"), r["key"]
        assert r["provider"], r["key"]


def test_every_key_is_provider_slash_model():
    for r in m.all_models():
        assert "/" in r["key"][1:], r["key"]
        assert r["key"].split("/")[0] == r["models_dev_provider"], r["key"]


def test_lookup_is_case_insensitive_and_unknown_is_none():
    first = m.keys()[0]
    assert m.retirement(first.upper()) is not None
    assert m.retirement("no-such-provider/no-such-model") is None
    assert m.has("no-such-provider/no-such-model") is False


def test_the_two_groups_add_up():
    c = m.COUNTS
    assert (c["keys_models_dev_marks_deprecated"]
            + c["keys_models_dev_marks_live_or_beta"]) == c["keys"]
    assert len(m.keys()) == c["keys"]
    assert len(m.deprecated()) == c["keys_models_dev_marks_deprecated"]
    assert len(m.undeclared()) == c["keys_models_dev_marks_live_or_beta"]


def test_an_undeclared_row_is_not_marked_deprecated():
    for r in m.undeclared():
        assert r["models_dev_status"] != "deprecated", r["key"]
    for r in m.deprecated():
        assert r["models_dev_status"] == "deprecated", r["key"]


def test_check_groups_by_how_long_is_left():
    key = m.keys()[0]
    r = m.check([key, "no-such/model"], as_of="2026-12-14", within_days=30)
    assert r["unknown"] == ["no-such/model"]
    assert len(r["retired"] + r["retiring"] + r["later"]) == 1


if __name__ == "__main__":
    n = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            n += 1
            print("ok", name)
    print("%d tests passed" % n)
