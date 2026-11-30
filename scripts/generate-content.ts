import { watch } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import yaml from "js-yaml";
import MarkdownIt from "markdown-it";
import { renderColophon } from "./site/colophon";
import {
	type CaseMeta,
	type CaseStudy,
	type Profile,
	createLayout,
	prepareCaseHtml,
	renderAbout,
	renderCaseStudy,
	renderContact,
	renderHome,
	renderNotFound,
	renderWorkIndex,
} from "./site/templates";

type BlogPost = {
	meta: {
		title: string;
		date: string;
		slug: string;
		tags: string[];
		excerpt?: string;
	};
	excerpt: string;
};

const markdown = new MarkdownIt({ html: true, linkify: true, breaks: false });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const contentDir = path.join(projectRoot, "content");
const pagesDir = path.join(projectRoot, "src", "pages");
const publicDir = path.join(projectRoot, "public");

async function loadProfile(): Promise<Profile> {
	const raw = await readFile(path.join(contentDir, "profile.yaml"), "utf8");
	return yaml.load(raw) as Profile;
}

function createExcerpt(markdownContent: string): string {
	const firstParagraph =
		markdownContent
			.split("\n")
			.find((line) => line.trim().length > 0 && !line.startsWith("<")) ?? "";
	return firstParagraph.replace(/^#+\s*/, "").trim();
}

async function loadCaseStudies(): Promise<CaseStudy[]> {
	const dir = path.join(contentDir, "case-studies");
	const studies: CaseStudy[] = [];
	for (const file of await readdir(dir)) {
		if (!file.endsWith(".md")) continue;
		const parsed = matter(await readFile(path.join(dir, file), "utf8"));
		const meta = parsed.data as CaseMeta;
		studies.push({
			meta,
			html: prepareCaseHtml(markdown.render(parsed.content)),
			excerpt: createExcerpt(parsed.content),
		});
	}
	studies.sort((a, b) => a.meta.order - b.meta.order);
	return studies;
}

async function loadBlogPosts(): Promise<BlogPost[]> {
	const dir = path.join(contentDir, "blog");
	try {
		const posts: BlogPost[] = [];
		for (const file of await readdir(dir)) {
			if (!file.endsWith(".md")) continue;
			const parsed = matter(await readFile(path.join(dir, file), "utf8"));
			const meta = parsed.data as BlogPost["meta"];
			posts.push({
				meta,
				excerpt: meta.excerpt || createExcerpt(parsed.content),
			});
		}
		return posts;
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
		throw error;
	}
}

async function writeHtml(target: string, html: string): Promise<void> {
	await mkdir(path.dirname(target), { recursive: true });
	await writeFile(target, html, "utf8");
}

function jsonLd(data: unknown): string {
	return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

function personSchema(profile: Profile): string {
	const p = profile.profile;
	return jsonLd({
		"@context": "https://schema.org",
		"@type": "Person",
		name: p.name,
		jobTitle: p.title,
		description: p.summary.trim(),
		url: profile.schema_org.person.url,
		email: p.contact.email ? `mailto:${p.contact.email}` : undefined,
		sameAs: [p.contact.linkedin, p.contact.github].filter(Boolean),
		address: {
			"@type": "PostalAddress",
			addressLocality: "Dubai",
			addressCountry: "AE",
		},
		knowsAbout: [
			...(profile.skills.applied_ml ?? []),
			...(profile.skills.web_backend ?? []),
			...(profile.skills.data_cloud ?? []),
		],
	});
}

function caseSchema(meta: CaseMeta, profile: Profile): string {
	return jsonLd({
		"@context": "https://schema.org",
		"@type": meta.schemaType || "CreativeWork",
		name: meta.title,
		description: meta.ogDescription,
		author: { "@type": "Person", name: profile.profile.name },
		datePublished: meta.date,
		keywords: meta.tags.join(", "),
		url: `${profile.schema_org.person.url}/case-studies/${meta.slug}/`,
	});
}

async function generateSitemap(
	profile: Profile,
	studies: CaseStudy[],
): Promise<void> {
	const baseUrl = profile.schema_org.person.url;
	const urls = [
		{ loc: "/", priority: "1.0" },
		{ loc: "/case-studies/", priority: "0.9" },
		...studies.map((s) => ({
			loc: `/case-studies/${s.meta.slug}/`,
			priority: "0.8",
		})),
		{ loc: "/about/", priority: "0.7" },
		{ loc: "/contact/", priority: "0.6" },
		{ loc: "/colophon/", priority: "0.4" },
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${baseUrl}${u.loc}</loc>\n    <priority>${u.priority}</priority>\n  </url>`).join("\n")}
</urlset>
`;
	await writeFile(path.join(publicDir, "sitemap.xml"), xml, "utf8");
}

async function generateRobotsTxt(profile: Profile): Promise<void> {
	const robots = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${profile.schema_org.person.url}/sitemap.xml
`;
	await writeFile(path.join(publicDir, "robots.txt"), robots, "utf8");
}

async function generateSearchIndex(
	profile: Profile,
	studies: CaseStudy[],
	posts: BlogPost[],
): Promise<void> {
	const entries = [
		{
			type: "page",
			title: "Home",
			excerpt: profile.profile.summary.trim(),
			url: "/",
			tags: [] as string[],
		},
		{
			type: "page",
			title: "Work",
			excerpt: "Case studies of systems I designed, built and ran.",
			url: "/case-studies/",
			tags: [],
		},
		{
			type: "page",
			title: "About",
			excerpt: profile.profile.about.join(" ").trim(),
			url: "/about/",
			tags: [],
		},
		{
			type: "page",
			title: "Contact",
			excerpt: "Email, LinkedIn, GitHub and résumé.",
			url: "/contact/",
			tags: [],
		},
		...studies.map((s) => ({
			type: "case-study",
			title: s.meta.title,
			excerpt: s.meta.summary,
			url: `/case-studies/${s.meta.slug}/`,
			tags: s.meta.tags,
		})),
		...posts.map((p) => ({
			type: "blog",
			title: p.meta.title,
			excerpt: p.excerpt,
			url: `/blog/${p.meta.slug}/`,
			tags: p.meta.tags,
		})),
	];
	await writeFile(
		path.join(publicDir, "search-index.json"),
		`${JSON.stringify(entries, null, "\t")}\n`,
		"utf8",
	);
}

function escapeXml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");
}

async function generateRssFeed(
	profile: Profile,
	studies: CaseStudy[],
): Promise<void> {
	const baseUrl = profile.schema_org.person.url;
	const items = [...studies]
		.sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1))
		.map(
			(s) => `    <item>
      <title>${escapeXml(s.meta.title)}</title>
      <link>${baseUrl}/case-studies/${s.meta.slug}/</link>
      <guid isPermaLink="true">${baseUrl}/case-studies/${s.meta.slug}/</guid>
      <pubDate>${new Date(s.meta.date).toUTCString()}</pubDate>
      <description>${escapeXml(s.meta.summary)}</description>
    </item>`,
		)
		.join("\n");
	const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(profile.profile.name)}: case studies</title>
    <link>${baseUrl}/case-studies/</link>
    <description>Case studies of AI and data systems by ${escapeXml(profile.profile.name)}</description>
    <language>en</language>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
	await writeFile(path.join(publicDir, "rss.xml"), rss, "utf8");
}

async function generate(): Promise<void> {
	const profile = await loadProfile();
	const studies = await loadCaseStudies();
	const posts = await loadBlogPosts();
	const layout = createLayout(profile);

	await writeHtml(
		path.join(pagesDir, "index.html"),
		renderHome(profile, studies, layout, personSchema(profile)),
	);
	await writeHtml(
		path.join(pagesDir, "case-studies", "index.html"),
		renderWorkIndex(studies, profile, layout),
	);
	for (const [i, study] of studies.entries()) {
		const next = studies[(i + 1) % studies.length];
		await writeHtml(
			path.join(pagesDir, "case-studies", study.meta.slug, "index.html"),
			renderCaseStudy(
				study,
				next,
				profile,
				layout,
				caseSchema(study.meta, profile),
			),
		);
	}
	await writeHtml(
		path.join(pagesDir, "about", "index.html"),
		renderAbout(profile, layout),
	);
	await writeHtml(
		path.join(pagesDir, "contact", "index.html"),
		renderContact(profile, layout),
	);
	const stylesheet = await readFile(
		path.join(projectRoot, "src", "css", "site.css"),
		"utf8",
	);
	await writeHtml(
		path.join(pagesDir, "colophon", "index.html"),
		renderColophon(stylesheet, layout),
	);
	await writeHtml(
		path.join(pagesDir, "404.html"),
		renderNotFound(studies, layout),
	);

	// The projects page merged into /case-studies/ (public/_redirects keeps old links working).
	await rm(path.join(pagesDir, "projects"), { recursive: true, force: true });

	await generateSitemap(profile, studies);
	await generateRssFeed(profile, studies);
	await generateSearchIndex(profile, studies, posts);
	await generateRobotsTxt(profile);

	console.info("[generate-content] Generated pages:", [
		"/",
		"/case-studies/",
		...studies.map((s) => `/case-studies/${s.meta.slug}/`),
		"/about/",
		"/contact/",
		"/colophon/",
	]);
}

function setupWatchers(): void {
	let running = false;
	let rerun = false;
	const trigger = () => {
		if (running) {
			rerun = true;
			return;
		}
		running = true;
		generate()
			.catch((error) => console.error("[generate-content] Error:", error))
			.finally(() => {
				running = false;
				if (rerun) {
					rerun = false;
					trigger();
				}
			});
	};
	for (const target of [
		contentDir,
		path.join(__dirname, "site"),
		path.join(projectRoot, "src", "css"),
	]) {
		watch(target, { recursive: true }, () => trigger());
	}
}

generate()
	.then(() => {
		if (process.argv.includes("--watch")) {
			console.info("[generate-content] Watching content for changes...");
			setupWatchers();
		}
	})
	.catch((error) => {
		console.error("[generate-content] Generation failed:", error);
		process.exitCode = 1;
	});
