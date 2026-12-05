# Thomas Nguyen — Portfolio

A personal portfolio website to showcase my projects and share more about me.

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

## Status

The front-page boilerplate is implemented. Add real project details, biography,
and any additional public contact links before launch.

For Cloudflare Pages, use `bun run build` as the build command and `dist` as the
output directory. This static site does not need a server adapter.

The repository is prepared for Git-connected Cloudflare Pages deployment. Follow
[CLOUDFLARE.md](CLOUDFLARE.md) to connect the GitHub repository and configure the
build. Run `bun run build:pages` locally to check the same build command.
The Cloudflare account connection and first deployment are still pending.
