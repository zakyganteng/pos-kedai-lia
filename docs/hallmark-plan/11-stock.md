# 11: Stock levels and movement ledger

Model K. Depends on accepted 10. Parent: report Stok. Read CONTRACT.md, the allowed components and the product/stock flow in e2e/management.spec.ts.

## Write allowlist

- frontend/src/components/stock-screen.tsx, stock-levels.tsx, stock-movements.tsx, stock-movement-dialog.tsx: presentation only.
- frontend/src/app/globals.css: new .dose-stock-scoped rules only.

## Work

1. Add .dose-stock to the screen. Keep Stok saat ini and Riwayat pergerakan tabs, low-stock toggle, product filter and all existing controls.
2. Prioritize available quantity while retaining physical/reserved/threshold figures, status wording and permitted row actions. Keep the history as a real table with reasons, recorder and existing transaction links.
3. Make the movement dialog read product, operation/direction, quantity, reason and optional threshold in a clear order. Use existing native choices and shared field styles.
4. Retain the kedai-only guard and the exact owner/admin/cashier read/write boundaries. Keep archived-product preselection visible where the source supports it.

## Acceptance

No change to tracked-product options, signs/quantity calculations, reason requirement, threshold rules, mutation handling or post-save refresh. A stock adjustment remains owner-only; receiving remains owner/admin. All fields and columns survive mobile overflow. Record typecheck/lint; task 18 verifies receiving persists, ledger updates, owner adjustment and cashier read-only access. No new stock alerts or dashboards.
