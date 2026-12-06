#!/usr/bin/env python3
"""Merge summary and timeline notes into the wiki's subject pages.

Usage: python3 tools/apply_notes.py NOTES.json

NOTES.json:
{
  "Page Name": {
    "summary": "Used only if the page has no summary yet (text after the status line).",
    "add": "Sentence appended to the existing summary paragraph.",
    "timeline": {"12": "What happened in chapter 12.", "13": "..."}
  }
}
Timeline lines are merged with existing ones and kept in chapter order.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.join(ROOT, "content")
NOTE = "*Every chapter that mentions this page is listed under **Backlinks** below.*"

chapters = {}
for p in glob.glob(os.path.join(C, "Chronicles", "[0-9][0-9][0-9]*.md")):
    name = os.path.basename(p)[:-3]
    chapters[int(name[:3])] = name


def find(name):
    for d in ("People", "Places", "Groups", "Things", "Events"):
        p = os.path.join(C, d, name + ".md")
        if os.path.exists(p):
            return p
    # alias lookup
    for p in glob.glob(os.path.join(C, "*", "*.md")):
        t = open(p, encoding="utf-8").read(3000)
        if re.search(r'^\s+- "?' + re.escape(name) + r'"?\s*$', t.split("---", 2)[1] if t.startswith("---") else "", re.M):
            return p
    return None


def is_status(line):
    s = line.strip()
    return (s.startswith("*") and s.endswith("*") and len(s) < 120 and "Backlinks" not in s) or s.startswith("Played by") or s.startswith("<!--") or s.startswith("![[") or s.startswith("<img")


def apply(name, spec, missing):
    p = find(name)
    if not p:
        missing.append(name)
        return
    t = open(p, encoding="utf-8").read()
    m = re.match(r"---\n.*?\n---\n", t, re.S)
    fm, body = t[: m.end()], t[m.end():]

    # split body into: head (portraits/status/summary/facts), timeline section, rest (background, note)
    tl_m = re.search(r"^## Timeline\n(.*?)(?=^## |\Z|^\*Every chapter)", body, re.S | re.M)
    existing = {}
    if tl_m:
        for line in tl_m.group(1).splitlines():
            mm = re.match(r"- \*\*\[\[(\d{3})[^\]]*\]\]\*\* — (.*)", line)
            if mm:
                existing[int(mm.group(1))] = mm.group(2)
        body = body[: tl_m.start()] + body[tl_m.end():]
    for k, v in (spec.get("timeline") or {}).items():
        existing[int(k)] = v

    # summary
    parts = re.split(r"(?=^## |^\*Every chapter)", body, maxsplit=1, flags=re.M)
    head, tail = parts[0], (parts[1] if len(parts) > 1 else "")
    hl = head.rstrip("\n").split("\n")
    prose = [l for l in hl if l.strip() and not is_status(l) and not l.startswith("- ")]
    if spec.get("summary") and not prose:
        head = head.rstrip("\n") + "\n\n" + spec["summary"].strip() + "\n\n"
    elif spec.get("add"):
        if prose:
            last = prose[-1]
            if spec["add"].strip() not in head:
                head = head.replace(last, last.rstrip() + " " + spec["add"].strip(), 1)
        else:
            head = head.rstrip("\n") + "\n\n" + spec["add"].strip() + "\n\n"
    elif spec.get("summary") and spec["summary"].strip() not in head and prose:
        pass  # keep the existing summary

    tl = ""
    if existing:
        tl = "## Timeline\n\n" + "\n".join(
            f"- **[[{chapters[n]}|Ch. {n}]]** — {existing[n]}" for n in sorted(existing) if n in chapters) + "\n\n"
    if NOTE not in tail and NOTE not in head:
        tail = tail.rstrip("\n") + "\n\n" + NOTE + "\n"
    new = fm + head.rstrip("\n") + "\n\n" + tl + tail.lstrip("\n")
    new = re.sub(r"\n{3,}", "\n\n", new)
    open(p, "w", encoding="utf-8").write(new)


def main():
    notes = json.load(open(sys.argv[1], encoding="utf-8"))
    missing = []
    for name, spec in notes.items():
        apply(name, spec, missing)
    print(f"updated {len(notes) - len(missing)} pages")
    if missing:
        print("no page found for:", ", ".join(missing))


if __name__ == "__main__":
    main()
