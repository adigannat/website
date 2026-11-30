/**
 * Pa11y CI accessibility test runner
 * Tests WCAG 2.2 AA compliance on built pages
 */

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const urls = [
	"http://127.0.0.1:4173/",
	"http://127.0.0.1:4173/case-studies/icarus-platform/",
	"http://127.0.0.1:4173/case-studies/rag-whatsapp-assistant/",
	"http://127.0.0.1:4173/case-studies/",
	"http://127.0.0.1:4173/about/",
	"http://127.0.0.1:4173/contact/",
	"http://127.0.0.1:4173/colophon/",
];

// Vite is started directly (no npm or shell wrapper) so killing it really stops the server.
console.log("[a11y] Starting Vite preview server...");
const server = spawn(
	process.execPath,
	[
		"node_modules/vite/bin/vite.js",
		"preview",
		"--host",
		"127.0.0.1",
		"--port",
		"4173",
		"--strictPort",
	],
	{ stdio: "ignore" },
);

const serverReady = await waitForServer(urls[0], 20_000);
if (!serverReady) {
	console.error("[a11y] Preview server did not start in time.");
	server.kill("SIGKILL");
	process.exit(1);
}

console.log("[a11y] Running Pa11y accessibility tests for WCAG 2.2 AA...");

// pa11y-ci tests against WCAG2AA by default; it has no --standard flag.
// exitCode (not exit()) lets the finally block stop the server.
try {
	const { execSync } = await import("node:child_process");
	execSync(`npx pa11y-ci ${urls.join(" ")} --reporter cli`, {
		stdio: "inherit",
	});
	console.log("[a11y] All accessibility tests passed.");
	process.exitCode = 0;
} catch {
	console.error("[a11y] Accessibility tests failed.");
	process.exitCode = 1;
} finally {
	await shutdown(server);
}

async function waitForServer(targetUrl, timeoutMs) {
	const start = Date.now();
	while (Date.now() - start < timeoutMs) {
		try {
			const response = await fetch(targetUrl, { method: "HEAD" });
			if (response.ok) return true;
		} catch {
			// ignore
		}
		await sleep(500);
	}
	return false;
}

async function shutdown(child) {
	if (child.killed) return;
	child.kill("SIGINT");
	await sleep(300);
	if (!child.killed) child.kill("SIGTERM");
	await sleep(300);
	if (!child.killed) child.kill("SIGKILL");
}
