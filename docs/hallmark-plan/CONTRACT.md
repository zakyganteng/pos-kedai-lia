# Common execution contract

Status: future execution instructions, not current implementation approval. Parent: [hallmark-report.md](../../hallmark-report.md).

## Fixed scope

Lia POS remains a Next.js/React/TypeScript app in Indonesian. Use Dose's light ground in app scope, with ENERGY 2 / RHYTHM 1 / MOTION 1. The signature is the pale mint order tray, paper ledger, prominent total, and green payment action. No marketing hero, seven-colour organiser, new images, sidebar, dark mode, or animation library.

Preserve routes, business names, facts, returned record order, existing fields, form/control IDs, names, keys, props, labels, hrefs, ARIA relationships, test selectors, and handler bindings. Presentation markup may change inside its existing owner. Do not change hooks, effects, requests, request bodies, mutation keys, permission predicates, validation, retries, caching, polling, storage, navigation side effects, or state transitions. The only new interaction permitted is the header's responsive Menu presentation in task 03.

Never edit backend/, migrations, data, OpenAPI files, frontend/src/hooks/, frontend/src/lib/, frontend/src/app/api/, route destinations, session-provider.tsx, all-feature.md, or the parent report. Existing test files are read-only except task 17's separately authorized colour assertions. Do not read or print secrets.

## Design recipe

Task 01 creates these tokens and legacy aliases; later workers consume them without inventing colours or fonts.

| Role | Fixed starting value |
| --- | --- |
| Paper / paper 2 / paper 3 | oklch(97.6% 0.011 88) / oklch(96.5% 0.02 160) / oklch(93% 0.036 160) |
| Ink / secondary ink / muted | oklch(21% 0.025 170) / oklch(31% 0.02 170) / oklch(49% 0.024 165) |
| Rule | oklch(86.5% 0.022 140), passive separators only |
| Accent / deep / soft / on-accent | oklch(50% 0.13 160) / oklch(42% 0.11 162) / oklch(88% 0.08 160) / oklch(99% 0.006 160) |
| Focus | oklch(45% 0.14 160) |
| Typography | Schibsted Grotesk 700 headings; Instrument Sans 400/500 body and controls; DM Mono 400/500 reference/time metadata only |
| App type steps | 0.875rem supporting text, 1rem body/inputs, 1.25rem section titles, 1.75rem page titles, 2rem checkout total/queue number |
| Spacing | Existing --s1 through --s6: 4, 8, 12, 16, 24, 32px equivalents in rem |
| Radius | 10px controls, 14px major surfaces; no all-pill treatment |
| Sizing | Minimum 56px control targets, 64px primary checkout action; centred workspace capped at 100rem |

The palette values are starting design values, not a contrast certification. Task 01 measures actual pairings and locks any necessary accessibility adjustments before screen work. Borders need their own sufficiently contrasting control token; do not use the passive rule for input boundaries. Preserve legacy names such as --bg, --surface, --text, --text-2, --accent, --selected, --control-border, --body-font and --title-font through aliases. Define semantic warning/error tokens separately even when both use neutral ink: explicit wording, boundaries and alerts must distinguish states. Only true confirmations use the success treatment. Destructive controls are outlined and clearly labelled, not styled as positive green actions.

All CSS colours and font stacks belong in tokens.css declarations, including backdrop, tap feedback and print colours. QR generation remains deliberately pure black/white in its existing library configuration. Do not recolour the QR, change payload handling, or modify the approved 320×180 placeholder asset. No asset generation or new texture is authorized.

Keep existing checkout breakpoints: two panes from 60rem in landscape or 80rem at any orientation; bounded scrolling only with sufficient height, currently 40rem. Narrow/portrait views retain the catalogue/order toggle. Focus is instant; nonessential motion has a reduced-motion fallback; use no transition: all. Fix overflow at its source and set page overflow-x: clip, never conceal missing content.

## File and CSS ownership

Use Hallmark in app/redesign scope. Do not deal a new theme, add marketing sections or rerun an overwriting scaffold. Keep the Hallmark stamp/critique headers on stylesheet sources. One writer at a time. Task 01 owns tokens/base/font configuration. Task 02 owns shared primitives. Task 03 owns header/login/page shell. Tasks 04 through 08 own their named feature blocks. Later tasks may add only their declared root-scoped .dose-* rules in globals.css. Preserve existing selectors used by tests. Edit the relevant rule in place, not repeated trailing overrides. Do not split additional stylesheets, add dependencies, run a scaffold that overwrites files, or rewrite unrelated CSS. Shared-component defects go back to task 02; token defects go back to task 01.

## Checks and handoff

After an approved source task, run npm run typecheck and npm run lint from frontend/. Shared/payment tasks also run npm test. Record baseline failures and new failures separately. Do not fix unrelated baseline defects. Use the existing disposable-database E2E runner, npm run test:e2e, for browser acceptance in task 18; do not aim mutations at the existing POS database or real providers. An unrun check is not a PASS.

Each future worker may write its own docs/hallmark-plan/runs/NN.md only after dispatch. Include changed files and CSS scope, preserved contracts, commands/results, unrun scenarios, blockers, and what its successor must know. Status is BLOCKED, READY FOR REVIEW, or ACCEPTED BY REVIEWER; a worker cannot self-award final acceptance. If required scope grows or one bounded correction attempt fails, stop and escalate to C with evidence.
