# Hallmark · Dose redesign plan

**Status: planning only, awaiting approval.**

This report records the proposed redesign. Creating this Markdown file does not authorize implementation. No application files have been modified, and no implementation, dependency installation, build, test run, or screenshot generation has been performed for this plan.

## 1. Inspection findings

This is **Lia POS**, an operational app for Kedai Lia 287 and Lia Salon, not a marketing website.

| Finding | Evidence | Redesign implication |
| --- | --- | --- |
| Next.js App Router, React, TypeScript, plain CSS | `frontend/package.json:18` | Keep the existing stack; no UI-framework migration. |
| Existing design is explicitly Boutique Lia | `design.md:3` | Approval would replace its visual direction with Dose while retaining operational requirements. |
| Locally bundled Lato and Lora | `frontend/src/app/layout.tsx:5` | Replace font configuration with locally bundled Dose fonts. |
| Most styling lives in one 1,832-line stylesheet | `frontend/src/app/globals.css` | Separate foundational tokens and resets from component styling, rather than append another competing theme. |
| Eleven navigation destinations, filtered by role and business type | `frontend/src/lib/nav.ts:18` | Preserve destinations, permissions, and kedai/salon distinctions. |
| Checkout already has tablet panes and a separate narrow-screen order review | `frontend/src/components/checkout-screen.tsx:23` | Preserve this tested interaction model while redesigning its composition. |

**What stays:** Indonesian interface, business names, routes, data, fields, API calls, permission checks, payment safeguards, draft recovery, and existing component ownership.

**What changes:** typography, palette, surfaces, hierarchy, navigation presentation, table treatment, screen composition, and responsive styling.

The opportunities identified here are from **source inspection**, not a rendered visual audit. The app was not started, screenshots were not generated, and commands that create build/test artifacts were not run.

## 2. Hallmark direction

- **Redesign:** full, app scope; 13 routed screens plus dialogs and fallback states.
- **Theme:** Dose, by request, using its warm-paper/light ground.
- **Audience:** cashiers, salon staff, admins, and the owner.
- **Primary job:** complete accurate transactions; supporting screens maintain and inspect their records.
- **Signature:** an order ledger on a pale mint tray, ending in a prominent total and moulded green payment action.
- **Dials:** **ENERGY 2 / RHYTHM 1 / MOTION 1**. Recognizable material and typography, predictable operation, minimal movement.
- **Material:** existing product data, transaction records, queue entries, and the approved image placeholders. No new photography, logos, illustrations, or fabricated data.

### Translating Dose into a POS

| Element | Proposed treatment | Reason |
| --- | --- | --- |
| Canvas | Warm paper with pale green-neutral work areas | Retains Dose's warmth without making dense screens decorative. |
| Ink | Green-black primary text; readable muted green-grey | Gives forms and records a consistent, high-contrast voice. |
| Accent | Pharmacy green for the principal action and current selection | Makes the next action recognizable without colouring everything green. |
| Typography | Schibsted Grotesk headings; Instrument Sans body; DM Mono limited to record-reference/time metadata | Separates screen hierarchy, operational reading, and precise references. Prices remain proportional with tabular numerals. |
| Surfaces | Restrained moulded rims on buttons and selected trays; flat ledger rows and tables elsewhere | Uses Dose's material where it clarifies interaction, not on every container. |
| Shape | 10px controls and approximately 14px major surfaces | Carries Dose's geometry without turning every element into a pill. |
| Touch targets | Retain **56px controls and 64px checkout actions** | Existing POS requirements take precedence over Dose's smaller example controls. |
| Status | Green/mint for confirmed results; explicit neutral treatments for pending, failed, cancelled, or unavailable states | Follows Dose's restrained signalling while preserving distinct wording, alerts, and recovery actions. |
| Motion | Brief press feedback only; instant focus rings; reduced-motion support | No drifting daylight, floating labels, or entrance choreography during counter work. |

This will **not** copy Dose's medication imagery, seven-colour organiser, marketing hero, or pharmacy language. No dark-mode toggle is proposed.

## 3. Shared foundation and shell

All changes in this section are proposed, not implemented.

