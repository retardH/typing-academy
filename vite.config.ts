import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		devtools(),
		tailwindcss(),
		// Every page is rendered to HTML at build time; there is no runtime server.
		tanstackStart({ prerender: { enabled: true, crawlLinks: true } }),
		viteReact(),
		babel({ presets: [reactCompilerPreset()] }),
	],
});
