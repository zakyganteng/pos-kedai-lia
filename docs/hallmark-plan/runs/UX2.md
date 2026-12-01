# Task UX2 handoff: cash thousand separators, select chevron, header unit key (post-acceptance user request)

**Status: READY FOR REVIEW** (anthropic/claude-opus-5-5). Not accepted. No blockers. No sub-agents. Nothing was committed, stashed, reset or checked out, and no containers were started or stopped. I did not use port 3000. `app-header.tsx` is unchanged (CSS alone was enough, so no ask_question was needed).

Request (LEDGER "Post-acceptance change 2 (UX2)"): (1) "Uang diterima" shows thousand separators; (2) every `.select` gets a token chevron; (3) header "Unit usaha" as option B from `/tmp/btnproto/select2.png`.

## 1. Changed files

| File | Change |
| --- | --- |
| `frontend/src/components/payment-dialog.tsx` | Cash input display and caret only (exact diff in §2). |
| `frontend/e2e/tablet.spec.ts` | The three approved expected strings (§3). The `''` assertion is unchanged. |
| `frontend/src/app/globals.css` | Form controls block: a new `.select` rule; the hover rule's `background` → `background-color`; a new `.select:disabled` rule. Header block: `.header-right`, `.line-pick` and its children, `.line-static`, edited in place (§4). Nothing outside these two blocks. |
| `design.md` | Three sentences: the `--color-control-border` row (§2, selects), the header sentence in §5, and one sentence in §8 (cash amount display). |
| `docs/DOSE-REDESIGN-VERIFICATION.md` | Appended §21. |
| `docs/hallmark-plan/runs/UX2.md` | This file. |
| `.hallmark/ux2/` | Capture config/spec copies, `caret.spec.ts`, `screens/`, `inventory/`, `aria/`, `manifest.json`, `caret/`, `compare/` (side-by-side sheets, `sbs.sh`), `harness/` (local header/select harness and its renders), `pre/` (pre-edit copies of the edited files, used for the diffs), `logs/` (every command log plus `payment-dialog.diff`, `tablet.diff`, `globals.diff`, `design.diff`). |
| `frontend/next-env.d.ts` | Restored from HEAD after every build/e2e/capture run. `git status` shows it clean. |

## 2. payment-dialog.tsx: exact diff

```diff
-import { useId, useState } from 'react';
+import { useId, useLayoutEffect, useRef, useState } from 'react';
@@ after buildBody()
+// Display only: the cash state stays digits; the field shows them grouped in
+// threes with "." ("100000" -> "100.000").
+function groupCashDigits(digits: string): string {
+  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
+}
+
+// Caret index just after the count-th digit of the shown text.
+function caretAfterDigits(text: string, count: number): number {
+  if (count <= 0) return 0;
+  let seen = 0;
+  for (let index = 0; index < text.length; index++) {
+    if (/\d/.test(text[index])) seen++;
+    if (seen === count) return index + 1;
+  }
+  return text.length;
+}
@@ inside PaymentDialog, after `const cashId = useId();`
+  const cashInputRef = useRef<HTMLInputElement>(null);
+  // Digits before the caret at the last typed edit, so the caret can be put
+  // back after the same digit once the regrouped text is rendered.
+  const cashCaretDigits = useRef<number | null>(null);
+
+  useLayoutEffect(() => {
+    const input = cashInputRef.current;
+    const digits = cashCaretDigits.current;
+    cashCaretDigits.current = null;
+    if (input === null || digits === null || document.activeElement !== input) return;
+    const caret = caretAfterDigits(input.value, digits);
+    input.setSelectionRange(caret, caret);
+  }, [cashText]);
@@ the cash <input>
               <input
+                ref={cashInputRef}
                 id={cashId}
                 className="input input-money"
                 type="text"
                 inputMode="numeric"
                 autoComplete="off"
-                maxLength={13}
-                value={cashText}
+                maxLength={17}
+                value={groupCashDigits(cashText)}
                 aria-invalid={cashText !== '' && !cashValid}
                 aria-describedby={`${cashId}-hint`}
-                onChange={(event) => setCashText(event.target.value.replace(/[^\d]/g, '').slice(0, 13))}
+                onChange={(event) => {
+                  const field = event.target;
+                  const caretDigits = field.value.slice(0, field.selectionStart ?? field.value.length).replace(/[^\d]/g, '').length;
+                  setCashText(event.target.value.replace(/[^\d]/g, '').slice(0, 13));
+                  if (field.value.replace(/[^\d]/g, '').slice(0, 13) === cashText) {
+                    // Only a separator (or a non-digit) changed, so no render
+                    // follows: show the grouped text again, caret kept in place.
+                    field.value = groupCashDigits(cashText);
+                    const caret = caretAfterDigits(field.value, caretDigits);
+                    field.setSelectionRange(caret, caret);
+                  } else {
+                    cashCaretDigits.current = caretDigits;
+                  }
+                }}
               />
```

