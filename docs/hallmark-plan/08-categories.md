# 08: Catalogue categories and product assignments

Model K. Depends on accepted 07. Parent: report catalogue administration. Read CONTRACT.md, allowed files and e2e/categories-ui.spec.ts; use hook definitions only as read-only references.

## Write allowlist

- frontend/src/components/katalog-screen.tsx, category-panel.tsx, product-category-panel.tsx: presentation only.
- frontend/src/app/globals.css: catalogue/category/assignment blocks and .dose-catalog-admin-scoped layout only.

## Work

1. Keep Kategori as the existing default tab and keep Produk/salon branches intact. Use a narrower category column and wider assignment column at available desktop width; stack them on narrow screens.
2. Make inline category creation, search/status filtering, counts, rename, archive/restore actions one open register. Do not replace inline rename with a new modal.
3. Keep product assignment rows readable, with explicit current category and existing save/clear controls. Do not add autosave or bulk assignment.
4. Preserve Kategori and Kategori produk region names, tab IDs/relationships, form labels, returned rows and pagination. Keep count wording that includes inactive products.

## Acceptance

No change to catalogue loading, revision counters, default tab state, queries or callbacks. Category-in-use archival remains a server refusal shown in its dialog. Failed writes retain their inputs. Changing assignment does not change product price or stock. Record typecheck/lint; task 18 exercises rename/assign/refuse/archive/restore and cashier restrictions. Do not modify the burgundy colour assertions in the test.
