import { defineConfig } from "vitest/config";

// Kept apart from vite.config.ts so domain tests run in plain Node,
// without the TanStack Start or React plugins.
export default defineConfig({
	resolve: { tsconfigPaths: true },
	test: { environment: "node", include: ["src/**/*.test.ts"] },
});
