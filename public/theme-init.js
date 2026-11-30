// Runs in <head> before first paint. Pages are served dark; a stored choice of paper switches
// before anything renders. The system colour scheme is deliberately not consulted.
(() => {
	const doc = document.documentElement;
	let theme = "dark";
	try {
		if (window.localStorage.getItem("theme-preference") === "light")
			theme = "light";
	} catch {
		// Storage can be unavailable (private windows, blocked site data); stay dark.
	}
	doc.classList.toggle("dark", theme === "dark");
	doc.dataset.theme = theme;
	doc.style.colorScheme = theme;
})();
