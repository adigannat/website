import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import fg from "fast-glob";
import { type Plugin, defineConfig } from "vite";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const pagesDir = resolve(projectRoot, "src/pages");
const htmlEntries = fg
	.sync("**/*.html", {
		cwd: pagesDir,
	})
	.reduce<Record<string, string>>((entries, file) => {
		const normalized = file.replace(/\\/g, "/");
		const key =
			normalized === "index.html"
				? "index"
				: normalized
						.replace(/\\/g, "/")
						.replace(/\/index\.html$/, "")
						.replace(/\.html$/, "")
						.replace(/\//g, "-");
		entries[key] = resolve(pagesDir, file);
		return entries;
	}, {});

/** The commit this build came from: Workers Builds sets WORKERS_CI_COMMIT_SHA, local builds ask git. */
function buildCommit(): string {
	const fromCi = process.env.WORKERS_CI_COMMIT_SHA ?? process.env.GITHUB_SHA;
	if (fromCi) return fromCi;
	try {
		return execSync("git rev-parse HEAD", {
			stdio: ["ignore", "pipe", "ignore"],
		})
			.toString()
			.trim();
	} catch {
		return "";
	}
}

/** Fills the footer's build marker with a link to the commit, or removes it when git is unavailable. */
function buildStamp(repo: string): Plugin {
	const sha = buildCommit();
	const stamp = /^[0-9a-f]{7,40}$/.test(sha)
		? `, built from <a href="${repo}/commit/${sha}"><code>${sha.slice(0, 7)}</code></a>`
		: "";
	return {
		name: "build-stamp",
		transformIndexHtml: (html) => html.replaceAll("<!--build-commit-->", stamp),
	};
}

export default defineConfig({
	root: pagesDir,
	plugins: [buildStamp("https://github.com/adigannat/website")],
	publicDir: resolve(projectRoot, "public"),
	server: {
		host: true,
		port: 5173,
	},
	resolve: {
		alias: {
			"@src": resolve(projectRoot, "src"),
			"@css": resolve(projectRoot, "src/css"),
			"@ts": resolve(projectRoot, "src/ts"),
			"@content": resolve(projectRoot, "content"),
			"@templates": resolve(projectRoot, "src/templates"),
		},
	},
	build: {
		outDir: resolve(projectRoot, "dist"),
		emptyOutDir: true,
		rollupOptions: {
			input: htmlEntries,
		},
	},
});
