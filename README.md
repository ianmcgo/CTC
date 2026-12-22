# Classic Traveller

A web app for playing Classic Traveller on a phone or a computer. It works offline after the first visit.

**Open it:** https://ianmcgo.github.io/CTC/

## What is here

- The rules of Books 1 to 3 (1981 edition), summarized to what is needed in play
- All 97 charts as real tables, with the published errata applied
- The diagrams and Travellers’ Aid Society forms, redrawn
- Search over all of it
- Character creation throw by throw, quick characters and whole teams
- Subsector maps and worlds, with bases, travel zones, routes and full world sheets
- Ship design by the book’s rules, with the seven standard ships and their running costs
- Encounters: people, patrons, rumors, reactions, ships, law officers, and animal tables for every terrain
- Solo play with an offline referee: jobs, travel, trade runs, scenes, and combat by the book

Everything made is saved in the browser, and can be backed up to a file.

## Pictures

The books’ own artwork is not in this repository. It comes in one private file, loaded once on each device under Settings. Everything else works without it.

## Working on it

There is no build step and nothing to install. The page needs a web server, for example `python3 -m http.server`.

| Path | Holds |
| --- | --- |
| `js/data/` | Rules text and charts |
| `js/library.js` | Lookups and search |
| `js/markup.js` | Turns rules and charts into HTML |
| `js/figures.js` | Diagrams and forms |
| `js/career.js` | Character creation rules |
| `js/recruit.js` | Quick characters and teams |
| `js/people.js` | The People pages |
| `js/store.js` | Saving and backups |
| `js/app.js` | Pages and navigation |
| `sw.js` | Offline copy |

Before each commit:

```sh
npm run stamp   # updates the offline file list
npm test
```

## Notice

A personal play aid, not an official product. Traveller is a trademark of its owner. The font is Alegreya Sans, under the SIL Open Font License (`fonts/OFL.txt`).
