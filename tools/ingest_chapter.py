#!/usr/bin/env python3
"""Turn a posted chronicle (markdown) into a wiki chapter page.

Usage:
  python3 tools/ingest_chapter.py RAW.md --number 100 --title "Faroli Book 4, Chapter 28 -- Title"
         [--image "Pasted image X.png=new-name.png" ...]

What it does:
  * strips every [[wikilink]] from the story text (the text stays as posted)
  * drops the "# [Title](RPGGeek link)" heading, which duplicates the page title and the box
  * finds which People / Places / Groups / Things pages are mentioned, using each
    page's title and `aliases`, and lists them in an "In this chapter" box
  * picks up season tags like 1005-3 SUM (or --season), "Played" dates and the RPGGeek link,
    and removes the season tags from the story text
  * writes content/Chronicles/NNN - TITLE.md
It prints any capitalised names it could not match, so new pages can be created.
"""
import argparse, os, re, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
SECTIONS = [("People", "People"), ("Places", "Places"), ("Groups", "Groups"), ("Things", "Things & creatures"), ("Events", "Events")]
SEASON_RE = re.compile(r"\b(\d{4})-([1-4]) (SPR|SUM|AUT|WIN)\b")


def norm(s):
    return s.replace("’", "'").replace("‘", "'")


