# Correction batch COR-3: task 18 closure items

Status: **READY FOR REVIEW** (not self-accepted).

Worker: anthropic/claude-opus-5-5, the only writer. No sub-agents. No commit, stash, reset or checkout. I did not start or stop any containers and did not touch the `pos` database. No TSX or test files were edited.

## Files written

- `frontend/src/app/globals.css`: the stamp head (lines 2, 4, plus a new non-Hallmark pointer comment on line 5), and the rules for M1, O1, O2 and O6, each edited in place in its owner's block.
- `frontend/src/styles/tokens.css`: the stamp head (lines 2, 4, plus the 7b waiver on line 5) and the `--color-glint` declaration.
- `frontend/src/styles/base.css`: the stamp head (lines 2, 4, plus the 26b waiver on line 5).
- `frontend/src/styles/queue.css`: one Hallmark pointer line at the top of the file. Comment only.
- `frontend/next-env.d.ts`: restored from HEAD after every runner invocation. `git status` shows it clean.
- `.hallmark/cor3/`:
  - `cor3.config.ts` and `cor3.spec.ts` (helpers copied from task 18's observe files)
  - `screens/`, `evidence/`, `pw-output/`
  - `logs/`: the sloplint before/after logs, typecheck, lint, dose-visual, full e2e, the observation runs, and `cor3.diff`, the exact diff of this batch against the files as they were before it.
- `docs/hallmark-plan/runs/COR3.md`: this file.

Line numbers below refer to the files after this batch.

## Fixes

| # | Owner | Selectors / lines changed | Evidence | Verdict |
| --- | --- | --- | --- | --- |
| M1 | 02 | **`globals.css:142` `.btn:disabled, .btn[aria-disabled='true']`**: adds `--btn-bg: var(--color-paper-3)`, `--btn-fg: var(--color-ink-2)`, `--btn-line: var(--color-control-border)` and `cursor: not-allowed`. It keeps `opacity: .55` and `box-shadow: none`. The comment is updated. **`globals.css:1610` `.chip:disabled`**: adds `background: var(--color-paper-3)`, `color: var(--color-ink-2)` and `cursor: not-allowed`, and keeps `opacity: .55`. **`.btn-primary:disabled` is byte-identical to COR.** | sloplint: the 39a FAILs are gone. Screenshots: `.hallmark/cor3/screens/kasir-pager-disabled-secondary-1440.png` (disabled "Sebelumnya" beside enabled "Berikutnya"), `kasir-chips-disabled-1440.png`, `kasir-disabled-primary-1440.png`. Computed styles: `evidence/01-kasir-disabled.json`. | **Fixed.** A disabled secondary is now a pale mint-grey plate (paper-3) with a grey ink-2 label and no rim. The enabled secondary is a white surface with an ink label and a rim (computed background `lab(92.4 …)` against `lab(99.1 …)`). The disabled chip is a pale plate with a grey label, distinct from the white live chip and from the mint, ink-ruled selected chip. Cursor is `not-allowed` and height 56px everywhere. The disabled primary computes exactly as COR set it: paper-3, ink-2, control border, opacity .55, no shadow, `not-allowed`. Its plate now matches every disabled button, so "disabled" reads the same on every variant. No dashed edge: `.chip-more` already uses dashed as its own marker, and dashed on `.btn:disabled` would also have changed the primary's look. |
| M2 | 01 (06 for print) | **`tokens.css:5`**: `/* Hallmark · waive 7b · surface: absolute only where the contract fixes it, --color-qr-frame, --color-print-paper and --color-print-ink, read by .qr-frame and the @media print token map in globals.css; 40 and 41 pass on screen · the QRIS code must scan as pure black on its white frame and the printed receipt is black ink on white paper, as the contract fixes */`. **`tokens.css:20`**: `--color-glint: oklch(100% 0 0)` → `oklch(99.5% 0.005 88)`, the paper hue at minimal chroma. In sRGB that is ≈ (254.8, 253.3, 249.7), which is in gamut and still lighter than the surface `oklch(99.2% 0.008 88)`. **`base.css:5`**: a 26b waiver (see Notes). **`globals.css:5`**: a plain pointer comment to both waivers. | `logs/sloplint-before.log` against `logs/sloplint-after.log` | **Fixed.** 7b is waived on the record. sloplint's guard for 7b requires the stamp to say `surface: absolute`; the waiver's evidence field states it and limits it to the QR frame and print. One waiver line in `tokens.css` covers both contexts, because `globals.css` imports `tokens.css`. A second 7b line in `globals.css` would be rejected under "one waiver per gate". REFLEX 22 is fixed by the tint rather than waived. The glint still reads as a highlight on the green primary (`kasir-enabled-primary-1440.png`). |
| O1 | 02 (verify with 15) | **`globals.css:3375` `.table-wrap`**: adds `scroll-padding-inline: var(--s1) var(--s5)` and a comment. `position: relative`, padding and margin are unchanged. | `screens/table-focus-last-{pengguna,katalog,pelanggan}-{360,390}.png`; `evidence/03-table-focus-360.json`, `03-table-focus-390.json`, `05-probe-pengguna.json` | **Fixed.** Pengguna "Nonaktifkan akun Owner" at 360: scrollLeft 597 of 597, button right 344 ≤ wrap 348, the ring fits (`ringFitsInsideWrapX: true`). Before: 591 of 597, right 350. Katalog and Pelanggan at 360, and all three at 390, also fit. Page scrollWidth equals the viewport. **Why the padding is end-weighted:** the probe showed that keyboard focus on "Ubah" (hidden) centres it at scrollLeft 591. Tab to "Nonaktifkan" then does not scroll at all, because Chrome leaves an element that is already partly visible where it is. A symmetric `var(--s2)` therefore changed nothing (first try, `logs/cor3-run1.log`). The end-weighted padding moves the centre toward the start, so focusing the row's first action already reaches the end. |
| O2 | 06 | **`globals.css:2108`** (inside the ≥64rem block): the existing `.dose-receipts .receipt-ledger-num { text-align: right }` became `.dose-receipts .receipt-ledger-num, .dose-receipts .receipt-ledger .record-amount { text-align: right; padding-inline-end: var(--s4) }`, with a comment. The grid template and `gap` are unchanged. | `screens/struk-ledger-1440.png`, `struk-ledger-1024.png`; `evidence/02-struk-ledger-{1440,1024}.json` | **Fixed.** The Total figure now ends 28px before the first status badge (12px gap + 16px). Before it was 12px. The header "Total" text right edge equals every row amount's right edge (584.2 at 1440), and the status header starts where the status cells start (`headerAligned: true` at both widths). No page overflow at 1024 or 1440. Padding on the Total cells was used because a CSS grid gap is uniform. A spacer track would break the auto-placement of the `display: contents` meta cells. |
| O4 | 01 | Stamp line 2 in `tokens.css`, `base.css` and `globals.css`: `dose: white ground` → `dose: warm-paper ground`. Line 4 (critique) rewritten in all three to describe the final state: `P3 H4 E4 S4 R4 V3 · weakest: V`. | file heads | **Done**, comments only. S rose 3 → 4 because the signature is now drawn: tray, ledger, total and the green pay action. E rose 3 → 4 because the gates now pass with 0 FAIL and no open REFLEX. The weakest axis is now V: structure follows the kept app shell by contract (`redesign: restyle`). |
| O5 | 07 | **`queue.css:1`**: `/* Hallmark · stamp and critique: see ../app/globals.css lines 1 to 4 (shape: app screen · theme: Dose (by request) · redesign: restyle); this sheet only adds the Antrean register rows */` | file head; sloplint after | **Done**, comment only. It starts with `/* Hallmark`, which is the form gate 20 reads. It contains no `· waive`, so it is not parsed as a waiver. |
| O6 (edge half) | 06 | **`globals.css:1867` `.receipt`**: `box-shadow: var(--shadow-card)` removed. The comment says the sheet keeps a defined rule edge. | `screens/struk-paid-receipt-1440.png`; `evidence/04-receipt.json` | **Fixed.** On screen: `box-shadow: none`, `1px solid` rule edge, 14px radius. Under print media: no shadow, border 0, black on white (unchanged). Finish F24 no longer reported. `::selection` and scrollbars were not touched (F16 stays a WARN). |

No literal colour was added outside `tokens.css`. There is no `transition: all`. Heights are unchanged (56px secondary, 64px primary, 56px chips). No property that affects layout changed on the disabled states.

## Commands and results

| Check | Before | After |
| --- | --- | --- |
| Static sloplint, run from the repo root with `--scope app` | **2 FAIL, 38 REFLEX, 6 WARN** (`logs/sloplint-before.log`, same as task 18) | **0 FAIL, 0 REFLEX, 5 WARN, 36 WAIVED** (`logs/sloplint-after.log`) |
| `npm run typecheck` | exit 0 | exit 0 (`logs/typecheck.log`) |
| `npm run lint` | 0 errors / 1 warning | 0 errors / 1 warning, the same `qris-panel.tsx:8:10 redirect` (`logs/lint.log`) |
| `GOROOT=/usr/local/go npm run test:e2e -- e2e/dose-visual.spec.ts` | 21/21 | **21/21** (`logs/dose-visual-run1.log` after M1/M2, and `logs/dose-visual.log` after all fixes) |
| Full `GOROOT=/usr/local/go npm run test:e2e` (one run, no flake) | 46 passed / 3 failed | **46 passed / 3 failed** (2.0 min, `logs/e2e-full-run1.log`). See below. |
| COR-3 observation config (`--config …/.hallmark/cor3/cor3.config.ts`) | | 8/8 passed (`logs/cor3-run3.log`; earlier runs are `cor3-run1.log`, `cor3-run2.log` and `cor3-probe1.log`) |

The 36 WAIVED are 35 × 7b plus 1 × 26b. Of the 7b findings, 31 are in the `@media print` token map and print rules, 1 is `.qr-frame`, and 3 are the tokens themselves.

Remaining WARNs, all Finish findings and all pre-existing:

- F3 (`globals.css:460`, `base.css:43`): no `text-wrap: balance`.
- F7 (`globals.css:54`): shared control recipe.
- F16 (both contexts): `::selection` and scrollbars unthemed. Excluded by the brief.

F24 is gone.

The 3 full-suite failures are the known baseline seed-data failures, with the same assertions:

- `categories-ui.spec.ts:5`: expected 2, received 20.
- `categories-ui.spec.ts:116`: expected 18, received 20.
- `pos.spec.ts:220`: "Halaman 2 dari 2" not found.

No new failure. The login-hydration flake did not occur in any run; the warm-up test stayed in the observation config anyway.

Every runner invocation created and dropped its own `lia_frontend_e2e_*` database. The temporary symlink `.hallmark/cor3/node_modules` was removed after the last observation run (`rm` of the link only). `NODE_PATH` was never set.

## Skipped items

None. All fixes in the brief were done inside their named rules. O3 and the `::selection` half of O6 were not in scope for this batch.

## Notes for the reviewer and the task-18 verifier

- **26b waiver.** sloplint's static sweep also reported REFLEX 26b, "no `:active` styling anywhere". It is reported against the `src/styles/` group (`tokens.css`, `base.css`, `queue.css`), which has no `:active` rules of its own. Task 18 had dismissed this as a per-file false positive, but sloplint has no dismissal for a REFLEX. To meet "no unwaived REFLEX", I waived it in the `base.css` stamp, using the guard's own evidence: no markup and no `aria-disabled` in those sheets, and the pressed states live in `globals.css`. With it, the stylesheets carry 2 waived gates (7b, 26b), below sloplint's house-style limit of 3.
- **Disabled chip screenshot.** No disabled chip can be reached with the seed data. The only one in the TSX is "Muat … halaman kategori lagi" while it loads. Test 01 therefore sets `disabled` on one chip in the live DOM, for the screenshot and its computed style only, and then removes it. No source was changed.
- **O1 robustness.** The table-focus fix relies on how Chrome scrolls on focus: it centres a hidden element and leaves a partly visible one alone. With `var(--s5)` end padding the centre sits 10px toward the start. That leaves margin for longer "Ubah"/"Nonaktifkan" labels, and Katalog and Pelanggan land at their maximum scroll either way. Other engines were not checked.
- The render tier of sloplint is still unrun (no puppeteer-core), as in task 18.

## Reviewer decision (orchestrator, anthropic/claude-opus-5-5)

**ACCEPTED BY REVIEWER (pending task-18 confirmation).** Diff limited to: `.btn:disabled`/`[aria-disabled]` and `.chip:disabled` neutral plates (M1; `.btn-primary:disabled` byte-identical to COR); stamp/waiver comment lines in tokens.css, base.css, globals.css plus `--color-glint` → oklch(99.5% 0.005 88) (M2, O4); `.table-wrap` scroll-padding-inline (O1, `position: relative` kept); `.dose-receipts` Total padding (O2); queue.css stamp pointer (O5); `.receipt` shadow removed (O6 edge half). Waivers: 7b scoped to QR frame and print map (CONTRACT-mandated pure black/white); 26b on token/base/queue sheets that carry no interactive markup, with a recorded reason. Worker evidence: sloplint static 0 FAIL / 0 unwaived REFLEX; typecheck/lint baseline; dose-visual 21/21; full e2e 46/3 baseline.
