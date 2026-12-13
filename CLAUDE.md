# sites — many small static websites, one Cloudflare project

This repo is connected to Cloudflare (Workers & Pages → `sites`, Git integration).
Live address: https://sites.zeal-island.workers.dev/
**Pushing to `main` is the publish step.** There is no other deploy command.

- The `public/` folder is published as static files. `worker/` and `wrangler.jsonc` are the one
  shared bit of server code (see "Server code" below). Everything else (this file, `README.md`,
  notes) stays in the repo only.
- Each site is one folder: `public/<site-name>/index.html` is served at
  `https://sites.zeal-island.workers.dev/<site-name>/`.
- `public/index.html` is the home page listing every site.

## To add a new site

1. Pick a short lowercase folder name with hyphens (e.g. `spelling-quiz`). Check it is not
   already taken in `public/`.
2. Create `public/<site-name>/index.html` (plus any other files the site needs, inside that
   folder). Keep it static: no build step, no npm install. If a site really needs to store data
   on the server, see "Server code" below.
3. Add a link to the site on the home page: one `<li><a href="<site-name>/">Title</a></li>`
   in the `#sites` list, newest first. Remove the "No sites yet." line if it is still there.
4. Commit with a clear message and push to `main`.
5. After 1–2 minutes, confirm the page is live, then give the user the URL.
   `sites.zeal-island.workers.dev` is on the cloud environment's network allowlist, so the
   workspace shell can reach it (e.g. `curl -sSL https://sites.zeal-island.workers.dev/<site-name>/`),
   as can a web fetch tool or a headless browser. If a request is refused, check that the domain is
   still allowed in the environment's network settings.

## To change a site

Edit files inside its folder only, commit, push to `main`, and confirm as above.
Do not touch other sites' folders unless asked.

## Server code (shared Worker + D1 database)

- `wrangler.jsonc` (repo root) configures the Cloudflare Worker named `sites`. It serves `public/`
  as static assets and runs `worker/index.js` **only** for requests under `/api/*`
  (`run_worker_first`). Every other request is a plain static file, as before.
