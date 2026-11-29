<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

# Project Engineering Guidelines & Agent Instructions

This project inherits all project-agnostic engineering standards, security rules, offline-first patterns and optimisation loops from the shared `.all` repository. Do not copy master content into this project; link to it.

### Master Directives (Inherited from `.all`):
- **Master Engineering Guidelines**: Follow [AGENTS.md](file:///d:/Documents/dev/.all/AGENTS.md) for universal baseline architecture, API security, IDOR prevention, GDPR compliance, offline-first data patterns, and workflow standards.
- **Rules & Constraints**: Follow [RULES.md](file:///d:/Documents/dev/.all/RULES.md) for global execution rules, operational directives, terminal constraints, and MCP abbreviations.
- **Optimisation Loops**: Follow [LOOPS.md](file:///d:/Documents/dev/.all/LOOPS.md) for autonomous speed, latency, and quality iteration cycles.
- **Skills Catalogue**: Consult [SKILLS.md](file:///d:/Documents/dev/.all/SKILLS.md) for architectural, security, and data playbooks.
- **Model Taxonomy & Redirection**: Follow [MODELS.md](file:///d:/Documents/dev/.all/MODELS.md) for model routing and task tier assignments.
- **Reusable Prompts & Playbooks**: Audit prompts and specifications are located in [.prompts](file:///d:/Documents/dev/.all/.prompts).
- **Shared Utility Scripts**: Helper scripts and automation tools are in [.scripts](file:///d:/Documents/dev/.all/.scripts).

---

### Dedicated Modular Technology Extensions
Activate only the modules this specific project uses by uncommenting the relevant reference:
- **Convex Backend**: Follow [CONVEX.md](file:///d:/Documents/dev/.all/CONVEX.md) for schema rules, server actions, and identity derivation.
<!-- - **Netlify Hosting**: Follow [NETLIFY.md](file:///d:/Documents/dev/.all/NETLIFY.md) for deployment headers, redirects, and edge functions. -->
<!-- - **SQLite Database**: Follow [SQLITE.md](file:///d:/Documents/dev/.all/SQLITE.md) for schema rules, WAL concurrency, and parameterised queries. -->
<!-- - **Cloudflare Workers**: Follow [CLOUDFLARE.md](file:///d:/Documents/dev/.all/CLOUDFLARE.md) for Workers, Pages, D1/KV/R2 bindings, and edge security. -->
<!-- - **IOTA Ledger**: Follow [IOTA.md](file:///d:/Documents/dev/.all/IOTA.md) for Rebased SDK patterns, PTB hash notarisation, and offline queueing. -->

---

### Project-Specific Details
Record only what is specific to this project (everything else is inherited above):
- **Stack**: Next.js 15+ (App Router), Convex Backend, Tailwind CSS, TypeScript
- **Codebase Location**: `src/` (or root directories such as `components/`, `views/`, `contexts/`, `services/`, `lib/`, `app/`)
- **Test Location**: `tests/`, `e2e/`, or `src/__tests__/`
