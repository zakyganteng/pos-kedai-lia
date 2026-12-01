# Lia POS Design Direction

## 1. Selected theme: Dose

**Decision:** The product owner asked for the Hallmark Dose theme, applied in app scope as a redesign of the existing screens. It replaces the earlier Boutique Lia direction (Theme 3), whose verification record is kept below as historical.

**Visual identity:** Warm morning paper, green-black ink and one pharmacy green. Translucent mint plastic marks the work area. It stays calm, exact and unhurried, and it is shared by Kedai Lia 287 and Lia Salon. It does not become a clinical portal, a wellness pastel or a decorative salon website.

**Audience:** Cashiers recording sales, salon staff managing walk-ins, and the owner reviewing business records.

**Design read:** A shared-counter POS for kedai and salon staff, in a Dose light-ground app scope, with ENERGY 2 / RHYTHM 1 / MOTION 1.

- **ENERGY 2:** Paper, mint tray and one green carry personality; transaction content stays visually quiet.
- **RHYTHM 1:** Repeated spacing, control placement, and list structure make daily work predictable. Different workflows can use different compositions without moving familiar actions arbitrarily.
- **MOTION 1:** Immediate interaction feedback only. No entrance choreography, bouncing elements, drifting light, or continuous decorative animation.

**Signature:** The pale mint order tray, the paper ledger, the prominent total and the green payment action. It is drawn by the component tasks of the redesign (docs/hallmark-plan), not by a marketing hero, a seven-colour organiser, new images, a sidebar, dark mode or an animation library.

This document defines the selected visual direction and frontend requirements. Core POS implementation uses Next.js, TypeScript, and the App Router in `frontend/`. The product owner approved the Kasir and Struk screen arrangement described below; other workflow layouts remain proposals. Token values are frozen in `frontend/src/styles/tokens.css`; measured contrast is recorded in `docs/hallmark-plan/runs/01.md`.

## 2. Palette

All colours are declared once in `frontend/src/styles/tokens.css` (oklch, light only). Component CSS consumes tokens and does not introduce literals.

### Brand and surface tokens

| Token | Value | Role and reason |
| --- | --- | --- |
| `--color-paper` | `oklch(97.6% 0.011 88)` | Warm paper page canvas. Legacy alias `--bg`. |
| `--color-paper-2` | `oklch(96.5% 0.02 160)` | Pale mint secondary ground for toolbars, tray edges and notices. |
| `--color-paper-3` | `oklch(93% 0.036 160)` | Mint order tray and selected rows or tabs. Legacy alias `--selected`. |
| `--color-surface` | `oklch(99.2% 0.008 88)` | Grained white for fields, ledger rows and the receipt. Legacy alias `--surface`. |
| `--color-ink` | `oklch(21% 0.025 170)` | Green-black text. Legacy alias `--text`. |
| `--color-ink-2` | `oklch(31% 0.02 170)` | Supporting text and secondary-button text. Legacy alias `--text-2`. |
| `--color-muted` | `oklch(48% 0.024 165)` | Placeholder, reference and metadata text, and the control boundary. |
| `--color-rule` | `oklch(86.5% 0.022 140)` | Quiet separators between passive content groups only; never an input boundary or status signal, except the 1px ring and 3px ledge of the Dose button key. Legacy alias `--divider`. |
| `--color-accent` | `oklch(50% 0.13 160)` | The one pharmacy green: primary action, current selection, links. Legacy alias `--accent`. |
| `--color-accent-deep` | `oklch(42% 0.11 162)` | Hover for green actions and the success text colour. Legacy alias `--accent-hover`. |
| `--color-accent-press` | `oklch(36% 0.1 163)` | Pressed green. Legacy alias `--accent-active`. |
| `--color-accent-soft` | `oklch(88% 0.08 160)` | Mint fill for a checked or confirmed item; carries ink or deep text only. |
| `--color-accent-ink` | `oklch(99% 0.006 160)` | Labels on green actions. Legacy alias `--on-accent`. |
| `--color-focus` | `oklch(45% 0.14 160)` | Focus ring. |
| `--color-control-border` | alias of `--color-muted` | Boundary for inputs and selects (and the edge of a disabled button plate), separate from the passive rule. Selects replace the native arrow with a drawn ink-2 chevron (muted when disabled) and reserve room for it on the right, so a value never runs under it. Buttons use the Dose key edge instead: a 1px `--color-rule` ring, a 3px ledge and the `--shadow-key` cast shadow; the destructive key's ring and ledge use the ink error boundary (`--color-error-border`). Legacy alias `--control-border`. |

