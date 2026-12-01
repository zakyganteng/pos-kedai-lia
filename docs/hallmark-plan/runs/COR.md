# Correction batch (COR): visual defects found after integration

Status: **READY FOR REVIEW** (not self-accepted).

Worker: anthropic/claude-opus-5-5, the only writer. No sub-agents. No commit, stash, reset or checkout. I did not start or stop any containers. No TSX, test or other files were edited.

## Files written

- `frontend/src/app/globals.css`: only the rules listed below, edited in place inside their owners' blocks. No trailing override blocks, no colour literals, no `transition: all`.
- `frontend/src/styles/tokens.css`: one declaration (fix 10).
- `frontend/src/styles/queue.css`: the `.queue-number` `font-variant-numeric` declaration (fix 4) and the header comment (fix 11).
- `frontend/next-env.d.ts`: restored to HEAD after the build, after each e2e run and after the capture. `git diff` is empty.
- `.hallmark/after-corrections/`: capture config and spec (unmodified copies from after-integration), `screens/`, `inventory/`, `aria/`, `manifest.json`, `seed-note.txt`, `pw-output/`, and `logs/`. The logs are typecheck, lint, unit, build, e2e-full, e2e-full-run2, e2e-rerun-tablet, capture-run1, and `cor.diff`, the exact diff of this batch against the pre-batch files.
- `docs/hallmark-plan/runs/COR.md`: this file.

## Fixes

Before paths are under `.hallmark/after-integration/screens/` and after paths are under `.hallmark/after-corrections/screens/`. The relative path is the same in both.

