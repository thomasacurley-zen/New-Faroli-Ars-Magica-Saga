# New Faroli Saga: players' wiki

This repository is the public, player-facing reference for the New Faroli Saga (Ars Magica 5e).
It is published with Quartz to GitHub Pages on every push to `main` (`.github/workflows/deploy.yml`).

## Golden rule

**Only material from the official, posted chronicles goes here.** No GM notes, secrets, plans or
speculation. If a fact is not in a posted chapter, leave it out.

## Layout (everything under `content/`)

- `Chronicles/NNN - Faroli Book B, Chapter C -- Title.md`: one page per posted chapter. The story text
  stays exactly as posted, with no inline wikilinks. An "In this chapter" callout under the heading
  links the season(s) and every person, place, group and thing that appears.
- `People/`, `Places/`, `Groups/`, `Things/`: one page per subject. Frontmatter has `title`,
  `aliases` (every other name the chronicles use; this is what the mention-matcher uses) and `tags`.
  The body has a short summary, optional fact bullets, and a `## Timeline` with one line per chapter
  where something notable happens: `- **[[<chapter page>|Ch. N]]** — what happened`.
- `Seasons/YYYY-N SSS.md` (e.g. `1005-3 SUM`): lists the chapters set in that season.
- `attachments/`: images, with short descriptive kebab-case names.
- `index.md`: home page; keep its "Latest chapters" list current.

## Adding a new chapter (Tom pastes the posted text into chat)

1. Save the pasted text to a scratch file, keeping the RPGGeek link heading if given.
2. Run `python3 tools/ingest_chapter.py RAW.md --number N --title "Faroli Book B, Chapter C -- Title"`
   (add `--image "old name.png=new-name.png"` for any images saved into `content/attachments/`).
3. Read the "unmatched capitalised words" it prints. For each real new person, place, group or thing,
   create a page (or add an alias to an existing page), then re-run step 2.
4. Add timeline lines to the pages of anyone with a notable development; update summaries if a
   status changed (death, new role, etc.). Create/update the season page(s).
5. Update `content/index.md` "Latest chapters".
6. Flag to Tom anything that contradicts earlier chapters.
7. `npx quartz build` to check for broken links (`grep -r 'internal broken' public`), then commit and push.

## Conventions

- Canonical page name = the fullest name the chronicles use (e.g. `Ishaq bar Ishodahd`, `Captain Davey`);
  short names and nicknames go in `aliases`.
- Watch for name clashes (e.g. `Sven` of Davey's crew vs `Sven Forkbeard`; `Aedan`'s Barrow vs Sir Aedan).
- Tag pages with `open-thread` when the chronicles leave a mystery unresolved.
- Keep the site out of search engines: the `robots` noindex meta tag in `quartz/components/Head.tsx`
  must stay.
