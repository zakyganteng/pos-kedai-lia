# Task BTN handoff: Dose button recipe (post-acceptance user request)

**Status: READY FOR REVIEW** (anthropic/claude-opus-5-5). Not accepted. No blockers. No TSX, test or config edits. No dose-visual assertion conflicted with the recipe.

Request: user chose option A, "Dose reference" (/tmp/btnproto/compare.png, `.optA` in /tmp/btnproto/index.html). The recipe follows dose.md "Controls" and the `.btn` / `.btn--primary` / `.btn:active` build hint.

## 1. Changed files

| File | Change |
| --- | --- |
| `frontend/src/app/globals.css` | `buttons` block only (lines 71–238), edited in place. Every diff hunk sits between l.73 and l.238. Nothing outside the block changed. |
| `frontend/src/styles/tokens.css` | One new token after `--shadow-lift`: `--shadow-key: 0 6px 14px -6px oklch(36% 0.06 165 / 0.35)`. |
| `design.md` | §3 heading-row treatment: "tabular lining figures" → "proportional figures (display totals, counts and the queue number are not tabular)". §7: the "Secondary buttons use ink text and visible control borders…" bullet is replaced by the Dose key description. |
| `docs/DOSE-REDESIGN-VERIFICATION.md` | Appended §20 "Post-acceptance change: Dose button recipe (user request)". |
| `.hallmark/buttons/` | Capture config/spec copies, `screens/`, `inventory/`, `aria/`, `manifest.json`, `logs/`, and `compare/` (side-by-side sheets and synthetic state renders). |
| `frontend/next-env.d.ts` | Restored to HEAD after every dev/build/e2e run. `git status` shows it clean. |

**Why a token was added:** the cast shadow needs its own colour and geometry. No existing token supplies a shadow colour on its own: `--shadow-card` and `--shadow-lift` are complete multi-layer lists, too large for a 56px key. Deriving it from `--color-ink` with `color-mix` would have moved it away from the approved render. `--shadow-key` keeps the exact approved value. It is the only new token.

## 2. Final recipe

Custom properties on `.btn` (each variant only swaps these):

`--btn-bg`, `--btn-bg-hover`, `--btn-bg-press`, `--btn-fg`, `--btn-line` (CSS border colour; `transparent` on live keys), `--btn-ring`, `--btn-ledge`, `--btn-glint`, `--btn-cast` (`var(--shadow-key)`), `--btn-sink` (`var(--press-depth)`), and the composed `--btn-key-up` / `--btn-key-down`.

- `--btn-key-up` = `inset 0 1px 0 glint, 0 0 0 1px ring, 0 var(--press-depth) 0 ledge, cast`
- `--btn-key-down` = `0 0 0 1px ring`

