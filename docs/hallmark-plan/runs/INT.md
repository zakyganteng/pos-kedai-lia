# Integration task (INT): merge dose-*.css into globals.css, full checks, one capture

Status: **READY FOR REVIEW** (not self-accepted).

Worker: anthropic/claude-opus-5-5, sole writer. No sub-agents. No commit, stash, reset or checkout. Containers untouched (db + backend were already up).

## 1. Merge evidence (Part A)

### Section order and line ranges in `frontend/src/app/globals.css` (after the merge)

All ten sections sit between the end of the receipts block (task 06, `.dose-receipt-detail` media rule, ends line 2136) and `/* ---------- print ---------- */` (now line 3036). The print block and the pre-existing `management screens` block after it are unchanged.

| # | Source (deleted) | Section header in globals.css | Lines | Bytes (source minus line 1) | Byte-identical |
| --- | --- | --- | --- | --- | --- |
| 1 | dose-queue.css (07) | `/* ---------- antrean (dose-queue) ---------- */` (file's own header, kept; sub-header `antrean dialogs` kept) | 2138–2230 | 2668 | yes |
| 2 | dose-products.css (09) | `/* ---------- katalog: produk (dose-products) ---------- */` (added) | 2231–2302 | 1844 | yes |
| 3 | dose-services.css (10) | `/* ---------- katalog: layanan (dose-services) ---------- */` (added) | 2303–2380 | 2172 | yes |
| 4 | dose-stock.css (11) | `/* ---------- Stok (task 11) ----------` (file's own multi-line header comment, kept; nothing added) | 2381–2501 | 3385 | yes |
| 5 | dose-reports.css (12) | `/* ---------- laporan (dose-reports) ---------- */` (added) | 2502–2621 | 3209 | yes |
| 6 | dose-customers.css (13) | `/* ---------- pelanggan (dose-customers) ---------- */` (added; its sub-headers kept) | 2622–2702 | 2242 | yes |
| 7 | dose-notifications.css (14) | `/* ---------- notifikasi (dose-notifications) ---------- */` (added) | 2703–2765 | 1944 | yes |
| 8 | dose-reconciliation.css (14) | `/* ---------- rekonsiliasi (dose-reconciliation) ---------- */` (added) | 2766–2829 | 1797 | yes |
| 9 | dose-users.css (15) | `/* ---------- pengguna (dose-users) ---------- */` (added; its sub-headers kept) | 2830–2942 | 2847 | yes |
| 10 | dose-system.css (16) | `/* ---------- sistem (dose-system) ---------- */` (added) | 2943–3035 | 2811 | yes |

Method: copies of the ten sources and of globals.css were taken to `/tmp` before any change; the insertion was done by a script (split each file at its first newline, assert the dropped line is the `Task NN … temporary stylesheet …` comment, prepend the header where the file had none, append one blank separator line). Verification was a separate script, run **before** deleting the sources: each section was extracted from the merged globals.css between consecutive headers, the added header line and the trailing blank separator stripped, and the result compared to the source with line 1 removed: **10/10 identical**. Also: everything before the first inserted byte and everything from `/* ---------- print ---------- */` to EOF is byte-identical to the pre-merge file; `diff` old→new shows additions only (898 added lines, 0 removed/changed). Hallmark stamp/critique lines 1–4 unchanged (same md5 before/after).

Note: queue and stock carry their own header after the file's blank line 2, so those two sections are preceded by two blank lines; kept as is to stay byte-identical to the source.

### Imports removed (one line each, nothing else changed; `diff` shows a single `d` per file)

| File | Line removed |
| --- | --- |
| queue-screen.tsx | 6 `import '@/styles/dose-queue.css';` (`import '@/styles/queue.css';` on line 5 kept) |
| product-admin-panel.tsx | 20 `import '@/styles/dose-products.css';` |
| service-admin-panel.tsx | 13 `import '@/styles/dose-services.css';` |
| stock-screen.tsx | 5 `import '@/styles/dose-stock.css';` |
| report-screen.tsx | 14 `import '@/styles/dose-reports.css';` |
| customer-screen.tsx | 6 `import '@/styles/dose-customers.css';` |
| notification-screen.tsx | 22 `import '@/styles/dose-notifications.css';` |
| reconciliation-screen.tsx | 25 `import '@/styles/dose-reconciliation.css';` |
| user-screen.tsx | 23 `import '@/styles/dose-users.css';` |
| system-screen.tsx | 17 `import '@/styles/dose-system.css';` |

### Files deleted

`frontend/src/styles/dose-{queue,products,services,stock,reports,customers,notifications,reconciliation,users,system}.css` (single `rm` each). `frontend/src/styles/` now holds `base.css`, `queue.css`, `tokens.css`.

### Post-merge checks

| Check | Result |
| --- | --- |
| `grep -rn "styles/dose-" frontend/src` | no import left. One hit: a **comment** in `styles/queue.css:2` ("…the integration task, dose-queue.css)"); queue.css is outside this allowlist, left as is (task 07/19 may reword it) |
| Every selector in the ten sections starts with its root class (postcss walk) | 137 selectors, 0 violations (`.dose-stock.dose-stock-form`, `.dose-queue.dose-queue-form` compounds included) |
| Colour literals in globals.css (`#hex`, `rgb(`/`rgba(`/`hsl(`/`oklch(`/`color-mix(`, named colours) | none |
| `transition: all` | none |
| `var(--x)` used in globals.css but not declared in tokens.css/base.css/globals.css/queue.css | none (the three next/font variables are only referenced in tokens.css) |
| `!important` in merged sections | none |
| Cascade-order audit (new) | Before the merge the dose files loaded **after** all of globals.css (component imports follow the layout's import), and dose-queue.css after queue.css. Now they sit before `print` and `management screens`, and before queue.css. A postcss script (`.hallmark/after-integration/logs/cascade-check.js` + `.out`) listed every equal-specificity pair (merged rule vs later rule in globals.css, and dose-queue vs queue.css) with a shared property; each pair was checked against the class lists in the TSX. **No element is matched by both rules of any pair**, so no declaration changes winner; queue.css vs dose-queue: 0 pairs. Built CSS (`.next/static/chunks/*.css`) confirms order: receipts → queue → products → … → system → `@media print` → `.tabs`. |

## 2. Checks (Part B), from `frontend/`

| Command | Result | vs baseline |
| --- | --- | --- |
| `npm run typecheck` | exit 0 | same |
| `npm run lint` | exit 0: 0 errors, 1 warning `qris-panel.tsx:8:10 'redirect'` | same |
| `npm test` | 142 tests, 142 pass, 0 fail | same |
| `npm run build` | exit 0, 15 static pages + 2 dynamic routes, no warnings (`.hallmark/after-integration/logs/build.log`) | same |
| `GOROOT=/usr/local/go npm run test:e2e` (full, run 1) | 24 pass / 4 fail (`logs/e2e-full.log`) | see below |
| same, rerun of `e2e/categories-ui.spec.ts` only | 2 pass / 2 fail (`logs/e2e-rerun-categories-ui.log`) | |
| **Counted result** | **25 pass / 3 fail** | **identical to baseline; no new failure** |

Run 1 failures:
- `categories-ui.spec.ts:5` and `:100`: `expect(page).toHaveURL(/\/kasir/)` received `http://127.0.0.1:3100/login` (login hydration flake). On rerun both reach the page and fail at their **baseline** assertions: `:5` `.catalog-item` toHaveCount expected 2, received 20; `:100` toHaveCount expected 18, received 20 (seed-data count assumptions). Error context: `frontend/test-results/categories-ui-Kasir-catego-7ff6f-ve-salon-services-unchanged/`, `frontend/test-results/categories-ui-cashier-uses-e29ba-pen-category-administration/`.
- `categories-ui.spec.ts:38`: login flake (`/login`) in run 1; **passes** on rerun.
- `pos.spec.ts:220`: `getByText('Halaman 2 dari 2', { exact: true })` not found (baseline pager/seed assumption). Its run-1 artifacts were overwritten by the rerun (Playwright empties `test-results/`); the failure text is in `logs/e2e-full.log`.

Passing specs of note: `management.spec.ts:56` (label lookups inside the products fieldsets, flagged in the 09 review), `management.spec.ts:25` (every management screen on both lines, no `.notice-error`, no page overflow), all of `tablet.spec.ts`, `pos.spec.ts:18` (body font).

Not reached (unchanged from baseline): `categories-ui.spec.ts:13–15` selected-chip colours (task 17's approved migration) and `pos.spec.ts:267` (after the `:220` failure point).

Disposable `lia_frontend_e2e_*` databases were created and dropped by the runner; mock gateway only; notification provider disabled. `frontend/next-env.d.ts` restored with `git show HEAD:frontend/next-env.d.ts > frontend/next-env.d.ts` after build, after each e2e run and after the capture; `git diff` for it is empty.

## 3. Capture (Part C)

- Folder: `.hallmark/after-integration/` (copies of `.hallmark/baseline/capture.config.ts` and `capture.spec.ts`, unmodified; the baseline folder was not written).
- Temporary symlink `.hallmark/after-integration/node_modules -> ../../frontend/node_modules` created, run done, link removed (`rm` of the link only). No `NODE_PATH`.
- Command: `GOROOT=/usr/local/go npm run test:e2e -- --config "$PWD/../.hallmark/after-integration/capture.config.ts"` from `frontend/`.
- Result: **12 passed (7.2 min)** on the first run, no login hang (`logs/capture-run1.log`). Manifest: 225 entries, 218 captured / 7 uncaptured, the same counts as the baseline; 501 PNGs under `screens/`.
- Inventory check: `scroll.scrollWidth > clientWidth` on **0** of the captured pages (no page-level horizontal overflow). Link sets (href + text, digits/UUIDs normalised) equal the baseline except run-specific short receipt ids.

### Visual inspection (obvious defects only; nothing fixed)

Viewed: kasir order-with-items 1440/1024/390 (catalogue + order view) and catalog-loaded 390, payment dialog cash-entered 1024 and QRIS 390, paid receipt 1440, QRIS pending 390, struk list 1024, antrean in-service 1440 + add dialog 1024 (salon), katalog Kategori 1440 + Produk 1024/1440 + Produk add dialog 1024, katalog Layanan 1024 (salon), stok populated 1024 + movement dialog 1440, laporan populated 1024, pelanggan 1440 + add dialog 1440, notifikasi populated 1440, rekonsiliasi populated 1024, pengguna 1024 + edit dialog 1024, sistem 1440, login wrong-credentials 1024, 404 1440. Paths are under `.hallmark/after-integration/screens/`.

| # | Defect | PNG | Likely owner |
| --- | --- | --- | --- |
| 1 | One-word status badge splits mid-word: "Akt / if" (1024) and "Akti / f" (1440) in the Status column, even with plenty of free row width. Cause: `.badge { overflow-wrap: anywhere }` (shared, globals.css status pills) makes the badge's min-content one character and the register gives the Status column no `white-space: nowrap`/min width. Layanan (10) and Pengguna (15) badges render whole. | `owner-kedai/katalog__tab-produk__1024.png`, `…__1440.png`, `owner-kedai/pelanggan__default__1440.png` | 09 (products register) and 13 (customers register); root cause in 02 (`.badge`) |
| 2 | At 1024 the register is wider than the content box: the actions column is cut at the right edge ("Arsip…", "Nonaktifk…", head "Ti…"/"Tind…"); reachable only by scrolling the `.table-wrap` horizontally (no page overflow). | `owner-kedai/katalog__tab-produk__1024.png`, `owner-kedai/pengguna__default__1024.png` | 09, 15 |
| 3 | Same at 1024 on Rekonsiliasi: amount column ("Jum…", "Rp 10.0…") cut at the right edge, reachable by horizontal table scroll. The "Hasil" select and "Muat ulang" sit lower than the search field because the search hint pushes the row (labels misaligned). | `owner-kedai/rekonsiliasi__populated__1024.png` | 14 |
| 4 | Display-face totals render the thousands separator as a wide spaced glyph: "Rp 40 . 000", "Rp 60 . 000", "Rp 20 . 000" (body-face amounts read "Rp 40.000"). Likely `font-variant-numeric: tabular-nums` on Schibsted Grotesk giving the period a figure-width advance. | `owner-kedai/kasir__order-with-items__1440.png` (order total), `kasir__payment-dialog-cash-entered__1024.png`, `struk-id__paid-receipt__1440.png`, `laporan__populated__1024.png` | 01 (display face/numeric features), surfaced by 04/05/06/12 |
| 5 | 390 kasir catalogue: the pager wraps so "Berikutnya" drops to its own line under "Sebelumnya / Halaman 1 dari 4". | `owner-kedai/kasir__order-with-items__390.png` (bottom of page) | 04 (catalogue pager) / 02 (`.pager`) |
| 6 | 390 header: the "Unit usaha" / Keluar / Menu row starts indented (~48px) instead of on the 16px page edge. | `owner-kedai/kasir__order-with-items__order-view__390.png`, `struk-id__qris-pending-receipt__390.png` | 03 |
| 7 | QRIS pending receipt 390: "Status pembayaran" value drops to its own line while the next row ("Status transaksi") stays inline; disabled "Cetak struk" is light text on a mid-green fill (low contrast; disabled, so exempt, but hard to read). | `owner-kedai/struk-id__qris-pending-receipt__390.png` | 06 (receipt rows); disabled primary look is 02 |
| 8 | Disabled primary actions in dialogs ("Simpan pergerakan", "Simpan produk", "Simpan", "Simpan perubahan") are near-white text on pale green, hard to read. | `owner-kedai/stok__tab-riwayat-pergerakan-dialog-catat__1440.png`, `katalog__tab-produk-dialog-tambah__1024.png`, `pelanggan__default-dialog-tambah__1440.png`, `pengguna__default-dialog-ubah__1024.png` | 02 (`.btn-primary:disabled`) |
| 9 | Struk list: the "Dibatalkan setelah pembayaran" badge wraps to two lines inside a heavy box (minor). | `owner-kedai/struk__populated-list__1024.png` | 06 |

Observed and judged fine: dialog footers on-screen in every dialog viewed (incl. 390 payment sheet); queue register/count strip, stok available band, laporan summary, sistem rows and neutral "Terkonfigurasi" badge render as their handoffs describe; login, 404 OK. Observation only (not counted as a defect, token decision): warning notices (Sistem production warning, QRIS "Menunggu konfirmasi") use a dashed boundary on the pale mint wash, the same wash family as the success notice.

None of these come from the merge: the cascade audit shows no change of winning declaration, and #1/#2/#3 are column/primitives behaviour the parallel lane could not see without a browser.

## 4. What task 17 (and the reviewer) must know

- globals.css is again the single component stylesheet besides the pre-existing queue.css (tokens.css/base.css are imported by it). Screen sections 07, 09–16 now live between the receipts block and print, in task order; edit them in place.
- E2E is at baseline (25/3 after one flake rerun). The three baseline failures stop before `categories-ui.spec.ts:13–15` and `pos.spec.ts:267`, so the approved colour-assertion migration in `categories-ui.spec.ts` is still not exercised by a passing run.
- Fresh after-state artifacts for visual tests/diffs: `.hallmark/after-integration/` (same structure as the baseline: `screens/`, `inventory/`, `aria/`, `manifest.json`). `render-inventory.mjs` was not copied/run.
- Visual defects above go back to their owners (09/13/02 badge split is the most visible); they are not task 17's to fix.
- The `queue.css:2` comment still mentions `dose-queue.css`.
- `frontend/test-results/` holds only the categories-ui rerun artifacts (Playwright empties it per run).

## 5. Files written by this task

- `frontend/src/app/globals.css` (ten inserted sections only)
- the ten components above (one import line removed each)
- deleted: the ten `frontend/src/styles/dose-*.css`
- `frontend/next-env.d.ts` (restored to HEAD bytes; no diff)
- `.hallmark/after-integration/` (capture config/spec copies, screens, inventory, aria, manifest, seed-note, pw-output, `logs/`: capture-run1, e2e-full, e2e-rerun-categories-ui, build, cascade-check.js/.out)
- `docs/hallmark-plan/runs/INT.md` (this file)

## Reviewer decision (orchestrator, anthropic/claude-opus-5-5)

**ACCEPTED BY REVIEWER.** Verified: globals.css diff is additions only (no removed lines), ten sections before the print block; exactly the ten temporary imports removed; ten temporary files deleted; queue.css kept. Worker evidence: typecheck/lint/unit/build at baseline; full e2e 25/3 identical to baseline after one flake rerun; `management.spec.ts:56` passes. Reviewer inspected after-integration PNGs and confirmed defects 1, 2, 3, 4 and 8 visually (badge "Akt/if" split; actions column cut at 1024 in produk/pengguna; rekonsiliasi amount cut and toolbar misaligned; "Rp 40 . 000" display-total spacing; pale disabled primary). Defects go to one bounded correction batch (task COR), owner-scoped by selector.
