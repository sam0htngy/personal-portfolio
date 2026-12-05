# Cloudflare deployment

The portfolio is hosted by the `personal-portfolio` Cloudflare Worker at
https://personal-portfolio.thomas-nguyen1701.workers.dev.
Workers Builds connects `sam0htngy/personal-portfolio` on GitHub and automatically
builds and deploys pushes to `main`.

## Build settings

Open **Workers & Pages → personal-portfolio → Settings → Build** to review:

| Setting | Value |
| --- | --- |
| Repository | `sam0htngy/personal-portfolio` |
| Production branch | `main` |
| Root directory | `/` (repository root) |
| Build command | `bun run build:cloudflare` |
| Deploy command | `npx wrangler deploy` |
| Static output directory | `dist` (detected from Astro) |

The existing deploy command detects Astro and configures its Cloudflare
integration inside the build environment. The repository itself produces static
HTML and does not require a server adapter for local development.

Set these build variables:

| Variable | Value |
| --- | --- |
| `NODE_VERSION` | `24.15.0` |
| `BUN_VERSION` | `1.3.0` |
| `SKIP_DEPENDENCY_INSTALL` | `true` |

`build:cloudflare` installs dependencies with `bun install --frozen-lockfile`,
checks Astro and TypeScript, and builds all six static pages, including
`404.html`. Skipping automatic dependency installation avoids installing twice.
Keep Node aligned with `.nvmrc` and Bun aligned with the version used to maintain
`bun.lock`.

## Local development and verification

```sh
nvm use
bun run dev
```

Open http://localhost:4321 for live local changes. To check the production build:

```sh
bun run build:cloudflare
bun run preview
```

## Publishing updates

1. Commit changes and push to `main`.
2. In **Workers & Pages → personal-portfolio → Deployments**, confirm the build
   for that commit succeeds. Review its logs if it fails.
3. Open the public URL and check the trainer card, navigation, experience pages,
   back links, images, and mobile layout.
4. Open an unknown URL and confirm it returns the custom 404 page.

Local changes and feature-branch commits do not update the production site until
they reach `main`. Add a purchased domain later under the Worker's **Settings →
Domains & Routes**.

## References

- [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
- [Build image and version overrides](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/)
- [Astro on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)
- [Custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