| File | Planned change |
| --- | --- |
| `design.md` | Record Dose as the approved visual system; retain permissions, payment rules, touch requirements, responsive behaviour, and print boundaries. Clearly distinguish previous verification from the new redesign's future verification. |
| `frontend/src/styles/tokens.css` **new** | Centralize Dose colours, fonts, spacing, radii, elevation, focus, motion, and print tokens. Alias existing names such as `--bg`, `--accent`, and `--s4` to avoid unnecessary component churn. |
| `frontend/src/styles/base.css` **new** | Shared reset, typography defaults, interaction affordances, instant focus treatment, reduced motion, and page overflow safeguards. |
| `frontend/src/app/globals.css` | Rework component styles in place, remove superseded Boutique styling, and replace scattered colour/font literals with tokens. Keep selector names used by tests. |
| `frontend/src/styles/queue.css` | Recompose queue-specific presentation using the same system. |
| `frontend/src/app/layout.tsx` | Configure the Dose fonts locally; preserve Indonesian language metadata and application metadata. |
| `frontend/package.json`, `frontend/package-lock.json` | Add the font packages required by that configuration. No animation or component-library dependency. |
| `frontend/public/licenses/` | Add the corresponding font licences; no existing assets need deletion. |
| `frontend/src/components/app-header.tsx` | Retain the top-bar shell. Improve wordmark, business selector, account/logout grouping, and active navigation. Add a labelled narrow-screen Menu disclosure using the same filtered destinations. |
| `frontend/src/components/dialog.tsx` | Redesign visual structure and sizing while preserving portal, focus containment/restoration, Escape handling, busy-state close restrictions, and independently scrolling body. |
| `frontend/src/components/states.tsx` | Restyle existing loading, empty, error, permission, status, and uncertain-write presentations without changing their meaning. |
| `frontend/src/components/pager.tsx` | Apply consistent navigation control spacing and loading/disabled presentation. |

No route or component tree will be deleted or replaced wholesale.

## 4. Screen-by-screen plan

Component filenames below are relative to **`frontend/src/components/`**.

Route wrappers remain in **`frontend/src/app/`** and generally need no edits: the redesign belongs in the components that already own each screen.

### Counter and transaction screens

| Screen | Proposed composition | Files to change |
| --- | --- | --- |
| **Login** `/login` | Warm-paper canvas and one restrained form tray. Strong Lia POS heading, existing business description, clearly grouped credentials, and one green Masuk action. Keep validation and authentication errors in context. | `login-form.tsx` |
| **Kasir: kedai** `/kasir` | Search and category controls form a clear catalogue toolbar. Image-backed product choices sit beside the order ledger on landscape screens. Names and prices lead; selected quantity and stock wording remain secondary. Order total and payment action stay outside item scrolling. | `checkout-screen.tsx`, `catalog.tsx`, `category-chips.tsx`, `order-panel.tsx` |
| **Kasir: salon** `/kasir` | Same learned checkout structure, but service name, price, and available duration lead. Retain the existing image slots. Do not introduce categories, staff assignments, or appointment controls. | Same files as kedai checkout |
| **Payment dialog** | Total first, then existing Tunai/QRIS choices. Cash input and moulded keypad form one coherent entry area. Keep the confirmation footer reachable in short viewports. Recovery replaces ordinary payment entry when the existing state machine requires it. | `payment-dialog.tsx`, `checkout-recovery.tsx` |
| **Customer picker** | Search followed by clear selectable customer rows. Selected state uses wording/native state plus mint treatment. Preserve the Tanpa pelanggan action and pagination. | `customer-picker.tsx` |
| **Struk list** `/struk` | Compact status/date filter band above a ledger-style list instead of separate floating cards. Give timestamp, amount, and payment/transaction states predictable columns. Keep monitored pending payments in a distinct, non-alarming section. | `receipt-list.tsx` |
| **Struk detail: pending** `/struk/[id]` | QR and current payment status become the focal region, with persisted transaction details adjacent on wide screens and below on phones. Keep test-only labelling, expiry information, polling failures, raw-payload fallback, and status-check action. Never tint the QR itself. | `receipt-detail.tsx`, `qris-panel.tsx`, `receipt.tsx` |
| **Struk detail: settled or voided** `/struk/[id]` | Paper receipt with clear item rows and dominant persisted total. Place print/return actions together; separate voiding visually from routine actions. Confirmed and voided states remain unmistakably different. | `receipt-detail.tsx`, `receipt.tsx`, `void-sale-dialog.tsx` |

**Preserved checkout contracts:** user/business-scoped drafts, frozen request body and idempotency key, locked editing during uncertain outcomes, server-authoritative totals, and automatic navigation to the created receipt.

