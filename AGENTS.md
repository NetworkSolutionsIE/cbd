# Project Engineering Guidelines & Agent Instructions

This project inherits all project-agnostic engineering standards, security rules, offline-first patterns, and optimisation loops from the shared `.all` repository. Do not copy master content into this project; link to it.

### Master Directives (Inherited from `.all`):
- **Master Engineering Guidelines**: Follow [AGENTS.md](file:///e:/Dev/.all/AGENTS.md) for universal baseline architecture, API security, IDOR prevention, GDPR compliance, offline-first data patterns, and workflow standards.
- **Rules & Constraints**: Follow [RULES.md](file:///e:/Dev/.all/RULES.md) for global execution rules, operational directives, terminal constraints, and MCP abbreviations.
- **Optimisation Loops**: Follow [LOOPS.md](file:///e:/Dev/.all/LOOPS.md) for autonomous speed, latency, and quality iteration cycles.
- **Skills Catalogue**: Consult [SKILLS.md](file:///e:/Dev/.all/SKILLS.md) for architectural, security, and data playbooks.
- **Model Taxonomy & Redirection**: Follow [MODELS.md](file:///e:/Dev/.all/MODELS.md) for model routing and task tier assignments.
- **Reusable Prompts & Playbooks**: Audit prompts and specifications are located in [.prompts](file:///e:/Dev/.all/.prompts).
- **Shared Utility Scripts**: Helper scripts and automation tools are in [.scripts](file:///e:/Dev/.all/.scripts).

---

### Dedicated Modular Technology Extensions
Activate only the modules this specific project uses:
- **Convex Backend**: Follow [CONVEX.md](file:///e:/Dev/.all/CONVEX.md) for schema rules, server actions, and identity derivation.
<!-- - **Netlify Hosting**: Follow [NETLIFY.md](file:///e:/Dev/.all/NETLIFY.md) for deployment headers, redirects, and edge functions. -->
<!-- - **Cloudflare Workers**: Follow [CLOUDFLARE.md](file:///e:/Dev/.all/CLOUDFLARE.md) for Workers, Pages, D1/KV/R2 bindings, and edge security. -->
<!-- - **SQLite Database**: Follow [SQLITE.md](file:///e:/Dev/.all/SQLITE.md) for schema rules, WAL concurrency, and parameterised queries. -->
<!-- - **IOTA Ledger**: Follow [IOTA.md](file:///e:/Dev/.all/IOTA.md) for Rebased SDK patterns, PTB hash notarisation, and offline queueing. -->

---

### Project-Specific Details
Record only what is specific to this project (everything else is inherited above):
- **Stack**: Next.js (App Router), Convex Backend, Tailwind CSS, TypeScript
- **Codebase Location**: `src/` (frontend) and `convex/` (backend)
- **Key Environment Requirements**: Document required variables in `.env.example`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
