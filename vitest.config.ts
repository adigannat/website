// Vitest runs from the project root; vite.config.ts roots the site build in src/pages instead.
import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["tests/**/*.test.ts"],
	},
});
