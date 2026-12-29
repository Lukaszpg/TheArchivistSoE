# Sanctuary of Exile Armory

The existing Vite build copies `public/armory/` into `dist/armory/`. The wiki footer links to this directory using the configured base URL. The Pages workflow publishes on pushes to main. The Armory can run entirely on GitHub Pages with full links. The optional [Cloudflare Worker](../../worker/README.md) provides short links.

## Use

Run `npm ci`, then `npm run build` and `npm run preview`. Open the wiki and follow **Armory** in its footer. Use a current browser with Compression Streams support. Clipboard access requires HTTPS or localhost. The sharing dialog also provides selectable text.

1. Choose **Import Save** or drop a classic standard-mode SoE character onto the page. Aelith is a fictional example.
2. Select a skill tree or weapon set. Hover, focus or tap an item or skill to inspect it. Click to keep long tooltips open. Escape closes them.
3. Choose **Share Build** and **Copy Link**. The link captures the current weapon set and opens the tree with the most hard points. Send the complete URL including the fragment. The dialog counts the full link against Discord’s 2,000-character limit. If it exceeds that limit, **Save Link as .txt** provides the same URL for sharing as an attachment.

The browser reads the file locally. New links use a compact binary snapshot (`#v2.`) with variable-length integers and fields grouped by column before DEFLATE and base64url encoding. The reader also accepts original JSON links (`#v1.`). Re-share an older build to get a compact link. Anyone with the URL can read or edit its contents. It does not establish ownership or validate a build. Copying this full link requires no upload. The name, class, hardcore flag, difficulty, resistance scroll count, saved attributes, assigned points, equipment, sockets and inventory travel with the link. Stash items, gold, cube contents, belt consumables, corpses, mercenary, item fingerprints and the original file are omitted.

When enabled, **Create Short Link** sends only the compressed snapshot to Cloudflare for storage with no automatic expiry. **Copy Short Link** copies a URL that redirects back to this Armory. The full link remains available independently of Cloudflare. Old links can be re-shared using the current format.

## Scope

- Classic version 96, 33 skill bytes per class. Character and item stat IDs use 12/12 bits in newer saves and 9/10 in older samples. The reader retries known historical field widths. Unreadable records can retain their base type and location with a warning. A broken list boundary stops import.
- Standard 14.0.0 lookup data. Historical item IDs, color variants, special strings and art may differ. The viewer omits secret definitions and uses generic icons or codes for missing art. A modifier number can appear when no readable special text is available.
- Basic totals estimate life, mana and maximum Spirit. Advanced shows selected BH fields, raw resistances, caps, standard human-form FCR and FHR thresholds and static SoE bonuses. Values include active weapons, applicable socket bonuses and charms starting in the lower four rows. They assume equipped gear meets requirements. Runtime skills, buffs, aura reservations, conditional stats, set bonuses, Voices effects and mercenaries are excluded. Skill nodes show invested points only.
- Links use the shipped lookup tables. Preserve older ID mappings or bump the format prefix before incompatible data changes.

## Checks

From the repository root, run `node tools/armory/armory.test.mjs` with Node 22 or newer. Supply optional local save paths as additional arguments for private round-trip tests. Never commit personal saves. Browser checks should include direct navigation to a shared URL, refresh, swap, all trees, a malformed hash and desktop and touch layouts.

## Data and artwork

The static tables and sprite atlas are checked in. To rebuild with Python 3.10+ and ImageMagick 6, run the following command using local checkouts in the order listed below and a local Units palette from the game.

```sh
python3 tools/armory/generate.py /path/to/SoE /path/to/portal /path/to/diablo2 /path/to/Units/pal.dat
```

- [SoE 14.0.0](https://github.com/Lukaszpg/PD2-Sanctuary-of-Exile/tree/1694c28eff63fdd6437c169fdbd60b7eb8cbe59b) supplies standard mode tables, strings and custom DC6 frames.
- [SoE BH](https://github.com/Lukaszpg/SoE/tree/b7710a6f3bec1f06d24b1f5acdc4e08f62dc7932/BH/Drawing/Stats) is the reference for stat labels, base attack rating, defense and thresholds.
- [BetweenWalls Portal](https://github.com/BetweenWalls/portal/tree/56eedf79ac1ac72867669d8d6dd26aeb93d5bb67/images) supplies fallback item and skill images. The sprite atlas repacks these with SoE frames. See [Portal's license](Portal-LICENSE.txt) and the original image sources at that revision.
- [fabd/diablo2](https://github.com/fabd/diablo2/tree/45112569deb9384738ccafe5c24ebbb71f41c7c9/code/d2_113_data) supplies classic English string tables. See [notices](Notices.txt).
- The font is the existing Archivist Exocet file. The portraits use the first column of the supplied Diablo II: Resurrected comparison sheet. The class selectors in armory.css set the visible area for each portrait. Diablo II and the underlying game artwork belong to their respective owners.