Green is the only accent. Plastic tints other than mint are not used. A screen has one dominant next-action area; supporting actions use outlined or text treatments. Destructive controls are outlined and clearly labelled, not styled as positive green actions.

### Semantic states

| Token | Value | Restricted meaning |
| --- | --- | --- |
| `--color-success` (+ bg, border) | deep green text on mint | A genuinely confirmed payment or completed operation, with wording and a mark. |
| `--color-warning` (+ bg, border) | ink-2 text, 1px dashed border | A pending payment or an actionable caution. |
| `--color-error` (+ bg, border, wash) | ink text, 2px solid border | A failed operation, invalid field, or destructive-action warning. |

Warning and error deliberately do not rely on hue. They are told apart by explicit wording, boundary style and alert semantics. Missed, expired or late states are never red or amber. Every state includes visible wording; colour alone never distinguishes pending, confirmed, failed, or expired payments. Neutral information uses ink and secondary ink.

### Overlays, feedback and print

`--color-backdrop`, `--color-hover`, `--color-press`, `--color-tap-highlight`, `--color-print-paper`, `--color-print-ink` and `--color-qr-frame` are defined in `tokens.css`. QR generation stays pure black on white in its library configuration; the QR, its payload handling and the 320×180 catalogue placeholder asset are not recoloured or regenerated.

### Contrast evidence (Dose, measured)

WCAG 2.x ratios of the frozen tokens (computed from the browser-resolved sRGB value of each token) are recorded in `docs/hallmark-plan/runs/01.md`. Summary of the pairings that were checked:

| Pairing | Contrast | Intended use |
| --- | --- | --- |
| Ink on paper / paper 2 / paper 3 / surface | 16.44 / 16.04 / 14.53 / 17.18:1 | Primary text |
| Secondary ink on paper … paper 3 | 12.15 … 10.74:1 | Supporting text |
| Muted on paper / paper 2 / paper 3 / mint soft | 6.05 / 5.90 / 5.34 / 4.64:1 | Metadata, placeholders |
| Accent as text on paper / paper 2 / paper 3 | 5.12 / 5.00 / 4.53:1 | Links, selected labels |
| Accent-ink on accent / deep / press | 5.33 / 7.57 / 9.86:1 | Green action labels |
| Control border on paper … mint soft | 6.05 … 4.64:1 | Non-text boundary |
| Focus ring on paper … surface | 6.21 … 6.49:1 | Non-text focus ring |

Accent as text on mint soft is 3.93:1 and is not allowed; use ink or deep on that fill. The rule colour is 1.40:1 against paper and is never an interactive boundary. Component pairings, overlays, disabled states and rendered focus adjacency are verified again when each screen is built.

## 3. Typography

| Use | Typeface | Treatment |
| --- | --- | --- |
| Headings: page and section titles, checkout total, queue number | Schibsted Grotesk 700 | `--font-display`, tight tracking (`-0.03em`), sentence case, proportional figures (display totals, counts and the queue number are not tabular). |
| Operational content | Instrument Sans 400 and 500 | `--font-body`: body text, forms, navigation, labels, buttons, product/service names and prices. |
| Reference and time metadata | DM Mono 400 and 500 | `--font-outlier`: receipt numbers, times and similar reference labels only, never a table head, tab or display figure. |
| Fallbacks | System fonts | `ui-sans-serif, system-ui, sans-serif` for the two sans faces; `ui-monospace, monospace` for DM Mono. |

Three weights are used across the app: 400, 500 and 700. Only those faces are bundled, so synthetic bolding is switched off.

- Body and form text: `1rem` (`--text-md`), line height `1.5`.
- Supporting text: `0.875rem` (`--text-sm`), with sufficient contrast and no tiny labels for essential information.
- Section titles: `1.25rem` (`--text-section`).
- Page titles: `1.75rem` (`--text-page`).
- Checkout total and queue number: `2rem` (`--text-total`), more prominent than the page title during payment review.
- Money and numeric table columns: tabular numerals, right aligned where comparison matters.
- Sentence-case labels; no widely tracked uppercase headings. No display face on labels, buttons or data.

Fonts are bundled locally as WOFF2 through `next/font/local` from the pinned `@fontsource/*` packages, with `font-display: swap` and fallbacks. There are no runtime Google Fonts requests. The legacy Lato and Lora packages and licence copies remain in the repository but are no longer loaded.

## 4. Spacing, shape, and identity

**Spacing scale:** 4, 8, 12, 16, 24, and 32 CSS pixels, expressed as `--s1` to `--s6` in rem. Small gaps connect related fields; larger gaps separate decisions. Generous spacing means clear grouping, not oversized empty panels.

