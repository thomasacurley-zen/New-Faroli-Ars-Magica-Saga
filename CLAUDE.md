# New Faroli Saga: players' wiki

This repository is the public, player-facing reference for the New Faroli Saga (Ars Magica 5e).
It is published with Quartz to GitHub Pages on every push to `main` (`.github/workflows/deploy.yml`).

## Golden rule

**Material from the official, posted chronicles goes here**, plus limited additions of information the
players already know that never made it into a post (e.g. the full text of a letter or handout), when Tom
supplies or approves it. No GM notes, secrets, plans or speculation.

Tom has approved light corrections to chapter text for consistency: the creatures are always `griffon`
(the magus is `Griffen`); `Jonny Rife` (not Johnny); the village is `Cregneash`, as the real town is spelled (not Cragneash or Craigneash; Tom, 14 Dec 2026).

## Layout (everything under `content/`)

- `Chronicles/NNN - Faroli Book B, Chapter C -- Title.md`: one page per posted chapter. The story text
  stays exactly as posted, with no inline wikilinks, with one exception (Tom, 27 Dec 2026): where the post
  itself links to another chapter's RPGGeek page, that link points to the chapter's page here instead,
  with the same linked words (`[[<chapter page>|linked words]]`). Do this for new chapters too. Leave the
  "Posted" links, picture links and links to anything else alone. An "In this chapter" callout under the heading
  links the season(s) and every person, place, group and thing that appears.
- `People/`, `Places/`, `Groups/`, `Things/`, `Events/`: one page per subject. Covenants live in `Places/`
  (tag `covenant`); `Groups/` is for Hermetic houses, tribunals and factions. Frontmatter has `title`,
  `aliases` (every other name the chronicles use; this is what the mention-matcher uses) and `tags`.
  The body has a short summary, optional fact bullets, and a `## Timeline` with one line per chapter
  where something notable happens: `- **[[<chapter page>|Ch. N]]** — what happened`.
- `Seasons/YYYY-N SSS.md` (e.g. `1005-3 SUM`): lists the chapters set in that season.
  The Seasons page must stay in chronological order (Tom, 26 Dec 2026): section lists sort by title (`FolderPage` in `quartz.config.ts`).
- `attachments/`: images, with short descriptive kebab-case names.
- Quick links to the flat and 3D maps (Tom, 31 Dec 2026), on the home page and the Chronicles list: `quartz/components/QuickLinks.tsx`.
- "See it on the 3D map" (Tom, 31 Dec 2026): every page in `Places/` tagged `isle-of-man`, and Faroli's, gets the link by itself
  (`quartz/components/MapLink.tsx`). The map finds the place by the page's name, so when a place page is added or renamed, the map's own
  list (`isle-wiki.js` on the Claude page "The Calf of Man in 3D") needs the same name.
- `index.md`: home page; keep its "Latest chapters" list current.

## Adding a new chapter (Tom pastes the posted text into chat)

0. Before doing anything, make sure you have the chapter's **number** (e.g. 100) and its **RPGGeek
   link**. If either is missing from what Tom pasted, ask him for it first.

1. Save the pasted text to a scratch file, keeping the RPGGeek link heading if given (the tool uses its
   URL for the "Posted" link, then removes the heading: chapter pages must not repeat the title as a
   linked heading).
2. Run `python3 tools/ingest_chapter.py RAW.md --number N --title "Faroli Book B, Chapter C -- Title"`
   (add `--image "old name.png=new-name.png"` for any images saved into `content/attachments/`).
   Once the chapter is read in full, add `--short "one line"` and `--summary "one paragraph"`
   (see "Chapter summaries" below) and re-run.
3. Read the "unmatched capitalised words" it prints. For each real new person, place, group or thing,
   create a page (or add an alias to an existing page), then re-run step 2.
4. Add timeline lines to the pages of anyone with a notable development; update summaries if a
   status changed (death, new role, etc.). Create/update the season page(s).
5. Update `content/index.md` "Latest chapters".
6. Flag to Tom anything that contradicts earlier chapters.
7. `npx quartz build` to check for broken links (`grep -r 'internal broken' public`), then commit and push.

## Conventions

- People pages carry exactly one status tag: `magus`, `apprentice`, `companion`, `grog`, `covenfolk` or `npc`
  (plus covenant/other tags). Some grogs have been promoted to companion (e.g. Alastair). If a status
  is unclear, ask Tom.
- "Played by" appears only on magi and companions (single-player characters), never on grogs, who
  are played by different people.
- Portraits: use the pictures in Tom's vault note for that person; if the vault has none, use the one in
  Google Drive › Ars Magica › Shared Campaign Documents › Character Art. Portraits sit at the top of the
  page after a `<!-- portraits -->` marker.
- Player characters (Faroli magi, companions and the troupe's grogs) may carry a `## Background` section
  taken from their character sheets. For anyone else, don't copy details from Tom's old vault notes that
  never appeared in a chronicle without asking Tom.
- Season tags (e.g. `1005-3 SUM`) are removed from the story text; they live in the chapter's
  "In this chapter" box and on the season pages.

- Canonical page name = the fullest name the chronicles use (e.g. `Ishaq bar Ishodahd`, `Captain Davey`);
  short names and nicknames go in `aliases`.
- Watch for name clashes (e.g. `Sven` of Davey's crew vs `Sven Forkbeard`; `Aedan`'s Barrow vs Sir Aedan; the faerie giant `Sanctan` vs the town `Sanctan (town)` vs the abbey `Kirk St. Sanctan` (also called Sanctan Abbey); Saint `Maughold` vs `Saint Maughold's Abbey`; the horse `Jenny` vs `Jenny Greenteeth`).
- When the chronicles contradict themselves, keep one page and flag it with a `> [!question] Continuity check`
  callout stating the facts from each chapter (no guesses), plus the `open-thread` tag. Tell Tom.
- Tag pages with `open-thread` when the chronicles leave a mystery unresolved.
- Keep the site out of search engines: the `robots` noindex meta tag in `quartz/components/Head.tsx`
  must stay.

## Chapter summaries

Each chapter page carries two summaries, written only from the posted text (no dice or Whimsy Card
notes in braces, no speculation), after reading the chapter in full:
- `summary:` (and the same text as `description:`) in the frontmatter: one line, for lists and the
  Faroli Saga Manager's History search.
- `> **Summary:**` in the "In this chapter" box, after the Seasons line: one paragraph, starting with
  the season (e.g. "Spring 1002.").

All chapters (1–100) have both summaries, plus the one-liner in `content/Chronicles/index.md` as
`<span class="chapter-summary">…</span>` under each link (done 18 Dec 2026). Add them to every new
chapter as part of step 2 of "Adding a new chapter".

## Summary progress

Read every chapter in full when writing summaries and timelines. If any chapter is ever only skimmed
(e.g. to save time), tell Tom which chapters, so nothing in the middle of a post is missed.

Summaries and timelines are written book by book with `tools/apply_notes.py NOTES.json`
(read the chapters, write one JSON of `{"Page": {"summary"|"add": ..., "timeline": {"N": ...}}}`).

- Book 1 (ch. 1–15): done
- Book 2 (ch. 16–45): done
- Book 3 (ch. 46–72): done
- Book 4 (ch. 73–100): done
