# 16: System diagnostics

Model G. Depends on accepted 15. Parent: report Sistem. Read CONTRACT.md and system-screen.tsx.

## Write allowlist

- frontend/src/components/system-screen.tsx: presentation only.
- frontend/src/app/globals.css: new .dose-system-scoped rules only.

## Work

1. Add .dose-system to the screen. Compose two sections: integration configuration, then server health.
2. Replace equal metric cards with labelled status rows or paired open regions. Keep provider name, configured state, production-support label, explanation and caveats together.
3. Keep liveness/readiness independent and retain the existing re-check action. Use plain status wording instead of decorative dots, uptime metrics or green success decoration on configuration alone.
4. Preserve loading/error/permission branches and current production warnings verbatim. If existing text appears inconsistent with provider capability, report it as a separate content issue; do not rewrite factual claims during a visual task.

## Acceptance

No change to useHealth, effect lifecycle, attempt/stale-response handling, endpoint calls, owner guard or configured/productionSupported flags. Configuration must not be labelled connectivity, payment certification or production readiness. Record typecheck/lint; task 18 checks independent probe loading/down/success and readiness 503 presentation. Do not add provider settings, connection tests or credential fields.