| Variant / state | Recipe |
| --- | --- |
| `.btn` (clear/secondary; also `btn-secondary`, `btn-info`) | Surface fill, ink label, 1px **transparent** border (box size unchanged), ring and ledge `--color-rule`, glint `--color-glint`, cast `--shadow-key`. |
| hover (`@media (hover: hover)`) | `background-color: --btn-bg-hover` (clear: paper-2). Ring/ledge unchanged. |
| `:active` (not disabled/aria-disabled/aria-busy) | `background-color: --btn-bg-press` (clear: paper-3), `box-shadow: --btn-key-down` (no ledge, no cast), `transform: translateY(--btn-sink)` = 3px. |
| `:focus-visible` | `inset glint, 0 0 0 1px ring, 0 3px 0 ledge, 0 0 0 --focus-ring-offset --color-focus-gap, cast`. The base.css outline is unchanged (2px `--color-focus`, offset 2px). |
| `:focus-visible:active` | `--btn-key-down, 0 0 0 --focus-ring-offset gap` plus the 3px sink. |
| `:disabled`, `[aria-disabled='true']` | `--btn-bg: paper-3`, `--btn-fg: ink-2`, `--btn-line: control-border` (visible 1px edge), `opacity: .55`, `background-image: none`, `box-shadow: none`, `transform: none`, `cursor: not-allowed`. |
| `[aria-busy='true']` | `--btn-key-up: --btn-key-down` (ring only, flat), `--btn-sink: 0px`, `cursor: progress`. The `:active` selectors exclude `[aria-busy='true']`, so it is not pressable. |
| `.btn-primary` | `background-color: --color-accent` (bg), hover `accent-deep`, press `accent-press`. Label `accent-ink`. Ring and ledge `accent-deep`. Glint `color-mix(in oklab, var(--color-glint) 25%, transparent)`. Shade: `background-image: linear-gradient(transparent, var(--btn-foot))` with `background-origin: border-box`. `--btn-foot` is `accent-deep` at rest and `accent-press` on hover/press. At rest this paints exactly accent → deep. `background-color` still computes to accent, which the dose-visual test checks. |
| `.btn-primary:disabled` / `[aria-disabled]` | Same three plate variables as COR (byte-identical declarations). The shared disabled rule removes the gradient and shadow. |
| `.btn-quiet` | Transparent fill, ring/ledge/glint `transparent`, `--btn-cast: 0 0 0 transparent`, `--btn-sink: 0px` (no sink). Hover wash `--color-hover`, press wash `--color-press`. Underlined, hover colour accent-deep (unchanged). |
| `.btn-danger` | Surface fill, ink label (`--color-error`). Ring and ledge `--color-error-border` (ink). Hover `--color-error-wash`, press paper-3. Distinct from the clear key: ink edge at about 15:1 against the pale rule edge. Never green, never filled. |
| `.btn-pay`, `.btn-tall`, `.btn-row`, `.stepper button:active` | Unchanged. |

Transition: `transform var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out)`. No box-shadow, outline or `all` transition. The base.css reduced-motion rule zeroes the duration. The dose-visual reduced-motion test passes.

## 3. Selectors changed (all in the buttons block)

`.btn`, `.btn:hover…` (hover media), `.btn:active…` (selector gains `:not([aria-busy='true'])`), `.btn:focus-visible`, `.btn:focus-visible:active…` (gains `:not([aria-busy='true'])`), `.btn:disabled, .btn[aria-disabled='true']`, `.btn[aria-busy='true']`, `.btn-primary`, **new** `.btn-primary:hover…` (inside `@media (hover: hover)`), **new** `.btn-primary:active…`, `.btn-primary:disabled…` (comment only; declarations unchanged), `.btn-quiet`, `.btn-danger`. Removed variables: `--btn-line-hover`, `--btn-rim`, `--btn-shade`, `--btn-ring-w`, `--btn-edge-rest`, `--btn-edge-down`, and `--btn-ring` (the name is reused as the ring colour).

**Old-variable audit:** `grep -n -- '--btn-'` outside l.71–238 finds nothing. Every rule outside the block that targets `.btn` (`.review-bar .btn`, `.dialog-actions .btn`, `.cash-keypad .btn`, `.dose-payment … .btn`, `.dose-recovery .notice .btn(-primary)`, `.filter-bar > .btn`, `.cat-create > .btn`, `.dose-catalog-admin .cat-create .btn-tall`, `.dose-receipt-detail .receipt-actions .btn(-primary)`, `.dose-customers … > .btn`, `.dose-reconciliation … > .btn`, `.data-table .actions .btn + .btn`, print `.btn { display:none }`) sets layout or size only. `.app-menu-toggle` only sets `display`. None needed an edit.

## 4. Visual comparison (before → after)

Before: `.hallmark/after-corrections/screens/…`. After: `.hallmark/buttons/screens/…`. Side-by-side sheets: `.hallmark/buttons/compare/`.

