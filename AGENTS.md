# Lovely

A short-lived graduation scrapbook for Daisy, published at
`https://daisy.sirlano.com/`. The printed QR points to `/`; keep that URL stable.
Work in this repository, one milestone branch at a time:
`chore/qr-launch`, `feat/graduation-album`, `feat/guest-access`.

## Conventions

- Nuxt 4, Node 26, and pnpm. Use `app/` for UI, `server/` for Nitro, and `shared/`
  only when both layers need the same framework-independent code.
- Keep TypeScript strict. Validate external input at the boundary. Prefer
  inference locally, `import type` for type-only imports, and literal unions for
  fixed states. Avoid `any`, unchecked assertions, and non-null assertions.
- Use Vue single-file components with `<script setup lang="ts">`. Keep markup,
  styles, and state close to their owner. Extract a component or composable
  when it clarifies a responsibility or reuses behavior.
- Keep the site mobile-first. Use semantic HTML and CSS for interactions where
  practical. Preserve keyboard access, visible focus, readable contrast, and
  reduced-motion behavior. Reuse theme tokens rather than hardcoding colors in
  components.
- Keep secrets in runtime configuration. Keep personal media out of Git, the
  Docker build context, public assets, and share previews. Check access on the
  server for private content and every private media request.

## Checks and review

- Run `pnpm typecheck` and `pnpm build`. Use a browser for visual or interaction
  changes, including mobile and dark mode.
- Give Stephen the local URL and a walkthrough for visual changes. Wait for
  his go-ahead before committing those changes. Open a PR only on request;
  Stephen merges. Deploy production from `main` through Coolify's GitHub App
  using the `Dockerfile`.
