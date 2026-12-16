"""models-dev-retirement-dates on the command line."""
import json
import sys

from . import (all_models, check, deprecated, keys, retirement, undeclared)

USAGE = """models-dev-retirement-dates — when a model stops answering, keyed <provider>/<model> the way models.dev addresses it

  models-dev-retirement-dates <key> [<key> ...]   one or more model keys
  models-dev-retirement-dates --check <key> ...   grouped: retired, retiring soon, later, unknown
  models-dev-retirement-dates --within <days>     with --check; default 90
  models-dev-retirement-dates --undeclared        models.dev still marks these live; the provider has dated them
  models-dev-retirement-dates --deprecated        the models it marks deprecated, dated here
  models-dev-retirement-dates --keys              every key held
  --json                                     print the answer as JSON

Example:
  models-dev-retirement-dates amazon-bedrock/deepseek.r1-v1:0
"""


def _line(r):
    head = "%s  %s" % (r["key"], r["retirement_date"])
    if r.get("lifecycle_status"):
        # The status is worked out from the date, so it is not always the word
        # on the provider's page any more: say which is which when they differ.
        printed = r.get("lifecycle_status_as_printed")
        if printed and printed != r["lifecycle_status"]:
            head += "  (%s; the provider's page says %s)" % (
                r["lifecycle_status"], printed)
        else:
            head += "  (%s)" % r["lifecycle_status"]
    parts = [head]
    if r.get("replacement_model"):
        parts.append("    replacement: %s" % r["replacement_model"])
    parts.append("    %s: %s" % (r.get("provider"), r.get("source_url")))
    if r.get("source_quote"):
        parts.append('    "%s"' % r["source_quote"])
    parts.append("    models.dev status: %s" % (r.get("models_dev_status") or "no status"))
    if r.get("record_url"):
        parts.append("    %s" % r["record_url"])
    return "\n".join(parts)


def cli(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    as_json = "--json" in argv
    argv = [a for a in argv if a != "--json"]
    within = 90
    if "--within" in argv:
        i = argv.index("--within")
        within = int(argv[i + 1])
        del argv[i:i + 2]

    if not argv or argv[0] in ("-h", "--help"):
        sys.stdout.write(USAGE)
        return 0
    if argv[0] == "--keys":
        sys.stdout.write("\n".join(keys()) + "\n")
        return 0
    if argv[0] in ("--undeclared", "--deprecated"):
        rows = undeclared() if argv[0] == "--undeclared" else deprecated()
        if as_json:
            sys.stdout.write(json.dumps(rows, indent=2) + "\n")
            return 0
        for r in rows:
            sys.stdout.write(_line(r) + "\n")
        sys.stdout.write("%d keys\n" % len(rows))
        return 0
    if argv[0] == "--check":
        r = check(argv[1:], within_days=within)
        if as_json:
            sys.stdout.write(json.dumps(r, indent=2) + "\n")
            return 1 if r["retired"] else 0
        for label, rows in (("already switched off", r["retired"]),
                            ("switched off within %d days" % r["within_days"], r["retiring"]),
                            ("later", r["later"])):
            if not rows:
                continue
            sys.stdout.write("%s:\n" % label)
            for row in rows:
                sys.stdout.write("  %s  %s  (%d days)\n"
                                 % (row["asked"], row["retirement_date"], row["days_left"]))
        if r["unknown"]:
            sys.stdout.write("no record held: %s\n" % ", ".join(r["unknown"]))
        return 1 if r["retired"] else 0

    found, missing = [], []
    for key in argv:
        r = retirement(key)
        (found if r else missing).append(r if r else key)
    if as_json:
        sys.stdout.write(json.dumps({"found": found, "unknown": missing}, indent=2) + "\n")
        return 0 if found else 1
    for r in found:
        sys.stdout.write(_line(r) + "\n")
    for k in missing:
        sys.stdout.write("%s  no record held\n" % k)
    return 0 if found else 1


if __name__ == "__main__":
    sys.exit(cli())
