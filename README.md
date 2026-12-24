# Bistro OS — Self-Ordering Kiosk, Real-Time KDS & Recipe Manual

A full-stack fast-casual Colombian street-food platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **PostgreSQL** (embedded WASM via `@electric-sql/pglite` locally, or standard `pg` pool via `DATABASE_URL`). All prices are in **CAD**.

## Core Modules

- **Home Hub (`/`)**: Navigation hub with live SSE connection status across all stations.
- **Self-Ordering Kiosk (`/kiosk`)**: Touch-first menu catalog (`68` dishes), per-unit combo bundling (`Combo Criollo` with side/drink swaps and replication), ingredient exclusions & paid extras, mandatory customer name, and idempotent order submission (`UUID v4` `idempotency_key`).
- **Kitchen Display System (`/kitchen`)**: Real-time Kanban board (`PENDING` → `IN_PREP` → `READY` → `SERVED`) fed by Server-Sent Events (`/api/realtime`), synthesized Web Audio API chimes, explicit combo parent-child grouping, modifier/notes badges (`✕` exclusions, `+` extras), and an isolated memoized `<TicketTimer />` (`<5m` green, `5–10m` amber, `>=10m` red).
- **Visual Recipe Manual (`/recipes` & `/recipes/[id]`)**: Step-by-step beginner-friendly prep guides for all **68 dishes** with dynamic category counts tied to active search/difficulty filters, URL-persisted filter state across navigation (`?category=&difficulty=&q=`), scalable ingredient checklists (`1x` / `2x` / `4x`), phase-grouped cooking timelines with built-in Web Audio timers, visual doneness cues, and layer-by-layer plating blueprints.
- **House Bases Library (`/recipes/bases`)**: Dedicated searchable section for the **30 reusable bases** (`24` sauces/dressings, `4` marinades/adobos, `2` artisan pizza doughs), featuring support photography, links to every dish using each base, and interactive hover/focus/tap quick-recipe popovers (`interestfor` + `popover="hint"` + progressive CSS Anchor Positioning with conditional polyfills).

## Catalog & Visual Assets

| Category (`id`) | Dishes | Notes |
| --- | :---: | --- |
| `burgers` — Hamburguesas Criollas | 16 | Combo-eligible |
| `dogs` — Perros Calientes Salvajes | 15 | Combo-eligible |
| `salchipapas` — Salchipapas Monumentales | 16 | Combo-eligible; thin-cut meat/chicken strips incl. *Bogotana Especial* |
| `pizzas` — Pizzas Carnívoras | 10 | Strictly carnivore (0 onion, 0 pineapple, 0 veggie toppings) with artisan doughs & *Salsa Rosada* |
| `sides` — Acompañamientos & Entradas | 4 | Combo sides |
| `drinks` — Bebidas Artesanales | 5 | Combo drinks |
| `desserts` — Postres Rápidos | 2 | Fast desserts |
| **Total** | **68** | **68 photos** in `public/images/products/` + **30 base photos** in `public/images/bases/` |

## API Endpoints

- `GET /api/menu` — Active categories and available products from PostgreSQL/PGlite.
- `GET /api/orders` & `POST /api/orders` — Active KDS tickets and atomic idempotent order creation (server-authoritative pricing for extras, `combo_discount`, `modifiers JSONB`, `notes TEXT`, and explicit `combo_parent_id`).
- `PATCH /api/orders/[id]/status` — Validated order status transitions with SSE broadcast.
- `GET /api/realtime` — Server-Sent Events stream (`ORDER_CREATED`, `ORDER_STATUS_CHANGED`, `CATALOG_UPDATED`).
- `GET /api/recipes` & `GET /api/recipes/[id]` — Filtered recipe catalog and individual dish guides.

## Quick Start

```bash
npm install
npm run dev
```

> **PGlite auto-sync:** On first boot (and whenever `CURRENT_SCHEMA_VERSION` advances in `lib/db/index.ts`, currently `5`), the server automatically initializes `lib/db/schema.sql`, applies idempotent `ALTER TABLE` migrations, and syncs `lib/db/seed.sql` using `ON CONFLICT DO UPDATE`. Do **not** run `npm run db:seed` while `npm run dev` is running, because both processes contend for the local lock under `data/pglite_db/`.

### Useful Scripts

```bash
npm run dev      # Start Next.js dev server on http://localhost:3000
npm run build    # Production build
npm test         # Run Node test suite (tests/recipes.test.ts)
npm run db:seed  # Manual standalone seed (run only while dev server is stopped)
```

---

## Agent Architecture (`.agents/`)

This workspace includes specialized AI agent roles, automated audit rules, and a multi-agent orchestration log under `.agents/`.

