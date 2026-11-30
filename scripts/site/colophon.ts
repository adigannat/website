// The colophon: how this site is designed and built. Colour values, contrast results and the
// type scale are read from src/css/site.css at build time, so the page always shows what ships.
import {
	type TokenSet,
	contrastChecks,
	css,
	hex,
	ratio,
	textPairs,
	themeTokens,
} from "./color";
import { type Layout, escapeHtml } from "./templates";

const roles: Array<[string, string]> = [
	["canvas", "Page background, the 60%"],
	["surface", "Cards and diagram nodes"],
	["raised", "Hover and pressed surfaces"],
	["ink", "Text and structure, the 30%"],
	["ink-2", "Secondary text"],
	["ink-3", "Captions and labels"],
	["line", "Hairlines"],
	["line-strong", "Control borders"],
	["brass", "The one primary action and link rules, the 10%"],
	["on-brass", "Text on brass"],
	["brass-text", "Key figures and link hover"],
	["brass-soft", "The active diagram step"],
	["plum", "Labels: organisations, packages"],
	["plum-soft", "Data-store fill in diagrams"],
	["maroon", "The closing band, a solid field"],
	["selection", "Text selection"],
	["focus", "Focus ring"],
];

const measured = new Set(textPairs.map(([token]) => token));

function themePanel(name: string, note: string, tokens: TokenSet): string {
	const vars = Object.entries(tokens)
		.map(([key, value]) => `--${key}:${css(value)}`)
		.join(";");
	const rows = roles
		.map(([key, role]) => {
			const t = tokens[key];
			if (!t) throw new Error(`Colophon role for missing token --${key}`);
			const contrast = measured.has(key)
				? `<span class="swatch__ratio">${ratio(t, tokens.canvas).toFixed(1)}:1</span>`
				: "";
			return `<li class="swatch"><span class="swatch__chip" style="background:var(--${key})" aria-hidden="true"></span><span class="swatch__name">${key}</span><span class="swatch__role">${role}</span><span class="swatch__value">${css(t)} <span class="swatch__hex">${hex(t)}</span>${contrast}</span></li>`;
		})
		.join("");
	return `<section class="palette__theme" style="${vars}" aria-label="${escapeHtml(name)} theme">
            <h3>${escapeHtml(name)}</h3>
            <p class="palette__note">${escapeHtml(note)}</p>
            <ul class="swatches">${rows}</ul>
          </section>`;
}

/** Fluid type steps, read from the stylesheet so the specimen never drifts from the CSS. */
function typeScale(stylesheet: string): string {
	const steps = [
		...stylesheet.matchAll(/--(step-[\w-]+):\s*(clamp\([^;]+\));/g),
	]
		.map(([, name, value]) => ({ name, value }))
		.reverse();
	return `<ol class="scale">${steps
		.map(
			(s) =>
				`<li class="scale__row"><span class="scale__sample" style="font-size:var(--${s.name})">Aa</span><span class="scale__name">${s.name}</span><code class="scale__value">${escapeHtml(s.value)}</code></li>`,
		)
		.join("")}</ol>`;
}

function rows(items: Array<[string, string]>): string {
	return `<ol class="principles">${items
		.map(
			([title, text]) =>
				`<li class="principle"><h3>${escapeHtml(title)}</h3><div class="principle__body"><p>${escapeHtml(text)}</p></div></li>`,
		)
		.join("")}</ol>`;
}

