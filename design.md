# design.md: Lapakasir UI Design System

> Visual design specification for an AI coding agent.
> App name: **Lapakasir** (POS app for UMKM).
> This file defines ONLY how the UI looks and feels: colors, type, shapes, layout, components, states, motion.
> It does NOT define features, data, business logic, or copy. The user's prompt file decides those.
> Any text, numbers, and names in this file are placeholders. Replace them with what the prompt asks for.
> Reference image: `reference/ui-reference.png`. When this file and the image disagree, follow this file.

---

## 1. How the AI must use this file

1. Read the prompt file first. It tells you WHAT to build.
2. Read this file. It tells you HOW it must look.
3. Do not invent colors, radii, fonts, or spacing. Use the tokens in section 3.
4. Build small reusable components first (section 7). Then compose screens (section 6).
5. Use the project's existing stack. If there is none, use plain CSS variables or Tailwind. Map every token 1:1.
6. For screens that are not in the reference (tables, forms, dashboards, settings), follow section 8 and keep the same look.
7. Before you finish, run the checklist in section 13.

---

## 2. Look and feel

Keywords: clean, minimal, white, editorial, sharp black accents, one fresh lime accent.

Core ideas:
- A black app shell frames a large white panel. A slim black sidebar sits on the left.
- Inside the white panel, content sits on flat white cards with thin 1px borders.
- A light gray side panel holds the detail and summary area.
- Lime is the single accent color. It marks the main action and the active state.
- Red appears only for destructive actions.
- Shapes are soft. Pills for tabs, chips, and buttons. Rounded rectangles for cards.
- Surfaces are flat. No gradients. No heavy shadows.
- Product photos are cut-out images on a light gray tile.
- Typography is a clean grotesque sans. Bold names, muted details.

---

## 3. Design tokens

Use these exact values. Put them in CSS variables and mirror them in the Tailwind config if Tailwind is used.

### 3.1 Colors

```css
:root {
  /* Surfaces */
  --page:        #ededed;   /* outside the app shell */
  --shell:       #101010;   /* black frame + sidebar */
  --surface:     #ffffff;   /* main panel, cards */
  --panel:       #f5f5f5;   /* side panel background */
  --media:       #efefef;   /* image tile background, neutral badge background */
  --line:        #e6e6e6;   /* 1px borders and dividers */

  /* Text */
  --ink-900:     #111111;   /* primary text */
  --ink-700:     #3a3a3a;
  --ink-500:     #6f6f6f;   /* secondary text */
  --ink-400:     #9a9a9a;   /* disabled */

  /* Accent: lime */
  --lime-300:    #bef264;   /* primary button, active icon, active badge */
  --lime-400:    #a3e635;   /* hover on primary, stepper plus */
  --lime-100:    #ecfccb;   /* soft hover and selected row */

  /* Danger */
  --red-500:     #e11d48;   /* delete button, logout icon, errors */
  --red-50:      #ffe4e9;   /* soft error background */

  /* Sidebar icons on black */
  --side-icon:       #8d8d8d;
  --side-icon-hover: #ffffff;
}
```

Color rules:
- Lime is the only accent. Use it for: primary button, active sidebar item, active count badge, small accent pill buttons, stepper plus.
- Red is only for destructive actions and error states.
- Black is for the shell, sidebar, and the corner badge on image tiles.
- Never use gradients. Never use purple, blue, or other accents.
- Contrast: lime backgrounds always carry `--ink-900` text.

### 3.2 Radius

| Token | Value | Use |
|---|---|---|
| `--r-shell` | 24px | App shell |
| `--r-panel` | 20px | White main panel, side panel |
| `--r-card` | 14px | Cards, summary blocks, modals (use 20px for modals) |
| `--r-media` | 10px | Image tile |
| `--r-icon-btn` | 12px | Sidebar icon button |
| `--r-small` | 8px | Delete square, small thumbnails |
| `--r-pill` | 999px | Tabs, chips, buttons, steppers, badges |

### 3.3 Spacing

