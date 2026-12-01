# COR-2: D1 `.table-wrap` containing block (owner: task 02)

Status: **READY FOR REVIEW**

## Change

There is one source change, inside the existing shared `.table-wrap` rule in `frontend/src/app/globals.css` (task 02 owner block, about line 3350), edited in place:

```diff
 .table-wrap {
+  position: relative;
   width: auto;
   overflow-x: auto;
   overscroll-behavior-x: contain;
   padding: var(--s1);
   margin: calc(var(--s1) * -1);
 }
```

Effect: `.table-wrap` is now the containing block for the absolutely positioned `span.sr-only` labels inside `td.actions .btn`. They are clipped and scrolled by the wrapper's `overflow-x: auto` and no longer extend `document.documentElement.scrollWidth`. No TSX, test, token or other rule was changed. No z-index is added, so there is no new stacking context, and the cells in the wrapper have no positioned descendants that depended on an outer containing block. I checked this by grepping `position: absolute|fixed|sticky` across `src/**/*.css`. The only hits are `.sr-only`, `.skip-link` (header), `.catalog-image-label` (catalogue cards), `.review-bar` (sticky, kasir) and `.dialog-backdrop` (fixed, which `position: relative` does not affect). Before the edit, `diff` against the original file showed exactly the one added line.

`frontend/next-env.d.ts` was restored from HEAD after every e2e run (it shows no `git status` change).

## Checks (from `frontend/`)

| Command | Result |
| --- | --- |
| `npm run typecheck` | pass (`tsc --noEmit`, no output) |
| `npm run lint` | 0 errors / 1 warning (`qris-panel.tsx` 8:10 `redirect` unused), the baseline |
| `GOROOT=/usr/local/go npm run test:e2e -- e2e/dose-visual.spec.ts`, run 1 | 0/21. Every failure was in the worker-scoped `sessions` fixture (`signIn` → `hydrated` poll for `__reactProps` timed out on the login page, or "Execution context was destroyed … navigation"). No test body ran. This is the known dev-server hydration flake, so I reran once. |
| same, run 2 | **21 passed / 0 failed** (23.8s) |
| Full `GOROOT=/usr/local/go npm run test:e2e` (one run) | **46 passed / 3 failed** (2.0m). Failures: `categories-ui.spec.ts:5` (`.catalog-item` expected 2, received 20), `categories-ui.spec.ts:116` (expected 18, received 20), `pos.spec.ts:220` ("Halaman 2 dari 2" not found). All 3 are the known baseline seed-data failures. All 21 dose-visual tests passed in this run as well. |

The runner created and dropped its own disposable `lia_frontend_e2e_*` databases. I did not start or stop any container, and I did not touch the `pos` database, real providers or secrets.

## dose-visual per-test (run 2)

| # | Test | Result |
| --- | --- | --- |
| 1 | responsive Menu › at 360px the single main navigation opens from Menu, closes on Escape and survives a resize | ✓ |
| 2 | responsive Menu › from 40rem the toggle is not shown and every destination is visible | ✓ |
| 3 | Dose type roles use the bundled faces and nothing is fetched from Google Fonts | ✓ |
| 4 | states › selected chip keeps ink on mint while hovered, with aria-pressed and a non-colour cue | ✓ |
| 5 | states › selected tab is marked by aria-selected and an underline only it carries | ✓ |
| 6 | states › keyboard focus shows a solid ring of at least 2px at once on chips, nav links and buttons | ✓ |
| 7 | states › disabled primary is a neutral plate with a not-allowed cursor | ✓ |
| 8 | table containment › table screens keep the page inside 360px (**D1, previously failing**) | ✓ |
| 9 | table containment › table screens keep the page inside 1024px | ✓ |
| 10 | table containment › table screens keep the page inside 1440px | ✓ |
| 11 | table containment › 200% root text keeps kasir and a register inside the page (**D1, previously failing**) | ✓ |
| 12 | kasir layouts › 360x780 uses the catalogue/order toggle and review bar | ✓ |
| 13 | kasir layouts › 768x1024 uses the catalogue/order toggle and review bar | ✓ |
| 14 | kasir layouts › 1440 and 1920 show two panes; at 1920 the workspace is capped at 100rem and centred | ✓ |
| 15 | kasir layouts › payment dialog footer stays reachable at 1024x400 | ✓ |
| 16 | kasir layouts › touch tablet 1024x768 › two panes, reachable pay action and payment footer | ✓ |
| 17 | kasir layouts › reduced motion › buttons and chips drop their transitions | ✓ |
| 18 | target sizes: 56px controls, 64px checkout action | ✓ |
| 19 | loading, empty, error and forbidden displays › kasir catalogue announces loading, then a solid-bounded alert with retry | ✓ |
| 20 | loading, empty, error and forbidden displays › struk register shows its empty, forbidden and error states with their own wording | ✓ |
| 21 | loading, empty, error and forbidden displays › cashier › owner-only and manager-only screens show a dashed permission notice, not an alert | ✓ |

## Notes for task 18

- D1 is fixed at its source. `html, body { overflow-x: clip }` stays as the contract's safety net, but nothing now relies on it on katalog Produk or pengguna.
- Not checked visually: focus rings on edge cells inside `.table-wrap`. The existing `padding: var(--s1)` / negative margin still applies, and the focus-ring test (#6) passes. Task 18's visual review should still look at a focused action button in the last column at 360px.
- Baseline failures are unchanged and not owned here: `categories-ui:5`, `categories-ui:116`, `pos:220`.

## Reviewer decision (orchestrator, anthropic/claude-opus-5-5)

**ACCEPTED BY REVIEWER.** Diff is the single `position: relative;` declaration in the shared `.table-wrap` rule (owner 02). Worker evidence: typecheck pass; lint 0 errors + baseline warning; dose-visual 21/21 after one flake-only run; full e2e 46 passed / 3 failed, the 3 being the baseline seed-data failures (categories-ui :5, :116; pos :220).
