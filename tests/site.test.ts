// Checks on the generated site: private data stays off every page, and every internal link
// (including each home-page result) points at a page and heading that exist.
// Runs after `npm run build:content`, so it reads the pages exactly as they ship.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";
import { type Profile, headingId } from "../scripts/site/templates";

const root = resolve(import.meta.dirname, "..");
const pagesDir = join(root, "src/pages");
const publicDir = join(root, "public");

function htmlFiles(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const full = join(dir, name);
		if (statSync(full).isDirectory()) return htmlFiles(full);
		return name.endsWith(".html") ? [full] : [];
	});
}

/** "/case-studies/icarus-platform/" for its index.html, "/404" for 404.html. */
function urlPath(file: string): string {
	const rel = relative(pagesDir, file).replace(/\\/g, "/");
	return `/${rel.replace(/index\.html$/, "").replace(/\.html$/, "")}`;
}

const pages = htmlFiles(pagesDir).map((file) => ({
	path: urlPath(file),
	html: readFileSync(file, "utf8"),
}));
const byPath = new Map(pages.map((p) => [p.path, p]));
const profileText = readFileSync(join(root, "content/profile.yaml"), "utf8");
const profile = yaml.load(profileText) as Profile;

// A UAE mobile number in any common spacing, plus the personal fields kept off the site.
const privatePatterns: Array<[string, RegExp]> = [
	[
		"a phone number",
		/\+?971[\s-]?0?5\d[\s-]?\d{3}[\s-]?\d{4}|\b05\d[\s-]?\d{3}[\s-]?\d{4}\b/,
	],
	["a tel: link", /href="tel:/i],
	["a birth date", /\bbirth ?date\b|\bdate of birth\b|\bDOB\b|"birthDate"/i],
	["a nationality", /\bnationality\b/i],
];

describe("private data", () => {
	it("finds the generated pages", () => {
		expect(pages.length).toBeGreaterThan(5);
	});

	it.each(pages)(
		"$path shows no phone number, birth date or nationality",
		({ html }) => {
			for (const [what, pattern] of privatePatterns) {
				expect(html, `page contains ${what}`).not.toMatch(pattern);
			}
		},
	);

	it("the profile holds no phone number, birth date or nationality", () => {
		for (const [what, pattern] of privatePatterns) {
			expect(profileText, `profile.yaml contains ${what}`).not.toMatch(pattern);
		}
	});
});

describe("links", () => {
	it("every home-page result links to a page and heading that exist", () => {
		for (const { href } of profile.profile.proof) {
			const [path, hash] = href.split("#");
			const page = byPath.get(path);
			expect(page, `${href} has no page`).toBeDefined();
			if (hash)
				expect(page?.html, `${href} has no heading`).toContain(`id="${hash}"`);
		}
	});

	it.each(pages)(
		"$path links only to pages and files that exist",
		({ html }) => {
			const hrefs = [...html.matchAll(/href="(\/[^"/][^"]*|\/)"/g)].map(
				(m) => m[1],
			);
			for (const href of hrefs) {
				const [path, hash] = href.split(/[#?]/);
				const isPage = path.endsWith("/") || !/\.[a-z0-9]+$/i.test(path);
				if (isPage) {
					const page = byPath.get(path.endsWith("/") ? path : `${path}/`);
					expect(page, `${href} is not a page`).toBeDefined();
					if (hash && page)
						expect(page.html, `${href} has no heading`).toContain(
							`id="${hash}"`,
						);
				} else {
					expect(
						existsSync(join(publicDir, path)),
						`${href} is not a file in public/`,
					).toBe(true);
				}
			}
		},
	);
});

describe("headingId", () => {
	it("makes lower-case, hyphenated ids from heading text", () => {
		expect(headingId("Phase 1: capture everything")).toBe(
			"phase-1-capture-everything",
		);
		expect(headingId("What I would do differently")).toBe(
			"what-i-would-do-differently",
		);
	});
});