(The full unified diff is in `.hallmark/ux2/logs/payment-dialog.diff`.)

**What I added, exactly:**

- Two pure local helpers: `groupCashDigits` (display) and `caretAfterDigits` (digit count → caret index).
- One ref to the input (`cashInputRef`) and one ref holding the digit count before the caret (`cashCaretDigits`).
- One `useLayoutEffect` keyed on `[cashText]`, so it runs only when the cash digits change. It applies the caret only when a typed edit left a pending count and the input is focused. Keypad, "Uang pas" and "Hapus" changes leave the ref null, and focus is on the button anyway, so the effect does nothing for them.
- In `onChange`: the digit count is read before the state update. The `setCashText(...)` statement is byte-identical to before.
- One branch for edits that leave the digits unchanged (deleting only a separator, or typing a non-digit). In that case React makes no render, and its controlled-input restore would rewrite the value and throw the caret to the end. The branch writes the grouped text back and keeps the caret after the same digit. It touches only the DOM value and selection, never state.
- `maxLength` is 17, which is 13 digits plus 4 separators. I raised it instead of dropping it, so the browser still stops typing at 13 digits as before. The onChange slice to 13 stays.

**Unchanged, and how I verified it.** I compared every line of the pre-edit copy against the edited file that mentions `cashReceived|cashValid|changeEstimate|canSubmit|buildBody|onSubmit|setCashText|Uang pas|Hapus|digit|aria-|disabled` (`diff <(grep -E … pre) <(grep -E … post)`). The only differences are the new helper and comment lines (matched by "digit") and the `onChange` wrapper. The `setCashText(event.target.value.replace(/[^\d]/g, '').slice(0, 13))` expression is byte-identical. The diff has four hunks: the import, the helpers, the refs/effect, and the `<input>`. No hunk touches `cashReceived`, `cashValid`, `changeEstimate`, `canSubmit`, `submit`, `buildBody`, the keypad, "Uang pas", "Hapus", ⌫, the method radios, the footer, the recovery or the rejection branches. The label "Uang diterima", the `id`, `inputMode="numeric"`, `aria-invalid`, `aria-describedby` and the hint/error text are unchanged. The e2e results confirm it: `pos:18` (cash sale with change), `tablet:84` (keypad 5/0/⌫/Hapus/Uang pas, then a real 201 sale with `total 8000`), `tablet:131` (`fill('10000')`) and every payment/recovery test pass (§6).

**Caret check** (`.hallmark/ux2/caret.spec.ts`, run through the runner on the disposable DB; results in `.hallmark/ux2/caret/caret-steps.json`):

| Step | Value | Caret |
| --- | --- | --- |
| type `100000` at the end | `100.000` | 7 (end) |
| caret after `10` (index 2), type `5` | `1.050.000` | 4 (after `105`) |
| Backspace | `100.000` | 2 (after `10`) |
| caret at the start, type `2` | `2.100.000` | 1 (after `2`) |
| Delete the separator after `2` (no digit removed) | `2.100.000` | 1 (unchanged) |
| caret at the end, type `9` | `21.000.009` | 10 (end) |
| caret after the first separator (index 3), Backspace (separator only) | `21.000.009` | 2 (after `21`) |
| type a non-digit `x` | `21.000.009` | 2 |

Run history: run 1 failed on my own wrong expected index (5 instead of 4). Run 2 passed with loose expectations, and its recorded steps showed the caret jumping to the end on separator-only edits, which led to the separator branch. Run 3, after the fix, failed only because the End key does not move the caret on macOS Chrome, so the spec now sets the selection directly. Run 4 passed (`logs/caret-run1.log`–`caret-run4.log`).

## 3. tablet.spec.ts diff (approved strings only)

```diff
-  await expect(page.getByLabel('Uang diterima', { exact: true })).toHaveValue('50000');
+  await expect(page.getByLabel('Uang diterima', { exact: true })).toHaveValue('50.000');
@@
-  await expect(page.getByLabel('Uang diterima', { exact: true })).toHaveValue('5000');
+  await expect(page.getByLabel('Uang diterima', { exact: true })).toHaveValue('5.000');
@@
-  await expect(page.getByLabel('Uang diterima', { exact: true })).toHaveValue('8000');
+  await expect(page.getByLabel('Uang diterima', { exact: true })).toHaveValue('8.000');
```