export function renderColophon(stylesheet: string, layout: Layout): string {
	const themes = themeTokens(stylesheet);
	const checks = [
		...contrastChecks(themes.light, "light"),
		...contrastChecks(themes.dark, "dark"),
	];
	const failing = checks.filter((c) => !c.ok);
	if (failing.length > 0) {
		throw new Error(
			`Contrast checks fail: ${failing.map((c) => `${c.fg} on ${c.bg}`).join(", ")}`,
		);
	}
	const closest = checks
		.filter((c) => c.min >= 3)
		.sort((a, b) => a.ratio / a.min - b.ratio / b.min)[0];

	const body = `      <div class="container page-head">
        <h1>How this site is built</h1>
        <p class="page-head__lead">I designed and built this site with the same care as the systems it describes. This page is generated from the site's own stylesheet on every build, so each value below is the one in use.</p>
      </div>
      <section class="section container" aria-labelledby="colour-title">
        <div class="section__head">
          <h2 class="section__title" id="colour-title">Colour</h2>
          <p class="section__intro">A warm near-black page, ink type and one brass accent, with colour used as solid decisions rather than effects: no glows, gradients or decorative tints. The ground fills about 60% of every view and ink about 30%. Brass takes the last 10%: the one primary action, the rule under each link and the key figures. Maroon is the only full-bleed colour, a solid field that closes every page, and it also marks selected text. Plum labels information, such as the organisation behind each project and the audience of each Icarus package; it never marks an action. Maroon (20°), plum (340°) and brass (80°) sit together on the warm side of the OKLCH hue wheel, so they read as one family. Every colour is defined once in OKLCH, so lightness steps look even in both themes. Dark is the default; paper is one click away and is always used for print.</p>
        </div>
        <div class="palette">
          ${themePanel("Night", "The default theme: a warm near-black with brass, maroon and plum.", themes.dark)}
          ${themePanel("Paper", "The alternative and print theme, warm rather than white, with the same hues.", themes.light)}
        </div>
        <p class="gate"><strong>Contrast is a build gate, not a judgement by eye.</strong> Each token is converted from OKLCH to sRGB and ${checks.length} text and surface pairs are measured across both themes; the build fails if any falls below WCAG AA. The closest today is ${escapeHtml(closest.fg)} on ${escapeHtml(closest.bg)} at ${closest.ratio.toFixed(2)}:1, against a minimum of ${closest.min}:1. Ratios above are measured against the page background.</p>
      </section>
      <section class="section container" aria-labelledby="type-title">
        <div class="section__head">
          <h2 class="section__title" id="type-title">Type</h2>
          <p class="section__intro">Three faces with one job each, all self-hosted under the SIL Open Font License. Newsreader, an editorial serif with optical sizes, sets the headings and figures. IBM Plex Sans, a grotesque from an engineering company, carries the reading, and IBM Plex Mono appears only for code. The scale is fluid: each step is a clamp() that mixes rem with viewport width, so browser zoom still enlarges text.</p>
        </div>
        <div class="faces">
          <div class="face"><p class="face__sample face__sample--serif">Systems that run in production</p><p class="face__name">Newsreader</p><p class="face__role">Headings and figures</p></div>
          <div class="face"><p class="face__sample face__sample--sans">Every answer traceable to a real record.</p><p class="face__name">IBM Plex Sans</p><p class="face__role">Reading and interface</p></div>
          <div class="face"><p class="face__sample face__sample--mono">withTenant(org, tx =&gt; …)</p><p class="face__name">IBM Plex Mono</p><p class="face__role">Code</p></div>
        </div>
        ${typeScale(stylesheet)}
      </section>
      <section class="section container" aria-labelledby="build-title">
        <div class="section__head">
          <h2 class="section__title" id="build-title">Engineering</h2>
        </div>
        ${rows([
					[
						"Static pages, no framework",
						"A small TypeScript script renders every page from Markdown and YAML, with the sitemap, RSS feed and Schema.org data generated alongside.",
					],
					[
						"A few kilobytes of JavaScript",
						"Every page works without it. The architecture walkthroughs read as ordered lists, and scripting only adds the stepper and its Play mode, the theme switch, copy buttons and the contents rail. The walkthrough code loads only on pages that have one.",
					],
					[
						"Diagrams drawn as code",
						"Each system diagram is inline SVG generated from data, coloured by the same tokens, so it follows the theme and stays sharp at any zoom.",
					],
					[
						"Share cards from the same system",
						"Link previews on LinkedIn, X and WhatsApp are rendered by a script from the site's own fonts, palette and results: one card for the site and one for each case study.",
					],
					[
						"Strict by default",
						"A Content Security Policy that blocks inline and third-party scripts, strict security headers and self-hosted fonts, served from Cloudflare Pages.",
					],
					[
						"Accessible and calm",
						"Semantic landmarks, a skip link, visible focus, buttons at least 44 pixels tall, forced-colours and print styles. Pages cross-fade with view transitions, and a reduced-motion setting turns every animation off.",
					],
				])}
      </section>
      <section class="section container" aria-labelledby="icarus-title">
        <div class="section__head">
          <h2 class="section__title" id="icarus-title">Methods from Icarus</h2>
          <p class="section__intro">Habits I set for Icarus's interface carried straight over to this site.</p>
        </div>
        ${rows([
					[
						"One primary action per view",
						"Brass marks the single thing to do next. Everything else is quiet.",
					],
					[
						"The real product as the hero",
						"Screenshots come from Icarus's synthetic demo brokerage, not mock-ups.",
					],
					[
						"No invented proof",
						"Results come from my résumé, and design targets are labelled as targets.",
					],
					[
						"A visual review before anything ships",
						"Every change is checked at 1440, 1024 and 375 pixels wide, in both themes, by keyboard and with reduced motion.",
					],
				])}
      </section>`;
	return layout({
		title: "How this site is built",
		description:
			"The design system behind adigannat.com: OKLCH colour tokens with measured contrast, the type scale and how the site is engineered.",
		canonicalPath: "/colophon/",
		depth: 1,
		body,
	});
}
