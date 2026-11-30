/**
 * Theme switch. Dark (night) is the default; paper is the alternative, remembered
 * in localStorage. The system colour scheme is deliberately not followed.
 */

type Theme = "light" | "dark";

const STORAGE_KEY = "theme-preference";

export class ThemeManager {
	private currentTheme: Theme;

	constructor() {
		this.currentTheme = this.getInitialTheme();
		this.applyTheme(this.currentTheme, false);
	}

	/**
	 * The theme set by theme-init.js before first paint, else a stored choice, else dark.
	 */
	private getInitialTheme(): Theme {
		const html = document.documentElement;
		const preset = html.dataset.theme as Theme | undefined;
		if (preset === "light" || preset === "dark") {
			return preset;
		}

		// Check localStorage first
		try {
			const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
			if (stored === "light" || stored === "dark") {
				return stored;
			}
		} catch (error) {
			// Storage can be unavailable; fall through to the default.
		}

		return "dark";
	}

	/**
	 * Apply theme to DOM
	 */
	private applyTheme(theme: Theme, animate = true) {
		const html = document.documentElement;

		// Add transition class if animating
		if (animate) {
			html.classList.add("theme-transitioning");
		}

		if (theme === "dark") {
			html.classList.add("dark");
		} else {
			html.classList.remove("dark");
		}
		html.dataset.theme = theme;
		html.style.colorScheme = theme;

		// Update meta theme-color for mobile browsers
		this.updateMetaThemeColor(theme);

		// Remove transition class after animation
		if (animate) {
			setTimeout(() => {
				html.classList.remove("theme-transitioning");
			}, 300);
		}

		this.currentTheme = theme;
	}

	/**
	 * Update meta theme-color tag
	 */
	private updateMetaThemeColor(theme: Theme) {
		let metaTag = document.querySelector('meta[name="theme-color"]');
		if (!metaTag) {
			metaTag = document.createElement("meta");
			metaTag.setAttribute("name", "theme-color");
			document.head.appendChild(metaTag);
		}
		// Dark: slate-950 (#020617), Light: white (#ffffff)
		metaTag.setAttribute("content", theme === "dark" ? "#120c0a" : "#f9f6f2");
	}

	/**
	 * Toggle between light and dark theme
	 */
	public toggle(): Theme {
		const newTheme: Theme = this.currentTheme === "dark" ? "light" : "dark";
		this.setTheme(newTheme);
		return newTheme;
	}

	/**
	 * Set specific theme
	 */
	public setTheme(theme: Theme): void {
		if (this.currentTheme === theme) {
			return;
		}

		this.applyTheme(theme);
		try {
			localStorage.setItem(STORAGE_KEY, theme);
		} catch (error) {
			// Ignore storage write failures (e.g., privacy mode)
		}

		// Dispatch custom event for other components
		window.dispatchEvent(
			new CustomEvent("theme-change", {
				detail: { theme },
			}),
		);
	}

	/**
	 * Get current theme
	 */
	public getTheme(): Theme {
		return this.currentTheme;
	}
}

/**
 * Initialize theme toggle button
 */
export function initThemeToggle(manager: ThemeManager): void {
	const toggleButton = document.querySelector(
		"[data-theme-toggle]",
	) as HTMLButtonElement;
	if (!toggleButton) return;

	// Update button aria-label and icons
	const updateButton = (theme: Theme) => {
		const sunIcon = toggleButton.querySelector("[data-theme-icon-sun]");
		const moonIcon = toggleButton.querySelector("[data-theme-icon-moon]");

		if (sunIcon && moonIcon) {
			if (theme === "dark") {
				sunIcon.classList.remove("hidden");
				moonIcon.classList.add("hidden");
			} else {
				sunIcon.classList.add("hidden");
				moonIcon.classList.remove("hidden");
			}
		}

		toggleButton.setAttribute(
			"aria-label",
			theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
		);
		toggleButton.setAttribute("aria-pressed", String(theme === "dark"));
	};

	// Initial state
	updateButton(manager.getTheme());

	// Handle click
	toggleButton.addEventListener("click", () => {
		const newTheme = manager.toggle();
		updateButton(newTheme);
	});

	// Listen for theme changes from other sources
	window.addEventListener("theme-change", ((e: CustomEvent) => {
		updateButton(e.detail.theme);
	}) as EventListener);
}
