# 17: Visual/state regression tests

Model C. Depends on accepted 16. Parent: report sections 5, 6 and 7. Read CONTRACT.md, all accepted handoffs, e2e/helpers.ts, existing specs and scripts/e2e.mjs.

## Write allowlist

- frontend/e2e/dose-visual.spec.ts: new tests using existing fixtures/runner.
- frontend/e2e/categories-ui.spec.ts: its old-theme visual-assertion block only, and only after separately recorded explicit approval.
- Normal test artifacts and runs/17.md.

No application, helper, runner, config, backend or other existing test edits.

## Work

1. Add deterministic coverage for the responsive Menu, Dose font/token roles, selection/focus/disabled states, table containment and phone/tablet/wide layouts. Reuse existing fixture data; do not add realistic fake production content.
2. Cover loading/empty/error/forbidden displays with test-only request interception, and assert their wording/roles. Keep real-API transaction behaviour covered by existing suites.
3. Check 360px width, 768×1024, 1024×768 touch, 1024×400, 1440px and 1920px widths, plus 200% text and reduced motion. Check target sizes and reachable payment/dialog footers.
4. If specifically approved, replace the two burgundy/white assertions with explicit accepted Dose selected-hover expectations resolved consistently in the browser, selected semantics and measured contrast. Preserve all filtering/API/permission assertions.

## Acceptance

No skip, weakened behavioural assertion, changed fixture amount or blanket snapshot acceptance. Without colour-test approval, leave that block unchanged and report its known incompatibility as an unresolved acceptance blocker. Do not call the full suite green. If existing fixtures cannot support a scenario within this allowlist, report a gap instead of changing the runner. Record actual results and remaining scenarios for task 18.
