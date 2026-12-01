# 05: Payment dialog and uncertain-outcome recovery

Model C. Depends on accepted 04. Parent: report payment screen and preserved checkout contracts. Read CONTRACT.md, payment-dialog.tsx, checkout-recovery.tsx and the relevant idempotency/recovery tests in e2e/pos.spec.ts. Read use-checkout.ts only to understand constraints.

## Write allowlist

- frontend/src/components/payment-dialog.tsx and checkout-recovery.tsx: presentation only.
- frontend/src/app/globals.css: method-choice, cash-keypad and payment/recovery-scoped rules only. No generic dialog/notice edits.

## Work

1. Put total and item count first, native Tunai/QRIS choices next, and cash input/keypad in one clear group. Preserve Uang pas, all digit/backspace/clear controls and editable amount entry.
2. Keep sending/frozen/rejected branches, dynamic dialog title, disabled-submit conditions, cash limits and close-without-cancelling behaviour exactly as they are.
3. Make uncertain recovery readable without styling it as failure or success. Keep retry-same-request and receipt-review actions prominent. Preserve the details disclosure and acknowledgement gate before abandonment.
4. Keep integration-visibility wording and QRIS availability behaviour for cashiers versus owners. A forbidden integration read must not hide or disable QRIS by inference.

## Acceptance

No changes to buildBody, validation, onSubmit arguments, frozen body/idempotency identity, request creation or retry semantics. Only one active copy of recovery controls is rendered as before. Record typecheck/lint/unit results. Task 18 must exercise insufficient cash, sending, rejection, lost response, same-key retry, acknowledgement-gated abandonment and closing/reopening. Stop on any apparent business bug rather than fixing it here.
