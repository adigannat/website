# Aditya Ganesh - AI Engineer

Source for [adigannat.com](https://adigannat.com): case studies of the AI and data systems I have built, on a site I designed and built to show how I work. [How this site is built](https://adigannat.com/colophon/) documents its design system.

## Case studies

| Case study | Outcomes | Stack highlights |
| --- | --- | --- |
| [Icarus: a multi-tenant platform for real estate and logistics](https://adigannat.com/case-studies/icarus-platform/) | Two industry packages on one core; 1,500+ test files and 76 architecture decision records within its first six months | TypeScript, Next.js, PostgreSQL row-level security, PGMQ, MCP |
| [WhatsApp assistant for real-estate agents](https://adigannat.com/case-studies/rag-whatsapp-assistant/) | In production; about AED 25,000 saved in SaaS costs | WhatsApp Cloud API, FastAPI, PostgreSQL, pgvector, Redis, AWS |
| [Real-estate lakehouse and governed BI](https://adigannat.com/case-studies/aws-iceberg-lakehouse/) | Under 1% data loss on ingests of about 260,000 rows | PySpark, Great Expectations, Apache Iceberg, Athena, Superset 5.0 |
| [Client chatbot and AI rollout at GLEAC](https://adigannat.com/case-studies/gleac-chatbot/) | 91% more client interactions, 33% less time waste | Chatbot, workflow automation, staff training |
| [SAP Ariba automations at Estée Lauder](https://adigannat.com/case-studies/estee-lauder-automation/) | 48% less repetitive work, 20,000+ client records | SAP Ariba, RPA, PRINCE2 |

## Design

- **Concept:** an editorial monograph: a warm near-black page where type does the work and colour is used as solid decisions, never as glows, gradients or decorative tints. Colour follows 60-30-10: the ground, ink for text and structure, brass for the one primary action, link rules and key figures. Maroon is a solid field for the closing band and text selection; plum labels information (organisations, packages, data stores). Dark is the default; paper is the alternative and the print theme.
- **Colour:** every token is OKLCH, defined once in `src/css/site.css` for the dark default and the paper theme. `npm run check:contrast` converts each token to sRGB and verifies WCAG ratios for every text and surface pair in both themes; it runs in every build, and the colophon page renders the same measurements.
- **Type:** Newsreader for headings and figures, IBM Plex Sans for reading, IBM Plex Mono for code. Fonts are self-hosted under the SIL Open Font License (`public/fonts`). The scale is fluid with `clamp()`, mixed with `rem` so browser zoom still works.
- **Interactive diagrams:** each system has an inline SVG diagram with a step-by-step walkthrough (`scripts/site/diagrams.ts`, `src/ts/walkthrough.ts`). Without JavaScript the steps read as an ordered list; with it, a stepper highlights the parts involved in each step and the path into them, which flows unless reduced motion is on.
- **Real product, not mockups:** Icarus screenshots come from its synthetic demo companies, captured from the live product (Logistics and the Real Estate team overview) or a local copy of the same release.
- **Name-first hero:** the home page opens with my name, a plain statement of what I build, the current and previous role, and the live product beside it.
- **Accessibility and motion:** semantic landmarks, a skip link, visible focus, buttons at least 44px tall, cross-document view transitions, and a reduced-motion mode that turns all motion off.

## How it is built

- `content/` holds the profile (YAML) and case studies (Markdown with front matter).
- `scripts/generate-content.ts` renders every page (including `404.html`) with `scripts/site/*.ts`, plus `sitemap.xml`, `rss.xml`, `robots.txt`, `search-index.json` and JSON-LD.
- Vite bundles the pages with one small script entry (`src/ts/site.ts`, under 2 KB gzipped) and one stylesheet; the walkthrough and contents scripts load only on pages that use them.
- `scripts/render-og.mjs` (`npm run og`) renders the 1200 by 630 share images in `public/og/` and the Apple touch icon from the site's own fonts and palette. Rerun it after changing a title, headline or result.
- Cloudflare Workers serves `dist/` as static assets (`wrangler.toml`), with no Worker script or bindings; Workers Builds deploys every push to `main`. `public/_headers` sets a strict Content Security Policy and security headers; `public/_redirects` keeps retired URLs working.

## Local development

```bash
npm install
npm run dev            # generate pages and start Vite
npm run build          # lint, check contrast, generate, type-check and build dist/
npm run preview        # serve dist/ locally
npm run check:contrast # verify colour contrast in both themes
npm run og             # re-render share images after content changes
npm run test:a11y      # Pa11y WCAG checks on the key pages
```

Edit content in `content/` and templates in `scripts/site/`; generated HTML in `src/pages/` is overwritten on every build.

## Contact

Email adigannat@gmail.com or connect on [LinkedIn](https://www.linkedin.com/in/adityaganesh-ai). I reply within two business days.
