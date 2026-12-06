# Thomas Nguyen — Portfolio

A personal portfolio website to showcase my projects and share more about me.

## Planning documents

- [Portfolio plan](docs/PLAN.md)
- [Front page ideas](docs/FRONT_PAGE_IDEAS.md)
- [Pokémon hover animation specification](docs/POKEMON_HOVER_SPEC.md)

## Development

Built with Astro, TypeScript, and Tailwind CSS. Use Node.js 24.15.0 (pinned in
`.nvmrc`; Astro requires Node.js 22.23.4 or newer) and install [Bun](https://bun.sh), then run:

```sh
bun install
bun run dev
```

Open `http://localhost:4321`. The front page lives in `src/pages/index.astro`,
the shared document layout in `src/layouts/Layout.astro`, and the styles in
`src/styles/global.css`.

```sh
bun run check   # Astro and TypeScript checks
bun run build   # Generate the static website in dist/
bun run preview # Preview the production build
bun run preview:cloudflare # Serve dist/ through local Cloudflare Workers
bun run test    # Browser tests against dist/ (build first)
bun audit       # Check installed dependencies for known vulnerabilities
```

## Front page

- A centered, Emerald-inspired trainer card on a charcoal background.
- Three Pokémon-pair links to About Me, Experience, and Projects.
- Responsive pixel-art sprites, decorative badges, and reduced-motion support.
- A featured project linking to this portfolio's source code and a GitHub profile link.

The team is configured at the top of `src/pages/index.astro`. The selected team is Sceptile,
Gardevoir, Torkoal, Altaria, Aggron, and Manectric. The Brendan sprite is a placeholder
for Thomas's custom character. Biography and experience content still need to be
provided.

Pokémon sprites are stored locally in `public/sprites`, sourced from
[PokeAPI sprites](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-iii/emerald).
The trainer sprite comes from
[pret/pokeemerald](https://github.com/pret/pokeemerald/blob/master/graphics/trainers/front_pics/brendan.png).
The eight Hoenn gym badges use the original Pokémon Emerald trainer-card sprites from
[pret/pokeemerald](https://github.com/pret/pokeemerald/blob/master/graphics/trainer_card/badges.png),
split into transparent PNGs in `public/sprites/badges` in gym order.
Pokémon artwork belongs to its respective owners.

All six Pokémon use locally hosted Emerald sprite-sheet animations on hover and
paired keyboard focus, and all play together for one loop on launch—once per
session on desktop and on every load or refresh on mobile and touch devices.
Touch, reduced motion, failed animation loads, and disabled
JavaScript retain static sprites. See [sprite sources and export instructions](assets/pokemon/README.md)
for the pinned PokeAPI assets and conversion tests. Install the test browser once
with `bunx playwright install chromium`, then run `bun run build && bun run test`.
The browser suite runs against local Wrangler; it does not deploy anything.

## Status

The front-page boilerplate is implemented. Add real project details, biography,
and any additional public contact links before launch.

The portfolio is deployed with Cloudflare Workers Builds at
[personal-portfolio.thomas-nguyen1701.workers.dev](https://personal-portfolio.thomas-nguyen1701.workers.dev).
Pushes to `main` automatically build and deploy the site from GitHub.

Run `bun run build:cloudflare` locally to install from the lockfile, check Astro
and TypeScript, and generate the static site. See [CLOUDFLARE.md](docs/CLOUDFLARE.md)
for the connected repository, build settings, and deployment verification.