Lines 110, 112 and 116 changed. Line 114 (`''`) and every keypad step and other assertion are unchanged (`.hallmark/ux2/logs/tablet.diff`).

## 4. CSS selectors changed (globals.css)

**Form controls block (owner 02):**

- **New** `.select`: `--select-chevron: var(--color-ink-2)`, `appearance: none`, `padding-right: 2.75rem`, two `linear-gradient` strokes (±45°) at 0.5rem, positioned `calc(100% - 1.6rem) 50%` / `calc(100% - 1.15rem) 50%`, no-repeat. These are the prototype's `.chev` values with the colour from a token. It sits after the shared `.input, .select` rule, so the `background` shorthand there still sets the surface fill and this rule adds the image.
- `@media (hover: hover) .input:hover…, .select:hover…`: `background` → `background-color` (same paper-2; the shorthand would have wiped the chevron on hover). The border-colour step is unchanged.
- **New** `.select:disabled { --select-chevron: var(--color-muted) }`. The shared disabled rule still provides opacity .55 and `not-allowed`.
- `aria-invalid` rules: untouched. They only set the border and the inset `box-shadow`, so the chevron remains.

**Header block (owner 03):**

- `.header-right`: `align-items: flex-end` → `center`. The <40rem `flex-basis: 100%; margin-left: 0` from COR fix 6 is unchanged.
- `.line-pick`: now `position: relative; flex: 1 1 10rem; border-radius: var(--radius-input)` (was a label-above column). **New** `@media (max-width: 23.999rem) { .line-pick { flex-basis: 100% } }`: when the key, Keluar and Menu cannot share a row (under about 375px), the key takes the row and the two buttons share the next, so Menu never wraps alone.
- `.line-pick .field-label`: absolute at `top: var(--s2); left: 0.875rem`, 0.75rem, weight 400, line-height 1, `--color-muted`, `pointer-events: none` (clicks reach the select).
- **New** `.line-pick:has(select)`: surface fill and the `.btn` key shadow list (`inset 0 1px 0 --color-glint, 0 0 0 1px --color-rule, 0 --press-depth 0 --color-rule, --shadow-key`), `transition: background-color`.
- **New** `@media (hover: hover) .line-pick:has(select:hover)`: paper-2 fill.
- **New** `.line-pick:has(select:focus-visible)`: the same list plus `0 0 0 --focus-ring-offset --color-focus-gap` under the ring and ledge (as `.btn:focus-visible`).
- **New** `.line-pick:has(select)::after`: the chevron, 0.45rem with 2px `--color-ink-2` right/bottom borders, rotated 45°, `right: 1.1rem`, centred, `pointer-events: none`.
- `.line-pick .select`: `display: block; width: 100%; min-width: 0; padding: 1.125rem 2.75rem 0.375rem 0.875rem; border: 0; background: transparent` (which also clears the shared chevron image), `font-weight: 500; cursor: pointer`. **New** hover override `.line-pick .select:hover:not(:disabled) { background-color: transparent }` (the key paints the hover). **New** `.line-pick .select:focus-visible { box-shadow: none }`: the base outline (2px focus, 2px offset) frames the key, and the gap lives on the key, so the select's own gap does not cover the ring.
- `@media (min-width: 40rem)`: `.header-user` is unchanged. The old `.line-pick .select { min-width: 11rem }` is replaced by `.line-pick { flex: none }` and `.line-pick .select, .line-static { min-width: 13.5rem }`.
- **New** `.line-pick:has(.line-static)`: paper-2 fill, with no ring, ledge, shadow or chevron.
- `.line-static`: `display: flex; align-items: center; min-height: var(--tap); padding: 1.125rem 0.875rem 0.375rem; font-weight: 500`. This is the same geometry as the select, so the name sits where the select's value sits.

There are no colour literals; every colour comes from a token. There is no `transition: all`. The checkout layout's later `.line-pick { min-width: 0; max-width: 100% }` (another owner) is untouched. That is why the 13.5rem minimum lives on the select and the static span rather than on `.line-pick`.

## 5. Visual comparison (before → after)

Before: `.hallmark/buttons/screens/owner-kedai/…` (owner) and `.hallmark/after-corrections/screens/admin-kedai/…` (single-line; BTN did not capture admin). After: `.hallmark/ux2/screens/<same relative path>`. Sheets: `.hallmark/ux2/compare/`.

