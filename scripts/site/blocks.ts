// Page blocks shared across templates: copy buttons, compact figures, recognition (quotes and
// press, shown only once real ones exist), the case-study contents and product screenshots.
import { escapeHtml } from "./html";

export type Testimonial = {
	quote: string;
	name: string;
	role: string;
	url?: string;
};
export type Feature = { title: string; outlet: string; url: string };
export type Figure = { value: string; label: string };

/** Hidden until JavaScript confirms the clipboard is available, so it never shows dead. */
export function copyButton(value: string, what: string): string {
	return `<button type="button" class="copy-btn" data-copy="${escapeHtml(value)}" aria-label="Copy ${escapeHtml(what)}" hidden>Copy</button>`;
}

/** Compact figures for lists: the value with its label beside it. */
export function figures(items: Figure[], limit = 3): string {
	return `<ul class="figures">${items
		.slice(0, limit)
		.map(
			(f) =>
				`<li><span class="figures__value">${escapeHtml(f.value)}</span> <span class="figures__label">${escapeHtml(f.label)}</span></li>`,
		)
		.join("")}</ul>`;
}

/** Quotes and press mentions; renders nothing until the profile lists real ones. */
export function recognition(
	testimonials: Testimonial[],
	features: Feature[],
): string {
	if (testimonials.length === 0 && features.length === 0) return "";
	const quotes = testimonials
		.map(
			(t) => `<figure class="quote">
            <blockquote><p>${escapeHtml(t.quote)}</p></blockquote>
            <figcaption><span class="quote__name">${t.url ? `<a href="${escapeHtml(t.url)}">${escapeHtml(t.name)}</a>` : escapeHtml(t.name)}</span><span class="quote__role">${escapeHtml(t.role)}</span></figcaption>
          </figure>`,
		)
		.join("");
	const press = features
		.map(
			(f) =>
				`<li><a class="press__link" href="${escapeHtml(f.url)}"><span class="press__title">${escapeHtml(f.title)}</span><span class="press__outlet">${escapeHtml(f.outlet)}</span></a></li>`,
		)
		.join("");
	return `<section class="section container" aria-labelledby="recognition-title">
        <div class="section__head"><h2 class="section__title" id="recognition-title">In others’ words</h2></div>
        ${quotes ? `<div class="quotes">${quotes}</div>` : ""}
        ${press ? `<ul class="press">${press}</ul>` : ""}
      </section>`;
}

/** Section links for a case study, built from the h2 ids already in its HTML. */
export function caseContents(
	html: string,
	extra: Array<[string, string]>,
): string {
	const items = [
		...[...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(
			([, id, inner]) =>
				[id, inner.replace(/<[^>]+>/g, "")] as [string, string],
		),
		...extra,
	];
	return `<nav class="case-toc" aria-label="On this page" data-case-toc>
          <p class="case-toc__label">On this page</p>
          <ol>${items.map(([id, text]) => `<li><a href="#${id}">${text}</a></li>`).join("")}</ol>
        </nav>`;
}

/** A product screenshot from public/images/work, served at 960 and 1440 pixels wide. */
export function shot(
	name: string,
	alt: string,
	caption: string,
	options: {
		eager?: boolean;
		sizes?: string;
		label?: string;
	} = {},
): string {
	const loading = options.eager
		? 'fetchpriority="high" decoding="async"'
		: 'loading="lazy" decoding="async"';
	return `<figure class="shot">
            <div class="shot__frame"><img src="/images/work/${name}-1440.webp" srcset="/images/work/${name}-960.webp 960w, /images/work/${name}-1440.webp 1440w" sizes="${options.sizes ?? "(min-width: 75rem) 58vw, 100vw"}" width="1440" height="900" alt="${escapeHtml(alt)}" ${loading} /></div>
            <figcaption class="caption">${options.label ? `<span class="shot__label">${escapeHtml(options.label)}</span>` : ""}${escapeHtml(caption)}</figcaption>
          </figure>`;
}
