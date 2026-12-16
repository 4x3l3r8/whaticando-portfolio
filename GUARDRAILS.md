# Guardrails for whaticando

These rules govern all work (human or AI-assisted) on this repository. Read this file before making changes and follow it.

## North star
This is a living, database-driven portfolio. Public-facing content comes from the database, not hardcoded JSX. Every feature should make the portfolio easier to grow without editing code.

## Scope discipline
- No new hardcoded content sections. Adding portfolio content means adding a database row plus admin UI, never new JSX literals.
- Reuse existing Prisma models and tRPC routers before adding new ones.
- Do not expand scope beyond the approved plan without flagging it first.

## Architecture rules
- Public reads use `publicProcedure` and must filter to `published: true` (or equivalent) so drafts never leak.
- All writes use `protectedProcedure` plus an admin check (`adminProcedure`).
- Register every new router in `src/server/api/root.ts`.
- All environment variables go through `src/env.js`. Never inline secrets in source (a Web3Forms access key was previously hardcoded in `src/server/api/routers/contact.ts` — do not repeat this).

## Database & migrations
- Schema changes ship as committed Prisma migrations created with `prisma migrate dev`. Never use `prisma db push` against production or any shared database — it is for local/scratch experimentation only, and push-only changes drift from the migration history and break deploys.
- The production deploy applies migrations automatically: the `build` script runs `prisma migrate deploy && next build`. Because of this, a failing migration correctly blocks the deploy rather than shipping code against a schema that is not there.
- Write migrations to be idempotent where practical (e.g. `ADD COLUMN IF NOT EXISTS`) so a partially-applied or already-present change can be safely re-run.
- Commit the generated migration SQL alongside the `schema.prisma` change in the same change set; never let schema and migration history diverge.

## Stack boundaries
- Stay on the existing stack: tRPC, Prisma, Chakra UI, Zod, NextAuth, Next.js App Router.
- No new state-management libraries or UI kits without explicit approval.

## Security
- Admin-only mutations, gated by `adminProcedure`.
- Zod-validate every procedure input.
- Never expose `Profile.githubToken` or any unpublished content through a public query.

## Delivery
- Keep `npm run lint` and `npx tsc --noEmit` clean.
- Update the Prisma seed script (`prisma/seed.ts`) whenever a model changes or new baseline content is added.

## Definition of done (per feature)
- Public query filters out drafts.
- Admin can create, read, update, delete, and toggle publish.
- Lint and typecheck pass.
- Seed script updated if applicable.
