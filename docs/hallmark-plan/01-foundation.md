# 01: Tokens and local fonts

Model C. Depends on accepted 00. Parent: report sections 2 and 3. Read CONTRACT.md, design.md, app/layout.tsx and the installed Hallmark Dose theme reference.

## Write allowlist

- design.md: visual sections and verification-status boundary only; preserve operational requirements.
- frontend/src/styles/tokens.css and base.css: new foundation files.
- frontend/src/app/globals.css: stamp/imports, existing token and reset blocks only.
- frontend/src/app/layout.tsx: font setup only; preserve metadata and lang.
- frontend/package.json and package-lock.json: font dependencies only.
- frontend/public/licenses/: the three corresponding font licence copies.

## Work

1. Translate CONTRACT.md's palette, type scale, spacing and dimensions into one token source with compatibility aliases for every existing token. Define control-border, semantic-state, focus, backdrop, feedback and print tokens explicitly.
2. Measure foreground/background and control/focus pairings. Resolve accessibility adjustments here and record final values before later tasks start. Do not claim a contrast pass from the theme name.
3. Bundle Schibsted Grotesk, Instrument Sans and DM Mono locally with swap and fallbacks, preserving Next.js conventions. Do not upgrade other packages or remove old font assets.
4. Move reset/focus/reduced-motion foundations into base.css without duplicates. Import tokens then base before component rules. Keep component layouts unchanged at this stage.
5. Update design.md to Dose, while keeping historical Boutique verification clearly historical. Record the accepted aliases and material recipe in runs/01.md.

## Acceptance

No undefined legacy tokens; no runtime Google Fonts requests; no operational-content or route changes. Typecheck, lint and unit results recorded. Later workers have exact frozen values, rather than choosing a shade, font or spacing scale independently.