| # | Owner | Selectors changed | Evidence (same relative path before → after) | Verdict |
| --- | --- | --- | --- | --- |
| 1 | 02 | `.badge`: `overflow-wrap: anywhere` → `break-word` (with a comment) | `owner-kedai/katalog__tab-produk__1024.png`, `owner-kedai/pelanggan__default__1440.png` | Fixed. "Aktif" is one word in both registers; "Diarsipkan"/"Nonaktif" also stay whole (checked in a harness). |
| 2 | 09, 15 | **09:** new `.dose-products .data-table th, .dose-products .data-table td { padding-inline: var(--s2) }`; `.dose-products .dose-products-sku` loses `white-space: nowrap`, so it breaks at hyphens; `.dose-products .dose-products-name` min-width 12rem → 10rem; `.dose-products .dose-products-stock` min-width 9rem → 7rem. **15:** new `.dose-users .data-table th, .dose-users .data-table td { padding-inline: var(--s2) }`; `.dose-users .dose-users-name` min-width 12rem → 10rem; `.dose-users .dose-users-email` min-width 14rem → 12rem. | `owner-kedai/katalog__tab-produk__1024.png`, `owner-kedai/pengguna__default__1024.png` | Fixed. All columns, including both action buttons and the "Tindakan" head, fit at 1024 (`.table-wrap` scrollWidth = clientWidth = 968). At 1024 the SKU "E2E-UNCATEGORIZED" wraps after its hyphen. `.table-wrap` scrolling is still there for narrower widths. First and last cells keep their 0 outer padding because the shared `:first-child`/`:last-child` rule has equal specificity and comes later. |
| 3 | 14 | New `.dose-reconciliation .toolbar, .dose-reconciliation .toolbar-filters { align-items: flex-start }` and `.dose-reconciliation .toolbar > .btn, .dose-reconciliation .toolbar-filters > .btn { margin-top: calc(var(--text-sm) * var(--lh-body) + var(--s1)) }` (skips the label line). New scoped `padding-inline: var(--s2)` on cells. `.dose-reconciliation-occurred` loses `nowrap`. The `.dose-reconciliation-recorded` rule (only `nowrap`) is removed. `.dose-reconciliation-ref` min-width 9rem → 7rem. | `owner-kedai/rekonsiliasi__populated__1024.png` | Fixed. "Jumlah" and "Rp 10.000 / IDR" are fully visible, and so is the "Hasil" column. The "Hasil" select and "Muat ulang" are level with the search input. The hint now hangs below the row. The two time cells wrap between date and time. At 1024 "Dicatat" wraps to 3 lines and "Waktu peristiwa" to 2, because the auto table layout gives the muted column less width. |
| 4 | 04, 06, 07, 11, 12, 02 | `font-variant-numeric: proportional-nums` on `.order-total-value` (04; the payment dialog uses the same class, so no separate 05 rule exists), `.receipt-sum-strong` (06; it inherited `tabular-nums` from `.receipt-sum` on the same element), `.dose-queue .dose-queue-count dd` and `.queue-number` in queue.css (07), `.dose-stock td.dose-stock-available` (11; display face plus tabular, so it is covered by "any other rule"), `.dose-reports .dose-reports-total` (12), `.stat-value` (02). Body-face numerics (`.money`, `.num`, `.receipt-sum`, keypad, pager meta, `.input-money`, etc.) keep `tabular-nums`. | `owner-kedai/kasir__order-with-items__1440.png`, `owner-kedai/kasir__payment-dialog-cash-entered__1024.png`, `owner-kedai/struk-id__paid-receipt__1440.png`, `owner-kedai/laporan__populated__1024.png`, `owner-salon/antrean__in-service-entry__1440.png` | Fixed. These now read tight: "Rp 40.000" (order total, payment dialog, receipt), "Rp 60.000" / "Rp 20.000" (laporan), "#1" and the count strip. No change to `.dose-system .dose-system-value`: it uses the body face and has no tabular setting, so it was never affected. A static check found no other display-face element under a tabular ancestor. |
| 5 | 02 | `.pager`: flex/wrap → `display: grid; grid-template-columns: auto minmax(0, 1fr) auto` (no `justify-content`/`flex-wrap`). `.pager .meta` adds `min-width: 0`. | `owner-kedai/kasir__order-with-items__390.png` (bottom) | Fixed. Sebelumnya, "Halaman 1 dari 4" (centred, wrapping to 2 lines in the middle track) and Berikutnya sit on one row at 390, and at 360 in the harness. Buttons stay at 56px. All six `.pager` callers render the same three children. |
| 6 | 03 | New `@media (max-width: 39.999rem) { .header-right { flex-basis: 100%; margin-left: 0 } }` directly after `.header-right` | `owner-kedai/kasir__order-with-items__order-view__390.png`, `owner-kedai/struk-id__qris-pending-receipt__390.png` | Fixed. The Unit usaha / Keluar / Menu row starts on the 16px gutter. At 40rem and above nothing changes (1024/1440 headers are identical). Menu behaviour is untouched. Side effect: between about 460 and 639px the controls now always take their own row under the wordmark. Before, they could share the wordmark row, right-aligned. |
| 7 | 06 | `.receipt-sum`: `flex-wrap: wrap` → `nowrap`, gap `--s3` → `--s2`. New `.receipt-sum > :first-child { flex: none }` (the label keeps its width). Comments updated. | `owner-kedai/struk-id__qris-pending-receipt__390.png` | The rows are now consistent: every row is label left and value right. A value no longer drops under its label. At 390 "Menunggu pembayaran" next to "Status pembayaran" is 3px too wide for one line, so it wraps to two lines inside its right-aligned cell. The provider reference does the same. The next row is one line. The reviewer should judge whether this is acceptable. |
| 8 | 02 | New `.btn-primary:disabled, .btn-primary[aria-disabled='true'] { --btn-bg: var(--color-paper-3); --btn-fg: var(--color-ink-2); --btn-line: var(--color-control-border) }` in the buttons block. The shared `.btn:disabled` still supplies opacity .55, the flat edge (`box-shadow: none`) and the not-allowed cursor (computed `cursor: not-allowed` confirmed). | `owner-kedai/katalog__tab-produk-dialog-tambah__1024.png`, `owner-kedai/pengguna__default-dialog-tambah__1024.png`, `owner-kedai/struk-id__qris-pending-receipt__390.png` ("Cetak struk") | Fixed. The button is a neutral pale plate with a grey ink-2 label and no green, so it reads as unavailable and differs from the white, rimmed, ink-label enabled secondary. Size is unchanged. Effective contrast is about 3.0:1 (computed from ink-2 and paper-3 at .55 over paper). Before, near-white on mid-green was about 2.3:1. Disabled controls are exempt from the contrast rule. |
| 9 | 06 | `.dose-receipts .receipt-ledger-head, .record-row` (≥64rem) columns: status transaksi `minmax(9rem, 1fr)` → `minmax(14.5rem, 1.2fr)`, status pembayaran `minmax(9rem, 1fr)` → `minmax(12rem, 1fr)`. New `.dose-receipts .receipt-ledger .badge { white-space: nowrap }` inside the same ≥64rem block. | `owner-kedai/struk__populated-list__1024.png` | Fixed. "Dibatalkan setelah pembayaran" is on one line, and the head stays aligned with every row because all grids share fixed minimums. The minimums fit the longest labels ("Dibatalkan setelah pembayaran", "Pembayaran kedaluwarsa"), checked in the harness. Below 64rem the badges may wrap. |
| 10 | 01 | `--color-warning-bg: var(--color-paper-2)` → `var(--color-surface)` | `owner-kedai/sistem__default__1440.png` (production warning), `owner-kedai/struk-id__qris-pending-receipt__390.png` (QRIS "Menunggu konfirmasi" notice and dashed badges) | Fixed. Warnings are a dashed 1px ink-2 boundary on the surface, with no mint. Errors are a solid 2px ink boundary. Success stays mint. The rules that reuse the token (`.notice-warning`, `.badge-warning`, `.dose-recovery > .notice-error`, `.dose-notifications .dose-notifications-queued .notice-success`, `.qr-test-banner`) now read as neutral dashed trays. Print still overrides the token. |
| 11 | 07 | queue.css lines 1–4, comment only: the rules now live in globals.css's dose-queue section | n/a | Done. |

