import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { lessons } from "./src/domain/curriculum/lessons.ts";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		devtools(),
		tailwindcss(),
		// Every page is rendered to HTML at build time; there is no runtime server.
		tanstackStart({
			// Listed because no pre-rendered page links to them.
			pages: [
				{ path: "/lessons" },
				{ path: "/practice" },
				{ path: "/games" },
				{ path: "/games/balloon-pop" },
				{ path: "/games/cosmic-rescue" },
				...lessons.map(({ id }) => ({ path: `/lessons/${id}` })),
			],
			prerender: {
				enabled: true,
				crawlLinks: true,
				// The component gallery is for development only.
				filter: ({ path }) => path !== "/styles",
			},
		}),
		viteReact(),
		babel({ presets: [reactCompilerPreset()] }),
	],
});
