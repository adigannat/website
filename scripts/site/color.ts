// Colour tokens and WCAG contrast, shared by the contrast gate (scripts/check-contrast.ts)
// and the colophon page. OKLCH lightness is not WCAG luminance, so each token is converted
// to sRGB before it is measured.

export type Oklch = { l: number; c: number; h: number };
export type TokenSet = Record<string, Oklch>;
export type Check = {
	fg: string;
	bg: string;
	ratio: number;
	min: number;
	note: string;
	ok: boolean;
};

/** Reads the OKLCH custom properties from the first rule whose selector starts with `selectorStart`. */
export function tokenBlock(css: string, selectorStart: string): TokenSet {
	const start = css.indexOf(selectorStart);
	if (start < 0) throw new Error(`Token block not found: ${selectorStart}`);
	const open = css.indexOf("{", start);
	const close = css.indexOf("}", open);
	const tokens: TokenSet = {};
	for (const m of css
		.slice(open + 1, close)
		.matchAll(/--([\w-]+):\s*oklch\(([^)]*)\)/g)) {
		const [l, c, h] = m[2].split("/")[0].trim().split(/\s+/).map(Number);
		tokens[m[1]] = { l, c, h };
	}
	return tokens;
}

/** The paper theme and the default night theme (served as `html.dark`). */
export function themeTokens(css: string): {
	light: TokenSet;
	dark: TokenSet;
} {
	return {
		light: tokenBlock(css, ":root {"),
		dark: tokenBlock(css, "html.dark,"),
	};
}

function linearSrgb({ l, c, h }: Oklch): [number, number, number] {
	const a = c * Math.cos((h * Math.PI) / 180);
	const b = c * Math.sin((h * Math.PI) / 180);
	const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const clamp = (v: number) => Math.min(1, Math.max(0, v));
	return [
		clamp(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
		clamp(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
		clamp(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_),
	];
}

function luminance(t: Oklch): number {
	const [r, g, b] = linearSrgb(t);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(a: Oklch, b: Oklch): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

export function hex(t: Oklch): string {
	return `#${linearSrgb(t)
		.map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
		.map((v) =>
			Math.round(v * 255)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

export function css(t: Oklch): string {
	return `oklch(${t.l} ${t.c} ${t.h})`;
}

const surfaces = ["canvas", "surface", "raised"];

/** Foreground tokens checked against every surface: [token, minimum ratio, use]. */
export const textPairs: Array<[string, number, string]> = [
	["ink", 4.5, "body text"],
	["ink-2", 4.5, "secondary text"],
	["ink-3", 4.5, "captions and labels"],
	["brass-text", 4.5, "figures and link hover"],
	["plum", 4.5, "organisation and package labels"],
	["line-strong", 3, "control borders, diagram outlines"],
	["focus", 3, "focus ring"],
];

const specialPairs: Array<[string, string, number, string]> = [
	["on-brass", "brass", 4.5, "text on the primary button"],
	["ink", "brass-soft", 4.5, "text on the active diagram node"],
	["ink", "plum-soft", 4.5, "text on a data-store node"],
	["ink-2", "plum-soft", 4.5, "sub-text on a data-store node"],
	["ink-2", "brass-soft", 4.5, "sub-text on the active node"],
	["brass-text", "brass-soft", 3, "the active diagram path beside its node"],
	["ink", "selection", 4.5, "selected text"],
	["brass", "canvas", 1.5, "brass marks stay visible on canvas (decorative)"],
];

/** The closing band is always maroon with night tokens (`.on-ink`), so only that theme meets it. */
const nightPairs: Array<[string, string, number, string]> = [
	["ink", "maroon", 4.5, "headline on the closing band"],
	["ink-2", "maroon", 4.5, "body text on the closing band"],
	["brass", "maroon", 3, "the primary button against the closing band"],
];

/** Every contrast check for one theme. */
export function contrastChecks(t: TokenSet, theme: "light" | "dark"): Check[] {
	const checks: Check[] = [];
	const add = (fg: string, bg: string, min: number, note: string) => {
		if (!t[fg] || !t[bg]) throw new Error(`Missing token --${fg} or --${bg}`);
		const r = ratio(t[fg], t[bg]);
		checks.push({ fg, bg, ratio: r, min, note, ok: r >= min });
	};
	for (const [fg, min, note] of textPairs) {
		for (const bg of surfaces) add(fg, bg, min, note);
	}
	for (const [fg, bg, min, note] of specialPairs) add(fg, bg, min, note);
	if (theme === "dark") {
		for (const [fg, bg, min, note] of nightPairs) add(fg, bg, min, note);
	}
	return checks;
}