The existing **320×180 placeholder asset and `Foto belum tersedia` label remain**. No photo upload or image API work is included.

### Salon queue

| Screen | Proposed composition | Files to change |
| --- | --- | --- |
| **Antrean** `/antrean` | Date, status filters, refresh, and add action form the operating toolbar. Replace equal summary cards with a compact count strip, still labelled **Ringkasan halaman ini**. Queue entries become broad, readable register rows/compartments: number, customer/services, timestamps, then permitted next actions. Preserve returned ordering and pagination. | `queue-screen.tsx`, `queue-entry-card.tsx`, `frontend/src/styles/queue.css` |
| **Queue dialogs** | Consistent service selection, optional customer, notes, linking, and cancellation layouts. Keep actions visible outside scrolling content and retain mismatch explanations when linking a paid sale. | `queue-add-dialog.tsx`, `queue-link-sale-dialog.tsx`, cancellation markup in `queue-screen.tsx` |

No kanban drag-and-drop, appointment calendar, new queue states, or inferred whole-day totals. Preserve today-only visible-tab refresh and the customer-picker/parent-dialog handoff.

### Catalogue administration

| Screen | Proposed composition | Files to change |
| --- | --- | --- |
| **Katalog: Kategori** `/katalog` | Keep the existing default tab. Use an asymmetric workspace: category creation/list on the narrower side, product assignments on the wider side. Separate sections through spacing and rules rather than nested cards. Keep rename inline and archive confirmation explicit. | `katalog-screen.tsx`, `category-panel.tsx`, `product-category-panel.tsx` |
| **Katalog: Produk** `/katalog` | Search, active/archive filter, category filter, and add action above an open table. Improve scanning of names, prices, stock, status, and row actions. Group create/edit dialog fields by identity, sale details, and tracking without changing fields or requests. | `product-admin-panel.tsx` |
| **Katalog: salon services** `/katalog` | Service register with name and price prominent; duration and description secondary. Use the same form system for create/edit/archive/restore. Do not show kedai category controls. | `service-admin-panel.tsx` |

Preserve category/product cross-refresh behaviour, archived records, product-count wording, and the server's refusal to archive a category that still contains products.

### Records, management, and diagnostics

| Screen | Proposed composition | Files to change |
| --- | --- | --- |
| **Laporan** `/laporan` | Date controls and export first. Make confirmed revenue the leading figure, with transaction count and average as secondary values in one summary strip. Move timezone into supporting metadata. Keep grouping tables and existing share bars, followed by the kedai stock report. No invented trends or charts. | `report-screen.tsx`, `report-groups.tsx`, `report-inventory.tsx` |
| **Stok** `/stok` | Preserve current-stock/history tabs. Prioritize available quantity without hiding physical, reserved, or threshold values. Present movements as a ledger, with linked transactions and readable reasons. Give the movement form a clear product/type/quantity/reason hierarchy. | `stock-screen.tsx`, `stock-levels.tsx`, `stock-movements.tsx`, `stock-movement-dialog.tsx` |
| **Pelanggan** `/pelanggan` | Searchable customer register with name and phone leading, compact status filtering, and clear add/edit/archive forms. No avatars or invented customer analytics. | `customer-screen.tsx`, `person-admin.tsx` |
| **Notifikasi** `/notifikasi` | Delivery log focused on destination, delivery state, last error, and permitted retry. Keep queued-for-retry feedback distinct from successful delivery and from payment success. | `notification-screen.tsx` |
| **Rekonsiliasi** `/rekonsiliasi` | Read-only audit ledger. Align amounts, distinguish event time from recorded time, and make outcome/reference fields easier to scan. Preserve search, outcome filter, receipt links, and owner-only visibility of unmatched events. | `reconciliation-screen.tsx` |
| **Pengguna** `/pengguna` | Global account register, clearly distinguished from business-scoped records. Group name/email, role/business assignments, and account status. Retain password guidance, disable confirmation, and session-revocation feedback. | `user-screen.tsx`, `user-form-dialog.tsx` |
| **Sistem** `/sistem` | Two clear sections: integration configuration and server health. Replace equal metric-style cards with labelled status rows/paired regions. Keep configuration, production support, liveness, and readiness separate concepts. Do not add settings controls or imply provider connectivity was tested. | `system-screen.tsx` |

