# 10: Salon service administration

Model G. Depends on accepted 09. Parent: report Katalog salon services. Read CONTRACT.md, service-admin-panel.tsx and the salon catalogue branch in katalog-screen.tsx as read-only.

## Write allowlist

- frontend/src/components/service-admin-panel.tsx: presentation JSX/classes only.
- frontend/src/app/globals.css: new .dose-services-scoped rules only.

## Work

1. Add .dose-services to the existing section. Keep search/status/add controls together above an open service register.
2. Lead with service name and price; keep description, optional duration, status and all row actions. Use shared numeric/table styles without changing data or columns.
3. Group existing create/edit fields into readable form areas inside the current dialog. Keep name, description, duration, price and active state exactly as supported.
4. Apply consistent archive/restore and error presentation using shared components. Do not introduce kedai categories, staff attribution or scheduling.

## Acceptance

No change to defaults, optional-duration parsing, field validation, requests, mutation keys, inactive-record handling or list reloads. Preserve every control label and ID. Do not extract/rewrite the large component or modify shared selectors. Record typecheck/lint; task 18 verifies service create/edit/archive/restore and absence of categories in salon checkout. Shared UI problems return to task 02.