Scale: 4, 8, 12, 16, 20, 24, 32. Use only these.
- Gap between cards in a grid: 12px.
- Gap between blocks in the side panel: 12px.
- Card inner padding: 8px (image card), 12px (line item, summary).
- Main panel padding: 20px 24px.
- Gap between main columns: 20px.

### 3.4 Borders, shadow, focus

- Cards use a 1px `--line` border. No shadow by default.
- Popovers, menus, and modals only: `box-shadow: 0 8px 24px rgba(0,0,0,0.10);`
- Hover on a card: border color becomes `--ink-900` at 20 percent opacity.
- Focus ring on every interactive element: `outline: 2px solid var(--ink-900); outline-offset: 2px;`

---

## 4. Typography

- Primary font: **Geist**. Fallbacks: Inter Tight, Inter, system-ui, sans-serif.
- Weights: 400, 500, 600, 700.
- Use tabular numbers for money, counts, and quantities: `font-variant-numeric: tabular-nums;`
- Page title uses negative tracking: `letter-spacing: -0.02em`.
- Allow labels to grow in width. Never clip a button label. Use ellipsis only on names.

| Role | Size | Weight | Color |
|---|---|---|---|
| Page title | 28px | 700 | `--ink-900` |
| Panel title | 18px | 600 | `--ink-900` |
| Card title (item name) | 15px | 700 | `--ink-900` |
| Card description | 12px | 400 | `--ink-500` (max 2 lines) |
| Price or key number | 16px | 700 | `--ink-900` |
| Corner badge | 11px | 600 | white |
| Tab label | 14px | 500 | `--ink-500`, active `--ink-900` and 600 |
| Count badge | 12px | 600 | `--ink-900` |
| Button label | 14px | 600 | `--ink-900` |
| Chip | 12px | 500 | `--ink-700` |
| Summary row | 14px | 400 | label `--ink-500`, value `--ink-900` |
| Summary total | 16px | 700 | `--ink-900` |
| Helper and meta text | 12px | 400 | `--ink-500` |

---

## 5. Iconography and logo

- Library: `lucide-react` (or any icon set with a 1.75px stroke).
- Stroke width 1.75. Size 20px in the sidebar. 16px in buttons and chips. 18px in icon circle buttons.
- Icons are outline only. No filled icons. No emojis as icons.
- Do not use real third-party brand logos (payment, bank, e-wallet). Use generic icons with text.
- **Logo mark**: a lime ring on black with a simple letter "L" inside. Draw an original SVG. Do not copy an existing brand logo.
- **Wordmark**: "Lapakasir", Geist, weight 700, tracking -0.02em. White on black. Show it beside the logo mark when the sidebar is expanded and in the phone header.
- Sidebar (slim) shows the logo mark only.

---

## 6. Layout

### 6.1 App structure

```
Page background (--page)
└── App shell (black, radius 24, fills viewport, 12px outer margin on desktop)
    ├── Sidebar (72px wide, black)
    └── Main white panel (radius 20)
        ├── Header (title left, tools right)
        └── Content grid
            ├── LEFT: main content (tabs, search, card grid)
            └── RIGHT: side panel (light gray, details and summary)
```

### 6.2 Grid

```css
.content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(340px, 34vw, 440px);
  gap: 20px;
  min-height: 0;
}
```

- Left area is about 64 percent. Side panel is about 36 percent.
- The page itself does not scroll. Only inner regions scroll (card grid, side panel list).
- Header height: 64px.
- Scrolling regions have a thin 4px scrollbar, hidden until scroll.

### 6.3 Sidebar

Width 72px. Vertical stack. Icons centered. Each icon button is 44 x 44, radius 12.

Order and grouping (example, the prompt decides the real items):
1. Logo mark (40px).
2. A group of main navigation icons. The **active** item has a lime background (`--lime-300`) and an `--ink-900` icon.
3. A 1px divider (white at 15 percent, 24px wide).
4. A group of secondary icons.
5. Another divider.
6. A group of utility icons (security, help).
7. Spacer (flex 1).
8. Logout icon with `--red-500`, pinned at the bottom.

States:
- Inactive icon: `--side-icon`.
- Hover: white icon and `rgba(255,255,255,0.08)` background.
- Every icon shows a tooltip on hover and has an `aria-label`.
- The active item has `aria-current="page"`.

