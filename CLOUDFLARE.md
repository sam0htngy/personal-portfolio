# Cloudflare Pages deployment

Deploy this repository as a Git-connected Pages project so pushes to `main`
publish the portfolio and other branches get preview deployments.

## Setup status

- The Cloudflare MCP connection can read the account and has Pages Write access.
- The account currently has no Pages projects. Creating the Git-connected project
  through the MCP failed with Cloudflare error `8000011`: an issue with the Pages
  Git installation. No project or deployment was created.
- Install or authorize the **Cloudflare Workers & Pages** GitHub app for
  `sam0htngy/personal-portfolio` through **Workers & Pages → Create application →
  Pages → Connect to Git**, then retry project creation with the settings below.
  If the app is already installed, check its repository access and reconnect it.
- `bun run build:pages` passes with Node.js `24.15.0` and Bun `1.3.0`, including
  Astro checks and all six static pages (with `404.html`). Use `nvm use` before
  running the build locally if your active Node version is older.
- The build script and 404 page must be committed and pushed before a
  Git-connected deployment can build the prepared local version.

## Connect the project

1. Sign in at https://dash.cloudflare.com/ and open **Workers & Pages**.
2. Create a **Pages** project and choose **Connect to Git** / **Import an existing
   Git repository**. Select GitHub and authorize access to
   `sam0htngy/personal-portfolio`.
3. Use these build settings:

   | Setting | Value |
   | --- | --- |
   | Project name | `thomas-nguyen-portfolio` (or another available name) |
   | Production branch | `main` |
   | Framework preset | Astro |
   | Root directory | Repository root (leave blank) |
   | Build command | `bun run build:pages` |
   | Build output directory | `dist` |
   | Build system | Latest available |

4. Set these build environment variables for both production and previews:

   | Variable | Value |
   | --- | --- |
   | `NODE_VERSION` | `24.15.0` |
   | `BUN_VERSION` | `1.3.0` |
   | `SKIP_DEPENDENCY_INSTALL` | `true` |

   `build:pages` installs dependencies from the committed lockfile, checks Astro
   and TypeScript, and builds the static site. Skipping Cloudflare's automatic
   dependency install avoids installing twice.

5. Save and deploy. Cloudflare assigns an available `*.pages.dev` address.
6. Open the site and check the trainer card, contact links, experience pages,
   back links, and an unknown URL (which should show the 404 page).

## Updates and custom domains

- Push to `main` to publish a production update.
- Enable branch previews to review feature branches before merging.
- Review build logs and deployment status in the Pages dashboard.
- Add a purchased domain later under the project's **Custom domains** tab.
- This project has no server functions, environment secrets, or paid bindings.
- Keep `NODE_VERSION` aligned with `.nvmrc` and the Bun version aligned with the
  version used to maintain `bun.lock`.

## References

- [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/)
- [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Build image and version overrides](https://developers.cloudflare.com/pages/configuration/build-image/)
- [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
