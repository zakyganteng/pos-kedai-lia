# 13: Customer register

Model D. Depends on accepted 12. Parent: report Pelanggan. Read CONTRACT.md, customer-screen.tsx and person-admin.tsx; read customer CRUD checks in e2e/management.spec.ts.

## Write allowlist

- frontend/src/components/customer-screen.tsx and person-admin.tsx: presentation only.
- frontend/src/app/globals.css: new .dose-customers-scoped rules only.

## Work

1. Add .dose-customers to the screen wrapper; do not hardcode customer-only behaviour inside the generic PersonAdmin component.
2. Make name/phone lead the register. Keep status, update time and every permitted action. Place search, active/archive selection and add control in a coherent toolbar.
3. Group existing create/edit fields using shared form styles. Preserve optional-phone wording, current validation messages and archive confirmation.
4. Keep archived restore, pending, forbidden, empty and uncertain-write states. No avatars, analytics, loyalty fields or new customer-picker features.

## Acceptance

PersonAdmin props, noun/resource parameterization, IDs, phone normalization/uniqueness, query filters, payloads and mutations are unchanged. Cashiers can still create but not edit/archive; managers retain existing actions. Record typecheck/lint; task 18 verifies add/edit/archive/restore, optional phone, duplicate errors and permission distinctions. The separate checkout CustomerPicker belongs to task 04; report picker issues to that owner rather than editing it here.
