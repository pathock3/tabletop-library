# The site: publishing, hosting, addresses

## How a change goes live

1. Push to `main`. Cloudflare runs `npm run build`: every test, then `tools/build.js`, which makes `_site/` and stamps commit, date and branch into each page. Then it deploys with `npx wrangler deploy`.
2. A failing test stops the build, and the version before stays live. It takes a few minutes.
3. **Check it:** the commit's check named "Workers Builds: tabletop-library" says success.

   ```sh
   gh api "repos/pathock3/tabletop-library/commits/$(git rev-parse HEAD)/check-runs?per_page=50" --jq '.check_runs[] | [.name, .status, .conclusion] | @tsv'
   ```

   On a published page, the bottom of the shelf shows the build.
4. Until that check passes, say "pushed, building", not "live".

GitHub also runs, for free: `ci.yml` (all tests), `browser.yml` (every v2 game opened in Safari's engine at iPad and iPhone size, after a change to the engine, a game or the shelf; the pictures are kept with the run) and `online.yml` (two browsers play a game together, after a change to the engine; started by hand with a site address, it checks the live site).

Patrick doesn't use branch previews. A branch is only for something he asked to keep apart.

## Addresses

| Address | What |
|---|---|
| `https://tabletop-library.patrick-blim-hockberger.workers.dev/` | the library |
| `…/games/<id>/` | one game. Opened this way it shows no way back to the library, so it is the link for sharing one game; the shelf adds `?from=library`. |
| `…/v2/`, `…/v2/games/<id>/` | where the library and the games were until December 31, 2026: each sends its visitor on, with what came after the address |
| `…/games/loaded-blackjack/` | leads to Stackjack, its name now |
| `…/offline/` | an old address: sends its links on to the library's menu |

There is one address for each thing (Patrick, December 31, 2026: "delete the V2 link and we'll just have everything live in the main link"). The pages at the old ones show nothing and go on by themselves; they stay for invites, sync links and pages that were open. A new game gets only its own address.

**Never a permanent (301) redirect, in `_redirects` or anywhere:** browsers keep one for good, so going back, or using the address again, would send them round in circles. `MOVED` in `tools/build.js` says how the old addresses do it.

Saves belong to the site, not to a page's address, so moving a page loses none. On iPad and iPhone the Home Screen app and Safari each keep their own; syncing is what joins them.

## Hosting

- Cloudflare Workers Builds, free plan, connected to this repository, in Patrick's account. A session can't sign in there: anything in the dashboard is a step for him, with the exact clicks.
- Settings that must stay: production branch `main`, build command `npm run build`, deploy command `npx wrangler deploy`, root directory `/`.
- `wrangler.jsonc` holds the published folder, the server code (`engine/sync/worker.js`, `/api/*` only), the saves database (D1, `tabletop-sync`) and the online rooms (Durable Object `Room`).
- Renaming the `Room` class needs a migration; changing its code doesn't.
- Cloudflare Web Analytics is added to pages built from `main` only, by `tools/build.js`.

## The name

The app is the **Tabletop Library**; each game keeps its own name. `name` in `wrangler.jsonc` must match the Worker's name in Cloudflare, because the web address is made from it. Renaming it changes every address, so only Patrick decides that. The library's title is also in `index.html`, `package.json` and `tools/build.js` (the Home Screen name). `tests/naming.test.js` keeps them in step.

A game renamed after it was published keeps its folder and `id`, so saves survive (Torn Treasure is still `fossil-frenzy`). An address that did move is listed in `MOVED` in `tools/build.js`.

## Icons

`node tools/make-icons.js` redraws the Home Screen icons in `assets/` (needs Playwright; only when the design changes).
