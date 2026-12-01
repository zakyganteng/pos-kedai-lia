# Dispatcher ledger

Maintained by the orchestrator (dispatcher/reviewer). Workers write their own `NN.md`; only this ledger and the reviewer section appended to each `NN.md` record acceptance.

## Approvals (user, 2026-11-30, this session)

- Implementation of the docs/hallmark-plan task plan: **approved**. Follow sequence, dependencies, model routing, allowlists and acceptance checks. One implementation writer at a time. No scope expansion or business-logic change; ask before exceeding an allowlist.
- Task 17 legacy colour-assertion migration (`frontend/e2e/categories-ui.spec.ts` old-theme visual block): **approved**, narrowly scoped. Preserve every functional assertion; no skipped tests; no weakened behavioural coverage.
- Docker prerequisite decision: restart Colima, start `db` only, check read-only for pending migrations, start `backend` only if none are pending; otherwise stop and ask.
- Go commands run with `GOROOT=/usr/local/go` for that command only (the shell's GOROOT points to a missing Homebrew path). No file changes.

## Parallel execution amendment (user-approved, 2026-11-30, during task 05 review)

Approved option: "Approve parallel plan as described". It temporarily overrides CONTRACT "one writer at a time" and "do not split additional stylesheets" for tasks 06–16 only; the final single-file globals.css restores them.

- **globals.css chain (one writer at a time):** 06 → 08. Only these tasks edit globals.css, in place, in their owned blocks.
- **Parallel lane (4–5 concurrent):** 07, 09, 10 (after 09 is accepted, to mirror its pattern), 11, 12, 13, 14, 15, 16. Each edits only its own component allowlist and writes new root-scoped rules to its own `frontend/src/styles/dose-<screen>.css`, imported from its screen component. 07 additionally owns the pre-existing `queue.css`. No globals.css edits in this lane.
- **Checks in the parallel phase:** typecheck, lint, unit tests only. No dev server, build or e2e (two `next dev` instances cannot share the folder). Workers attribute transient typecheck/lint errors by file path.
- **Integration task (after 16):** one `anthropic/claude-opus-5-5` worker merges every `dose-<screen>.css` into globals.css as its own section in task order, removes the temporary imports, then runs typecheck, lint, unit, build, full e2e and one capture run. Reviewed by the orchestrator before 17.
- Every task is still reviewed and accepted individually by the orchestrator.

## Resolved model map (checked with `pi auth check --model …`, all `ready`; no credentials printed)

| Route | Configured ID | Use |
| --- | --- | --- |
| C | `anthropic/claude-sonnet-5-5` | Tasks 00, 01, 02, 05, 17, 18 |
| K | `compass/kimi-k3` | Tasks 03, 04, 06, 07, 08, 11, 15 |
| G | `compass/glm-5.3` | Tasks 09, 10, 16 |
| D | `compass/deepseek-v4-pro` | Tasks 12, 13, 14, 19 |
| Dispatcher/reviewer | `anthropic/claude-opus-5-5` | Orchestration, diff review, acceptance |

**Routing override (user, 2026-11-30, after task 05 dispatch):** every subagent spawned from task 06 onward uses `anthropic/claude-opus-5-5`, replacing the C/K/G/D routes above for tasks 06–19. Task 05 was already running on `anthropic/claude-sonnet-5-5` and is left as is.

Copilot routes are not used. Workers are told not to spawn sub-agents (the worker profile's scout/researcher default to Copilot).

## Review method

Baseline revision `9223cb5`. The orchestrator keeps a private review snapshot in an alternate git index (`.git/hallmark-review.index`); it does not touch the user's index, refs, stash or working tree. Each task's diff is reviewed against the snapshot of the previously accepted state, then the snapshot advances.

## Task status

| ID | Model | Status | Notes |
| --- | --- | --- | --- |
| 00 | C | ACCEPTED | Baseline e2e 25/28 (3 baseline failures), lint 1 warning, unit 142/142, build ok; captures in .hallmark/baseline |
| 01 | C | ACCEPTED | Tokens/base/fonts; muted adjusted to 48%; reviewer re-ran typecheck/lint/unit |
| 02 | C | ACCEPTED | Shared primitives CSS only; e2e parity 25/3; reviewer capture blocked by login flake (visual review deferred to 18) |
| 03 | K | ACCEPTED | Header Menu disclosure (<40rem), login tray, 404/error; e2e parity 25/3 |
| 04 | K | ACCEPTED | Mint order tray, display total, picker scope; 1 correction (SKU line re-hidden); e2e parity 25/3, tablet 3/3 |
| 05 | C | ACCEPTED | Payment/recovery presentation; 1 correction (tone=error kept, look via scoped CSS); e2e parity |
| 06 | opus-5-5 | ACCEPTED (globals.css lane) | Receipt ledger, detail layout, QRIS tokens, print token wiring |
| 08 | opus-5-5 | ACCEPTED (globals.css lane) | Asymmetric Kategori workspace, saved-category line (approved); worker cancelled after handoff |
| 07 | opus-5-5 | ACCEPTED (parallel lane) | Register rows (subgrid), count strip, dialog scopes; queue.css + dose-queue.css |
| 14 | opus-5-5 | ACCEPTED (parallel lane) | Register cells, queued-retry look via scoped CSS; 2 dose files |
| 15 | opus-5-5 | ACCEPTED (parallel lane) | Form groups, register; worker cancelled after handoff |
| 16 | opus-5-5 | ACCEPTED (parallel lane) | Status rows, neutral configured badge; 2 content issues for owner; worker cancelled after handoff |
| INT | opus-5-5 | ACCEPTED | Merge byte-identical; checks + e2e at baseline; capture in .hallmark/after-integration; 9 visual defects found |
| COR | opus-5-5 | ACCEPTED | 11 owner-scoped visual fixes; warning bg → surface; e2e at baseline; recapture in .hallmark/after-corrections |
| 17 | opus-5-5 | ACCEPTED | Colour block migrated (unreached due to baseline count defect); dose-visual 21 tests (19/21, D1); suite 44/5 |
| COR-2 | opus-5-5 | ACCEPTED | D1 fixed; dose-visual 21/21; full e2e 46/3 (baseline 3) |
| 18 | opus-5-5 | ACCEPTED (after COR-3 confirmation) | No functional regressions; e2e 46/3 baseline; M1+M2 closed; optional O3/O6-selection/O7 and owner decisions D1–D5 open |
| COR-3 | opus-5-5 | ACCEPTED (confirmed by 18) | M1, M2, O1, O2, O4, O5, O6-edge; sloplint 0 FAIL / 0 unwaived REFLEX; e2e 46/3 |
| 19 | opus-5-5 | ACCEPTED | Verification report + README/design.md §10 updates; final-tree static re-run cited |
| 09 | opus-5-5 | ACCEPTED (parallel lane) | Toolbar, register hierarchy, fieldset groups in dialogs; dose-products.css |
| 10 | opus-5-5 | ACCEPTED (parallel lane) | Mirrors 09; dose-services.css |
| 11 | opus-5-5 | ACCEPTED (parallel lane) | Available-first, ledger, dialog order; dose-stock.css |
| 12 | opus-5-5 | ACCEPTED (parallel lane) | Summary strip, toolbar row; dose-reports.css |
| 13 | opus-5-5 | ACCEPTED (parallel lane) | Generic person-admin hooks; dialog-styling gap reported; dose-customers.css |

## Final state (orchestrator)

All tasks 00–19 plus INT, COR, COR-2 and COR-3 are ACCEPTED BY REVIEWER. Final tree: typecheck pass, lint 0 errors / 1 baseline warning, unit 142/142, build pass (.hallmark/final/); e2e 46 passed / 3 failed (baseline seed-data failures only); dose-visual 21/21; sloplint static 0 FAIL / 0 unwaived REFLEX. Nothing committed. Open: owner decisions D1–D5, optional O3 / O6-selection / O7, stale design.md §3 numeral wording and plan README status line, unrun scenarios and external limitations listed in docs/DOSE-REDESIGN-VERIFICATION.md.

## Post-acceptance change (user request, 2026-12-01)

User found the shipped button edge clunky and chose option A, "Dose reference" (outer 1px ring + 3px ledge below, glint, soft cast shadow, green shading to deep, 3px press sink), from a side-by-side render (/tmp/btnproto/compare.png). Dispatched as task BTN (owner 02 buttons block + design.md button wording), anthropic/claude-opus-5-5.
BTN: ACCEPTED BY REVIEWER (Dose key buttons; e2e 46/3 baseline; dose-visual 21/21; sloplint clean).

## Post-acceptance change 2 (user request, 2026-12-01): UX2

1. "Uang diterima" must display thousand separators (behaviour change requested by the owner). Approved by the user: update ONLY the four expected value strings in frontend/e2e/tablet.spec.ts:110–116 ("50000"/"5000"/""/"8000" → "50.000"/"5.000"/""/"8.000"); keypad steps and all other assertions unchanged.
2. Header "Unit usaha" selector revamp: user chose option B (compact 56px key with the label inside, chevron, aligned with Keluar) from /tmp/btnproto/select2.png; single-line accounts get the same plate, flat and without a chevron.
3. Every `.select`: native offset arrow replaced by a token-coloured chevron with proper right padding (field style kept).
Dispatched as task UX2, anthropic/claude-opus-5-5. Preview server stopped during the rebuild.
UX2: ACCEPTED BY REVIEWER (cash thousand separators, select chevron, header unit key B; e2e 46/3 baseline).
