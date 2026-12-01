# 00: Baseline and approval gates

Model C (Claude through Anthropic). Depends on explicit approval to start implementation. Parent: report sections 1, 6 and 7. Read CONTRACT.md first.

## Allowed output

No application-source edits. Only baseline artifacts under .hallmark/, the existing runner's disposable build/test artifacts, and runs/00.md in this plan folder. Do not commit, stash, delete, or alter the user's untracked files.

## Work

1. Record git status, the baseline revision and pre-existing user changes. Record implementation approval and the separate legacy-colour-test decision. Unresolved test approval does not authorize editing the test.
2. Resolve the configured Compass IDs for K/G/D and the Anthropic ID for C without exposing credentials. Report unavailable routes rather than using a guessed model.
3. Read frontend/README.md, package.json, playwright.config.ts and scripts/e2e.mjs. Check local prerequisites before running the existing checks against its disposable database. Record failures without fixing them.
4. Capture the existing UI and link/form/control contract with Hallmark's app-scope baseline workflow when an authenticated disposable test environment is available. Record inaccessible states as uncaptured; a login screenshot is not a captured checkout.
5. Record all 13 routed screens and the role/business-line variants. Store comparison evidence, not a new visual design.

## Acceptance

Source diff is empty. Baseline failures, artifacts, prerequisites and missing captures are explicit. No real payment, notification or existing POS data was mutated. The dispatcher can distinguish baseline defects from future regressions.

Return the common handoff plus the resolved model map and approval ledger. Stop if a clean, reviewable implementation boundary cannot be established with the owner.
