# Dose redesign: subagent task plan

Status: planning only. No task is approved or started. This folder decomposes [hallmark-report.md](../../hallmark-report.md); it does not authorize implementation.

## How to dispatch

1. Obtain explicit implementation approval. Obtain separate approval before migrating the legacy burgundy test assertions.
2. Complete task 00, then 01 and 02. Their accepted output is the shared design contract for every screen.
3. Dispatch one numbered brief per fresh subagent. Give it [CONTRACT.md](CONTRACT.md), its own brief, and the named source/test files. Do not send the whole repository or ask it to redesign independently.
4. Use the sequence below in the shared checkout. Each worker may edit only its allowlist and its named CSS area. Wait for its handoff and review its diff before the next writer.
5. Run task 18 for independent acceptance, then task 19 for documentation. A failed check returns to the original file owner; verification is not an unrestricted fix task.

## Models

These are routing recommendations, not verified provider/model IDs:

- **C:** Claude Sonnet through Anthropic. Claude through Compass is acceptable if configured. Use for shared architecture, payment safety, and final acceptance.
- **K:** Kimi through Compass, for multi-component presentation work.
- **G:** GLM through Compass, for tightly bounded CSS/form changes.
- **D:** DeepSeek through Compass, for records, tables, and documentation.

Resolve exact configured model IDs before dispatch. Do not invent Compass model slugs or fall back to the unavailable Copilot model. Escalate a blocked K/G/D task to C with the same allowlist, not permission to expand scope. These choices reflect task risk, not benchmark claims about the models.

## Task queue

All statuses are planned. Dependencies refer to accepted outputs, not merely agent completion.

| ID | Brief | Model | Depends on |
| --- | --- | --- | --- |
| 00 | [Baseline and approval gates](00-baseline.md) | C | Implementation approval |
| 01 | [Tokens and local fonts](01-foundation.md) | C | 00 |
| 02 | [Shared controls, tables, dialogs, states](02-shared-ui.md) | C | 01 |
| 03 | [Header, login, fallback pages](03-shell-and-login.md) | K | 02 |
| 04 | [Kasir catalogue and order](04-checkout.md) | K | 03 |
| 05 | [Payment and recovery](05-payment.md) | C | 04 |
| 06 | [Receipts, QRIS, voiding, print](06-receipts.md) | K | 05 |
| 07 | [Salon queue and dialogs](07-queue.md) | K | 06 |
| 08 | [Catalogue categories and assignments](08-categories.md) | K | 07 |
| 09 | [Product administration](09-products.md) | G | 08 |
| 10 | [Service administration](10-services.md) | G | 09 |
| 11 | [Stock and movements](11-stock.md) | K | 10 |
| 12 | [Sales and inventory reports](12-reports.md) | D | 11 |
| 13 | [Customer register](13-customers.md) | D | 12 |
| 14 | [Notifications and reconciliation](14-audit-records.md) | D | 13 |
| 15 | [User administration](15-users.md) | K | 14 |
| 16 | [System diagnostics](16-system.md) | G | 15 |
| 17 | [Visual regression tests](17-visual-tests.md) | C | 16; extra approval for old test edits |
| 18 | [Independent acceptance](18-verification.md) | C | 17 |
| 19 | [Documentation and final handoff](19-documentation.md) | D | 18 accepted |

The linear sequence is deliberate: most tasks share globals.css. Do not run writers concurrently in one working tree. Parallel read-only reviews are safe; parallel implementation would need separately approved isolation and CSS integration ownership.

## Dispatcher prompt

> Execute only task NN from docs/hallmark-plan after checking its approval and dependencies. Read CONTRACT.md and the task brief. Keep existing business logic and test-facing contracts. Work only in the allowlist and named CSS scope. If the task needs another file, a token change, or a behaviour change, stop and report the blocker. Do not implement other tasks. Return the required handoff with actual check results, not assumed passes.

## Completion rules

- Keep K/G/D agents focused on one screen or one closely related workflow.
- C reviews tasks 04, 05, 06 and 07 before accepting their payment/draft/dialog-sensitive changes; no automatic merge on a worker's PASS.
- No worker edits existing functional tests to fit its markup. Task 17 owns the separately approved visual-contract migration.
- No implementation agents have been launched for this decomposition.
