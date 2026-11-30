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