**Radii:** 10px for controls (`--radius-input`), 14px for major surfaces such as panels, trays and dialogs (`--radius-card`). Pills (`--radius-pill`) are for small tags only, never an all-pill treatment.

**Elevation:** Flat surfaces and rules for ordinary content. Moulded controls may use a thin rim and a 3px lower edge that sinks on press (`--press-depth`). A soft shadow (`--shadow-lift`) is reserved for a popover or dialog above the workspace.

**Sizing:** Minimum 56px control targets (`--tap`), 64px primary checkout action (`--tap-primary`), and a centred workspace capped at 100rem (`--workspace-max`).

**Identity motif:** A paper ledger on warm paper beside a pale mint order tray, ending in a prominent total and a green payment action. It carries the Dose material without decorative illustrations.

No glass panels, gradients beyond a plastic edge highlight, glowing borders, dark mode, new texture or generated imagery are part of this redesign. The owner requested an image on every catalog card and explicitly approved dummy images initially. Each card therefore reserves a 16:9 image area using the local neutral SVG with the visible label `Foto belum tersedia`. It is an honest placeholder, not a real product photo or a permanently animated loading skeleton. Real photos remain future catalog data; the current API does not expose an image field. The app name can be a text wordmark until a logo is approved.

## 5. Proposed workflow layouts