- Each site that needs server storage gets its own path, `/api/<site-name>/...`, and its own
  table-name prefix in the shared D1 database (binding `DB`). Example: ASCII Art Studio uses
  `/api/ascii-art/` and tables `aa_libraries`, `aa_devices`, `aa_items`. Tables are created by
  the Worker itself (`CREATE TABLE IF NOT EXISTS`), so there is no migration step.
  Brain Blast Arena uses `/api/brain-blast/` and tables `bb_players`, `bb_devices`, `bb_stages`
  (code in `worker/brain-blast.js`; its stages are built in `public/brain-blast/stages.js` from the
  math content in `public/brain-blast/content.js`, which `tools/brain-blast/import-content.mjs` makes
  from the content Markdown file; run `tools/brain-blast/check-content.mjs` on that file before publishing).
  The game must not name any math contest anywhere.
  The AMC 8 Prep site (its own repo `zealisland-git/amc8`, served at `https://amc8.zeal-island.workers.dev`)
  saves practice results through `/api/amc8/` (code in `worker/amc8.js`, tables `amc8_students`,
  `amc8_devices`, `amc8_tries`, `amc8_gone`). It is the one API called from another origin, so it
  sends CORS headers for that origin only. Test it with `node tools/amc8/test-api.mjs`;
  `tools/amc8/dev-server.mjs` runs it locally for a browser test.
  EvoPets:World (called Tumbletail at first; `public/tumbletail/` only redirects to `public/evopets-world/`) uses
  `/api/evopets/` and tables `tt_players`, `tt_gifts`, `tt_trades`, `tt_ideas`, `tt_talk`, `tt_homes`, `tt_here`, `tt_duels` (code in `worker/evopets.js`) so players can see each other, visit houses,
  pat, gift coins to and trade with each other. The old path `/api/tumbletail/` still reaches the same code. It is opt-in, has no typed text between players
  (nicknames and messages are list positions; a traded pet travels without its name), and the game works without it. Keep the
  lists in `public/evopets-world/js/data.js` (`NAME_A`, `NAME_B`, `STICKERS`, `GIFT_AMOUNTS`, `TALK`, `MAX_ITEMS`, `MAX_COINS`) and the highest pet
  level (7) in step with the limits in the Worker file. Animal, breed, outfit and trick ids must be 2 to 12 lowercase letters.
  Saves are in the browser (`evopets.save.v2`); a `tumbletail.save.v1` save is converted when there is no newer one.
  Accounts (user name and password, no email) are optional: `worker/evopets-accounts.js`, tables `tt_accounts` and `tt_sessions`.
  The save is encrypted in the browser and the password never leaves it, so the server cannot read a save or reset a password
  without the player's recovery code. Keep it that way. The places pets can wear things (`SLOTS`) are also listed in the Worker.
  **Each time EvoPets:World is published, add an entry to the top of `public/evopets-world/updates.json`** (`v` one higher than
  before, date, title, short notes in plain words). Open games read that file every 90 seconds and ask players to reload.
  **Also keep the tutorial up to date** (`js/tutorial.js`): most steps are made from the lists in `data.js`, so new rooms, jobs,
  foods and so on turn into new steps by themselves. For anything else, add a step and raise `COVERS` to the new version number;
  notes of newer versions become steps by themselves until then.
  Suggestions (`worker/evopets-suggest.js`, tables `tt_suggest`, `tt_dev`, `tt_svote`) are typed text, the only kind in the game.
  A writer chooses: on the public board (every player reads it, without the writer's name, and can say "me too" or report it) or
  private (only the writer and the developer). Public text is checked for links, emails, phone numbers and rude words; three
  reports hide one until the developer looks. Suggestions sent before the board existed stay private. Only the developer answers
  (yes, no and a comment), hides or shows. The developer is one account, matched on the server by a hash and then by its number.
  Never put the user name, and never any password, in this repo. Trades can hold up to six things a side (`{k:'set', l:[…]}`),
  and `tt_ideas` / `tt_talk` hold players' other ideas and ready-made comments (`TALK` in `data.js`, 10 = `TALKS` in the Worker).
  Live positions (`/here`, table `tt_here`) are polled, not streamed: the server sets how often (2.5 s with others around, 14 s
  alone, slower as the day's `pingsPerDay` budget runs down, because every site shares 100,000 requests a day). Houses have a
  fixed lot number per player (`tt_homes`), so the lots in `js/land.js` (`PLAYER_LOTS`, 16 = `STREET` in the Worker) must not
  be reordered. The town was laid out again in December 2026, as a wheel (`js/town.js`): players send `rm: GEO` (`'g3'`) with town
  positions, and positions from older games are moved with `oldPos` (`js/land.js`). Every shop is walk-in, and its outside is sized to fit the rooms inside. Rooms are drawn
  from a small plan that `js/building.js` scales up (`k` floor, `f` furniture); the Supermarket (`js/market.js`) and Pizza Shop
  (`js/pizzeria.js`) have their own files, and their rooms are listed in `BUILDS` in `data.js`.
  Winter needs no server: `js/winter.js` works out snow and hail days and the holidays (December 1 to January 6) from the date, and
  `XMAS` there is fixed while a page is open. In `data.js`, `win: 1` is sold only in the holidays, `prize: 1` is never sold or traded,
  and `DEALS` and the code below it set the Christmas prices. Models are in `js/holiday.js`, the advent calendar in `js/advent.js`
  (save field `adv`). What every accessory does is in `js/gear.js`: add a line there for each new one.
  Winter clothes (`WEAR` with `win`) stay on sale after January 6; winter food, drinks and furniture do not.
  The Arena: battles are real-time. `js/battle.js` has the weapons, shields, powers, lessons and challengers, and `js/brawl.js` is the
  battle itself (movement, hits, powers, the computer's pet). Both are plain rules without any drawing, and the **server imports the
  very same two files**, so never import anything that draws there. `js/duel.js` shows a battle, `js/training.js` has the lessons in the
  Power Room, `js/arenaui.js` has the menus and finds opponents, `js/arena.js` and `js/armory.js` are the two buildings.
  Two players: `worker/evopets-duel.js` finds an opponent (table `tt_duels`, up to 500 battles a day in all) and gives each side a random
  one-time pass. Then both open a WebSocket to `/api/evopets/ring`, and the Durable Object `EvoRing` (`worker/evopets-ring.js`, bound as
  `EVO_RING` in `wrangler.jsonc`) plays the battle and sends its state 15 times a second. It stores nothing. When the rules change so that
  old open pages can't play along, raise `RULES` in `worker/evopets-duel.js` and the `v` that `find` in `js/arenaui.js` sends.
  Never change a published entry in `migrations`. Losing pets only get dizzy: keep it cartoon, with no blood or real guns.
  Arena powers belong to one pet (`pet.pows` learned, `pet.pow4` taken along, `pet.trn` lessons passed) and are only learned, never sold.
  Who can't learn what is in `cantLearn` in `js/battle.js`. A power's number is its place in `POWERS` and in `POW` (`js/brawl.js`): add
  new ones at the end. Powers bought before version 7 were refunded once, when the save is loaded (`OLD_PRICE`, `S.back`).
  Jobs at the Arena and the Weapon Store are in `js/jobs3.js`.
  An Evo pet's own power (`js/powers.js`) fills needs and keeps them full for a while (`S.hold`, `HOLD` in `js/state.js`).
  Homes: `HOMES` in `data.js`, the newer buildings in `js/homes.js`. The server stores a home as its position in that list, so new homes
  always go at the end; `HOME_ORDER` is the order for the shop. `S.homes` lists the homes a player owns.
  `js/weather.js` fades from one kind of weather to the next. One Sunday in the advent calendar (`ticketDoor` in `js/advent.js`) gives a
  free VIP ticket (`S.vip.free`).
  Evo skins are in `js/skins.js` (colors per breed) and `js/skinbook.js` (real and mystery skins of each animal; the drawings are in
  `js/furart.js` and the shader in `js/pet.js`). Their ids are saved and travel with traded pets: never rename or reorder them. How hard it is to evolve is set in `STAGES` in `data.js`.
  VIP Island: `js/viprules.js` has the prices and rules, `js/vipui.js` the ticket booth, the boat, the menus and the bans (only the booth says what happens without a ticket), `js/vip.js` the island,
  `js/harbor.js` the harbor in town and `js/vipitems.js` the models. In `data.js`, `vip: 1` is sold only there. `S.vip` holds the ticket,
  the ban and the day the rules were read. A pet that loses a level (`demote` in `state.js`) keeps its Evo breed and skins in `was7`.
  A wanted pet in a trade can have `lv`, its lowest level (2 to 7), which the Worker checks.
  Kitclash uses `/api/kitclash/`. Table `kc_rooms` (code in `worker/kitclash.js`) only passes connection details
  between two players of a friend duel; the duel itself runs directly between the browsers (WebRTC). Rooms expire after
  six minutes. The leaderboard (`worker/kitclash-board.js`, tables `kc_players`, `kc_ranks`) is opt-in, has no typed text
  (a name is two positions in the lists in `public/kitclash/js/board.js`, 24 words each, do not reorder them) and caps how
  fast scores can grow. Its list of minigames must match `MODES` in `public/kitclash/js/data.js`. Progress is kept in the
  browser (`localStorage`). The game rules (`world.js`, `terrain.js`, `physics.js`, `data.js`, `match.js`, `lantern.js`,
  `bots.js`, `tactics.js`) have no drawing code, so they can be run outside a browser to test bots and balance.
- Pages call the API with relative URLs, e.g. `new URL('../api/ascii-art/', location.href)`
  (the AMC 8 site, on another origin, uses the full URL).
- API responses must send `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`
  (`_headers` only covers static files).
- Stay inside the Workers Free plan: 100,000 Worker requests/day, 10 ms CPU per request
  (avoid parsing big JSON bodies), D1 5 GB total, 500 MB per database, 5 million rows read and
  100,000 rows written per day. Cap sizes per user so one visitor cannot fill the database.
- Never hard-code secrets. Store user keys and codes only as hashes.
- Test locally before pushing: the Worker is plain JavaScript, so it can run against Node's
  built-in `node:sqlite` as a stand-in for D1.
- Do not change the Worker `name`, the `assets` block or the D1 `database_id` unless asked. A
  wrong value breaks the deploy (Cloudflare keeps the last good version live).

## Rules

- **Keep every site out of search engines.**
  - Every HTML page must have `<meta name="robots" content="noindex, nofollow">` in `<head>`.
  - Keep `public/_headers`. It sends `X-Robots-Tag: noindex, nofollow` on every path. Do not
    delete or loosen it, and do not add another `_headers` file in a site folder.
  - Do not add a `robots.txt` that blocks crawlers (a blocked crawler never sees the noindex).
- **Anyone with the link can open any site.** Never commit passwords, API keys, or personal
  information (names, emails, phone numbers, school details). Anyone can also call `/api/*`, so
  server code must check who is asking and must not let one visitor read another's data.
- Links inside a site must be relative (e.g. `href="practice.html"`, `src="img/a.png"`), never
  starting with `/`, because each site lives in a subfolder. Load libraries from a public CDN
  or keep them in the site's folder.
- Do not force-push or rewrite history on `main`.

## If something goes wrong

- **Deploy status and logs:** Cloudflare dashboard → Workers & Pages → `sites` →
  Deployments. Roll back there, or revert the commit and push again. (The dashboard can’t roll back
  to a version from before December 13, 2026, when the Durable Object was added: revert the commit instead.) Worker errors show under
  `sites` → Logs.
- **Database:** Cloudflare dashboard → Storage & databases → D1 → the database named in
  `wrangler.jsonc`. Its Console tab runs SQL directly.
- **Claude can't reach the repo:** the Claude GitHub App on `zealisland-git` must have access
  to this repo (github.com/settings/installations → Claude → Configure).