### 6.4 Header

Left: page title.

Right, in this order (include only what the prompt needs):
1. Notification button: 40px circle, 1px `--line` border, bell icon, 8px red dot at the top right when unread.
2. Settings button: same circle style.
3. Avatar group: up to 3 overlapping circular avatars (32px, 2px white ring, overlap -8px) inside a pill with a 1px `--line` border.
4. Outline pill button with an icon and a label (height 40).
5. Current user: circular avatar (36px) + `chevrons-up-down` icon. Opens an account menu.

---

## 7. Components

### 7.1 Filter tabs
A row of pill tabs. A search button sits at the far right.

- Tab: height 40, padding 0 14px, radius pill, 1px `--line` border, transparent background, label `--ink-500`.
- Tab content: label + count badge.
- **Active tab**: white background, label `--ink-900` weight 600, border `--ink-900` at 20 percent. Count badge is lime (`--lime-300`).
- Inactive count badge: `--media` background, `--ink-500` text.
- Count badge: height 22, min width 28, padding 0 8px, radius pill, centered.
- Search button: 40px circle, 1px `--line` border. It expands into an inline input on click.

### 7.2 Image card (product-style card)
White card, radius 14, 1px `--line` border, padding 8. Three per row on wide screens.

```
┌─────────────────────────┐
│ [Badge]                 │
│                         │   image tile (--media, radius 10, 4:3)
│        PHOTO            │
│                         │
├─────────────────────────┤
│ Item name               │   bold
│ Short description that  │   muted, 2 lines max
│ can wrap to two lines.  │
│ 000                     │   price, bold
│ [ +  Action label     ] │   outline pill button, full width
└─────────────────────────┘
```

- Image tile: background `--media`, radius 10, aspect ratio 4/3, `object-fit: contain`, padding 12px. Photos are cut-out images on a plain background.
- **Corner badge**: flush in the top-left corner of the image tile. Black background, white text, 11px / 600. Top-left radius matches the tile (10px). Bottom-right radius 10px. Other corners 0.
- Text block: padding 12px 4px 4px, gap 4px.
- Name: one line with ellipsis. Description: `line-clamp: 2`.
- Action button: full width, height 36, pill, 1px `--line` border, white background, plus icon (16px) + label. Hover: `--panel` background. Pressed: scale 0.98.
- Disabled card: image at 50 percent opacity, badge background `--ink-400`, button disabled.
- Optional selected state: 1px `--lime-400` border and a small lime count badge at the top right of the image tile.

### 7.3 Card grid
- `grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;`
- Scrolls vertically. The last 64px fade out to white so the next row looks cut off:

```css
.card-scroll {
  mask-image: linear-gradient(to bottom, #000 calc(100% - 64px), transparent);
}
```

### 7.4 Side panel
Background `--panel`, radius 20, padding 16. Vertical stack with gap 12.

Structure, top to bottom:
1. Header row: panel title left, small outline pill action right (white background, 1px `--line` border, height 36, with a red `trash-2` icon when the action is destructive).
2. Scrolling list of line item cards (flex 1).
3. Summary card.
4. Method row.
5. Primary button.

Blocks 3 to 5 stay pinned at the bottom. Only the list scrolls.

### 7.5 Line item card
White card, radius 14, padding 12, 1px `--line` border.

```
┌──────────────────────────────────────────┐
│ [img]  Item name                 [ trash ]│
│        (Chip) (• Chip)                    │
│        (-) 01 (+)              Total 000  │
└──────────────────────────────────────────┘
```

- Thumbnail: 64 x 52, `--media` background, radius 8, `object-fit: contain`.
- Name: bold 15px, one line, ellipsis.
- Delete button: 32px square, radius 8, background `--red-500`, white `trash-2` icon, top right.
- Chips row: outline pills, height 24, 12px text. A chip can start with an 8px color dot.
- Bottom row: stepper on the left. On the right, a muted label ("Total") and a bold value.