**Approved core layout:** Login opens Kasir. Wide screens show catalog selection on the left and order review on the right; phones use a separate order-review view. Struk reopens recent receipts and pending payments. The header contains Kasir, Struk, the assigned business-line selector, and logout. The selector is one 56px clear key (the button key's ring, ledge and shadow) with its `Unit usaha` label inside at the top left, the line name below it and a chevron, centred in one row with the user name and Keluar; an account with a single line sees the same plate flat (paper 2, no ring, ledge, shadow or chevron), because there is nothing to choose. The owner approved an additional Katalog destination for owners/admins, specifically for kedai category management and product assignments; cashiers do not see it. Core UI wording is Indonesian.

Salon queue, reports, and management beyond kedai categories remain later-stage proposals, not current navigation destinations. Only API-supported capabilities can appear as working actions; broader PRD intentions do not imply backend availability.

### Checkout

**Job:** Select products or services and review the order before collecting payment.

- On wide screens, a searchable catalog occupies the main area and a pale mint order tray (the order summary) sits on the right.
- The selected business name is explicit: Kedai Lia 287 or Lia Salon. Only assigned business lines are available.
- The kedai catalog emphasizes product name, price, quantity, and available tracked stock. Category filters are backed by the API and combine with search: Semua, each active category, and Tanpa kategori. They do not apply to salon services.
- Katalog separates category administration from checkout. Owners/admins can create, rename, archive, restore, and assign categories; used categories must be emptied before archival. Product counts include inactive products and are explicitly labeled.
- The salon catalog emphasizes service name and price, without staff attribution, matching kedai checkout. Duration appears only when available.
- Customer association remains optional and does not dominate the initial checkout view.
- The order summary lists names, quantities, amounts, and an authoritative total. Green identifies the next step, such as `Lanjut ke pembayaran`.
- Changing business line confirms that the current draft stays with its original user/business context; it is neither moved nor merged into the other business.
- Landscape touchscreen tablets are the primary operating context. Catalog and order remain visible side by side; their content scrolls independently while order totals and payment actions stay outside the order scroll area.
- Quantity controls and secondary actions use at least 56px touch targets; the checkout action is at least 64px tall. Hapus is separated from the quantity buttons, and clearing the entire order requires confirmation.
- A touch cash keypad supports amount entry without depending on the device's on-screen keyboard. The labeled cash field remains editable for keyboard users.

### Salon walk-in queue

**Job:** Identify the next waiting customer and update service progress.

- Queue number, requested service, and current state precede secondary metadata.
- Waiting, in-service, completed, and cancelled entries use clear text labels and the transitions supported by the API.
- The next waiting entry is easy to locate without making every row a large decorative card.
- This is a walk-in queue, not an appointment calendar or booking feature.

### Records and reports

**Job:** Find a transaction, inspect stock movement, or review confirmed sales for a selected period.

- Business line and relevant filters remain visible above the results.
- Tables use decision-relevant columns, not a generic row of metric cards followed by a filler chart.
- A chart is appropriate only when it answers a stated question using real returned data.
- Revenue is labeled as sales/revenue, not profit. Comparisons appear only when the underlying periods and values exist.
- Customer, catalog, stock, user, and integration controls reflect actual API permissions. Hidden controls are not a substitute for server authorization.

## 6. Responsive behavior

The layout is designed mobile-first and reflows when content stops fitting. Widths below are starting points for testing, not a final device-based breakpoint contract.

| Available width | Proposed checkout behavior |
| --- | --- |
| Narrow, approximately below 640px | Single-column catalog with an accessible order-review view. A compact order summary can link to review; no desktop sidebar squeezed into the viewport. |
| Portrait/tablet, approximately 640px and above | Responsive image-card grid; order review is a separate pane until the layout is wide enough. |
| Landscape, approximately 960px and above | Catalog and order side by side. The order panel is bounded to 20-22rem; catalog columns follow the available space rather than a fixed device model. |
| Wide, approximately 1280px and above | Side-by-side workspace even in a tall orientation, with the same predictable control placement. |

- Standard interactive controls have at least 56px touch targets; primary checkout is at least 64px tall. Quantity buttons have a minimum 56px width and clear remove-action spacing.
- Mobile page padding starts at 16px; wide workspace padding can increase to 24px or 32px.
- Long names wrap. Essential prices, controls, and error text are never clipped to hide layout problems.
- Tables either reflow into labeled records or use a contained, keyboard-accessible scroll region; the page itself has no horizontal overflow.
- Landscape panes are height-bounded only when there is adequate viewport height. Catalog results and order items scroll inside them; headings, pagination, totals, and payment actions remain outside those scroll areas. Short viewports fall back to document scrolling instead of clipping controls.
- Phone review bars reserve their height and respect safe-area insets. They cannot cover the last item or a focused field.
- Dialog headers and action rows remain outside the scrolling dialog body, keeping confirmation controls reachable when the cash keypad or device keyboard takes space.
- The on-screen keyboard cannot obscure active form fields or their validation messages.
- Verification includes 360px width, the intermediate tablet range, wide screens, and 200% zoom.

## 7. Interaction and accessibility

- Actions are native buttons; navigation uses links to actual destinations. Every icon-only control has an accessible name.
- Enabled actions show a pointer cursor; disabled actions use native disabled behavior where suitable and explain why they are unavailable.
- Buttons are Dose moulded keys. The secondary is a clear key: surface fill and ink text, with a soft 1px ring and a 3px ledge below it in the rule colour, a glint along the top edge and a soft cast shadow. The primary is the green key: its fill shades from accent to deep, with the ring and ledge in deep green. A destructive action is an outlined clear key whose ring and ledge use the heavy ink error boundary, with an ink label; it is never green. Hover darkens the fill slightly. A press sinks the key 3px onto its ledge (a transform, so nothing around it moves) and drops the ledge and shadow. Disabled keys are flat neutral plates with a control-border edge.
- Focus uses a visible 2px green outline (`--color-focus`) with a 2px surface-coloured offset gap, so green controls also have a distinguishable ring. The ring is instant, appears on `:focus-visible` only, and is 6.2:1 against paper. Final adjacency checks happen in the rendered UI.
- Selected tabs and rows use more than color: a checkmark, underline, or distinct outline plus the correct accessible state.
- Every field has a visible label. Validation text names the problem and remains associated with the field.
- Keyboard order follows visual order. Dialogs support Escape, appropriate focus containment, and focus restoration.
- Essential actions never depend on hover. Screen-reader announcements cover payment updates and actionable errors without continuously repeating status.
- Non-essential motion stops under `prefers-reduced-motion: reduce`. No decorative loops or animated celebrations interrupt checkout.
- Page titles, headings, landmarks, language metadata, and zoom support form part of frontend acceptance checks.

## 8. Data and payment states

Copy examples below are proposed Indonesian UI wording, not a decision about the final localization strategy.

| Situation | Proposed wording and behavior |
| --- | --- |
| Empty order | `Belum ada item. Pilih produk atau layanan untuk memulai.` |
| Empty search | `Tidak ada hasil untuk pencarian ini.` Keep the query editable and offer clearing it. |
| Catalog loading | `Memuat produk…` or `Memuat layanan…`; preserve the surrounding layout. |
| Catalog error | `Daftar item belum dapat dimuat.` Offer `Coba lagi` when retry is possible. |
| QRIS pending | `Menunggu konfirmasi pembayaran.` Do not show a paid receipt or manual mark-paid action. |
| Payment confirmed | `Pembayaran berhasil.` Only after the API reports confirmed payment. |
| Payment status unavailable | `Status pembayaran belum dapat diperiksa.` Preserve the known pending state; do not imply failure or request another charge. |
| Payment failed or expired | Show the actual returned state and only recovery actions supported by the payment flow. |
| Notification delivery failed | `Pembayaran berhasil. Notifikasi belum terkirim.` Keep payment success separate from notification delivery. |

Empty, loading, error, permission-denied, and session-expired states are distinct. Failed writes preserve recoverable form data. Checkout retries retain the appropriate request identity and must not cause duplicate orders or charges.

QRIS appears only when an adapter is available. A development QR is visibly identified as test-only; no invented provider branding or compatibility claim is shown. All monetary values come from the API and use integer IDR formatting. The cash amount typed in the payment dialog (`Uang diterima`) is shown with thousand separators (`100.000`) while it is entered; the amount sent is still the plain integer. Dates use the configured business timezone, defaulting to Asia/Jakarta.

## 9. Theme and receipt boundaries

The Dose palette defines a light default, intended for readable counter operation in daylight or well-lit interiors. Lighting suitability still needs staff UAT; this is not a measured ergonomics claim. If a light/dark toggle is included in frontend scope, both variants need complete tokens, component-state contrast checks, and runtime verification before shipping. An unstyled dark variant is not part of this direction.

Printed receipts use black on white, readable amounts, and persisted transaction details rather than screen decoration. Printer size, required receipt fields, taxes, and footer wording need owner confirmation; no printer format or accounting policy is assumed here.

## 10. Verification status

**Current direction (Dose): verified in the scope listed below.** The evidence report is [docs/DOSE-REDESIGN-VERIFICATION.md](docs/DOSE-REDESIGN-VERIFICATION.md). Independent acceptance (task 18) was accepted by the reviewer after one correction batch (`docs/hallmark-plan/runs/18.md`).

Verified scope. All runs used the uncommitted working tree on `9223cb5`, Chrome emulation, a disposable database and a mock payment gateway.

- **Static checks:** typecheck pass; lint 0 errors with the one pre-existing warning; unit 142/142; production build pass. The orchestrator re-ran all four on the final tree after the last correction batch, COR-3 (`.hallmark/final/*.log`).
- **Browser suite:** 46 passed / 3 failed. All 3 failures are seed-data failures that already existed at the baseline. The 21 `dose-visual.spec.ts` tests all pass.
- **Rendered review:** the 13 routes, across 7 role and business-line variants, at 390/1024/1440px. Further widths were checked from 360 to 1920, including 1024×768 touch.
- **Interaction checks:** keyboard, focus and dialog behaviour; 200% root text (page overflow only); measured rendered contrast; print-media emulation.
- **Static Hallmark sweep:** 0 FAIL, with the waivers recorded.

Limits:

- The sloplint render tier was not run.
- Several error, retry and CRUD paths were not exercised.
- Owner decisions D1–D5 and optional items O3, O6 (`::selection`/scrollbar) and O7 remain open.
- The report lists all of these.

**Historical record: Boutique Lia (superseded, not Dose evidence).** The following describes the earlier burgundy/Lato/Lora direction and the state of the application before the redesign:

- **Hard gate PASS (document scope):** No fabricated metrics, customers, testimonials, provider claims, or final assets. Contrast checked for specified pairings. Layout proposals and unimplemented frontend requirements are explicitly identified.
- **Purpose gate PASS:** Palette, typefaces, spacing, elevation, panel placement, and status colors each had a written operational or identity reason.
- **Liveliness PASS:** ENERGY 2 / RHYTHM 1 / MOTION 1 were explicit; the boutique title treatment, ivory/espresso workspace and burgundy action defined that identity.
- **Craftsmanship and quality locks PASS (document scope):** Proposed screens followed documented kedai/salon jobs, include responsive and failure-state requirements, and distinguish real API capability from design intent.

**Historical core implementation verification (Boutique Lia):** The Next.js frontend passed TypeScript, ESLint, 133 unit tests, a production build, and 22 real-API browser/integration scenarios, including touchscreen tablet checks. Navigation, font rendering, payment recovery, keyboard dialogs, mobile reflow, 200% text resizing, and print-media behavior were exercised. Docker startup and production login/logout also passed. Recorded scope and evidence are in [docs/FRONTEND-VERIFICATION.md](docs/FRONTEND-VERIFICATION.md) and [docs/TABLET-VERIFICATION.md](docs/TABLET-VERIFICATION.md). Category implementation and migration evidence is in [docs/CATEGORY-VERIFICATION.md](docs/CATEGORY-VERIFICATION.md). Those documents describe the Boutique Lia appearance; they do not verify Dose.

**Still outside verification:** Physical-device keyboards, physical printer output, staff UAT, real payment-provider certification, external HTTPS deployment, dark-mode implementation, and field performance measurements. No light/dark toggle is shipped; the Dose light ground is the current frontend direction.
