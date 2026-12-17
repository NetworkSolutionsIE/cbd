## Install ##
Installation of Project and Workspace

## Add Generics ##
Add the .all folder and Save the workspace

## Update the Existing Project ##
npm update
npx update
npx convex update
npm run build
npm run dev

## Build Out the Project Scaffolding ##
If not already installed, please install the offical Microsoft Clarity, Google Analytics, and Convex MCP servers into this IDE and then enabled them.

## Create and Update API Keys ##
<USER_HOME>\.gemini\config\mcp_config.json eg.
Convex
Clarity
GA4

# <<< Deploy Project Scaffolding from .all >>>
Please copy all project relivent files and directories from the shared `.all/project files/` folder into the root of this project and deploy the standard project-agnostic IDE command files (AGENTS.md, CLAUDE.md, GEMINI.md, RULES.md, SKILLS.md, LOOPS.md, MODELS.md, .cursor/rules/, and .gitignore) with pure-linkage scaffolding template/s. Preserve any existing project documentation in `docs/` and project source code in `src/`.

# <<< Convert Project-Internal Links to Relative Links >>>
/plan Please convert any project-internal hardcoded absolute paths to clean relative links, while preserving valid cross-project links to the centralised the `.all/` directory.

# <<< Add BizOp.ie Branding >>>
/plan Please intergrate the icon at: '.all/public/artwork/bizop_icon.jpeg' and text "BizOp.ie - Our Digital Transformation Agent." in the bottom metadata sub-bar of the footer while maintaining editorial balance without intruding on near by text or logos/badges and hyperlink this icon and text to https://bizop.ie

# <<< *Polish for Production >>>
/plan Please conduct a comprehensive, in-depth review of the entire codebase to analyse opportunities for improving UI, UX, performance, accessibility, security, cybersecurity, and compliance alignment (including GDPR, EU AI Act, DORA, terms of use, copyright, data privacy, and data protection) with the objective of being production ready. Summarise your findings in an implementation plan and ask for confirmation before proceeding. Please store this polish_plan.md file in docs/implementation_plans/ for later review and implementation.

--- Paused ---

# <<< *Optimise and Refactor for Production >>>
/plan Please conduct a comprehensive codebase review and analyse opportunities to optimise and refactor for production. Implement your recommended improvements, adhering to clean architecture, zero lint errors, and 60 FPS / sub-50ms render performance. Please ask questions if you require clarification or additional information. Please store optimisation_refactoring_plan.md file in docs/implementation_plans/ for later review and implementation.

# <<< Update .gitignore >>>
Please review this project's `.gitignore` file and ensure it is up to date, strictly excluding all environment files (`.env*`, `.dev.vars`), internal documentation (`docs/`, `docs/SECRETS.md`), shared workspace files (`.all/`), IDE/agent state (`.agents/`, `.claude/`, `.gemini/`, `.cursor/`), certificates, local databases, and temporary build caches.

# <<< Audit Repository Hygiene & Git Push Exclusion >>>
/plan Please audit the gitbub repository to ensure no sensitive files, local credentials, internal documentation (`docs/`), or shared workspace files (`.all/`) can be committed or pushed to GitHub. Verify that `.gitignore` strictly enforces these exclusions.

# <<< API Key & Secrets Check >>>
/plan Please audit the codebase to ensure no API keys, credentials, or secrets are hardcoded in deployable code. If any are found, move them to environment variables. Consolidate local development secrets in `docs/SECRETS.md`, which must never be committed to Git. If the application uses Convex or Netlify, configure server actions or the Netlify secrets-proxy to securely access backend secrets.

# <<< *Polish the Purpose >>>
/plan Please review and analyse the entire application and make it plain to the user, that the content is not financial advice, and should not be considered as financial advise or guidance, the content is provided for educational, self-development, and entertainment purposes only.

# <<< *PHP < 8.1 Flaw >>>
/plan if PHP used in any part of this application when deployed to production, please conduct a comprehensive security review to ensure security optimisation. Ask questions if clarification is required.

# <<< *Security Audit >>>
/plan Please conduct a comprehensive in-depth security audit of [https://domain.com] which is based on this application when deployed to production including any backend data and systems eg. convex, teams dashboard, etc. Then create a implementation plan to implement the recommendations and suggestions.

# <<< *SEO, GEO & Analytics Comprehensive Optimisation >>>
/plan execute '.all/.prompts/seo_geo_analytics.md'

npm run build --dist to create files to ftp to hosting server

