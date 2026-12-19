# MindWeave Design System

Single source of truth for MindWeave's visual language: **Linen & Botanical Sage** (light) and **Night Moss** (dark).

## Color Palette

Every surface, ink, and interactive pairing is verified against WCAG 2.x contrast minimums (`>= 4.5:1` for normal text, `>= 3:1` for large text and non-text UI). Automated checks live in `src/__tests__/theme.test.ts`.

### Light Mode (Linen & Botanical Sage)

| Role | Token | Hex | Notes |
| --- | --- | --- | --- |
| Canvas | `--background` / `--surface-canvas` | `#F7F4EE` | Warm oat linen page ground |
| Card | `--card` / `--surface-card` | `#FFFDF9` | Soft paper surface |
| Sunken | `--surface-sunken` / `--sidebar` | `#EFEAE0` | Sidebar rail & recessed panels |
| Elevated | `--popover` / `--surface-elevated` | `#FFFFFF` | Modals, popovers, dropdowns |
| Border | `--border` | `#E2DDD2` | Subtle 1px hairline separator |
| Ink | `--foreground` / `--ink` | `#232622` | `13.94:1` on canvas (AAA) |
| Muted | `--muted-foreground` | `#565C54` | `6.26:1` on canvas (AA) |
| Brand Primary | `--primary` / `--brand` | `#2E5244` | Botanical Pine (`8.73:1` w/ white, `7.95:1` on canvas) |
| Brand Foreground | `--primary-foreground` / `--brand-foreground` | `#FFFFFF` | Always paired with `bg-primary` / `bg-brand` |
| Brand Hover | `--brand-hover` | `#244337` | Pressed/hover primary fill |
| Brand Soft | `--brand-soft` | `#E4EDE8` | Active nav, subtle highlight plate |
| Warm Accent | `--warm` | `#A64E2E` | Terracotta (`5.10:1` on canvas, `5.60:1` w/ white) |
| Warm Soft | `--warm-soft` | `#F5E6DF` | Sparingly used warm highlight tint |
| Destructive | `--destructive` | `#A13B3B` | `6.55:1` w/ white |
| Success | `--success` | `#2F6E4E` | Positive confirmation |
| Warning | `--warning` | `#A36A24` | Gentle caution |

### Dark Mode (Night Moss)

| Role | Token | Hex | Notes |
| --- | --- | --- | --- |
| Canvas | `--background` / `--surface-canvas` | `#141816` | Deep moss-charcoal ground |
| Card | `--card` / `--surface-card` | `#1C221F` | Soft elevated moss surface |
| Sunken | `--surface-sunken` / `--sidebar` | `#101311` | Sidebar rail & recessed panels |
| Elevated | `--popover` / `--surface-elevated` | `#222925` | Modals, popovers, dropdowns |
| Border | `--border` | `rgba(242, 239, 232, 0.10)` | Hairline divider |
| Ink | `--foreground` / `--ink` | `#F2EFE8` | `15.60:1` on canvas (AAA) |
| Muted | `--muted-foreground` | `#A2ACA4` | `6.91:1` on card (AA) |
| Brand Primary | `--primary` / `--brand` | `#88B9A3` | Soft Sage (`7.33:1` on card) |
| Brand Foreground | `--primary-foreground` / `--brand-foreground` | `#101815` | Deep moss ink (`8.18:1` on sage, AAA) |
| Brand Hover | `--brand-hover` | `#99C6B2` | Hover sage fill |
| Brand Soft | `--brand-soft` | `#1F2E28` | Active nav, subtle highlight plate |
| Warm Accent | `--warm` | `#E09172` | Soft Clay (`6.52:1` on card) |
| Warm Soft | `--warm-soft` | `#32221B` | Sparingly used warm highlight tint |
| Destructive | `--destructive` | `#B84747` | `5.21:1` w/ white |
| Success | `--success` | `#6EB48C` | Positive confirmation |
| Warning | `--warning` | `#DCA05A` | Gentle caution |

### Mood Palette (Harmonized)

| Mood | Token | Hex | Character |
| --- | --- | --- | --- |
| Heavy | `--mood-heavy` | `#35474D` | Deep Slate-Pine |
| Sad | `--mood-sad` | `#79878A` | Misty Eucalyptus |
| Okay | `--mood-okay` | `#C99686` | Dusty Clay |
| Good | `--mood-good` | `#D8BE82` | Warm Oat Gold |
| Great | `--mood-great` | `#4E7D63` | Botanical Fern |

## Typography

- **Sans UI (`--font-sans`):** `Inter` for controls, navigation, metadata, and journal writing.
- **Serif Literary (`--font-serif`):** `Lora` for headings, weekly stories, and reflection titles.
- **Journal prose (`.journal-text`):** `17px / 1.6` (mobile inputs stay `>= 16px` to prevent iOS Safari auto-zoom).
- **Story prose (`.story-text`):** `19px / 1.7` serif, `-0.01em` tracking.
- **Display (`.display-text`):** `28px / 1.2`, semibold.

## Layout & Container Widths

- **Reading (`max-w-3xl`, 768px):** Journal editor, entries, stories, settings.
- **Workspace (`max-w-5xl`, 1024px):** Reflections, calendar, Admin Console.
- **Marketing (`max-w-7xl 2xl:max-w-[1360px]`):** Editorial landing shell.

## Border Radius Tiers

- `rounded-lg` (8px): Inputs, chips, status badges.
- `rounded-xl` (12px): Buttons, sidebar navigation items.
- `rounded-2xl` (16px): Standard cards, panels, dialogs.
- `rounded-3xl` (24px): Featured hero and showcase surfaces.

## Elevation & Motion

- **Flat by default:** Surfaces rely on tonal shift (`surface-sunken` / `surface-canvas` / `surface-card`) and 1px hairline borders.
- **Shadows reserved:** Only floating layers (dialogs, popovers, toasts) carry shadows.
- **Glass dose cap:** Backdrop blur is reserved for sticky mobile header/bottom bars only.
- **Motion:** Finite, purposeful transitions only. Always honor `prefers-reduced-motion: reduce`.

## Component Rules

1. **No hardcoded hex colors in UI components:** Always use semantic Tailwind classes (`bg-background`, `bg-card`, `bg-surface-sunken`, `text-brand`, `bg-brand-soft`, `border-brand-border`, `text-warm`, `bg-warm-soft`, `bg-primary text-primary-foreground`, `text-muted-foreground`).
2. **Never pair `text-white` with `bg-primary`:** Use `text-primary-foreground` so Dark Mode (`#101815` on `#88B9A3`) stays AAA-readable.
3. **Non-CSS consumers:** Import `THEME_PALETTE` from `src/config/theme.ts` (manifest, viewport `themeColor`, HTML emails, contrast tests).
4. **Shared primitives:** Prefer `PageShell`, `PageHeader`, `StatTile`, and `StatusBadge` from `src/components/design-system`.
5. **Accessibility & copy:** Minimum `44px` tap targets (`min-h-11`), visible `:focus-visible` ring, native interactive elements, zero decorative emojis, and no em dashes in UI copy.
