# 19: Documentation and final handoff

Model D. Depends on task 18 being accepted, not merely completed. Parent: report section 7. Read CONTRACT.md, accepted verification evidence, both README files and design.md's verification section.

## Write allowlist

- README.md and frontend/README.md: theme/font descriptions and links only.
- design.md: verification-status/evidence section only; no token or design decisions.
- docs/DOSE-REDESIGN-VERIFICATION.md: new evidence report.
- runs/19.md in this plan folder.

## Work

1. Replace current-theme references with Dose and describe the actual local font setup. Keep commands, API scope, architecture, security boundaries and operations guidance unchanged.
2. Write the verification report from observed evidence: tested revision/environment, routes/roles, viewport/state matrix, commands, click-throughs, before/after artifact paths, approved visual-test migration, failures and unrun checks.
3. Preserve historical Boutique verification documents and their claims as history. Do not overwrite old results, imply physical-device/printer UAT, or invent performance/payment-provider certification.
4. Summarize preserved wiring, intended visual changes, remaining issues and rollback boundary. Do not change hallmark-report.md or mark an unreviewed implementation approved.

## Acceptance

Documentation matches the implemented diff and task 18 evidence. Every pass is traceable, every limitation remains visible, and no operational command changed. If task 18 is BLOCKED or has not been accepted, stop rather than writing a completed-redesign claim. No application/test edits or new checks are permitted in this task.
