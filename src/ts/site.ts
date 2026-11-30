// Entry for every page: design system styles, theme toggle, header state and copy buttons.
// Walkthroughs load as their own chunk, only on pages that have one.
import "../css/site.css";
import { ThemeManager, initThemeToggle } from "./theme";

const themeManager = new ThemeManager();
initThemeToggle(themeManager);

const header = document.querySelector<HTMLElement>("[data-site-header]");
if (header) {
	const update = () =>
		header.classList.toggle("is-scrolled", window.scrollY > 8);
	window.addEventListener("scroll", update, { passive: true });
	update();
}

// Copy buttons start hidden and appear only where the clipboard API is available.
const status = document.querySelector<HTMLElement>("[data-copy-status]");
if (navigator.clipboard) {
	for (const button of document.querySelectorAll<HTMLButtonElement>(
		"[data-copy]",
	)) {
		button.hidden = false;
		button.addEventListener("click", async () => {
			const value = button.dataset.copy ?? "";
			try {
				await navigator.clipboard.writeText(value);
				button.textContent = "Copied";
				if (status) status.textContent = `Copied ${value}`;
			} catch {
				button.textContent = "Select it";
				if (status)
					status.textContent = "Copying failed. Select the address instead.";
			}
			window.setTimeout(() => {
				button.textContent = "Copy";
			}, 2000);
		});
	}
}

if (document.querySelector("[data-walk]")) {
	import("./walkthrough")
		.then((m) => m.initWalkthroughs())
		.catch((error) => console.error("Walkthroughs failed to load", error));
}
