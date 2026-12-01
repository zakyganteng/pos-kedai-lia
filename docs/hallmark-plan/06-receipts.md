# 06: Receipt list, detail, QRIS and print

Model K, with C diff review before acceptance. Depends on accepted 05. Parent: report Struk screens and print. Read CONTRACT.md, allowed components, and receipt/QRIS/void assertions in e2e/pos.spec.ts and management.spec.ts.

## Write allowlist

- frontend/src/components/receipt-list.tsx, receipt-detail.tsx, receipt.tsx, qris-panel.tsx, void-sale-dialog.tsx: presentation only.
- frontend/src/app/globals.css: records/filter-bar, receipt, QRIS and print blocks; new rules scoped to .dose-receipts or .dose-receipt-detail.

## Work

1. Recompose receipt filters/results as a compact ledger; preserve dates/statuses, watch-list actions, real receipt links and pagination.
2. In detail, place the QR/status region beside the persisted receipt on wide screens and above it on narrow screens. For settled records, emphasize persisted total and group print/return actions; keep voiding separate.
3. Keep missing/wrong-unit/forbidden/error branches. Preserve pending polling, stale-status warnings, development QR wording, raw fallback, expiry and all existing actions, including the existing development payment-screen action. Do not follow it to a real provider during checks.
4. Retain .receipt, .app-header and no-print selectors. Print stays black/white, undecorated and readable, with no hidden fields.

## Acceptance

isPrintable, canVoid, QRCode configuration/payload, window.print and forgetPendingSale conditions are byte-for-byte logically unchanged. Pure black/white QR pixels and 320×320 generation remain. Voiding still requires its reason and permission gate. Do not fix unrelated existing imports or provider-link behaviour. Record typecheck/lint; task 18 verifies pending-to-confirmed, stale checks, void and print-media behaviour.
