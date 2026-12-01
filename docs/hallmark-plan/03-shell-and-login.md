# 03: Header, login and fallback pages

Model K (Kimi through Compass). Depends on accepted 02. Parent: report sections 3, 4 and 5. Read CONTRACT.md, app-header.tsx, login-form.tsx, app/error.tsx, app/not-found.tsx, and nav.ts as read-only.

## Write allowlist

- frontend/src/components/app-header.tsx and login-form.tsx.
- frontend/src/app/error.tsx and not-found.tsx.
- frontend/src/app/globals.css: header, login/standalone and page-shell blocks only.

## Work

1. Keep the top-bar shell, Lia POS wordmark, labelled Unit usaha selector, user identity and Keluar action. Keep visibleNav output, order and permission logic unchanged.
2. Use a presentation-local labelled Menu toggle and aria-expanded/aria-controls for narrow-screen navigation. Keep a single set of links. Desktop links remain available regardless of mobile toggle state; resize cannot strand navigation. Escape closes the menu and returns focus. Do not change route/session state or duplicate navigation landmarks.
3. Give login one paper form tray, existing business description and green Masuk action. Retain field IDs, names, autocomplete, busy state and all failure branches.
4. Apply the same standalone treatment to 404/error pages, preserving reset and existing destinations and payment-safety wording. Cap the shared workspace at the accepted width.

## Acceptance

Navigation still exposes only the role/line-appropriate destinations. Current links retain aria-current and Navigasi utama. One-line and two-line-assignment accounts work. Verify requested menu behaviour at narrow widths and when resized to desktop; record unrun browser checks for task 18. No edit to nav.ts, session-provider.tsx or auth logic.