No fix was skipped.

## Commands (from `frontend/`) and results

| Command | Result | vs baseline |
| --- | --- | --- |
| `npm run typecheck` | exit 0 | same |
| `npm run lint` | exit 0: 0 errors, 1 warning (`qris-panel.tsx:8:10 'redirect'`) | same |
| `npm test` | 142 tests, 142 pass, 0 fail | same |
| `npm run build` | exit 0, 15 static pages + 2 dynamic routes (`logs/build.log`) | same |
| `GOROOT=/usr/local/go npm run test:e2e`, run 1 | 8 pass / 20 fail (12.0 min). All failures are the known login flake (`toHaveURL /kasir` received `/login`, or `waitForLoadState`/click timeouts during dev-server churn). Not counted. (`logs/e2e-full.log`) | flake |
| same, run 2 (full) | 24 pass / 4 fail (1.6 min): `categories-ui.spec.ts:5` (`.catalog-item` expected 2, got 20), `categories-ui.spec.ts:100` (expected 18, got 20), `pos.spec.ts:220` ("Halaman 2 dari 2" not found), `tablet.spec.ts:35` (`matchMedia('(pointer: coarse)')` false at 1.3s, which is environment and not CSS) (`logs/e2e-full-run2.log`) | |
| rerun `e2e/tablet.spec.ts` only | 3/3 pass (`logs/e2e-rerun-tablet.log`) | |
| **Counted** | **25 pass / 3 fail**: `categories-ui:5`, `categories-ui:100`, `pos:220` | **identical to baseline, no new failure** |
| Capture (`--config …/after-corrections/capture.config.ts`) | 12 passed (7.2 min), first run, no login hang (`logs/capture-run1.log`). Manifest has 225 entries: 218 captured, 7 uncaptured (same as the baseline and after-integration). 501 PNGs. Page-level horizontal overflow (`scrollWidth > clientWidth`) on 0 of 501 inventories. | |

