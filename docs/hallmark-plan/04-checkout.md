# 04: Kasir catalogue and order

Model K, with C diff review before acceptance. Depends on accepted 03. Parent: report counter screens and section 5. Read CONTRACT.md, the five allowed components, and e2e/tablet.spec.ts plus relevant pos.spec.ts assertions.

## Write allowlist

- frontend/src/components/checkout-screen.tsx, catalog.tsx, category-chips.tsx, order-panel.tsx, customer-picker.tsx: JSX/classes only.
- frontend/src/app/globals.css: checkout-layout, catalogue, order-panel, review-bar, stepper and .dose-customer-picker-scoped rules only.

## Work

1. Keep search/categories above catalogue results and a pale mint order tray beside them. Build the tray from flat line items, optional customer association and a paper total/action area, not nested cards.
2. Keep products and salon services in their existing branches. Retain every image slot, 320×180 dimensions, Foto belum tersedia, data-selected and accessible add/quantity/remove names.
3. Preserve existing responsive predicates and data-phone-view. Keep two landscape panes and independent scrolling when height allows; totals/payment actions stay outside order scrolling. Keep portrait/narrow order review and safe-area review bar.
4. Improve name/price/quantity hierarchy without changing data, stock gates, category/search queries, pagination, draft state, pending links or created-sale redirect.
5. Give CustomerPicker a .dose-customer-picker scope: search above selectable customer rows, native pressed/selected semantics plus mint treatment, and the existing Tanpa pelanggan footer. Keep its query, pagination and onPick/onClose behaviour unchanged.

## Acceptance

Source diff changes no hooks, effects, props or handlers. Tablet targets remain 56px and payment 64px. No stale catalogue row becomes tappable during a filter refresh. Empty/locked/full and missing-category states remain. Record typecheck/lint; task 18 verifies 1024×768, 768×1024, 1024×400, 960×640 and 200% text. The old burgundy assertion stays untouched.