| What | Before → after | Sheet | Verdict |
| --- | --- | --- | --- |
| Header 1440 | `owner-kedai/kasir__default__1440.png` | `c-header1440.png` | Matches B. The key has the label inside, the name and the chevron. "Owner" and Keluar are centred on it. The bar is 24px shorter. |
| Header 1024 | `owner-kedai/kasir__default__1024.png` | `c-header1024.png` | Same as 1440. Nav row unchanged. |
| Header 390 | `owner-kedai/kasir__default__390.png` | `c-header390.png` | The key (176px), Keluar and Menu are on one row below the wordmark (COR fix 6 row kept). Menu is unchanged. |
| Single-line plate 1440 / 1024 / 390 | `admin-kedai/kasir__default__{1440,1024,390}.png` | `c-single1440.png`, `c-single1024.png`, `c-single390.png` | Flat paper-2 plate with the label above the name. No ring, ledge, shadow or chevron, so it does not read as a control. |
| Payment dialog, cash entered | `owner-kedai/kasir__payment-dialog-cash-entered__{1024,390}.png` (1440 also captured) | `c-pay1024.png`, `c-pay390.png` | The field reads "100.000". Nothing else in the dialog moved. |
| Toolbar selects | `katalog__tab-produk__1024`, `rekonsiliasi__default__1024`, `struk__default__1024`, `notifikasi__default__1024`, `stok__tab-riwayat-pergerakan__1024` | `c-produk-top.png`, `c-rekonsiliasi…`, `c-struk…`, `c-notif-stok.png` | Chevron with room on the right. Same widths, no overflow. The Katalog produk table (SKU … Tindakan) still fits at 1024 with Ubah/Arsipkan visible. |
| Dialog selects | `pengguna__default-dialog-tambah__1024` (Peran), `katalog__tab-produk-dialog-tambah__1024` (Kategori), `stok__default-dialog-catat__1024` (Produk) | matching `c-…` sheets | Chevron fixed. Dialog geometry unchanged. "Satuan" is a text input, so it is unaffected. |
| Katalog assignment rows | `katalog__default__1024.png` / `1440` | `c-katalog-assign-top.png`, `c-katalog-assign-mid.png`, `c-katalog__default__1440.png` | Chevrons on every row's select. The Simpan and Hapus kategori keys keep their positions. |
| Pengguna table at 1024 | `pengguna__default__1024.png` | `c-pengguna__default__1024.png` | It fits, with actions visible. The after run lists two extra `[BASELINE]` users because I included the spec's seed test (see §7). |
| Laporan | `laporan__default__1024.png` | `c-laporan__default__1024.png` | No select on this screen; only the header changed. |

Harness renders (`.hallmark/ux2/harness/`; real globals.css and bundled fonts, header markup copied from `app-header.tsx`): `focus.png` (keyboard focus: the green ring and surface gap frame the whole key, not clipped), `hover.png` (paper-2 fill), `h-360-1.png` (key on its own row, then Keluar and Menu), `h-1024-2.png` and `h-360-2.png` (200% root font: no horizontal overflow; at 360/200% the name is clipped inside the key), `h-640-1.png`. Disabled and invalid select states are also in `h-1440-1.png`.

**Layout and overflow:** 181 captured inventories (106 owner, 75 admin; the same file set as the before runs), with page `scrollWidth > clientWidth` on **0**. Page heights at 1024 and 1440 are 24–25px shorter, from the header. The manifest has the same single uncaptured entry per variant as before (`katalog default__dialog-ubah`).

## 6. Commands and actual results (from `frontend/` unless noted)

The final round (`*-2.log`) was run after the last payment-dialog edit. The first round ran before the separator branch was added; its results were the same.

