# Retro Typing Academy

A free, ad-free, pixel-art typing course for beginners. Working title.

**Status:** the typing engine, statistics and keyboard input are built and tested. The look and feel is in place: run `pnpm dev` and open `/styles` to see every component. No lessons or games exist yet.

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
