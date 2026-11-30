// Renders the share images (public/og/*.png, 1200 by 630) and the Apple touch icon from the
// site's own fonts, palette and content. LinkedIn, X, WhatsApp and Slack do not show SVG
// share images, so these are committed PNGs. Rerun after changing a title or result:
//   npm run og      (uses installed Edge on Windows; set OG_BROWSER_CHANNEL to change it)
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import yaml from "js-yaml";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "og");
mkdirSync(out, { recursive: true });

const font = (file) =>
	`data:font/woff2;base64,${readFileSync(path.join(root, "public", "fonts", file)).toString("base64")}`;
const esc = (v) =>
	String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The night theme's tokens, as sRGB (see the colophon for the OKLCH source values): the warm
// near-black canvas, Newsreader figures in brass, a plum label, and the maroon closing band.
const css = `
@font-face{font-family:Newsreader;src:url(${font("Newsreader-Variable.woff2")}) format("woff2");font-weight:200 800}
@font-face{font-family:"IBM Plex Sans";src:url(${font("IBMPlexSans-Variable.woff2")}) format("woff2");font-weight:100 700}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;background:#120c0a;color:#f2eee7;font-family:"IBM Plex Sans",sans-serif}
.card{width:1200px;height:630px;display:flex;flex-direction:column}
.main{flex:1;display:flex;flex-direction:column;padding:58px 72px 44px}
.top{font-size:22px;color:#a8a097}
.top span:first-child{color:#d0a0bf}
.top span+span::before{content:"/";margin:0 12px;color:#7d726d}
.title{margin-top:26px;font-family:Newsreader;font-weight:400;line-height:1.02;letter-spacing:-.02em;max-width:1010px;text-wrap:balance}
.figs{display:flex;gap:40px;margin-top:auto}
.fig{flex:1 1 0;min-width:0;padding-top:14px;border-top:1px solid #3a2f2d}
.v{font-family:Newsreader;font-weight:420;font-size:46px;line-height:1.02;color:#e1bf80;white-space:nowrap;font-variant-numeric:lining-nums}
.l{margin-top:8px;font-size:19px;line-height:1.3;color:#c1b9b0}
.foot{display:flex;justify-content:space-between;align-items:center;height:92px;padding:0 72px;background:#5e191f;font-size:20px;color:#e9dcd6}
.name{font-family:Newsreader;font-size:36px;letter-spacing:-.01em;color:#f2eee7}
`;

function card({ kicker, aside, title, size, figs, foot }) {
	return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="card"><div class="main">
<p class="top"><span>${esc(kicker)}</span><span>${esc(aside)}</span></p>
<h1 class="title" style="font-size:${size}px">${title}</h1>
<div class="figs">${figs.map((f) => `<div class="fig"><div class="v">${esc(f.value)}</div><div class="l">${esc(f.label)}</div></div>`).join("")}</div>
</div>
<div class="foot"><span class="name">Aditya Ganesh</span><span>${esc(foot)}</span></div>
</div></body></html>`;
}

const profile = yaml.load(
	readFileSync(path.join(root, "content", "profile.yaml"), "utf8"),
);
const p = profile.profile;
const cards = [
	{
		file: "home.png",
		html: card({
			kicker: "adigannat.com",
			aside: `${p.title} in ${p.location}`,
			title: esc(p.headline),
			size: 76,
			figs: p.proof,
			foot: p.availability,
		}),
	},
];
const studiesDir = path.join(root, "content", "case-studies");
for (const file of readdirSync(studiesDir).filter((f) => f.endsWith(".md"))) {
	const { data } = matter(readFileSync(path.join(studiesDir, file), "utf8"));
	cards.push({
		file: `${data.slug}.png`,
		html: card({
			kicker: "Case study",
			aside: `${data.company.split(",")[0]}, ${data.period}`,
			title: esc(data.title),
			size: data.title.length > 44 ? 70 : 78,
			figs: data.results,
			foot: `${p.title}  /  adigannat.com`,
		}),
	});
}

const channel =
	process.env.OG_BROWSER_CHANNEL ??
	(process.platform === "win32" ? "msedge" : undefined);
const browser = await chromium.launch(channel ? { channel } : {});
try {
	const page = await browser.newPage({
		viewport: { width: 1200, height: 630 },
	});
	for (const c of cards) {
		await page.setContent(c.html, { waitUntil: "load" });
		await page.evaluate(() => document.fonts.ready);
		await page.screenshot({ path: path.join(out, c.file) });
		console.log(`og/${c.file}`);
	}
	// Apple touch icon: the favicon mark, full bleed, since iOS rounds the corners itself.
	await page.setViewportSize({ width: 180, height: 180 });
	const svg = readFileSync(path.join(root, "public", "favicon.svg"), "utf8")
		.replace(/<title[\s\S]*?<\/title>/, "")
		.replace(/rx="12"/, 'rx="0"');
	await page.setContent(
		`<html><body style="margin:0;background:#120c0a"><img alt="" width="180" height="180" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}"></body></html>`,
	);
	await page.screenshot({
		path: path.join(root, "public", "apple-touch-icon.png"),
	});
	console.log("apple-touch-icon.png");
} finally {
	await browser.close();
}