| Screen | Before → after | Verdict |
| --- | --- | --- |
| Kasir order 1440 | `owner-kedai/kasir__order-with-items__1440.png` → same path; sheets `c-kasir1440.png`, `c-kasir1440-order.png` | Green key with shade and deep ledge. "Kosongkan pesanan" is a clear key with a pale ring, ledge and soft shadow. Same size and position. |
| Kasir order 1024 | `owner-kedai/kasir__order-with-items__1024.png` → same; `c-kasir1024.png` | Same as 1440. Hapus, pager and Keluar are clear keys. Layout identical. |
| Payment dialog | `owner-kedai/kasir__payment-dialog-cash-entered__1440.png` → same; `c-pay.png`, `c-pay-zoom.png` | Keypad keys, "Uang pas", Tutup and "Kembali ke pesanan" are clear keys, and "Selesaikan pembayaran" is the green key. Ledge and shadow are not clipped inside `.dialog-body`. Footer unchanged. |
| Header (Keluar) | `owner-kedai/kasir__default__1440.png` → same; `c-header.png` | Clear key beside the select. Same box. |
| Struk detail actions + Batalkan transaksi | `owner-kedai/struk-id__paid-receipt__1440.png` → same; `c-struk.png`, `c-struk-zoom.png` | "Cetak struk" is a full-width green key, and the two return links are clear keys. "Batalkan transaksi" has an ink ring and ink ledge and is clearly distinct and not green. |
| Katalog produk 1024 row actions | `owner-kedai/katalog__tab-produk__1024.png` → same; `c-katalog.png`, `c-katalog-zoom.png`, `c-katalog-bottom.png` | "Ubah" is a clear key and "Arsipkan" (danger) an ink key. Both fit in the 1024 register with the right edge not clipped. The last row and pager show no clipping. |
| Disabled pager button | `owner-kedai/kasir__order-with-items__1440.png` (bottom) → same; `c-kasir1440-pager.png` | "Sebelumnya" is a flat paper-3 plate with a control-border edge and an ink-2 label, beside the raised clear "Berikutnya". The after-corrections before-image predates COR-3's plate. The plate itself is unchanged from COR-3. |
| Login | `anon/login__default__1440.png` → same; `c-login.png` | "Masuk" is the green key. Panel and fields are unchanged. |
| Void dialog (extra) | `owner-kedai/struk-id__void-dialog__1440.png` → same; `c-void.png` | Disabled destructive is the neutral plate, and "Kembali" and "Tutup" are clear keys. |
| Synthetic state sheet (real globals.css) | `compare/states-rest.png`, `states-focus-primary.png`, `states-focus-danger.png`, `states-pressed-primary.png` (`states.html`, `shot.mjs`) | Every variant at rest, plus focus, pressed and busy. Pressed computes `matrix(1,0,0,1,0,3)`, `box-shadow: 0 0 0 1px deep`, bg accent-press. |

**Layout check:** all 116 captured screenshots were compared by pixel dimensions. 114 match exactly. The two that differ, `pengguna__default__1024/1440` (926 → 768/900 px tall), come from seed data. The before run's database held two extra `[BASELINE] … dua unit` users, as `c-pengguna.png` shows, so it is not a CSS change.

## 5. Commands and actual results (from `frontend/` unless noted)

| Command | Result |
| --- | --- |
| `npm run typecheck` | exit 0 (pass) |
| `npm run lint` | 0 errors, 1 warning (`qris-panel.tsx:8:10 'redirect'`), at baseline |
| `npm test` | tests 142, pass 142, fail 0 |
| `npm run build` | exit 0 |
| `GOROOT=/usr/local/go npm run test:e2e -- e2e/dose-visual.spec.ts`, run 1 | 21 failed at 0ms: the shared-setup login hydration flake (`Execution context was destroyed` in `hydrated()`). Log: `.hallmark/buttons/logs/dose-visual.log` |
| same, rerun | **21 passed** (`logs/dose-visual-2.log`) |
| `GOROOT=/usr/local/go npm run test:e2e` (full) | **46 passed / 3 failed**: `categories-ui:5` (count 2 vs 20), `categories-ui:116` (count 18 vs 20), `pos:220` (`toBeVisible` pager). Baseline seed-data failures only (`logs/full.log`). |
| `node …/sloplint.mjs frontend/src/app/globals.css frontend/src/styles/tokens.css frontend/src/styles/base.css frontend/src/styles/queue.css --scope app` (repo root) | **0 FAIL, 5 WARN, 36 WAIVED**, no REFLEX. Same counts and WARN list as COR-3 (`logs/sloplint-after.log`). |
| Capture: `ln -s ../../frontend/node_modules .hallmark/buttons/node_modules`; `GOROOT=/usr/local/go npm run test:e2e -- --config "$PWD/../.hallmark/buttons/capture.config.ts" -g "anonymous\|owner / kedai: kasir states\|owner / kedai: every screen"`; `rm` symlink | 3 passed (1.6m), 116 PNGs (`logs/capture-run1.log`). Symlink removed. |
| `git show HEAD:frontend/next-env.d.ts > frontend/next-env.d.ts` after build and each e2e run | clean |