The temporary symlink `.hallmark/after-corrections/node_modules` was created for the capture and then removed (`rm` of the link only). `NODE_PATH` was never set. The runner created and dropped the disposable `lia_frontend_e2e_*` databases.

Additional evidence: a local harness outside the repo (`/tmp/cor/h`) loaded the real globals.css with the bundled fonts in Chrome, using fixture-like markup plus stress rows (archived product, inactive user, "Status sama (duplikat)" / "Rp 1.250.000" event, the longest receipt status labels). It was used to size fixes 2, 3 and 9 before the capture. With the stress rows, products, users and reconciliation all fit at 1024 (scrollWidth = clientWidth = 968).

## What task 17 must know

- Chips were not touched by this batch. The selected chip (`.chip[aria-pressed='true']`), hovered as in `categories-ui.spec.ts:11–15`, computes to `color: oklch(0.21 0.025 170)` (ink) and `background-color: oklch(0.88 0.08 160)` (accent-soft), with border `oklch(0.21 0.025 170)`. Chrome returns these `oklch(...)` strings from `getComputedStyle`, not `rgb(...)`. The unselected chip's hover target is `--color-paper-2` with a `--color-control-border-hover` border. A 120ms background/border transition applies, so a hover read immediately can return an interpolated `oklab(...)` value.
- Changed selectors a visual test could assert:
  - `.btn-primary:disabled`: background `oklch(0.93 0.036 160)`, color `oklch(0.31 0.02 170)`, border `oklch(0.48 0.024 165)`, opacity 0.55, cursor not-allowed.
  - `.notice-warning` / `.badge-warning` background: `oklch(0.992 0.008 88)` (surface), no longer paper-2.
  - `.pager`: `display: grid`.
  - `.badge`: `overflow-wrap: break-word`.
  - The six display-face figure rules: `font-variant-numeric: proportional-nums`.
- `.header-right` below 40rem has `flex-basis: 100%` and `margin-left: 0`.
- The baseline e2e failures still stop `categories-ui.spec.ts:5` before its colour assertion at lines 13–15. The approved colour migration is still not exercised by a passing run.

## Notes for the reviewer

- Fix 7 is the one judgement call (see the table).
- Fix 6 changes the 460–639px header arrangement (controls always on their own row).
- Fix 4 includes `.dose-stock td.dose-stock-available` (owner 11), which the brief did not name, under the "any other rule" clause.

## Reviewer decision (orchestrator, anthropic/claude-opus-5-5)

**ACCEPTED BY REVIEWER.** Hunk mapping confirms edits only in the named owners' rules (buttons `.btn-primary:disabled`, `.badge`, header `.header-right` <40rem, `.pager`, `.order-total-value`, receipt rows, `.dose-receipts` ledger, `.dose-queue` count, `.dose-products`, `.dose-stock` available column, `.dose-reports` total, `.dose-reconciliation`, `.dose-users`, `.stat-value`); tokens.css changes one declaration (`--color-warning-bg` → surface); queue.css changes the number's numeral setting and its header comment. No literals, no `transition: all`. Reviewer viewed after-corrections PNGs (pengguna 1024 fits with actions visible; payment dialog total reads "Rp 40.000"). Decisions: fix 7 (value wraps right at 390) accepted; fix 6 (controls on own row 460–639px) accepted; fix 8 (≈3:1 disabled primary, exempt and distinct from enabled controls) accepted. Worker evidence: typecheck/lint/unit/build at baseline; e2e 25/3 baseline after flake-only rerun and one isolated tablet:35 touch-pointer rerun (passed 3/3); recapture 12/12.
