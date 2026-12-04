# Thomas Nguyen — Portfolio

A personal portfolio website to showcase my projects and share more about me.

## Development

Built with Astro, TypeScript, and Tailwind CSS. Install [Bun](https://bun.sh), then run:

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
```

## Front page

- Introduction with a CSS illustration and reduced-motion support.
- A featured card linking to this portfolio's source code.
- An introductory about section, ready for a fuller biography.
- GitHub contact links using the account recorded in `PLAN.md`.

## Status

The front-page boilerplate is implemented. Add real project details, biography,
and any additional public contact links before launch. No deployment is configured.

For Cloudflare Pages, use `bun run build` as the build command and `dist` as the
output directory. This static site does not need a server adapter.
