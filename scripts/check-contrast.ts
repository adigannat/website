// Verifies WCAG 2 contrast for every text/surface pair in both themes.
// Usage: npm run check:contrast   (exits 1 if any check fails)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { contrastChecks, hex, themeTokens } from "./site/color";

const stylesheet = readFileSync(
	fileURLToPath(new URL("../src/css/site.css", import.meta.url)),
	"utf8",
);
const themes = themeTokens(stylesheet);

let failures = 0;
for (const [name, tokens] of [
	["light", themes.light],
	["dark", themes.dark],
] as const) {
	console.log(
		`\n${name} theme (canvas ${hex(tokens.canvas)}, surface ${hex(tokens.surface)})`,
	);
	for (const c of contrastChecks(tokens, name)) {
		if (!c.ok) failures++;
		console.log(
			`${c.ok ? "✓" : "✗"} ${c.fg.padEnd(12)} on ${c.bg.padEnd(10)} ${c.ratio.toFixed(2).padStart(5)} (min ${c.min}, ${c.note})`,
		);
	}
}

if (failures > 0) {
	console.error(`\n${failures} contrast check(s) failed.`);
	process.exit(1);
}
console.log("\nAll contrast checks passed.");
