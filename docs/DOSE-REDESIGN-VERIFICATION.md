# Dose redesign verification (Lia POS frontend)

This report covers the Hallmark Dose redesign of the Lia POS frontend. It replaces the Boutique Lia look. Every PASS below cites a command log, an artifact path or a reviewed handoff. A check that was not run is listed as unrun. It is not counted as a pass.

- **Acceptance status:** task 18 (independent acceptance) is **ACCEPTED BY REVIEWER**, after one bounded correction batch (COR-3) and a confirmation run (`docs/hallmark-plan/runs/18.md`, "Reviewer decision"; `docs/hallmark-plan/runs/LEDGER.md`).
- **This document** was written in task 19. It is READY FOR REVIEW until the orchestrator accepts it.
- **Source of truth:** task handoffs in `docs/hallmark-plan/runs/` and the artifacts under `.hallmark/`. This report runs no new checks; it cites the existing evidence.

## 1. Verdict in brief

| Area | Result | Evidence |
| --- | --- | --- |
| Functional regressions | **None found.** Full e2e is 46 passed / 3 failed. All 3 failures are baseline seed-data failures. | `.hallmark/acceptance/logs/e2e-full-run1.log`, `.hallmark/cor3/logs/e2e-full-run1.log` |
| Dose visual/state coverage | `dose-visual.spec.ts` 21/21 | `.hallmark/acceptance/confirm/logs/dose-visual-run1.log` |
| Static gates | sloplint 0 FAIL, 0 unwaived REFLEX, 5 WARN, 36 WAIVED. **Render tier not run.** | `.hallmark/acceptance/confirm/logs/sloplint-static.log`, `.hallmark/acceptance/logs/sloplint-render.log` |
| Control/test contract | 501/501 inventory pairs compared. The only differences are intended changes (the Menu at 390px) or run-specific ones (catalogue page-2 order). | `.hallmark/acceptance/contract-diff.md` |
| Still open | Owner decisions D1–D5, optional O3, O6 (`::selection`/scrollbar half) and O7, baseline defects, unrun scenarios, external limitations | §13–§16 |

## 2. Tested revision and environment

- **Revision:** baseline commit `9223cb5` (`9223cb56dd87ee39ae6bcbe3f1d7a91ad7292a7a`, "fix(migrations): apply menu seed through the embedded migrator"). The redesign was **not committed**. It is the uncommitted working tree on top of `9223cb5` (§18).
- **Toolchain** (recorded in `runs/00.md` §4; Node and Chrome confirmed again in `runs/18.md` §1):
  - Node v26.13.1, npm 11.20.0
  - Go go1.27.4 darwin/arm64 at `/usr/local/go`, run with `GOROOT=/usr/local/go` per command
  - Google Chrome 158.0.8127.37 through `@playwright/test` 1.65.0
  - Next.js 16.4.5; the e2e runner `scripts/e2e.mjs` serves the dev server
  - Docker client 29.9.2 / server 29.5.2 under Colima, Compose 5.6.1
- **Data and providers:**
  - Every browser run used the runner's disposable PostgreSQL database (`lia_frontend_e2e_*`), created and dropped per run. The drops are logged in each run's log.
  - The `pos` database was only read: `schema_migrations` in task 00 and a `pg_database` listing.
  - Payments went to the runner's deterministic mock gateway; QRIS confirmation used the signed mock webhook.
  - `NOTIFICATION_PROVIDER=disabled`.
  - No real QRIS, payment or WhatsApp provider was contacted.
- **Known environment flake:** right after the dev server starts, the login page sometimes fails to hydrate (repeating `Compiled in 1ms` + `GET /login`). It is documented in `runs/00.md` §5 and `runs/18.md` §1. Flake-only runs were rerun and not counted: INT run 1, COR run 1, COR-2 dose-visual run 1. The counted runs below had no flake.

## 3. Process

1. **Sequential foundation (tasks 00–05).**
   - Task 00 recorded the baseline: checks, 501 captures and the control contract.
   - Task 01 built tokens, base rules and local fonts. Task 02 built the shared primitives. Task 03 built the header, login and fallback pages.
   - Task 04 built the Kasir catalogue and order. Task 05 built payment and recovery.
   - Each task was reviewed and accepted before the next started.
   - Routing: tasks 00, 01, 02 and 05 ran on `anthropic/claude-sonnet-5-5` (route C), tasks 03 and 04 on `compass/kimi-k3` (route K).
   - Model override: from task 06 on, the user switched every worker to `anthropic/claude-opus-5-5`. Task 05 was already running and stayed on Sonnet. The planned GLM/DeepSeek routes were resolved but never used.
2. **User-approved parallel phase (tasks 06–16)** ("Parallel execution amendment" in `runs/LEDGER.md`).
   - Tasks 06 and 08 were the only `globals.css` writers, one at a time.
   - Tasks 07 and 09–16 ran in a parallel lane. Each wrote root-scoped rules to a temporary `frontend/src/styles/dose-<screen>.css`, imported from its own screen component.
   - The parallel lane ran typecheck, lint and unit tests only.
3. **Integration (INT).**
   - Merged the ten temporary stylesheets into `globals.css` in task order. Each section is byte-identical to its source (10/10 compared).
   - Removed the ten imports and deleted the ten temporary files.
   - A cascade audit found no change of winning declaration.
   - The full checks and e2e matched the baseline (25/3).
   - Captured `.hallmark/after-integration/` and found 9 visual defects (`runs/INT.md`).
4. **Correction batches.**
   - **COR:** 11 owner-scoped visual fixes, including badge word-splitting, register widths at 1024, display-figure spacing, the pager at 390, the header gutter, the disabled primary and warning backgrounds. Recaptured to `.hallmark/after-corrections/` (`runs/COR.md`).
   - **Task 17:** visual tests. `dose-visual.spec.ts` was 19/21 and found app defect D1 (sr-only labels escaping `.table-wrap`).
   - **COR-2:** one declaration, `.table-wrap { position: relative }`. Afterwards dose-visual was 21/21 and full e2e 46/3 (`runs/COR2.md`).
   - **Task 18:** first pass BLOCKED on M1 (disabled state by opacity alone) and M2 (unwaived REFLEX findings).
   - **COR-3:** fixed M1 and M2 plus optional O1, O2, O4, O5 and the receipt-edge half of O6 (`runs/COR3.md`).
   - **Task 18 confirmation:** checked COR-3 independently and was accepted.

