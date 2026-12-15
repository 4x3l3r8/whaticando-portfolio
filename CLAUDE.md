# whaticando

A living, database-driven developer portfolio built on the T3 Stack (Next.js 14 App Router, tRPC v11, Prisma/PostgreSQL, NextAuth, Chakra UI).

## Read this first
**Read `GUARDRAILS.md` before making changes and follow it.** It defines the project's north star (DB-driven, no hardcoded content) and the architecture, security, and delivery rules all work must respect.

## Key locations
- tRPC routers: `src/server/api/routers` (registered in `src/server/api/root.ts`)
- Public landing page sections: `src/app/_components/landingPage`
- Admin area (authenticated): `src/app/(protected)`
- Data model: `prisma/schema.prisma`
- Environment variables: `src/env.js`