### 7.6 Quantity stepper
- Minus button: 28px circle, white, 1px `--line` border, minus icon.
- Value: two digits with a leading zero (`01`, `12`). Min width 28px, centered, bold.
- Plus button: 28px circle, background `--lime-400`, `--ink-900` plus icon.
- Disabled button: `--media` background, `--ink-400` icon.
- Hit area at least 40px. Use padding or a pseudo element.

### 7.7 Summary card
White card, radius 14, 1px `--line` border, padding 12. Three parts.

Part A, accent row:
- Left: 28px black circle with a white icon, then a 14px / 600 text.
- Right: lime pill button (`--lime-300`, height 32, padding 0 12px, label 13px / 600).

Part B, rows in a bordered box (1px `--line`, radius 10, padding 12):
- Label left in `--ink-500`, value right in `--ink-900`. Row height 28px.

Part C, total:
- A 1px `--line` divider above. Bold label left, bold 16px value right.

### 7.8 Method row
- White card, radius 14, 1px `--line` border, padding 8 12, height 48.
- Left: a generic icon in a 28px rounded square + a 14px / 600 label.
- Right: outline pill button with a `chevron-right` icon (height 32).

### 7.9 Buttons

| Type | Style |
|---|---|
| **Primary** | Full width allowed. Height 48, pill, `--lime-300` background, 15px / 700 `--ink-900` label. Hover `--lime-400`. Pressed scale 0.98. Disabled: `--line` background, `--ink-400` text. |
| Outline pill | White background, 1px `--line` border, pill, height 36 to 40, label 14px / 600. Hover `--panel`. |
| Accent pill | `--lime-300` background, ink label, pill, height 32. |
| Icon circle | 40px circle, 1px `--line` border, icon 18px. |
| Danger square | 32px, `--red-500` background, white icon, radius 8. |
| Danger text | `--red-500` text, no background. |

### 7.10 Chips and badges
- Chip: height 24, 1px `--line`, pill, 12px label, padding 0 10px.
- Count badge: see 7.1.
- Status badge (if needed): pill, height 24, soft background. Use `--lime-100` for success, `--red-50` for error, `--media` for neutral. Always include text, never color alone.

### 7.11 Inputs
- Height 44, radius 12, 1px `--line` border, white background, padding 0 14px.
- Placeholder `--ink-400`. Text `--ink-900`.
- Focus: border `--ink-900`, plus the focus ring from 3.4.
- Error: border `--red-500`, helper text in `--red-500` below.
- Label above: 12px / 500 `--ink-500`.
- Search input: pill shape, search icon on the left.

### 7.12 Overlays
- Popover and menu: white, radius 14, 1px `--line` border, popover shadow, padding 8. Items are 40px high, radius 10, hover `--panel`.
- Modal: white, radius 20, padding 24, max width 480px, popover shadow. Backdrop `rgba(16,16,16,0.5)`.
- Toast: bottom center, black pill, white 14px text, auto close in 2.5s.
- Bottom sheet (phone): white, radius 20 on the top corners, grab handle 36 x 4 in `--line`.

### 7.13 Loading and empty states
- Skeleton: `--media` blocks with the same shape as the real card and a soft shimmer.
- Empty state: centered outline icon (40px, `--ink-400`), a 15px / 600 title, a 13px muted line, and an optional outline pill action.

---

## 8. Extending the look to other screens

Use the same rules for screens that are not in the reference.

- **Page layout**: shell + sidebar + white panel + header with the page title. Keep this on every screen.
- **Two-column screens**: main content left, gray side panel right.
- **One-column screens**: content fills the white panel. Max content width 1100px, centered.
- **Tables and lists**:
  - Wrap in a white card with a 1px `--line` border, radius 14.
  - Header row: 12px / 600 `--ink-500`, background `--panel`, height 40.
  - Body rows: height 56, 1px `--line` bottom border, hover `--panel`.
  - No zebra stripes. Numbers right aligned with tabular figures.
  - Row actions use icon circle buttons.