No containers were started or stopped. Port 3000 was not used by me (the e2e runner manages its own server). No NODE_PATH. Disposable `lia_frontend_e2e_*` databases were created and dropped by the runner.

## 6. Notes for the reviewer

- **Focus at the bottom edge.** The base outline offset stays 2px. On the sides and top: ring (1px), then a surface gap (1px), then the outline. At the bottom, 1px of the 3px ledge shows below the ring and meets the outline, with no gap there. On the green key the deep ledge therefore touches the green outline at the bottom only (`compare/states-focus-primary.png`). Widening the offset to clear the ledge (5px) would push the ring to 7px and clip it inside `.table-wrap`'s 4px padding, which undoes COR-3 O1. I kept 2px. If full separation is wanted, the alternative is to paint the gap over the ledge on focus, which hides the ledge while focused.
- **Clear key boundary.** As in option A, the clear key's ring and ledge use `--color-rule` (about 1.4:1 against paper). The button is identified by its text, fill, ledge and shadow. 01.md says "rule colour never draws an input or button boundary", and design.md §2 still lists `--color-control-border` as the "secondary-button boundary". Option B was the version that kept that rule. The user explicitly chose A. I left §2 alone (outside the allowlist). The orchestrator may want to update that row.
- **Danger weight.** The danger key is 1px ring + 3px ledge in ink, with the same geometry as the clear key. It is told apart by its ink edge, not by a 2px ring. A 2px ring would have needed a spread ledge and would have hidden behind the focus gap.
- **Primary hover/press.** Hover paints deep → press, and press is flat accent-press, sunk 3px. Gradient images do not interpolate, so the foot change on hover is instant, while `background-color` eases over 120ms.
- **Doc fix (orchestrator decision 2):** design.md §2 `--color-control-border` row now limits it to inputs and selects (and the disabled plate edge), and says buttons use the Dose key edge (1px `--color-rule` ring, 3px ledge, `--shadow-key`) with the destructive key on the ink error boundary. The sentence under the table does not repeat the rule, so it is unchanged. The `--color-rule` row now names the button key's ring and ledge as its one control use.
- `aria-busy` is still unused by callers. The `.btn:focus-visible` shadow list is explicit, so a focused busy key would show its ledge (same as before this task: busy was not special-cased under focus).

## Reviewer decision (orchestrator, anthropic/claude-opus-5-5)

**ACCEPTED BY REVIEWER.** Diff: globals.css buttons block only (Dose key: transparent 1px border, outer 1px ring, 3px ledge, glint, `--shadow-key`; primary accent→deep shade; danger ink ring/ledge; quiet flat; disabled plates unchanged; press = translateY sink, transform/background-color transitions only), one new token `--shadow-key`, design.md §7 button wording, §3 numerals sentence and the §2 `--color-control-border` / `--color-rule` rows, verification report §20. Reviewer viewed compare sheets (kasir order tray, payment dialog keypad/footer): matches the chosen option A, no layout movement. Decisions: focus ring touching the ledge at the bottom accepted; danger edge 1px/3px accepted. Worker evidence: typecheck/lint/unit/build at baseline, dose-visual 21/21, full e2e 46/3 (baseline), sloplint 0 FAIL / no REFLEX.
