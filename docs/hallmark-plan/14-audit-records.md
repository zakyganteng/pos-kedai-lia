# 14: Notifications and reconciliation

Model D. Depends on accepted 13. Parent: report Notifikasi and Rekonsiliasi. Read CONTRACT.md and the two allowed screen components.

## Write allowlist

- frontend/src/components/notification-screen.tsx and reconciliation-screen.tsx: JSX/classes only.
- frontend/src/app/globals.css: new .dose-notifications and .dose-reconciliation scoped rules only.

## Work

1. Add separate screen scopes and apply shared register styling. Keep filters, reload and pagination outside the data region.
2. In notifications, keep masked destination, delivery state, attempt count, last error, receipt link and failed-only retry readable. Keep queued-for-retry feedback distinct from successful delivery.
3. In reconciliation, improve event/reference scanning and aligned amounts. Distinguish event time from recorded time and retain currency, provider status and server outcome.
4. Preserve all columns and real links. Non-linked unmatched references stay non-linked. No manual reconcile, resend-to-new-number, payment-confirmation or configuration action.

## Acceptance

No changes to role guards, owner-only unmatched-event visibility, search bounds/debounce, queries or retry mutations. HTTP 409/503 and uncertain-write messages remain distinct. A retry accepted into the queue is not labelled delivered. Payment success is not changed by notification failure. Record typecheck/lint; task 18 verifies filters, empty/error states, failed-only retry and admin/owner scope. Existing provider integrations and API types stay untouched.