- **Forms**: inputs from 7.11, a 2-column grid on wide screens with 16px gaps, primary button pinned at the bottom of the card.
- **Dashboard cards**: white cards, radius 14, 1px `--line` border, a muted 12px label, a 28px / 700 number. One lime accent per card at most. Charts use black and lime only, with gray gridlines in `--line`.
- **Tabs inside a page**: use the filter tab style from 7.1.
- **Settings**: stacked white cards, each with a 18px / 600 title and a muted helper line.
- **Login and onboarding**: centered white card (radius 20) on `--page`, with the Lapakasir logo and wordmark above. Primary button is lime.

---

## 9. Motion

- Duration 150 to 200ms. Easing `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- New list item: slides down 8px and fades in.
- Removed list item: fades out and collapses its height.
- Number changes: a short count-up (200ms).
- Tab change: border and badge color transition.
- Buttons: scale 0.98 on press.
- Respect `prefers-reduced-motion`: turn off slides, scales, and count-up.

---

## 10. Responsive behavior

| Width | Layout |
|---|---|
| >= 1280 | Reference layout. Sidebar 72px, 3 card columns, side panel 360 to 440px. |
| 1024 to 1279 | Same layout. Side panel 340px. |
| 768 to 1023 | Sidebar 64px. 2 card columns. Side panel 320px. |
| < 768 | Sidebar becomes a bottom tab bar. The side panel becomes a bottom sheet opened by a lime bar with a count. The header shows the Lapakasir wordmark. |

On phones, the shell loses its outer margin and rounded corners. The white panel fills the screen.

---

## 11. Accessibility

- Touch targets at least 40 x 40px.
- Text contrast at least 4.5:1. Muted text is never lighter than `#6f6f6f` on white.
- Icon-only buttons have `aria-label`.
- Tabs use `role="tablist"` and `role="tab"` with `aria-selected`.
- Status is never shown by color alone.
- Visible focus ring on everything interactive. Full keyboard support.
- Respect `prefers-reduced-motion`.

---

## 12. Do and Don't

Do:
- Keep surfaces flat and white. Separate cards with 1px borders.
- Use lime sparingly, only where section 3.1 allows.
- Keep names on one line and descriptions on two.
- Keep the primary action pinned at the bottom of the side panel.
- Keep the same shell, sidebar, and header on every screen.
- Keep numbers in tabular figures.

Don't:
- Do not use gradients, colored shadows, or glassmorphism.
- Do not add other accent colors (purple, blue, orange).
- Do not use more than one accent color in a single component.
- Do not use red for anything except destructive actions and errors.
- Do not make the whole page scroll.
- Do not copy real brand logos. Use original or generic icons.
- Do not use emojis as icons.
- Do not hardcode copy or data because of this file. The prompt decides them.

---

## 13. Visual acceptance checklist

- [ ] Black shell with radius 24, slim 72px sidebar, white main panel, gray side panel.
- [ ] Active sidebar item is lime. Logout is red and pinned at the bottom.
- [ ] Header has the page title and the right-side tools in the right order.
- [ ] Filter tabs: pills with count badges. Active tab has a lime badge.
- [ ] Image cards: gray image tile, black corner badge, bold name, 2-line muted description, bold price, outline pill action.
- [ ] Card grid has 3 columns, a bottom fade, and its own scroll. The page does not scroll.
- [ ] Side panel is gray with radius 20. The summary, method row, and primary button are pinned at the bottom.
- [ ] Line item card has a thumbnail, bold name, red delete square, outline chips, a stepper with `01` style numbers, and a lime plus.
- [ ] Primary button is lime, pill shaped, 48px high.
- [ ] Only tokens from section 3 are used. No gradients. No extra accent colors.
- [ ] Focus rings are visible. Icon buttons have `aria-label`.
- [ ] Layout works at 1024 x 768 and 1280 x 800, and degrades well on phones.
- [ ] No console errors. Build passes.

---

## 14. Prompt template (for the user)

Copy this into your prompt file. Replace the first line with the feature you want.

```
Task: Build [the feature or screen you want] for Lapakasir, a POS app for UMKM.

Read design.md in the project root. Follow it for ALL visual decisions.
Use reference/ui-reference.png as the visual reference.
Features, data, text, and logic come from this prompt, not from design.md.
Build reusable components first, then compose the screen.
When you finish, run the checklist in design.md section 13 and report any item that fails.
```