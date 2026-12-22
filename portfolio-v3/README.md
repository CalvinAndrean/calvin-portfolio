# Calvin Andrean, portfolio v3

Static Astro site with one Three.js scene driven by scroll. Independent of `../portfolio-v2`.

    npm ci
    npm run dev      # http://127.0.0.1:4322
    npm run build    # static output in dist/

- `src/data/work.ts`: MOSTRANS projects. Internal project names, tools and architecture stay out of this file.
- `src/data/projects.ts`: all 18 projects. After editing, run `npm run data` to rebuild the map and token IDs.
- `src/scripts/engine.ts`: the single clock, scroll mapping and scenes. `tiles.ts` is the 5,765-tile shader, `forms.ts` the shapes it takes, `blocks.ts` the 3D words.
- `src/components/Roles.astro`, `Finly.astro`: interactive examples. Both are labelled as illustrative or simulated.

Honest-data rules: token IDs are real (o200k). The map uses TF-IDF similarity, nudged so labels stay readable. The hero phrases take turns until the temperature slider is moved; then they are sampled, and the percentages are a real softmax over hand-set scores. 7% of field tiles are red because overall accuracy is 93%. Time savings are estimates. Highlighted phrases and the badges for MOSTRANS work live in `src/data/marks.ts`; the build fails if a highlighted phrase no longer matches the text.

Checks, with the dev server running: `node tools/scroll.mjs <dir> [origin] [chromium,firefox,webkit] [desktop,phone,tablet,sideways]` (wheel-scrolls the page and fails if 3D covers text), `node tools/check.mjs <dir>` (after a build), `node tools/perf.mjs`, `node tools/shoot.mjs <dir> stills|mobile|case|reduced`, `node tools/record.mjs <dir> 0|1|2`. They use a local Playwright Chromium on Apple silicon.

Deploy, on the server: `git pull && docker compose -f portfolio-v3/deploy/docker-compose.yml up -d --build`. The public reverse proxy sends `/` to this container; `/admin` and `/api` still go to the previous site.
