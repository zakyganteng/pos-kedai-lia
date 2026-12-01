# 12: Sales and inventory reports

Model D (DeepSeek through Compass). Depends on accepted 11. Parent: report Laporan. Read CONTRACT.md, allowed components and report/export checks in e2e/management.spec.ts.

## Write allowlist

- frontend/src/components/report-screen.tsx, report-groups.tsx, report-inventory.tsx: presentation only.
- frontend/src/app/globals.css: new .dose-reports-scoped rules only.

## Work

1. Add .dose-reports to the screen. Keep date inputs, presets, CSV action and grouping controls in the working header.
2. Replace equal statistic cards with one open summary strip: confirmed revenue leads; transaction count and average are secondary. Move timezone to supporting metadata without removing its value or label.
3. Preserve grouped rows, existing shares/bars, captions and numeric columns. Do not add a trend chart or animate bar width. Keep archive/name-lookup fallback messages.
4. Retain the kedai stock report and its low-stock toggle. Keep the revenue-not-profit explanation visible; preserve accounting/payment disclaimers verbatim.

## Acceptance

No changes to date-range bounds, queries, group sorting, averages, share calculations, currency/timezone formatting or CSV URL/filename/error handling. Per-item grouping and export remain manager-only; salon never calls inventory reporting. No invented comparisons or profit. Record typecheck/lint; task 18 checks range errors, empty reports, export permissions and confirmed-sales-only totals.
