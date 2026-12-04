# Personal Portfolio Plan

## Purpose

Build Thomas Nguyen's personal portfolio: a public website showcasing projects,
background, skills, and ways to connect. The site should feel like an experience
through thoughtful animation and interaction while remaining lightweight and easy
to navigate.

## Confirmed decisions

- Use TypeScript and Tailwind CSS.
- Host the public website on Cloudflare, starting with the free tier.
- Keep source code in `sam0htngy/personal-portfolio` on GitHub.
- Use static pages wherever practical: content is generated at build time, while
  CSS and browser-side JavaScript provide animation and interaction.
- The portfolio will not depend on the home server or Proxmox.
- Start without a paid hosting subscription.

## Proposed framework

Use Astro with TypeScript and Tailwind CSS. Astro suits content-focused pages and
lets us add JavaScript selectively for interactive components. React components
can be introduced where they add value.

Astro with TypeScript and Tailwind CSS was confirmed on December 4, 2026.
The initial implementation is a static, single-page portfolio.

## Content and structure

- **Home:** A distinctive introduction, a short description of Thomas, and clear
  paths to featured projects and contact information.
- **Projects:** Featured work with screenshots, descriptions, technologies,
  Thomas's contribution, and source/demo links where available.
- **Project details:** Individual case studies explaining the problem, approach,
  implementation, and outcome.
- **About:** Background, interests, and current work.
- **Skills:** Technologies and tools connected to actual project experience.
- **Contact:** Selected public contact channels and an optional resume download.

Start with repository-managed content. A database, CMS, authentication, and
contact-form backend are not required for the initial release. Do not invent
personal details or project results; gather them before publishing.

## Visual experience and performance

Define the visual direction before selecting animation libraries. Use motion to
support navigation and storytelling without delaying access to content.

Initial ideas:

- Subtle section reveals and typography transitions.
- Project cards with hover, keyboard-focus, and touch interactions.
- Smooth page transitions and restrained background effects.
- Optional project previews that load when requested.

Implementation priorities:

- Prefer CSS and small TypeScript modules for initial effects.
- Animate `transform` and `opacity` where practical.
- Ship JavaScript only for interactions that need it.
- Respect `prefers-reduced-motion` and keep content accessible without animation.
- Support keyboard navigation, visible focus, readable contrast, and mobile input.
- Optimize responsive images; lazy-load below-the-fold media.
- Limit font files and avoid autoplay video or 3D as launch requirements.
- Measure on mobile and slower connections before adding heavier effects.

Proposed launch targets are Lighthouse performance and accessibility scores of
90 or higher on representative pages, plus checks for layout shifts and delayed
interaction. Scores are diagnostic targets, not a substitute for browser testing.

## Cloudflare deployment

1. Build the website locally and verify the production build.
2. Connect Cloudflare Pages to the GitHub repository, granting access only to the
   required repository.
3. Configure `main` as the production branch and use branch/PR previews to review
   changes before release. Treat preview content as public unless protected.
4. Set the framework-appropriate build command and output directory.
5. Deploy first to the provided `pages.dev` address.
6. Register the chosen domain, configure it through Pages, and verify HTTPS.
7. Choose one canonical hostname and redirect the alternate hostname.
8. Verify the live site, links, assets, responsive layout, and reduced-motion flow.

Cloudflare serves the public portfolio. Tailscale and Proxmox remain separate;
future home-hosted project demos may be linked from the portfolio without making
portfolio availability depend on the home server.

## Domain and cost budget

A `.dev` domain is the preferred candidate discussed; the exact name and purchase
remain undecided. Domain registration is separate from hosting and can be bought
from a registrar independently of Cloudflare.

Pricing reference checked December 3, 2026, in USD:

| Item | Planning cost | Notes |
| --- | --- | --- |
| Cloudflare Pages static hosting | $0/month | Start on Free; static asset requests are free and unlimited. |
| Standard `.dev` at Porkbun | $8.75 first year; $12.87 annual renewal | Promotional reference only; recheck exact name, renewal, and taxes before purchase. |
| Optional Workers backend | From $5/month plus excess usage | Consider only if future backend requirements exceed the free allowance. |

Budget approximately $15-$20 per year for domain renewal and taxes, subject to
price changes. Premium domain names can cost substantially more. Domain email,
paid analytics, and other services are outside this initial budget.

Relevant Pages Free limits include 500 builds per month, 20,000 files, and a
25 MiB maximum per file. Large project videos need a separate delivery strategy.
Cloudflare's paid website/CDN plans and Workers billing are separate products;
neither paid subscription is required for the initial static portfolio.

A `.dev` domain requires working HTTPS in browsers because the extension is on
the HSTS preload list. Verify the certificate before announcing the site.

## Security and maintenance

- Enable MFA on GitHub, Cloudflare, and the domain registrar.
- Enable domain auto-renewal and keep recovery information current.
- Keep credentials and private personal information out of source and built assets.
- Remember that a private repository does not make deployed browser assets private.
- Use least-privilege deployment permissions and review dependency updates.
- Configure suitable security headers, including a content security policy tested
  against the effects and external resources actually used.
- Publish only intentional public contact information and resume details.
- Keep reproducible builds and document how to deploy or revert a release.
- If forms or other backend features are added later, review validation, abuse
  protection, secrets, and usage costs before enabling them.

## Implementation phases

### 1. Content and visual direction

Choose the framework, collect real projects and biography content, select a domain
candidate, and define typography, color, layout, and motion examples.

### 2. Foundation

Scaffold the TypeScript/Tailwind application, add shared layouts and navigation,
and build responsive content pages with semantic HTML.

### 3. Interaction and polish

Add a small set of signature effects, optimize assets, and test keyboard, touch,
reduced motion, and mobile performance.

### 4. Deployment and launch

Connect Cloudflare, review a preview deployment, attach the domain, verify HTTPS
and redirects, and test the public production site in a browser.

### 5. Ongoing updates

Add projects through GitHub, review previews before publishing, and revisit paid
services only when measured usage or new features justify them.

## Remaining choices

- Expand the initial Astro front page when additional content is ready.
- Choose the exact `.dev` domain and registrar.
- Provide biography, project content, resume, and public contact links.
- Choose the visual direction and signature interactions.

## References

- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Cloudflare Pages static and Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [Cloudflare Pages GitHub integration](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Porkbun .dev pricing](https://porkbun.com/tld/dev/)
- [Google Registry .dev and HTTPS requirements](https://www.registry.google/domains/dev/)