### How the Agents Work Together

```mermaid
flowchart LR
    U["User Request"] --> D["db-architect"]
    D -- "PostgreSQL / PGlite DDL + types/domain.ts" --> T["tablet-ui"]
    T -- "/kiosk UI + UUID idempotency_key + POST /api/orders" --> K["kds-engineer"]
    K -- "/kitchen SSE Kanban + TicketTimer + Web Audio" --> R["reliability-tester"]
    R -- "Double-submit & Wi-Fi Drop Verification" --> A["auditor_arquitectura"]
    A -- "Modularity & Kiosk -> DB -> Kitchen Coherence Audit" --> U
```

### 1. Core Domain Roles (`.agents/roles/`)

- **`db-architect`** ([`db-architect.md`](.agents/roles/db-architect.md))  
  **Scope:** Data layer, SQL schemas, and TypeScript contracts.  
  **Technical Responsibilities:** Designs relational PostgreSQL/PGlite schemas, enforces `idempotency_key` (`UUID UNIQUE`) constraints to prevent duplicate orders during unstable Wi-Fi retries, manages `order_items` (`modifiers JSONB`, `notes TEXT`, `combo_parent_id`), `orders.combo_discount`, order lifecycle states (`PENDING`, `IN_PREP`, `READY`, `SERVED`, `CANCELLED`), and keeps `types/domain.ts` synchronized with database tables.

- **`tablet-ui`** ([`tablet-ui.md`](.agents/roles/tablet-ui.md))  
  **Scope:** Customer-facing ordering interfaces (`/kiosk`).  
  **Technical Responsibilities:** Builds touch-ergonomic UIs (minimum `48px x 48px` hit targets), modular cart state (`lib/kiosk/cart.ts`, `useKioskCart.ts`), per-unit combo slot configuration, native HTML5 `<dialog>` / Popover API overlays, and client-generated UUID v4 idempotency tokens prior to `POST /api/orders` dispatch.

- **`kds-engineer`** ([`kds-engineer.md`](.agents/roles/kds-engineer.md))  
  **Scope:** Real-time Kitchen Display System (`/kitchen`).  
  **Technical Responsibilities:** Implements low-latency order boards over SSE (`/api/realtime`), renders combo parent-child trees and modifier/notes badges, synthesizes dual-tone notification chimes via the **Web Audio API** (zero external audio files), and isolates 1-second ticking inside memoized `<TicketTimer />` badges (`<5m` green, `5–10m` amber, `>=10m` red).

- **`reliability-tester`** ([`reliability-tester.md`](.agents/roles/reliability-tester.md))  
  **Scope:** Concurrency, data integrity, and network resilience.  
  **Technical Responsibilities:** Validates system behavior under hostile restaurant conditions—burst double-submit tests (5 rapid clicks confirming only 1 order is persisted), modifier/pricing consistency, and client state recovery across mid-order network drops.

### 2. Automated Rules (`.agents/rules/`)

- **`auditor_arquitectura`** ([`auditor_arquitectura.md`](.agents/rules/auditor_arquitectura.md))  
  **Scope:** Structural code reviews and architectural coherence.  
  **Technical Responsibilities:** Invoked after structural refactors or on demand to audit component modularity, Next.js App Router boundaries (Server vs. Client components, pure domain hooks), end-to-end state coherence (`kiosk -> DB -> KDS`), atomic database mutations, and touch UX performance. Explicitly excludes security/auth and test-suite audits during rapid prototyping.

- **`sync_readme`** ([`sync_readme.md`](.agents/rules/sync_readme.md))  
  **Scope:** Keeping `README.md` aligned with significant codebase changes.  
  **Technical Responsibilities:** Automatically updates only the affected sections of `README.md` (in English) whenever routes, APIs, DB schema/version, catalog/base counts, key business rules, scripts, or `.agents/` rules change—skipping minor CSS, copy, or internal refactors.

### 3. Multi-Agent Teamwork Workspace (`.agents/teamwork/`)

Historical execution workspace from the initial `/teamwork` multi-agent build, containing scoped briefings, dispatches, and handoffs for:
- **Control & Monitoring:** `orchestrator` (milestone gating), `sentinel` (stall/health monitoring), `interviewer` (requirements capture).
- **Discovery & Research:** `survey_explorer_infra`, `survey_miner_db`, `survey_miner_ui`, `m1_explorer_1..3`, `audit_remediation_explorer`.
- **Implementation & Verification:** `m1_worker_1`, `frontend_ui_worker`, `e2e_test_writer`, `m1_reviewer_1..2`, `m1_challenger_1..2`, `m1_auditor_1`, and `victory_auditor` (independent end-to-end verification against the live Next.js server).