Every task handoff (`runs/00.md`–`runs/18.md`, `INT.md`, `COR.md`, `COR2.md`, `COR3.md`) ends with an "ACCEPTED BY REVIEWER" decision from the orchestrator.

## 4. Routes, roles and business-line variants

- **Routes captured:** 13: `/login`, `/kasir`, `/struk`, `/struk/[id]`, `/antrean`, `/katalog`, `/stok`, `/laporan`, `/pelanggan`, `/notifikasi`, `/rekonsiliasi`, `/pengguna`, `/sistem`. Also captured: the 404 page, the protected-route redirect and an unknown receipt id.
- **Variants:** 7: `anon`, `owner-kedai`, `owner-salon`, `admin-kedai`, `admin-salon`, `cashier-kedai`, `cashier-salon`.
  - The runner's own admin and cashier fixtures are kedai-only. The salon admin/cashier variants use extra disposable two-line accounts, switched to Lia Salon in the header (`.hallmark/baseline/README.md`).
- **Role and line navigation** was observed link by link (`.hallmark/acceptance/observe/evidence/10-roles.json`, `runs/18.md` §7):
  - **Owner, kedai:** Kasir, Struk, Laporan, Stok, Katalog, Pelanggan, Notifikasi, Rekonsiliasi, Pengguna, Sistem.
  - **Owner, salon:** the same, with Antrean in place of Stok.
  - **Admin (two lines):** no Pengguna or Sistem. On salon: Antrean and no Stok.
  - **Cashier, kedai:** Kasir, Struk, Laporan, Stok, Pelanggan.
  - **Cashier, salon:** Kasir, Antrean, Struk, Laporan, Pelanggan.
  - **Permission notices:** cashiers see dashed permission notices on `/pengguna` and `/katalog` (dose-visual #21).
  - **Salon specifics:** salon Laporan has no stock report; salon Katalog has no Kategori tab.

## 5. Viewport × state matrix

**Capture method.** The baseline capture tooling was re-run against the final tree (`runs/18.md` §4–§5): 12 passed, 225 manifest entries (218 captured, 7 uncaptured, the same 7 as the baseline), 501 PNGs.

- PNG root: `.hallmark/acceptance/capture/screens/<variant>/<screen>__<state>__<width>.png`
- Inventory and ARIA snapshots: `.hallmark/acceptance/capture/inventory/` and `aria/`
- Page overflow: all 501 inventories have `scrollWidth ≤ clientWidth`.

**Matrix.** Each cell is the number of captured states. Widths are 1024 and 1440 unless the cell lists others.

| Screen | anon | owner-kedai | owner-salon | admin-kedai | admin-salon | cashier-kedai | cashier-salon |
|---|---|---|---|---|---|---|---|
| login | 3 | — | — | — | — | — | — |
| not-found (404) | 1 | — | — | — | — | — | — |
| protected-redirect | 1 | — | — | — | — | — | — |
| kasir | — | 21 / 390,1024,1440 | 10 / 390,1024,1440 | 6 / 390,1024,1440 | 6 / 390,1024,1440 | 6 / 390,1024,1440 | 6 / 390,1024,1440 |
| struk | — | 3 | 2 | 2 | 2 | 2 | 2 |
| struk/[id] | — | 7 / 390,1024,1440 | 1 | 4 | 2 | 4 | 2 |
| antrean | — | 1 (kedai guard) | 7 | 1 | 3 | 1 | 3 |
| katalog | — | 8 | 4 | 6 | 4 | 1 (permission) | 1 |
| stok | — | 5 | 1 (salon notice) | 4 | 1 | 2 | 1 |
| laporan | — | 6 | 4 | 3 | 3 | 2 | 2 |
| pelanggan | — | 4 | 5 | 4 | 4 | 2 | 2 |
| notifikasi | — | 2 | 1 | 1 | 1 | 1 | 1 |
| rekonsiliasi | — | 2 | 1 | 1 | 1 | 1 | 1 |
| pengguna | — | 3 | 3 | 1 | 1 | 1 (permission) | 1 |
| sistem | — | 1 | 1 | 1 | 1 | 1 | 1 |

**Additional widths** (`.hallmark/acceptance/observe/screens/w-*.png`, `observe/evidence/05-widths.json`):

| Size | Kasir layout | Page overflow |
| --- | --- | --- |
| 360×780 | catalogue view (`data-phone-view=catalog`) + review bar, 56px action | none |
| 768×1024 | catalogue + review bar (portrait fallback) | none |
| 1024×768, touch (`pointer: coarse`) | two panes, 64px pay action inside the viewport | none |
| 1024×400 | two panes, document scroll (short-height fallback) | none |
| 960×640 | two panes | none |
| 1440×900 | two panes | none |
| 1920×1080 | workspace capped at 100rem (1600px) and centred | none |

**Uncaptured (7, identical to the baseline; `.hallmark/acceptance/capture/INDEX.md`, `.hallmark/baseline/INDEX.md`):**

- `anon` error boundary: needs an injected fault.
- `owner-kedai` and `admin-kedai` Katalog `default__dialog-ubah`: on the Kategori tab this is an inline rename, captured as `categories-inline-rename` (`runs/00.md` §6).
- `owner-kedai` failed-notification row with retry: `NOTIFICATION_PROVIDER=disabled`.
- `owner-kedai` session-expired redirect.
- Touch-device emulation in the capture: covered instead by `tablet.spec.ts`, dose-visual #16 and observation 05.
- 390px for non-kasir screens and 768px portrait: outside the capture width set. Partly covered by observation 05 and dose-visual #8 and #13.

## 6. Commands and results: baseline vs final

All commands were run from `frontend/`.

| Command | Baseline (task 00, `9223cb5`) | Final | Evidence |
| --- | --- | --- | --- |
| `npm run typecheck` | pass | pass (exit 0) | `.hallmark/baseline/logs/typecheck.log`; `.hallmark/acceptance/logs/typecheck.log`; after COR-3 `.hallmark/acceptance/confirm/logs/typecheck.log` and `.hallmark/final/typecheck.log` |
| `npm run lint` | 0 errors, 1 warning | 0 errors, 1 warning, the same one: `qris-panel.tsx:8:10 'redirect' is defined but never used` (pre-existing) | `.hallmark/baseline/logs/lint.log`; after COR-3 `.hallmark/acceptance/confirm/logs/lint.log` and `.hallmark/final/lint.log` |
| `npm test` | 142/142 | 142 tests, 142 pass, 0 fail, 0 skipped | `.hallmark/baseline/logs/unit.log`; `.hallmark/acceptance/logs/unit.log`; after COR-3 `.hallmark/final/unit.log` |
| `npm run build` | pass: 15 static pages + dynamic `/api/pos/[...path]`, `/api/session`, `/struk/[id]` | pass, same route list | `.hallmark/baseline/logs/build.log`; `.hallmark/acceptance/logs/build.log`; after COR-3 `.hallmark/final/build.log` |
| `GOROOT=/usr/local/go npm run test:e2e` | **25 passed / 3 failed** (28 tests, 1.6 min) | **46 passed / 3 failed** (49 tests, 2.0 min): the 28 existing tests at 25/3 plus 21/21 new dose-visual tests | `.hallmark/baseline/logs/e2e.log`; `.hallmark/acceptance/logs/e2e-full-run1.log` (after COR-2); `.hallmark/cor3/logs/e2e-full-run1.log` (after COR-3) |
| `… test:e2e -- e2e/dose-visual.spec.ts` | n/a (new spec) | 21 passed (24.8 s) after COR-3 | `.hallmark/acceptance/confirm/logs/dose-visual-run1.log` |

**Timing of the final runs.** COR-3 changed only CSS rules and stylesheet comments, with no TSX or test change (`.hallmark/cor3/logs/cor3.diff`; scope re-checked in `runs/18.md` C1). After COR-3, the orchestrator re-ran typecheck, lint, unit and build on the final tree:

| Check | Result | Log |
| --- | --- | --- |
| typecheck | exit 0 | `.hallmark/final/typecheck.log` |
| lint | 0 errors, 1 warning (the same `qris-panel.tsx` `redirect` warning) | `.hallmark/final/lint.log` |
| unit | 142 tests, 142 pass, 0 fail | `.hallmark/final/unit.log` |
| build | exit 0 | `.hallmark/final/build.log` |

The browser evidence after COR-3 is unchanged:

- the full e2e result is the COR-3 worker's run;
- dose-visual 21/21 and static sloplint come from the task-18 confirmation.

**The three e2e failures exist at the baseline and are unchanged.** All three come from test assumptions about seed data. A fresh disposable database receives the 43-product kedai menu from embedded migration 5, so the kedai catalogue has about 65 products (`Halaman 1 dari 4`, 20 tiles per page). The tests expect about 20 products and 2 pages.

1. `e2e/categories-ui.spec.ts:5` › Kasir categories combine with search and leave salon services unchanged: `expect(.catalog-item).toHaveCount(2)` at line 10 receives 20.
2. `e2e/categories-ui.spec.ts:116` › cashier uses category filters but cannot open category administration: `toHaveCount(18)` at line 125 receives 20.
   - This test was at `:100` (failing line 109) at the baseline. It moved 16 lines because of the task-17 migration above it; the assertion is the same.
3. `e2e/pos.spec.ts:220` › mobile/tablet/desktop reflow, touch targets, focus, dialog Escape and catalog retry: `getByText('Halaman 2 dari 2')` at line 249 is not visible.

Failure artifacts: `.hallmark/baseline/e2e-failures/` and `.hallmark/acceptance/e2e-failures/` (the `categories-ui-*` and `pos-mobile-tablet-desktop-*` folders).

**Consequences of these failures:**

- `pos.spec.ts:267` (the search-box outline) is never reached. Focus rings are covered by dose-visual #6 and observations 01, 02 and 08.
- The migrated colour block in `categories-ui.spec.ts` is also unreached (§9).

## 7. `dose-visual.spec.ts` coverage (21 tests, all read-only)

New file `frontend/e2e/dose-visual.spec.ts`, from task 17. It uses the runner's disposable DB. No test creates, edits or pays for anything; the payment dialogs are opened and closed without submitting. The task-17 and COR-2 handoffs list the per-test assertions (`runs/17.md` §3, `runs/COR2.md`).

| # | Test | Contract |
| --- | --- | --- |
| 1 | responsive Menu › at 360px the single main navigation opens from Menu, closes on Escape and survives a resize | One nav landmark, `aria-expanded`/`aria-controls`, Escape returns focus to the toggle, resize to 1024 |
| 2 | responsive Menu › from 40rem the toggle is not shown and every destination is visible | 768, 1024 and 1440 |
| 3 | Dose type roles use the bundled faces and nothing is fetched from Google Fonts | Schibsted 700 headings, Instrument Sans 400/500 body, DM Mono on the SKU cell, 0 Google Fonts requests |
| 4 | states › selected chip keeps ink on mint while hovered, with aria-pressed and a non-colour cue | Reachable copy of the migrated categories-ui contract |
| 5 | states › selected tab is marked by aria-selected and an underline only it carries | |
| 6 | states › keyboard focus shows a solid ring of at least 2px at once on chips, nav links and buttons | Instant `:focus-visible` |
| 7 | states › disabled primary is a neutral plate with a not-allowed cursor | |
| 8–10 | table containment › table screens keep the page inside 360px / 1024px / 1440px | Katalog Produk, Pengguna, Rekonsiliasi, Laporan; row actions inside `.table-wrap` at 1024 |
| 11 | table containment › 200% root text keeps kasir and a register inside the page | |
| 12–13 | kasir layouts › 360x780 / 768x1024 uses the catalogue/order toggle and review bar | |
| 14 | kasir layouts › 1440 and 1920 show two panes; at 1920 the workspace is capped at 100rem and centred | |
| 15 | kasir layouts › payment dialog footer stays reachable at 1024x400 | Never submitted |
| 16 | kasir layouts › touch tablet 1024x768 › two panes, reachable pay action and payment footer | Never submitted |
| 17 | kasir layouts › reduced motion › buttons and chips drop their transitions | Includes a non-vacuous control check |
| 18 | target sizes: 56px controls, 64px checkout action | |
| 19 | loading, empty, error and forbidden displays › kasir catalogue announces loading, then a solid-bounded alert with retry | |
| 20 | … › struk register shows its empty, forbidden and error states with their own wording | |
| 21 | … › cashier › owner-only and manager-only screens show a dashed permission notice, not an alert | |

**Run history:**

| Point | Result | Evidence |
| --- | --- | --- |
| Task 17 | 19/21. Tests 8 and 11 failed on D1: sr-only row-action labels escaped `.table-wrap` and widened the page. | `runs/17.md` |
| COR-2 | Fixed at the source; 21/21 | `runs/COR2.md` |
| Task 18 full run | 21/21 | `.hallmark/acceptance/logs/e2e-full-run1.log` |
| COR-3 | 21/21 | `.hallmark/cor3/logs/dose-visual.log` |
| Confirmation | 21/21 | `.hallmark/acceptance/confirm/logs/dose-visual-run1.log` |

## 8. Click-throughs and flows

**Existing e2e tests** (all passing in `.hallmark/acceptance/logs/e2e-full-run1.log` unless noted):

| Flow | Evidence |
| --- | --- |
| Cash sale: quantity, customer, change, persisted receipt, print | `pos.spec.ts:18`; `tablet.spec.ts:84` (touch keypad, real sale) |
| Insufficient cash disables submit | `pos.spec.ts:18`; observation 02 (`aria-invalid`, field error) |
| Rejected checkout (409 stock conflict) | `pos.spec.ts:315`; capture `kasir__stock-conflict-*` |
| Uncertain checkout (lost response / 504) | `pos.spec.ts:104`, `:140`, `:281`; capture `kasir__payment-result-unknown-*` |
| Same-key retry: identical `x-idempotency-key`, exactly one sale | `pos.spec.ts:140` |
| Acknowledgement-gated abandonment | `pos.spec.ts:104`, `:315` |
| QRIS pending → confirmed (signed mock webhook), stale status check | `pos.spec.ts:183` |
| Void with reason | `management.spec.ts:130`; capture `struk-id__void-dialog`, `struk-id__voided-receipt` |
| Queue add → Menunggu → Mulai → Selesai → Tautkan | `management.spec.ts:97` |
| Category rename / assign / refuse / archive / restore | `categories-ui.spec.ts:54` |
| Product create, stock receive | `management.spec.ts:56` (label lookups inside the new fieldsets pass) |
| Cashier read-only stock, role navigation | `management.spec.ts:162`, `:25` |
| CSV export (owner) | `management.spec.ts:130` |

**Task-18 observations** (`.hallmark/acceptance/observe/observe.spec.ts`; passing runs `observe-run3.log`, `observe-run7.log`, `observe-run8-sloplint.log` in `.hallmark/acceptance/logs/`; evidence in `observe/evidence/`, screenshots in `observe/screens/`):

- **01 Menu at 360:** keyboard open, Tab order, Escape from a link and from the toggle, navigation closes the menu, state survives a resize (`01-menu.json`).
- **02 Payment dialog:** initial focus inside, Tab and Shift+Tab stay trapped, insufficient cash shows an error, "Uang pas" by keyboard, Escape returns focus to "Lanjut ke pembayaran", the 360 bottom sheet keeps its footer in view (`02-payment-focus.json`).
- **03 Queue picker hand-off:** the add dialog unmounts while the picker is open, focus stays trapped in the picker, Escape restores the add dialog with its service kept, and a customer is picked. **03b:** the kedai guard notice (`03-queue-picker.json`).
- **04 200% root text:** no page overflow in 12 checks; visual findings in §14 and O3 (`04-zoom200.json`).
- **06 Print media on a paid receipt:** header and `.no-print` hidden, receipt black on white, every persisted field present (`06-print.json`). This is Chrome print emulation, not printer output.
- **07 Rendered contrast:** every enabled text pair ≥ 4.5:1 (lowest 5.33, the primary label). Non-text boundaries ≥ 3:1. The disabled primary measures 3.08 and is exempt (`07-contrast.json`).
- **08 Focused last-column action at 360:** Pengguna clipped ~6px in the first pass. Closed by COR-3 O1: scroll position 597 of 597 (`.hallmark/acceptance/confirm/evidence/02-o1.json`).
- **09 Flows:**
  - product edit, archive and restore;
  - service create, edit, archive and restore;
  - owner adjustment from 10 to 8, with a ledger row.

  API state was checked afterwards (`09-flows.json`).
- **10 Roles and CSV:** admin downloads the CSV; cashiers see no CSV button and no "Per item" tab (`10-roles.json`).
- **Admin receive-only stock:** capture `admin-kedai/stok__default`, identical to the baseline.

## 9. Approved visual-test migration (`categories-ui.spec.ts`)

**Approval.** The user approved the migration separately and narrowly (`runs/LEDGER.md` "Approvals"). The diff is one hunk at lines 9–31 of the first test (`runs/17.md` §2).

**What changed.** The old expectations asserted the Boutique selected-hover chip colours: `rgb(255, 255, 255)` text on `rgb(113, 48, 64)`. They are replaced by:

- `aria-pressed="true"` on the selected chip;
- a polled check that the chip's computed text and background colours equal the browser-resolved `--color-ink` and `--color-accent-soft`. Both sides are read through the same 1×1 sRGB canvas, so the different oklch and rgb serialisations cannot cause a false mismatch;
- measured WCAG contrast ≥ 4.5:1 between those two colours.

**What did not change.** No other line in the file. Every filter, count, search, salon, overflow and error assertion is byte-identical. No test is skipped, and the file has no `.only` or `fixme` (`runs/18.md` §2).

**Reachability.** The migrated block is **still unreached** in this file. The test fails earlier, at the baseline count assertion on line 10 (expected 2, received 20).

**Where the same contract is exercised:**

- in `dose-visual.spec.ts` #4, which passes;
- in a one-off copy of the block without line 10, run once in task 17 through the runner: 1 passed (`runs/17.md` §2).

## 10. Before/after artifacts

Every capture folder has the same layout: `screens/`, `inventory/`, `aria/`, `manifest.json`, `logs/`.

| Stage | Path | Content |
| --- | --- | --- |
| Before (baseline, `9223cb5`) | `.hallmark/baseline/` | 501 PNGs, `INDEX.md`, `contracts/*.md`, `e2e-failures/` and the capture tooling (`capture.config.ts`, `capture.spec.ts`, `render-inventory.mjs`); see its `README.md` |
| After integration | `.hallmark/after-integration/` | 501 PNGs; `logs/cascade-check.js` and `.out` |
| After COR | `.hallmark/after-corrections/` | 501 PNGs; `logs/cor.diff` |
| Task 18 acceptance | `.hallmark/acceptance/` | `capture/` (501 PNGs, `INDEX.md`, `contracts/`), `contract-diff.md` and `.json`, `observe/`, `e2e-failures/`, `logs/` |
| COR-3 | `.hallmark/cor3/` | `screens/`, `evidence/`, `logs/cor3.diff`, sloplint before and after |
| Task 18 confirmation | `.hallmark/acceptance/confirm/` | `logs/`, `evidence/`, `screens/` |

**Suggested before/after pairs** (same relative path under `.hallmark/baseline/screens/` and `.hallmark/acceptance/capture/screens/`):

- `owner-kedai/kasir__order-with-items__1440.png`
- `owner-kedai/struk-id__paid-receipt__1440.png`
- `owner-kedai/struk__populated-list__1440.png`
- `owner-kedai/katalog__tab-produk__1024.png`
- `owner-salon/antrean__in-service-entry__1440.png`
- `owner-kedai/sistem__default__1440.png`

## 11. Gates

**sloplint (static).**

- Command: `--scope app` over `globals.css`, `tokens.css`, `base.css` and `queue.css`.
- Before COR-3: 2 FAIL, 38 REFLEX, 6 WARN (`.hallmark/acceptance/logs/sloplint-static.log`).
- After COR-3: **0 FAIL, 0 REFLEX, 5 WARN, 36 WAIVED** (`.hallmark/acceptance/confirm/logs/sloplint-static.log`).
- **Render tier: not run.** puppeteer-core is not installed (`.hallmark/acceptance/logs/sloplint-render.log`).

| Waiver | Count | Scope and reason |
| --- | --- | --- |
| 7b | 35 | Pure white/black limited to `--color-qr-frame`, `--color-print-paper` and `--color-print-ink`, the `.qr-frame` background and the `@media print` block. CONTRACT fixes the QR as pure black on white and the printed receipt as black on white. Waiver text is in the `tokens.css` stamp. |
| 26b | 1 | "No `:active` styling anywhere", reported per file against the token, base and queue sheets. The pressed states live in `globals.css`. Waiver text is in the `base.css` stamp. Its wording is imprecise (O7, §15). |

REFLEX 22 (a zero-chroma glint) was fixed rather than waived: `--color-glint` is now `oklch(99.5% 0.005 88)`.

Remaining WARNs, all non-blocking finish items:

- F3: no `text-wrap: balance`;
- F7: a shared control recipe;
- F16 ×2: `::selection` and scrollbar unthemed (O6).

**Hallmark Floor** (`runs/18.md` §8):

- **PASS:**
  - tokens only, with no colour or font literal outside `tokens.css`;
  - no `transition: all`;
  - `overflow-x: clip`;
  - instant `:focus-visible`;
  - reduced motion;
  - workspace capped at 100rem;
  - stamps present (`queue.css` carries a pointer to the `globals.css` stamp).
- **Floor 10 (middle-dot meta strings): FAIL in pre-existing frozen copy.** This is owner decision D1.

**Antislop delivery gate:** Purpose, Liveliness and Craft PASS. In the Hard gate, the only "yes" is R-02 em dashes in frozen labels (owner decision D2). **antislop-human:** PASS (`runs/18.md` §8).

## 12. Preserved wiring

Task 18 audited the combined diff against `9223cb5` (`runs/18.md` §2).

**Untouched paths.** None of these changed: `backend/`, migrations, `data/`, both `openapi.yaml` files, `frontend/src/hooks/`, `frontend/src/lib/` (including `nav.ts`), `frontend/src/app/api/` and `session-provider.tsx`.

**Unchanged in every TSX file.** All 38 TSX diffs were read with `git diff -w`. These are unchanged:

- hooks, effects, request construction and bodies, mutation keys;
- permission predicates, validation, conditions and handlers;
- hrefs, ids, names and labels;
- test selectors.

**Contract comparison:** 0 differences in form fields, test hooks, `data-*` attributes, headings and meta (`.hallmark/acceptance/contract-diff.md`).

**Approved non-class changes.** All were accepted in their task reviews:

- **Header Menu disclosure below 40rem** (task 03). This is the only new interaction CONTRACT allows. It adds `useId`/`useRef`/`useState`, an Escape handler, and links that close the menu.
- **Read-only line "Kategori tersimpan: …"** in the product category panel (task 08).
- **Receipts** (task 06):
  - the void button moved into its own block, with its condition and handler byte-identical;
  - the struk list gained an `aria-hidden` ledger header.
- **Count strips** became `dl/dt/dd` elements in Antrean and Laporan (07, 12).
- **Tab-order moves:** Laporan presets now come before CSV (12); the stock movement dialog now puts the product first (11).
- **Fieldset and legend groups** in the product, service and user dialogs (09, 10, 15). They add new visible legend text and `group` roles; the `getByLabel` lookups still pass.
- **Button size changes:** `btn-tall` was dropped from the Laporan CSV button and the Pelanggan add button (now 56px) and added to the payment submit button (now 64px).
- **QRIS button class:** `btn-info` became `btn-secondary` (06).

**Dependencies:** three added font packages (`package-lock.json` +30 lines, 0 removed).

## 13. Intended visual changes

**Foundation (`frontend/src/styles/tokens.css`):**

- warm paper ground, green-black ink and a single pharmacy green accent;
- 10px controls and 14px surfaces;
- 56px controls and a 64px checkout action;
- a centred workspace capped at 100rem.

**Typography:**

- Schibsted Grotesk 700 for headings, the checkout total and the queue number;
- Instrument Sans 400/500 for body text and controls;
- DM Mono for reference and time metadata only;
- Lato and Lora are no longer loaded.

**State styling:**

| State | Look |
| --- | --- |
| Warning | dashed 1px ink-2 boundary on the surface |
| Error | solid 2px ink boundary |
| Success | mint, only for true confirmations |
| Disabled | a neutral paper-3 plate with an ink-2 label and `not-allowed` cursor, on every button and chip (COR, COR-3) |

**Per screen:**

- **Header:** a Menu disclosure below 40rem; controls get their own row between about 460 and 639px.
- **Login:** a tray layout.
- **404 and error pages:** button row.
- **Kasir:** the signature: pale mint order tray, paper total sheet with the display-face total, and the green 64px "Lanjut ke pembayaran". The selected tile and chip are mint.
- **Payment and recovery:** a dashed neutral tray for uncertain outcomes, with a 64px retry. Rejections are solid-bounded.
- **Struk:**
  - the paper ledger receipt sits beside the QRIS/status column from 64rem;
  - the list has a ledger header;
  - void is a separated block;
  - the voided state has a heavy solid boundary;
  - print is black on white;
  - the receipt has a rule edge and no shadow.
- **Antrean:** register rows and a count strip.
- **Katalog:** an asymmetric Kategori workspace; grouped product and service dialogs.
- **Stok:** the available band comes first; a ledger.
- **Laporan:** a summary strip and toolbar.
- **Pelanggan, Notifikasi, Rekonsiliasi, Pengguna:** registers, with mono time and reference cells.
- **Sistem:** status rows and a neutral "Terkonfigurasi" badge.

## 14. Failures, baseline defects and unrun checks

**Failures.** The final tree has no new failure. The three e2e failures are baseline (§6).

**Baseline defects** (they exist at `9223cb5`; `runs/18.md` §9):

- Seed-data e2e failures. Because of them, `pos.spec.ts:267` and the migrated categories-ui block are never reached.
- The lint warning in `qris-panel.tsx`.
- The dev-server login-hydration flake.
- **200% root text** (the CSS structure is unchanged from the baseline):
  - at 360, the order line name collapses to a sliver and the total breaks mid-number;
  - at 1024, two panes are kept because rem media queries do not track the root size, and the catalogue image label overflows its box.

  Page overflow is still none.
- After the nested customer picker closes, focus returns to the add dialog's first control (D5).
- A pending QRIS receipt shows two identical "Menunggu pembayaran" badges, one for the sale and one for the payment.
- Catalogue page-2 order differs between runs (identical seed timestamps).

**Unrun checks** (`runs/18.md` §10):

- **Tooling:** sloplint render tier.
- **Error and server states:**
  - the error boundary `error.tsx`, which needs an injected fault;
  - a session expiring mid-session;
  - a failed-notification row and its 409/503 retry (the provider is disabled);
  - Sistem readiness 503 or liveness-down;
  - Laporan range errors: reversed range, more than 366 days, empty date.
- **CRUD paths not exercised in the UI:**
  - customer duplicate-phone 409, archive and restore;
  - user edit save, disable and reactivate. Only create and the edit-dialog capture were exercised.
- **Re-runs not done after COR-3:**
  - category-in-use refusal was covered by `categories-ui:54` but not recaptured.
- **Narrower coverage:**
  - 768px portrait was checked only for kasir, struk, produk and laporan;
  - real browser zoom was not tested, only root font size.
- **Browsers and modes:** Safari/WebKit (legend spacing, subgrid), forced colours / Windows High Contrast, real screen readers.
- **Performance:** no field or lab performance measurement was taken for the redesign.

## 15. Owner decisions and optional items

**Owner decisions.** These cannot be fixed inside the approved presentation contract, and none is a regression. Evidence is in `runs/18.md` §11.

| # | Decision |
| --- | --- |
| D1 | Floor 10: middle-dot meta strings in frozen copy, 7 places: `catalog.tsx:152`, `checkout-screen.tsx:43`, `pager.tsx:34`, `product-category-panel.tsx:229`, `stock-movement-dialog.tsx:186`, `report-screen.tsx:191`, `queue-add-dialog.tsx:186`. One is a test-facing region name prefix; one is an option label that e2e selects by. |
| D2 | R-02 em dashes in frozen labels: `report-screen.tsx:255`, `stock-movement-dialog.tsx:211,222`. |
| D3 | The Sistem probe word is duplicated: the paragraph and the badge render the same label (`system-screen.tsx:141–142`, `:146–147`; `runs/16.md` §5 #1). |
| D4 | The production warning on Sistem is unconditional, while the "Bukan untuk produksi" badge depends on `productionSupported` (`system-screen.tsx:221–226` vs `:104`; `runs/16.md` §5 #2). |
| D5 | After the nested customer picker closes, focus goes to the add dialog's first control, not to "Pilih pelanggan". Fixing it needs a dialog logic change. |

**Optional, open (polish, non-blocking):**

| # | Owner | Item |
| --- | --- | --- |
| O3 | task 04 | 200% text: the order line name sliver, the mid-number total break and the image-label overflow (§14). |
| O6 (second half) | task 01 | `::selection` and `scrollbar-color` are not themed (sloplint F16). The receipt-edge half of O6 was closed in COR-3. |
| O7 | task 01 | The 26b waiver says the sheets have "no aria-disabled", but `base.css:98` and `:104` select `[aria-disabled='true']` for the cursor. Reword the waiver to "no pressed-state styling". |

**Closed by COR-3 and confirmed by task 18:** M1, M2, O1, O2, O4, O5, and the receipt-edge half of O6.

## 16. External limitations

This verification used Chromium emulation and test doubles only. It does **not** certify:

- **Devices and input:** physical tablets, phones and hardware keyboards. Touch was emulated (`hasTouch`, `pointer: coarse`).
- **Printing:** physical printer output, paper size, margins, or the "print backgrounds" option. Only Chrome print-media emulation was checked.
- **Providers:** real QRIS/Borderpay, payment-provider certification, or WhatsApp/notification delivery. The QR shown is the mock "Kode uji coba".
- **People and lighting:** staff UAT, or lighting/ergonomics suitability.
- **Deployment:** HTTPS behind the actual reverse proxy, or production Docker deployment of the redesigned image.
- **Accessibility tools:** WebKit/Safari, forced colours, or real assistive technology.

## 17. Remaining issues

- D1–D5, O3, O6 (second half) and O7 above.
- The three baseline e2e seed-data failures. Until a test-data owner resolves them, the migrated categories-ui block and `pos.spec.ts:267` stay unreached.
- **Documentation drift outside this task's allowlist.** `design.md` §3 says display-face numerals use "tabular lining figures". COR fix 4 set `font-variant-numeric: proportional-nums` on the display-face figures (order total, receipt total, queue number and count strip, stock available, report total, `.stat-value`) to remove the wide-spaced separator, so §3 should be updated. Task 19 may edit only §10 of `design.md`, so this needs a separate edit by the design owner.
- The `docs/hallmark-plan/README.md` header still says "planning only". It is a plan document, not part of this task's allowlist; the LEDGER records the actual status.

## 18. Rollback boundary

The redesign is uncommitted working-tree changes on top of `9223cb5`, and nothing has been committed since. The pre-redesign state is `9223cb5` itself. This report describes the boundary only; it does not prescribe or run any git command. All lists come from `git status --short` and `git diff --name-only` read at the start of task 19.

**Tracked files modified by the redesign (41):**

- **Design and docs:** `design.md` (§1–§4 and the visual lines of §5, §7 and §9 from task 01; §10 from tasks 01 and 19).
- **Package metadata:** `frontend/package.json`, `frontend/package-lock.json`.
- **App shell and global styles:**
  - `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`
  - `frontend/src/app/error.tsx`, `frontend/src/app/not-found.tsx`
  - `frontend/src/styles/queue.css`
- **Tests:** `frontend/e2e/categories-ui.spec.ts` (the approved colour block only).
- **Components (32 files under `frontend/src/components/`):**
  - shell and checkout: `app-header`, `category-panel`, `checkout-recovery`, `customer-picker`, `katalog-screen`, `order-panel`, `payment-dialog`, `product-category-panel`, `qris-panel`
  - customers and records: `customer-screen`, `notification-screen`, `person-admin`, `reconciliation-screen`
  - catalogue administration: `product-admin-panel`, `service-admin-panel`
  - queue: `queue-add-dialog`, `queue-entry-card`, `queue-link-sale-dialog`, `queue-screen`
  - receipts: `receipt-detail`, `receipt-list`, `receipt`
  - reports: `report-groups`, `report-inventory`, `report-screen`
  - stock: `stock-levels`, `stock-movement-dialog`, `stock-movements`, `stock-screen`
  - system and users: `system-screen`, `user-form-dialog`, `user-screen`

  Each file is `<name>.tsx`.

**Additional tracked files edited in task 19 (documentation only):** `README.md`, `frontend/README.md`.

**New untracked files belonging to the redesign:**

- `frontend/src/styles/tokens.css`, `frontend/src/styles/base.css`
- `frontend/public/licenses/SchibstedGrotesk.txt`, `InstrumentSans.txt`, `DMMono.txt`
- `frontend/e2e/dose-visual.spec.ts`
- `docs/DOSE-REDESIGN-VERIFICATION.md` (this report)
- the plan and handoffs under `docs/hallmark-plan/`
- the evidence artifacts under `.hallmark/`

**Added dependencies** (exact-pinned in `frontend/package.json`, the only lockfile additions):

- `@fontsource/schibsted-grotesk` 5.3.0
- `@fontsource/instrument-sans` 5.3.0
- `@fontsource/dm-mono` 5.3.0

**Outside the boundary:**

- `@fontsource/lato`, `@fontsource/lora` and `public/licenses/Lato.txt`/`Lora.txt` were never removed, so a rollback needs nothing restored there.
- `hallmark-report.md` and `all-feature.md` predate task 00 and are not redesign output. They must be kept.
- `frontend/next-env.d.ts` is rewritten by `next dev`/`next build` as a side effect. Every worker restored it to HEAD, and it is clean.

## 19. Historical documents

Three documents record the earlier Boutique Lia frontend and stay as historical evidence. They do not verify Dose:

- [FRONTEND-VERIFICATION.md](FRONTEND-VERIFICATION.md)
- [TABLET-VERIFICATION.md](TABLET-VERIFICATION.md)
- [CATEGORY-VERIFICATION.md](CATEGORY-VERIFICATION.md)

Their functional claims (API flows, touch behaviour, category migration) are still exercised by the same e2e specs listed in §8. Their visual claims describe the burgundy/Lato/Lora look.

## 20. Post-acceptance change: Dose button recipe (user request)

On 2026-12-01 the owner found the shipped button edge clunky and chose option A, "Dose reference", from a side-by-side render. Task BTN reworked the moulded recipe in the `buttons` block of `globals.css` in place. Handoff: [runs/BTN.md](hallmark-plan/runs/BTN.md).

**What changed:**

- Every `.btn` is now a Dose key. The painted inner band and the visible CSS border are gone. Outside the box the key has a 1px ring, a 3px ledge below and a soft cast shadow, with a glint bevel on top. The CSS border stays 1px and transparent, so every box measures what it did before.
- Clear/secondary: a surface fill and an ink label. The ring and ledge use `--color-rule`.
- Primary: the fill shades from accent to deep, the ring and ledge use deep green, and the label uses accent-ink. The computed `background-color` is still `--color-accent`; the shade is painted as a foot gradient over it.
- `.btn-danger`: a clear key with its ring and ledge in `--color-error-border` (ink) and an ink label. Never green.
- `.btn-quiet`: no ring, ledge, shadow or sink.
- Hover darkens the fill. A press moves the key down 3px onto its ledge with `transform: translateY(--press-depth)` and drops the ledge and the cast shadow. Only `transform` and `background-color` transition.
- Disabled (`:disabled`, `aria-disabled`, and the primary): unchanged from COR-3. Paper-3 plate, ink-2 label, control-border edge, opacity .55, `box-shadow: none`, no shade, no transform, `not-allowed`.
- Busy: flat (ring only) and not pressable.
- Focus: the surface gap sits under the ring and the ledge, and the base.css outline is unchanged.
- New token: `--shadow-key` (the cast shadow) in `tokens.css`.

**Docs:** `design.md` §7 now describes the button keys. §3 now says display figures are proportional, matching COR fix 4.

**Check results (final tree):**

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 1 warning (baseline `qris-panel.tsx` `redirect`) |
| `npm test` | 142/142 |
| `npm run build` | pass |
| `test:e2e -- e2e/dose-visual.spec.ts` | 21/21. The first run failed in shared setup on the known login-hydration flake (all 21 at 0ms). The rerun passed 21/21. |
| `test:e2e` (full) | 46 passed / 3 failed. The failures are the baseline seed-data failures `categories-ui:5`, `categories-ui:116` and `pos:220`. |
| sloplint static (4 sheets, `--scope app`) | 0 FAIL, 5 WARN, 36 WAIVED, no REFLEX. Identical to COR-3. |
| Capture (`.hallmark/buttons/`, anonymous + owner/kedai kasir states + every screen) | 3/3 passed, 116 screens |

**Visual comparison** (before `.hallmark/after-corrections/screens/` → after `.hallmark/buttons/screens/`; side-by-side sheets in `.hallmark/buttons/compare/`):

- 114 of 116 screenshots have identical page dimensions, so no layout moved. The two that differ are `pengguna__default` at 1024 and 1440. The before database held two extra `[BASELINE]` users and this run's did not, so the difference is seed data, not CSS.
- Kasir order panel (1440 and 1024), the payment dialog (keypad and footer), the header Keluar, the struk detail actions with "Batalkan transaksi", the katalog produk row actions at 1024, the disabled pager "Sebelumnya", and login all render the new keys. The ledge and shadow are not clipped in `.table-wrap` or `.dialog-body`.

**Known trade-off:** the outline offset stays at 2px, so at the bottom edge of a focused key the ledge meets the outline. The surface gap separates them on the other three sides. A wider offset would clip table action rings inside `.table-wrap`'s 4px padding (COR-3 O1).

## 21. Post-acceptance change 2: cash thousand separators, select chevron, header unit key (user request)

On 2026-12-01 the owner asked for three changes. Task UX2 made them. Handoff: [runs/UX2.md](hallmark-plan/runs/UX2.md).

**What changed:**

- **Uang diterima** (`payment-dialog.tsx`, cash input only) now shows its digits in groups of three with "." while the cashier types: "100000" reads "100.000". This is display only. `cashText` still holds digits only, and the amount, validation, submit body, keypad, "Uang pas" and "Hapus" logic are unchanged. `maxLength` went from 13 to 17, which is 13 digits plus 4 separators. When the cashier edits in the middle of the number, the caret stays after the same digit. Deleting only a separator, or typing a non-digit, leaves the value and the caret where they were.
- **Every `.select`** draws its own chevron: an ink-2 V made of two gradient strokes, with the native arrow removed (`appearance: none`) and 2.75rem kept free on the right. The field style is unchanged: control-border edge, surface fill, 56px. Disabled selects show a muted chevron. `aria-invalid` keeps its inset line. Hover now changes only `background-color`, so the chevron stays visible.
- **Header "Unit usaha"** follows option B. The selector is one 56px Dose clear key (surface fill, 1px rule ring, 3px ledge, glint, `--shadow-key`) with its label inside at the top left (0.75rem, muted) and the line name below it. The key draws the chevron. It is at least 13.5rem wide from 40rem up. Below 40rem it takes the free width beside Keluar and Menu. Below 24rem it takes its own row, with Keluar and Menu on the next. The user name and Keluar are centred on the key. A single-line account sees the same plate flat: paper-2, no ring, ledge, shadow or chevron. `app-header.tsx` was not edited.

**Check results:**

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 1 warning (baseline `qris-panel.tsx` `redirect`) |
| `npm test` | 142/142 |
| `npm run build` | pass |
| `test:e2e -- e2e/pos.spec.ts e2e/tablet.spec.ts` | 10 passed / 1 failed. The only failure is the baseline `pos:220`. Every payment and recovery test passes: `pos:18`, `:77`, `:104`, `:140`, `:183`, `:281`, `:315` and `tablet:35`, `:84` (the keypad now expects "50.000", "5.000", "" and "8.000"), `:131`. |
| `test:e2e -- e2e/dose-visual.spec.ts` | 21/21 |
| `test:e2e` (full) | 46 passed / 3 failed. The failures are the baseline seed-data failures `categories-ui:5`, `categories-ui:116` and `pos:220`. |
| sloplint static (4 sheets, `--scope app`) | 0 FAIL, 5 WARN, 36 WAIVED, no REFLEX. Identical to BTN. |
| Capture (`.hallmark/ux2/`: seed, owner/kedai every screen and kasir states, admin/kedai single-line) | 4/4 passed. 181 screenshots; page-level horizontal overflow on 0 of 181. |
| Caret check (`.hallmark/ux2/caret.spec.ts`) | passed. Steps and results are in `.hallmark/ux2/caret/caret-steps.json`. |

**Visual comparison** (before `.hallmark/buttons/screens/` for owner/kedai and `.hallmark/after-corrections/screens/` for admin/kedai → after `.hallmark/ux2/screens/`; sheets in `.hallmark/ux2/compare/`):

- Header at 1440, 1024 and 390: the key matches the approved render. The bar is 24px shorter because the label no longer sits above the select. At 390 the key, Keluar and Menu share one row.
- Single-line header (admin/kedai): a flat paper-2 plate with the label above the name. It does not read as a control.
- Payment dialog with cash entered: the field reads "100.000" at 1440, 1024 and 390. Nothing else in the dialog moved.
- Selects in the Katalog produk toolbar (Status, Kategori), Rekonsiliasi (Hasil), Struk (Status transaksi), Notifikasi, the Stok product filter, the Pengguna "Peran" dialog, the Katalog produk "Kategori" dialog, the Stok "Produk" dialog and the Katalog category-assignment rows all show the chevron with room on the right, and none of them overflows. The Katalog produk and Pengguna tables still fit at 1024 with their actions visible.

**Caveats:** at 360px with 200% text, the line name is clipped inside the key, though the full name stays in the option list (checked in a local harness only, not in the capture). With the two-line header, pages at 1024 and 1440 are 24–25px shorter. The capture run also ran the spec's seed test, so the after `pengguna` screens list two extra `[BASELINE]` users that the BTN capture did not.
