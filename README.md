# Retro Typing Academy

A free, ad-free, retro-styled typing course for beginners. Working title.

**Status:** lesson 1 works from start to finish, with players and saved stars. The look and feel is in place: run `pnpm dev` and open `/styles` to see every component. The other lessons and the games are not built yet.

## Commands

```bash
pnpm install
pnpm dev         # http://localhost:3000
pnpm test        # Vitest
pnpm typecheck
pnpm check       # Biome lint and format check
pnpm build       # static site in dist/client
```

The build pre-renders every page to HTML. Deploy `dist/client` to any static host; `dist/server` is only used during the build. `vercel.json` points Vercel at that folder.

## Specs

- [Product requirements](docs/prd.md)
- [Architecture](docs/architecture.md)
- [Curriculum](docs/curriculum.md)
- [Game design](docs/game-design.md)
- [Assets](docs/assets.md)
- [Tasks](docs/tasks.md)
