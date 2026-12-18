<!-- BEGIN:nextjs-agent-rules -->
# Project rules

Project: Certificate Vault, a personal document vault where documents are shown as collectible cards
and goal checklists build "application packs". Stack: Next.js App Router, TypeScript, Tailwind,
Supabase (auth, Postgres, storage), Vercel. Free plans only; do not add paid services.

## Security rules (never break these)
- Every table has row-level security with explicit policies. Never create a table without them.
- Files live in the private Storage bucket `documents` at `{user_id}/{uuid}.{ext}`. Never make it public.
- `SUPABASE_SERVICE_ROLE_KEY` is used only in `lib/supabase/admin.ts`, which starts with `import 'server-only'`.
  Never expose it in client code or in any `NEXT_PUBLIC_` variable.
- Do not add government ID document types or fields (no Aadhaar, PAN, passport).
- Public share pages never show the `notes` field.

## Code rules
- TypeScript strict. Server components fetch data; client components only for interaction.
- Keep dependencies minimal. Ask before adding a package.
- Card visuals are an original design; do not imitate any existing trading card game.
- Before a large change, show a short plan. After each task run `npm run build` and fix errors.
- Make small, descriptive git commits.
- Do not invent environment variables; list any new one you need.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
