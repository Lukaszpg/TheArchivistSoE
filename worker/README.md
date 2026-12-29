# SoE Armory short links

The Armory stays on GitHub Pages. Full links work offline after the page loads. Players opt in to remote storage by choosing **Create Short Link**. Anyone with a link can read the snapshot, which includes the character name, stats, skills, equipment and inventory. No player accounts or automatic expiry are used. Short links depend on the Worker hostname and the D1 database remaining available.

## Deploy

1. Set the repository Actions secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Scope the token to the intended account with Workers Scripts and D1 edit access. Never put the token in a config file or client build.
2. Use an account with a registered workers.dev subdomain. If the account has none, choose one in **Workers & Pages**. The workflow never changes the account subdomain.
3. Merge to `main` or run **Deploy static content to Pages** on `main`. The `links` job tests the bundle, looks up or creates `soe-armory-links`, applies the idempotent schema and deploys `armory`. With the `sanctuaryofexile` subdomain, short links use `https://armory.sanctuaryofexile.workers.dev/<code>`. An existing Worker with different bindings stops this job.
4. Only the public service origin is passed to the Pages job. It adds that exact origin to the Armory connection policy and enables the short-link button. If the links job fails, Pages still publishes with full links. Fix the issue and rerun the workflow.
5. On the published example build choose **Share Build → Create Short Link → Copy Short Link** and open the result in a new tab. Repeating the request for the same snapshot should return the same URL.

## Operation

- The service accepts only a `text/plain` POST to `/builds` from the wiki origin. Browser origin checks are not authentication. The Worker also rate limits creation attempts per IP (12 per minute per Cloudflare location), caps input at 8,192 bytes and validates the v2 snapshot using the Armory decoder.
- D1 stores the canonical snapshot, a digest for duplicate detection, a random 20-character hexadecimal code and a creation timestamp. The application stores no IP addresses in D1. Protect and back up this database before migrating it.
- GET and HEAD requests for a code redirect only to `https://lukaszpg.github.io/TheArchivistSoE/armory/` with the stored fragment. No arbitrary destination URLs are accepted. If the wiki moves, update the fixed target in `index.js` and the origin checks in the tests.
- To withdraw a link, remove the row matching its code from the `builds` table in D1. This cannot revoke a full link someone has already copied.

## Local checks

With Node 24, run `npm ci --prefix worker --ignore-scripts` and `npm test --prefix worker` from the repository root. Tests exercise a local Worker bundle and an isolated D1 database without Cloudflare credentials. A normal `npm run build` keeps sharing local. The deployed Worker receives a database binding, never the deployment token.
