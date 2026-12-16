# Backlog & Ideas

Running list of things we've deliberately deferred plus future directions, so nothing gets
lost. Nothing here is committed work — it's a parking lot to brainstorm and prioritize later.
Delivered work is described in `GUARDRAILS.md` and the phased plan; this file is only what's
**not** done yet.

Status legend: 💡 idea (needs scoping) · 📋 scoped-ish · ⏸️ deferred (understood, just not now)

---

## 🚀 Big bets (vision-level)

### 1. ATS-grade CV parser → auto-populate experience  💡
**What:** Upload a CV (PDF/DOCX) and have the app parse it and populate `WorkExperience`
(and likely `Project` / `Profile.skills`) automatically, so the portfolio isn't filled in by
hand. "ATS-grade" = parse the way applicant-tracking systems do, and ideally also *score* the
CV for ATS-friendliness.

**Why:** Removes the biggest manual-entry burden and keeps the DB as the single source of truth.

**Rough sketch:**
- Reuse the existing upload path (UploadThing) for the CV file, or a dedicated upload.
- Parse → structured JSON → map to `WorkExperience` rows created as **drafts** (`published:false`)
  for review before they go live (same human-in-the-loop pattern as the GitHub sync).
- Surface a review/confirm screen in the admin so nothing auto-publishes.

**Open questions to brainstorm:**
- Parsing approach: an LLM (Claude) for robust extraction vs. a deterministic library
  (e.g. `pdf-parse` + heuristics). LLM is far more flexible for messy CVs; cost/latency to weigh.
- Supported formats (PDF, DOCX, plain text?).
- De-duplication against existing rows (don't create duplicates on re-upload).
- Confidence/mapping: which fields map cleanly (title, company, dates) vs. need review.
- Optional ATS *scoring* feature (keyword coverage, formatting, section completeness).

### 2. Truly living portfolio ⇄ CV, with one-click PDF  💡
**What:** Everything worked on — at employment **and** in free time — flows into the portfolio,
and the same data powers a CV you can export to PDF on demand. Portfolio and CV become two views
of one living dataset.

**Why:** The core project vision. A CV that's never stale and a portfolio that's never manually
re-synced.

**Rough sketch:**
- Treat portfolio content as the canonical "work record"; the CV is a rendered **view** of it.
- Capture sources feeding the record: GitHub sync (✅ built), manual admin entry (✅ built),
  and future integrations (e.g. work trackers, Linear/Jira, commits across orgs).
- A CV composition layer that selects which records to include and renders a clean, ATS-friendly
  PDF on demand.

**Open questions to brainstorm:**
- PDF generation approach: React-PDF (`@react-pdf/renderer`), headless-browser render
  (Puppeteer/Playwright), or an HTML→PDF service. ATS-friendliness favors real text, simple layout.
- Which records feed the CV vs. portfolio-only (and a per-record "show on CV" flag?).
- Tailoring: multiple CV variants per role/application; ordering and emphasis.
- Privacy: what's safe to include; employment items that shouldn't be public on the portfolio but
  *should* be on a privately-exported CV.
- Versioning: keep a history of generated CVs?

---

## 🧩 Deferred features (from the phased build)

- ⏸️ **Scheduled GitHub refresh (cron):** auto re-run `github.sync` on a schedule. Host-specific —
  Vercel Cron hitting a protected route, or a custom server. Blocked on the hosting decision below.
- ⏸️ **Profile editor (admin) + avatar upload:** no Profile editor exists yet (bio, location,
  skills, github username/token, resume URL are only seeded). Add an admin Profile form; include an
  avatar image upload (the UploadThing wiring already exists — add an `avatar` endpoint/field).
- ⏸️ **Project link/click analytics:** we have blog-post view counts; add click tracking on project
  cards' live/GitHub links for a "most engaged" view in admin.
- ⏸️ **Guestbook / project reactions:** admin-moderated engagement. Deferred because it introduces
  public writes (spam/abuse surface) that need rate-limiting + moderation.
- ⏸️ **Dynamic OG image generation:** per-post/project share images via `@vercel/og`. Host-specific;
  current metadata uses text/OpenGraph tags without generated images.
- ⏸️ **Sample seed blog post:** so `/blog` isn't empty on first load.
- ⏸️ **Global title-template metadata:** move a `title.template` (`"%s | <name>"`) into the root
  layout so child pages get a consistent suffixed title.

---

## 🏗️ Infra & tech debt

- 📋 **Move DB migrations out of the build step:** `build` currently runs `prisma migrate deploy &&
  next build`. Works (with `directUrl` for Neon), but a dedicated release/CI step is more robust and
  avoids build-time DB coupling and advisory-lock contention on concurrent builds.
- 📋 **npm audit:** ~35 vulnerabilities reported after recent dep additions — review and remediate.
- 📋 **`.env.example` completeness:** still missing some required vars from `src/env.js`
  (`GITHUB_*`, `LINKEDIN_*`, `NEXT_PUBLIC_KEY`/`NEXT_PUBLIC_VALUE`). Document them so a fresh clone
  passes env validation.
- 💡 **Hosting decision (Vercel vs Railway):** affects the cron approach and some build/runtime
  choices. Currently deploying on Vercel with Neon (pooled runtime URL + direct migration URL).
