# AGENTS.md

How to work on this repository, for people and for AI coding agents. It is the source of
[adigannat.com](https://adigannat.com): a static site built from `content/` by small TypeScript
templates, with one stylesheet and a few kilobytes of script, served by Cloudflare Pages.

## Content rules

- Every claim traces to a source, in this order: the current résumé, then earlier résumés and
  project blueprints, then the code shared from each project. Earlier sources fill gaps; the
  current résumé wins when they disagree.
- Never invent results. Design targets are labelled "Targets I set" and never shown as results.
- Keep private data off public pages: no client data, internal identifiers, birthdate or
  nationality. Icarus screenshots come from its synthetic demo companies (the demo brokerage and
  the demo fulfilment company); never name a prospect or show a real client.
- Write plainly and specifically, in the first person.

## Design rules

- Colours are OKLCH tokens defined once in `src/css/site.css`, for the dark default (served as
  `html.dark`) and the paper theme used for the light switch and print. Add colours only as tokens,
  add any text use to the contrast pairs in `scripts/site/color.ts`, and keep
  `npm run check:contrast` passing.
- One brass primary action per view; otherwise brass marks only link rules and key figures.
  Plum (`--plum`) labels information, never actions. Maroon (`--maroon`) is a solid field (the
  closing band) and never text.
- No glows, gradients, decorative tints, uppercase letter-spaced labels, tag chips or numbered
  "01" markers: they read as generated. Hierarchy comes from Newsreader and IBM Plex type,
  spacing and hairline rules.
- Motion only where it explains something, and none when reduced motion is on.
- Check every visual change at 1440, 1024 and 375 pixels wide, in both themes, by keyboard and
  with reduced motion.

## Where things live

| Path | Holds |
| --- | --- |
| `content/profile.yaml` | Profile, hero roles, share-card results, principles, experience, and slots for testimonials, press and a portrait |
| `content/case-studies/*.md` | Case studies: front matter for figures and stack, Markdown for the story |
| `scripts/site/templates.ts` | Page templates |
| `scripts/site/blocks.ts` | Copy buttons, screenshots, figures, recognition and case-study contents |
| `scripts/site/packages.ts` | Icarus's industry packages: screenshots, how each works, what it changes |
| `scripts/site/diagrams.ts` | Architecture diagrams as data, rendered to inline SVG |
| `scripts/site/colophon.ts`, `color.ts` | The colophon page and the shared colour and contrast maths |
| `scripts/render-og.mjs` | Share images and the Apple touch icon |
| `src/ts/` | Theme, header and copy buttons (`site.ts`), walkthrough stepper, contents scroll-spy |

`src/pages/**` and the generated files in `public/` (sitemap, RSS, robots, search index) are
overwritten on every build; edit their sources instead.

## Commands

- `npm run build` runs lint, the contrast gate, page generation, type checks and the Vite build.
  It must pass before any push.
- `npm run test:a11y` runs Pa11y on the key pages; `npm run test:lh` runs Lighthouse.
- `npm run og` re-renders the share images after a title, headline or result changes.
- Pushing to `main` runs CI (lint, build, Pa11y, Lighthouse), and Cloudflare Pages builds and deploys it from GitHub.
