# 07: Salon queue and its dialogs

Model K, with C review of modal/state-sensitive changes. Depends on accepted 06. Parent: report salon queue. Read CONTRACT.md, allowed components and the customer/queue flow in e2e/management.spec.ts.

## Write allowlist

- frontend/src/components/queue-screen.tsx, queue-entry-card.tsx, queue-add-dialog.tsx, queue-link-sale-dialog.tsx: JSX/classes only.
- frontend/src/styles/queue.css.
- frontend/src/app/globals.css: new .dose-queue-scoped layout/summary rules only.

## Work

1. Add a .dose-queue screen scope. Put date/status/refresh/add controls together; replace equal stat cards with a compact count strip that retains Ringkasan halaman ini and its current-page meaning.
2. Use broad register rows with queue number, customer/services, timestamps and existing permitted actions. Preserve returned order, pagination, names/fallback IDs and every status branch. Do not group/reorder records into a kanban board.
3. Make add/link/cancel dialogs consistent with shared controls. Keep service choices, optional customer, notes, refusal explanations and existing submit/close restrictions.
4. Remove the decorative queue-note left stripe; keep the note itself. Do not apply a medication tint to a queue state.

## Acceptance

No changes to refresh cadence, visibility/day guards, mutation keys, idempotency key lifetime, status transitions, linking rules or page-reset logic. Preserve hiding the add dialog while its customer picker is open. No staff controls or appointments. Every list state and uncertain-write message remains. Record typecheck/lint; task 18 checks salon flow, kedai guard and nested picker focus.
