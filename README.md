# Talker

A picture-based talker (AAC app) for a child to use on a locked iPad. The child taps picture buttons to build a sentence, and the iPad speaks it. Families can change the words, photos and sections themselves, behind a PIN.

## Files

Only the `app/` folder is published. Everything else stays in the repository.

| Path | What it is |
|---|---|
| `app/index.html` | The screen: sentence bar, navigation column, word grid, dialogs and styles |
| `app/app.js` | The board the child uses: speaking, sentence building, pages, word forms, child-proofing, on-device storage |
| `app/admin.js` | The grown-up editor: PIN, add/edit/move/hide buttons, photos, sections, undo, usage counts, backup and restore |
| `app/search.js` | Find a word, see where it lives, and "show me the way" (lights up each button to tap) |
| `app/sw.js`, `app/manifest.webmanifest` | Offline support and Home Screen install |
| `app/_headers`, `app/robots.txt` | Cloudflare caching and security headers; keeps the site out of search engines |
| `app/fonts/`, `app/icons/` | Atkinson Hyperlegible font and app icons |
| `app/board.js` | The starter vocabulary (generated) |
| `app/symbols.js` | The picture symbols, bundled into one file (generated) |
| `wrangler.jsonc` | Cloudflare deployment config (serves `app/` as static files) |
| `tools/vocab.txt` | The starter vocabulary in a plain format; edit this to change the starting words |
| `tools/build_board.py` | Rebuilds `app/board.js` and `app/symbols.js` from `vocab.txt`, downloading symbols from ARASAAC |
| `tools/symbol-ids.json` | Which symbol was chosen for each search term (edit to override) |
| `docs/plan.md` | The development plan |

## Deploy to Cloudflare

There is no build step: the site is the `app/` folder as it is.

**Option A: connect the GitHub repository (deploys on every push).** In the Cloudflare dashboard go to **Workers & Pages → Create → Import a repository**, pick this repository, leave the build command empty, and keep the deploy command `npx wrangler deploy`. `wrangler.jsonc` tells Cloudflare to serve `app/`.

**Option B: deploy from a computer.**

```bash
npx wrangler login
```

```bash
npx wrangler deploy
```

If you use **Cloudflare Pages** instead of Workers, set the build output directory to `app` and leave the build command empty.

**Optional, for privacy:** the starter words include the child's name and favourite things. To limit who can open the site, put it behind **Cloudflare Access** (Zero Trust → Access → Applications) with an email one-time PIN and a long session (for example 1 month). The app keeps working offline when the session runs out, and it never saves a sign-in page as part of the app.

## Set up the iPad

1. Open the site in Safari, tap **Share → Add to Home Screen**, then open Talker from its new icon. The first launch saves everything for offline use.
2. Hold the small gear (bottom left) for 2 seconds to set the grown-up PIN.
3. **Settings → Accessibility → Guided Access → On**, then set a passcode. Under Guided Access, set **Display Auto-Lock → Never**.
4. Open Talker, triple-click the side (or Home) button, and tap **Start**.

Grown-ups: hold the gear for 2 seconds and enter the PIN to edit. The magnifier above it finds any word. Back up from **More → Back up or restore** before big changes. Edits made in one browser or site address don't move to another by themselves: restore a backup there.

## Updating the app

When you change app files, bump `VERSION` in `app/sw.js`, so installed copies fetch the update. The iPad downloads the update in the background the next time Talker opens with internet, and shows it from the launch after that.

## Rebuild the starter vocabulary

```bash
python3 tools/build_board.py .
```

This needs Python 3 with Pillow and network access to `api.arasaac.org` and `static.arasaac.org`.

## Picture symbols, font and licences

The pictographic symbols are by Sergio Palao, from **ARASAAC** (https://arasaac.org), owned by the Government of Aragón (Spain), and published under **CC BY-NC-SA 4.0**. They may be used for non-commercial purposes only, with this credit, and shared under the same licence.

The font is Atkinson Hyperlegible by the Braille Institute, under the SIL Open Font License 1.1 (`app/fonts/OFL-LICENSE.txt`).
