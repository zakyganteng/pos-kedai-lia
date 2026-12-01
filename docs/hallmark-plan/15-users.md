# 15: User administration

Model K. Depends on accepted 14. Parent: report Pengguna. Read CONTRACT.md, user-screen.tsx, user-form-dialog.tsx and owner/cashier checks in e2e/management.spec.ts.

## Write allowlist

- frontend/src/components/user-screen.tsx and user-form-dialog.tsx: presentation only.
- frontend/src/app/globals.css: new .dose-users-scoped rules only.

## Work

1. Add .dose-users to the screen. Keep the global-account scope notice prominent; do not imply the roster is filtered by the selected business line.
2. Put search/add above the user register. Make name/email, role, business assignments and active status easy to scan while retaining every column and action.
3. Group the existing form into account identity, credentials, and access. Preserve role selection, assigned-business checkboxes, active state and password guidance.
4. Keep disable confirmation, reactivation and session-revocation feedback visually distinct, using existing dialogs and notices.

## Acceptance

Owner-only guards, available-line fallback, field IDs, password rules, assignment limits, changed-fields-only PATCH and self-session expiry behaviour remain unchanged. Do not add show-password, impersonation, bulk actions or custom role controls. Failed writes keep form values. Record typecheck/lint; task 18 checks create/edit/disable/reactivate and owner-only access. No edits to auth/session logic or backend authorization.
