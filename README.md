# Talker

A picture-based talker (AAC app) for a child to use on a locked iPad. The child taps picture buttons to build a sentence, and the iPad speaks it. Families can change the words, photos and sections themselves, behind a PIN.

## Files

| File | What it is |
|---|---|
| `index.html` | The screen: sentence bar, navigation column, word grid, dialogs and styles |
| `app.js` | The board the child uses: speaking, sentence building, pages, word forms, child-proofing, on-device storage |
| `admin.js` | The grown-up editor: PIN, add/edit/move/hide buttons, photos, sections, undo, usage counts, backup and restore |
| `search.js` | Find a word, see where it lives, and “show me the way” (lights up each button to tap) |
| `sw.js`, `manifest.webmanifest` | Offline support and Home Screen install (active when served from a web address) |
| `fonts/`, `icons/` | Atkinson Hyperlegible font (SIL Open Font License, see `fonts/OFL-LICENSE.txt`) and app icons |
| `board.js` | The starter vocabulary (generated) |
| `symbols.js` | The picture symbols, bundled into one file (generated) |
| `tools/vocab.txt` | The starter vocabulary in a plain format; edit this to change the starting words |
| `tools/build_board.py` | Rebuilds `board.js` and `symbols.js` from `vocab.txt`, downloading symbols from ARASAAC |
| `tools/symbol-ids.json` | Which symbol was chosen for each search term (edit to override) |
| `docs/plan.md` | The development plan |

## Run it

Open `index.html` in a browser, or serve the folder from any static web host. On the iPad, add it to the Home Screen and lock it with **Settings → Accessibility → Guided Access**.

Grown-ups: hold the small gear (bottom left) for 2 seconds and enter the PIN to edit. The magnifier above it finds any word.

When you change app files, bump `VERSION` in `sw.js` so installed copies pick up the update.

## Rebuild the starter vocabulary

```bash
python3 tools/build_board.py .
```

This needs Python 3 with Pillow and network access to `api.arasaac.org` and `static.arasaac.org`.

## Picture symbols, font and licences

The pictographic symbols are by Sergio Palao, from **ARASAAC** (https://arasaac.org), owned by the Government of Aragón (Spain), and published under **CC BY-NC-SA 4.0**. They may be used for non-commercial purposes only, with this credit, and shared under the same licence.

The font is Atkinson Hyperlegible by the Braille Institute, under the SIL Open Font License 1.1.
