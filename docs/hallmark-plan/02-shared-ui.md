# 02: Shared controls, tables, dialogs and states

Model C. Depends on accepted 01. Parent: report sections 3 and 5. Read CONTRACT.md, tokens.css/base.css, dialog.tsx, states.tsx and pager.tsx.

## Write allowlist

- frontend/src/components/dialog.tsx, states.tsx, pager.tsx: presentation markup only.
- frontend/src/app/globals.css: shared typography helpers, buttons, fields, surfaces, badges/notices, dialog, pager, tabs/chips, toolbar/form/check-list, table and shared stat/bar utility rules only.

Do not edit tokens, base.css, header, checkout, receipt, queue or feature-specific layout blocks.

## Work

1. Apply the accepted moulded primary/clear-secondary control recipe. Keep 56px targets and the 64px checkout variant. Avoid layout shifts on focus, errors or selection.
2. Replace notice left stripes with explicit neutral/confirmed treatments and readable wording. Preserve all tone props, alert/live-region semantics and uncertain-write text.
3. Make tables open registers with readable rules, tabular amounts and an overflow strategy. Keep every column, native role and label. Use flat summary utilities, not nested cards.
4. Style dialogs as bounded paper surfaces with stationary header/footer and scrolling body. Preserve portal, focus trap/restoration, onClose semantics and the current body scroll-lock implementation. Do not migrate to another modal library or native dialog.
5. Preserve loading/empty/error/full and disabled states already supported. Any missing logic is a reported gap, not a feature to add.

## Acceptance

All shared controls have default/hover/focus/pressed/disabled and applicable request/result states; focus is immediate. Existing payment/queue dialog contracts remain unchanged. Record typecheck, lint and unit results. Freeze shared selectors in the handoff; later tasks must not redefine .btn, .input, .data-table, .notice or .dialog globally.
