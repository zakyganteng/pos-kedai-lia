# 09: Product administration

Model G (GLM through Compass). Depends on accepted 08. Parent: report Katalog Produk. Read CONTRACT.md, product-admin-panel.tsx and product CRUD assertions in e2e/management.spec.ts. Consume the completed shared table/form styles; do not recreate them.

## Write allowlist

- frontend/src/components/product-admin-panel.tsx: only presentation JSX/classes and grouping wrappers.
- frontend/src/app/globals.css: new .dose-products-scoped rules only.

## Work

1. Add .dose-products to the existing root section. Group the existing search, status, category and add controls above the table.
2. Improve name/price hierarchy while keeping SKU, category, unit, tracked stock, status and actions visible. Right-align money/quantities through existing shared classes. Keep real table semantics and all columns.
3. Group the existing create/edit dialog fields into identity, selling details and stock/status areas using simple wrappers inside the existing dialog body. Preserve every label, ID, field, validation message and action.
4. Keep archive/restore confirmations and pending/error branches in place. Do not reformat the entire large component or extract logic/components.

## Acceptance

Draft types, BLANK/defaults, parsers, payload building, validation, mutation keys and refresh callbacks are unchanged. No photo upload or additional product field. Typecheck/lint results recorded. Task 18 must create/edit/archive/restore products and confirm unchanged price/category/stock behaviour. Stop if layout work appears to require a shared-selector or TypeScript logic change.