| Command | Result |
| --- | --- |
| `npm run typecheck` | exit 0 (`logs/typecheck-2.log`) |
| `npm run lint` | 0 errors, 1 warning (`qris-panel.tsx:8:10 'redirect'`), at baseline |
| `npm test` | tests 142, pass 142, fail 0 |
| `npm run build` | exit 0 |
| `GOROOT=/usr/local/go npm run test:e2e -- e2e/pos.spec.ts e2e/tablet.spec.ts` | **10 passed / 1 failed**. The only failure is `pos.spec.ts:220` (`Halaman 2 dari 2` not found, baseline). Passed: `pos:18` login/cash/change/receipt/print, `pos:77` business switch, `pos:104` legacy frozen checkout, `pos:140` lost response/same-key retry, `pos:183` QRIS pending/confirmation, `pos:281` logout recovery, `pos:315` QRIS unavailable/stock rejection recovery, `tablet:35`, `tablet:84` (keypad with the new strings plus a real cash sale), `tablet:131`. (`logs/e2e-pos-tablet-2.log`; round 1 had the same result.) |
| `GOROOT=/usr/local/go npm run test:e2e -- e2e/dose-visual.spec.ts` | **21 passed** (both rounds; no login flake) |
| `GOROOT=/usr/local/go npm run test:e2e` (full) | **46 passed / 3 failed**: `categories-ui:5`, `categories-ui:116`, `pos:220`. Baseline only (both rounds). |
| `node ~/.agents/skills/hallmark/scripts/sloplint.mjs frontend/src/app/globals.css frontend/src/styles/tokens.css frontend/src/styles/base.css frontend/src/styles/queue.css --scope app` (repo root) | **0 FAIL, 5 WARN, 36 WAIVED**, no REFLEX. Same WARN list as BTN (F3 ×2, F7, F16 ×2). |
| Capture: `ln -s ../../frontend/node_modules .hallmark/ux2/node_modules`; `GOROOT=/usr/local/go npm run test:e2e -- --config "$PWD/../.hallmark/ux2/capture.config.ts" -g "seed disposable data\|owner / kedai: kasir states\|owner / kedai: every screen\|admin / kedai"`; `rm .hallmark/ux2/node_modules` | 4 passed (2.6m), 181 PNGs. The symlink was removed and NODE_PATH was never used. |
| Caret: same config, `-g "caret"` (symlink present) | run 1: wrong expected index in my spec. Run 2: passed, and recorded the caret jumping to the end on separator-only edits, which led to the fix. Run 3: the End key is a no-op on macOS. Run 4: **passed** (`logs/caret-run4.log`) |
| `git show HEAD:frontend/next-env.d.ts > frontend/next-env.d.ts` after each build/e2e/capture run | clean |

The runner created and dropped every disposable `lia_frontend_e2e_*` database.

## 7. Notes for the reviewer

- **Capture filter.** I added `seed disposable data` to the `-g` filter from the brief. It only adds the two `[BASELINE]` two-line users and two customers in the disposable DB, which is why `pengguna` after-shots list more rows than the BTN before-shots. The two-line owner header does not depend on it.
- **`capture.config.ts` copy:** `testMatch` is widened to `/(capture|caret)\.spec\.ts$/` so the caret spec runs through the same config. The capture spec itself is an unmodified copy.
- **Separator-only edits:** this branch goes slightly beyond "apply with a ref after the update", because no update happens in that case. It is display/caret only and has no state effect (§2). If the reviewer prefers the strictly minimal version, removing the `if` branch (keeping only `cashCaretDigits.current = caretDigits`) restores the prescribed shape. The trade-off is that the caret jumps to the end when the cashier deletes a "." or types a letter.
- **Breakpoint `23.999rem`:** this is a new width query in the header block. It only decides whether the key shares the row with Keluar and Menu, or takes its own row with the two buttons on the next row. Without it, at 360 Menu would wrap alone, or the key would shrink to about 142px and clip "Kedai Lia 287".
- **`:has()`** carries the key and plate looks. Chrome, Safari and current Firefox support it. A browser without it still gets a working borderless select with the label above the value.
- **200% text at 360:** the line name is clipped inside the key, though the full name stays in the option list. This was checked in the harness only.

## Reviewer decision (orchestrator, anthropic/claude-opus-5-5 — payment-safety review)

**ACCEPTED BY REVIEWER.** payment-dialog.tsx: `cashText` stays digits; the `setCashText(...)` expression, `cashReceived`/`cashValid`/`changeEstimate`/`canSubmit`/`buildBody`, keypad, "Uang pas" and "Hapus" handlers are byte-identical. Added only: display grouping helper, caret helper, an input ref, a caret ref, one `useLayoutEffect` keyed on `cashText` that acts only after a typed edit while focused, `maxLength` 13→17, and an onChange branch that restores the grouped text and caret when only a separator/non-digit changed (no state change). tablet.spec.ts: exactly the three approved expected strings (the `''` assertion unchanged). globals.css: `.select` rules (chevron, hover `background-color`) and the header block (option B key, flat single-line plate, row alignment, <24rem wrap); app-header.tsx untouched. Reviewer viewed compare sheets (header 1440/390, payment dialog "100.000"). Worker evidence: typecheck/lint/unit/build baseline; pos+tablet 10/1 (baseline pos:220), all payment/recovery tests pass; dose-visual 21/21; full e2e 46/3 baseline; sloplint clean; caret check passed.