Permission boundaries remain unchanged, including cashier read-only stock, admin receiving, owner-only adjustments, manager-only catalogue/notification/reconciliation access, and owner-only user/system administration.

### Fallbacks and print

| Surface | Plan | Files |
| --- | --- | --- |
| **404 and application error** | Same typography and paper treatment as login, with existing recovery destinations and payment-safety wording. | `frontend/src/app/not-found.tsx`, `frontend/src/app/error.tsx` |
| **Session/loading/access states** | Use shared Dose state styling, retaining current redirects and recovery behaviour. | Shared CSS and `states.tsx`; session logic stays unchanged |
| **Printed receipt** | Black on white, no plastic effects, shadows, navigation, or screen decoration. Retain persisted fields and confirmed-payment print eligibility. | Print rules in `globals.css`, presentation in `receipt.tsx` |

The `/` redirect to `/kasir` remains unchanged.

## 5. Responsive and accessibility contract

- **Narrow screens:** catalogue and order remain separate views, with the existing Tinjau pesanan action.
- **Portrait tablets:** avoid squeezing the desktop order panel beside the catalogue.
- **Landscape tablets:** preserve side-by-side panes and independent catalogue/order scrolling when height permits.
- **Short viewports:** fall back to document scrolling; dialog confirmation remains reachable.
- **Wide screens:** cap and centre the workspace; extra width becomes gutters.
- **Tables:** retain semantic tables and all fields. Use contained scrolling and appropriate pinned identifying/action columns rather than clipping information.
- Preserve accessible names, field IDs, `aria-current`, `aria-selected`, `aria-pressed`, live regions, and test-facing selectors.
- Verify keyboard operation, focus restoration, 200% text resizing, contrast, safe-area spacing, and reduced motion.

Existing behaviour takes precedence over generic Hallmark recommendations: this redesign will not move filters into URL state, change validation timing, replace confirmation with Undo, or alter submit eligibility.

## 6. Scope boundaries and one test conflict

### Files and systems left untouched

- `backend/`, database migrations, and existing data.
- Both OpenAPI specifications and generated API types.
- `frontend/src/hooks/`.
- API/session/proxy implementations under `frontend/src/lib/` and `frontend/src/app/api/`.
- Permission definitions in `frontend/src/lib/nav.ts`.
- Existing route destinations and business logic.
- The existing untracked `all-feature.md`.

### Legacy visual assertion requiring explicit approval

`frontend/e2e/categories-ui.spec.ts:14–15` asserts **white text on the exact old burgundy hover colour**.

Dose intentionally conflicts with that expectation. The test must **not be silently edited**, and the unchanged suite must not be claimed to pass. Its visual expectation needs a separately approved migration to the Dose selection/hover contract; the filtering, API, permissions, and other behavioural assertions must remain intact.

## 7. Proposed implementation order, after approval

1. **Record the baseline** and establish a reviewable starting diff.
2. **Update the design contract, tokens, fonts, and shared controls.**
3. **Redesign the shell, login, and fallback states.**
4. **Complete checkout, payment/recovery, receipts, and print.**
5. **Complete queue and catalogue variants.**
6. **Complete reporting, stock, customer, account, and diagnostic screens.**
7. **Verify the whole app**, not just representative screenshots.

Future verification would include:

- Existing typecheck, lint, unit tests, build, and browser suites.
- Hallmark app-scope before/after checks and rendered review.
- Both business lines and owner/admin/cashier permissions.
- Payment uncertainty/retry, QRIS confirmation, voids, and notification separation.
- Phone, portrait tablet, 1024×768 touch, short-height, wide-screen, and 200% text checks.
- New visual/state coverage in `frontend/e2e/dose-visual.spec.ts`.
- New evidence in `docs/DOSE-REDESIGN-VERIFICATION.md`.
- Updated theme/font references in `README.md` and `frontend/README.md`.

## 8. Plan review

- **Hard gate, plan scope: PASS.** Existing routes and safeguards are mapped; no implementation or visual assets were created.
- **Purpose: PASS.** Material, hierarchy, type, colour, and spacing choices have operational reasons.
- **Identity: PASS.** Dose is expressed through the mint tray/order-ledger motif with explicit dials.
- **Craft, plan scope: PASS.** Responsive states, accessibility, permissions, payment recovery, and print are included.

**Runtime, rendered appearance, and contrast remain unverified until an implementation is approved and exercised.**

**Awaiting approval. No implementation will begin yet.**