def read_front(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    title, aliases = os.path.splitext(os.path.basename(path))[0], []
    if m:
        fm = m.group(1)
        t = re.search(r'^title:\s*"?(.*?)"?\s*$', fm, re.M)
        if t:
            title = t.group(1)
        a = re.search(r"^aliases:\s*\n((?:\s+-.*\n?)+)", fm, re.M)
        if a:
            aliases = [x.strip()[1:].strip().strip('"') for x in a.group(1).splitlines() if x.strip()]
    return os.path.splitext(os.path.basename(path))[0], title, aliases


def entity_index():
    idx = []  # (alias, page, section)
    for folder, _ in SECTIONS:
        d = os.path.join(CONTENT, folder)
        if not os.path.isdir(d):
            continue
        for f in sorted(os.listdir(d)):
            if f.endswith(".md") and f != "index.md":
                page, title, aliases = read_front(os.path.join(d, f))
                for name in {page, title, *aliases}:
                    if name:
                        idx.append((norm(name), page, folder))
    idx.sort(key=lambda x: -len(x[0]))
    return idx


def find_mentions(text, idx):
    t = norm(text)
    t = re.sub(r"https?://\S+", " ", t)
    found = collections.OrderedDict()
    for alias, page, folder in idx:
        pat = re.compile(r"(?<![\w'])" + re.escape(alias) + r"(?![\w])")
        if pat.search(t):
            found.setdefault(page, folder)
            t = pat.sub(lambda m: "\0" * len(m.group(0)), t)
    return found, t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raw")
    ap.add_argument("--number", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--image", action="append", default=[])
    ap.add_argument("--season", action="append", default=[], help='e.g. "1005-4 AUT" if the text has no season tag')
    ap.add_argument("--short", default="", help="one-line chapter summary (frontmatter summary + description)")
    ap.add_argument("--summary", default="", help="paragraph summary shown in the In this chapter box")
    a = ap.parse_args()
    if not re.search(r"https://rpggeek\.com/thread/", open(a.raw, encoding="utf-8").read()):
        print("WARNING: no RPGGeek link found. Ask Tom for it before publishing.")

    raw = open(a.raw, encoding="utf-8").read().replace("\r\n", "\n")
    images = dict(x.split("=", 1) for x in a.image)

    def img(m):
        name = m.group(1).split("|")[0]
        return f"![[{images[name]}]]" if name in images else ""
    seasons_raw = list(dict.fromkeys(m.group(0) for m in SEASON_RE.finditer(raw)))
    body = re.sub(r"!\[\[([^\]]+)\]\]", img, raw)
    # season tags are shown in the "In this chapter" box, so drop them from the text
    body = re.sub(r"\s*\(\s*\[\[\d{4}-[1-4] (?:SPR|SUM|AUT|WIN)\]\]\s*\)", "", body)
    body = re.sub(r"[ \t]*\[\[\d{4}-[1-4] (?:SPR|SUM|AUT|WIN)\]\][ \t]*", " ", body)
    body = re.sub(r"(?<!!)\[\[([^\]|]+)\|([^\]]+)\]\]", r"\2", body)
    body = re.sub(r"(?<!!)\[\[([^\]]+)\]\]", r"\1", body)
    body = re.sub(r"\n{3,}", "\n\n", body).strip() + "\n"

    url = re.search(r"https://rpggeek\.com/thread/\S+?(?=\))", body)
    seasons = seasons_raw + [s for s in a.season if s not in seasons_raw]
    played = list(dict.fromkeys(re.findall(r"Played(?: on)? (\d{1,2}/\d{1,2}/\d{2,4})", body)))

    idx = entity_index()
    found, leftover = find_mentions(body, idx)

    num = a.number.zfill(3)
    page = f"{num} - {a.title}"
    bk = re.search(r"Book (\d+)", a.title)
    ch = re.search(r"Chapter ([\w&]+)", a.title)

    fm = ["---", f'title: "{page}"', "aliases:", f'  - "Chapter {int(num)}"']
    if bk and ch:
        fm.append(f'  - "Book {bk.group(1)}, Chapter {ch.group(1)}"')
    fm += ["tags:", "  - chronicle", f"number: {int(num)}"]
    if a.short:
        q = a.short.replace('"', '\\"')
        fm += [f'summary: "{q}"', f'description: "{q}"']
    if seasons:
        fm += ["seasons:"] + [f'  - "{s}"' for s in seasons]
    if played:
        fm += ["played:"] + [f'  - "{p}"' for p in played]
    if url:
        fm.append(f"source: {url.group(0)}")
    fm.append("---")

    box = ["> [!info] In this chapter"]
    line = []
    if seasons:
        line.append("**Seasons:** " + ", ".join(f"[[{s}]]" for s in seasons))
    if played:
        line.append("**Played:** " + ", ".join(played))
    if url:
        line.append(f"**Posted:** [RPGGeek]({url.group(0)})")
    if line:
        box.append("> " + " · ".join(line))
    if a.summary:
        box += [">", "> **Summary:** " + a.summary]
    for folder, label in SECTIONS:
        pages = [p for p, f in found.items() if f == folder]
        if pages:
            box.append(">")
            box.append(f"> **{label}:** " + ", ".join(f"[[{p}]]" for p in sorted(pages, key=str.lower)))

    # drop the title-link heading / bare link to the RPGGeek post: the page title and the
    # "In this chapter" box already show them
    lines = [l for l in body.split("\n")
             if not re.fullmatch(r"\s*#\s+\[[^\]]*\]\(https?://rpggeek\.com/thread/[^)]*\)\s*", l)
             and not (url and re.fullmatch(r"\s*\[[^\]]*\]\(" + re.escape(url.group(0)) + r"\)\s*", l))]
    # stray Obsidian tag lines such as "#Faroli"
    lines = [l for l in lines if not re.fullmatch(r"[ \t]*(#[A-Za-z][\w\-]*[ \t]*)+", l)]
    while lines and not lines[0].strip():
        lines.pop(0)
    out = box + [""] + lines
    os.makedirs(os.path.join(CONTENT, "Chronicles"), exist_ok=True)
    dest = os.path.join(CONTENT, "Chronicles", page + ".md")
    open(dest, "w", encoding="utf-8").write("\n".join(fm) + "\n\n" + "\n".join(out))
    print("wrote", os.path.relpath(dest, ROOT), "| linked", len(found), "pages")

    # Suggest names that have no page yet (capitalised words not matched).
    skip = set("The A An And But Then Meanwhile Back Played Spring Summer Autumn Winter Quote Everyone Nobody It He She They His Her Their There This That What When While Who Why How If One Another Eventually Before After As At In On Of To For With From By Each Several Most Many Some Its I We You Yes No Oh Still Even Unfortunately However Whimsy Card Metawhimsy MetaWhimsy Botch Latin Gaelic Manx Irish Scots English Christians Danes Dane God Thor Odinsson King Sir Lord Lady House Tribunal Order Parma Magica Magic Resistance Might Creo Rego Perdo Muto Intellego Terram Aquam Auram Ignem Corpus Mentem Animal Herbam Imaginem Vim".split())
    cands = collections.Counter(w for w in re.findall(r"(?<![\w'\0])([A-Z][a-zÀ-ſ']{2,})", leftover) if w not in skip)
    common = [w for w, n in cands.most_common(40) if n >= 1]
    if common:
        print("unmatched capitalised words (check for new pages):", ", ".join(common))


if __name__ == "__main__":
    main()
