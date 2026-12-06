\# design.md: Resto POS (Restaurant Cashier Dashboard)



> Design specification for an AI coding agent.

> Read this file fully before writing any code.

> Read the user's prompt file for the task. Use this file for every visual decision.

> Reference image: `reference/ui-reference.png` (if present in the project folder). When this file and the image disagree, follow this file.



\---



\## 1. How the AI must use this file



1\. Read the prompt file first. It tells you WHAT to build.

2\. Read this file. It tells you HOW it must look and behave.

3\. Do not invent new colors, radii, fonts, or spacing. Use the tokens in section 4.

4\. Build reusable components first (section 8), then compose the screen (section 7).

5\. If the project already has a stack, keep it. Map the tokens into that stack. If the project is empty, use the default stack in section 14.

6\. Use the mock data in section 10 until the prompt says to connect a real API.

7\. Before you finish, run the checklist in section 16.



\---



\## 2. Product summary



\- Name: \*\*Resto\*\*

\- Type: Point of sale (POS) dashboard for a restaurant cashier.

\- Device: Tablet landscape first (1024 x 768 up to 1280 x 800). Must also work on desktop.

\- Main job: The cashier browses the menu, adds items to an order, picks a table, and places the order. The cashier also watches the live order line.

\- Screen name: \*\*Menu\*\* (active item in the top nav).



\---



\## 3. Visual style



Keywords: soft, playful, modern, friendly, clean, tactile.



Core ideas:

\- Big soft gradient surfaces. Pale mint to sage on the main area. Accent on the order panel.

\- White cards float on top of the gradients.

\- Pill shapes everywhere (tabs, chips, buttons, nav).

\- Black is the strong accent. It marks the active quantity, the primary button, and the active segment.

\- Accent is the brand accent. It marks the active tab and the "add" button.

\- Food photos are the visual hero. They are square, rounded, with a white border.

\- Concave corner notches (inverted corners) make panels and cards feel like connected puzzle pieces. See section 9.

\- A dark app shell with a diagonal stripe texture frames the whole app.



Mood rules:

\- No harsh shadows. Use almost flat surfaces with a very soft shadow.

\- No thin gray borders on cards. Separation comes from color and white surfaces.

\- Keep text small, bold for names and prices, muted for meta info.



\---



\## 4. Design tokens



Use these exact values. Put them in CSS variables and mirror them in the Tailwind config.



\### 4.1 Colors



```css

:root {

&#x20; /\* Page background (outside the app shell) \*/

&#x20; --bg-page-from: #0b1713;      /\* dark green \*/

&#x20; --bg-page-to:   #12221c;      /\* dark green \*/



&#x20; /\* App shell (dark frame) \*/

&#x20; --shell-base:   #0b1713;

&#x20; --shell-stripe: #12221c;



&#x20; /\* Main surface gradient (left area) \*/

&#x20; --surface-main-from: #f4f8f5; /\* pale mint, top left \*/

&#x20; --surface-main-to:   #e2ede6; /\* soft sage, bottom right \*/



&#x20; /\* Brand accent (emerald) \*/

&#x20; --accent-500: #6ee7b7;      /\* active tab, add button, right panel base \*/

&#x20; --accent-400: #a7f3d0;

&#x20; --accent-300: #d1fae5;      /\* input blocks inside right panel \*/

&#x20; --accent-700: #047857;      /\* icon color on accent buttons \*/



&#x20; /\* Neutrals \*/

&#x20; --ink-900: #10201b;           /\* primary text, black buttons \*/

&#x20; --ink-800: #1f332c;           /\* nav bar pill background \*/

&#x20; --ink-600: #45574f;

&#x20; --ink-500: #5a6b63;           /\* meta text \*/

&#x20; --ink-400: #9dada5;           /\* disabled text and icons \*/

&#x20; --white:   #ffffff;

&#x20; --gray-100: #eef3f0;

&#x20; --gray-200: #e0e8e3;

&#x20; --line:     #a7b7ae; /\* field and switch edges, dark #4a5e56 \*/



&#x20; /\* Soft tints used on chips and price pills \*/

&#x20; --info-100: #dbeafe;          /\* table chip, price pill \*/

&#x20; --info-300: #93c5fd;          /\* "Ready to Serve" \*/

&#x20; --highlight-400: #fbbf24;          /\* "In Progress" \*/

&#x20; --danger-400: #f87171;         /\* "Canceled" \*/

&#x20; --gray-chip: #e8eeea;         /\* "Completed" \*/



&#x20; /\* Glass pill (tab containers on the gradient) \*/

&#x20; --glass: rgba(255, 255, 255, 0.45);

}

```



\### 4.2 Status color map



| Status | Background | Text |

|---|---|---|

| Ready to Serve | `--info-300` | `--ink-900` |

| In Progress | `--highlight-400` | `--ink-900` |

| Canceled | `--danger-400` | `--ink-900` |

| Completed | `--gray-chip` | `--ink-500` |

| Table chip | `--info-100` | `--ink-900` |



\### 4.3 Gradients



```css

.page-bg   { background: linear-gradient(135deg, var(--bg-page-from), var(--bg-page-to)); }

.main-surf { background: linear-gradient(135deg, var(--surface-main-from) 0%, var(--surface-main-to) 100%); }

.shell {

&#x20; background:

&#x20;   repeating-linear-gradient(135deg, var(--shell-base) 0 2px, var(--shell-stripe) 2px 4px);

}

```



\### 4.4 Radius



| Token | Value | Use |

|---|---|---|

| `--r-shell` | 40px | App shell |

| `--r-panel` | 28px | Big panels |

| `--r-card` | 16px | Order card, menu card, cart item |

| `--r-thumb` | 12px | Food photo |

| `--r-input` | 14px | Input blocks, big buttons |

| `--r-pill` | 999px | Tabs, chips, nav, steppers |



\### 4.5 Spacing scale



4, 8, 12, 16, 20, 24, 32. Use only these. Gap between cards is 12px. Gap inside a card is 8px.



\### 4.6 Shadow



```css

\--shadow-card: 0 2px 8px rgba(20, 20, 20, 0.06);

\--shadow-pop:  0 8px 24px rgba(20, 20, 20, 0.12); /\* dropdowns, modals only \*/

```



\---



\## 5. Typography



\- Primary font: \*\*Plus Jakarta Sans\*\*. Fallbacks: Manrope, Inter, system-ui, sans-serif.

\- Load weights 400, 500, 600, 700, 800.

\- Numbers use tabular figures: `font-variant-numeric: tabular-nums;`



| Role | Size | Weight | Color |

|---|---|---|---|

| Logo text "Resto" | 18px | 800 | white |

| Section title ("Order Line", "Explore Menu", "Order Details") | 18px | 700 | `--ink-900` |

| Menu item name | 15px | 700 | `--ink-900` |

| Price on menu card | 14px | 700 | `--ink-900` |

| Category label on card | 12px | 500 | `--ink-500` |

| Customer name on order card | 15px | 700 | `--ink-900` |

| Meta text (order id, items, time) | 12px | 500 | `--ink-500` |

| Tab label | 14px | 600 | `--ink-900` |

| Chip label | 12px | 600 | see 4.2 |

| Button label | 15px | 700 | white or ink |

| Total payment amount | 16px | 700 | `--ink-900` |



Rule: Product names and prices are bold. Everything else is medium weight and muted.



\---



\## 6. Iconography



\- Library: `lucide-react` (or any 1.75px stroke icon set).

\- Stroke width 1.75. Size 18px in nav, 16px in tabs and buttons.

\- Needed icons: home, grid (menu), clipboard-list (orders), search, settings, chevron-right, chevron-down, chevron-up, plus, minus, x, sliders-horizontal (filter).

\- Logo: two emerald (accent-500) chevrons (double play arrows) inside a dark circle. Build as inline SVG.



\---



\## 7. Layout



\### 7.1 Screen structure



```

Page background (gradient)

└── App shell (dark, striped, rounded 40px, padding 12px)

&#x20;   ├── Top bar (logo, nav pills, search, settings, user)

&#x20;   └── Content grid

&#x20;       ├── LEFT main area (gradient pale mint to sage)

&#x20;       │   ├── Section: Order Line  (tabs + 4 order cards)

&#x20;       │   └── Section: Explore Menu (category tabs + 3-column menu grid)

&#x20;       └── RIGHT panel (accent): Order Details

```



\### 7.2 Grid



```css

.content {

&#x20; display: grid;

&#x20; grid-template-columns: minmax(0, 1fr) clamp(320px, 26vw, 380px);

&#x20; gap: 12px;

&#x20; height: calc(100vh - topbar);

}

```



\- Left area is about 74 percent. Right panel is about 26 percent.

\- Left area has two stacked sections. Order Line has a fixed height (about 150px). Explore Menu takes the rest.

\- Only the menu grid scrolls vertically in the left area.

\- Only the cart item list scrolls in the right panel. Header and footer stay fixed.

\- The whole app fits in one viewport. No page scroll on tablet.



\### 7.3 Top bar



Left to right:

1\. Logo circle (36px) + text "Resto".

2\. Nav pill group (dark `--ink-800`, height 44px, radius pill): Home, Menu, Orders. Each item has icon + label. Active item = accent pill with dark text. Inactive = white text at 85 percent.

3\. Search pill (dark, same height, wider). Placeholder "Search" in muted gray.

4\. Settings circular button (dark, 44px).

5\. User pill (dark): text "Cashier" + circular avatar (32px).



Top bar sits on the dark shell. All pills use the same dark color.



\---



\## 8. Components



\### 8.1 `SectionHeader`

Title on the left. Tabs next to it. Optional action on the right.



\### 8.2 `PillTabs` (generic)

\- Container: glass pill (`--glass`), height 44px, padding 4px.

\- Tab: padding 0 16px, radius pill, label 14px / 600.

\- Active tab: background `--accent-500`, text `--ink-900`. May show a count badge.

\- Count badge: white circle 28px, number 12px / 700, placed after the label inside the active tab.

\- Used for: order type (Dine In, Take Away, Delivery) and menu category (All, Main Course, Soup, Salads, Drinks, Appetizer, Dessert).

\- Category tabs overflow horizontally with a chevron-right button at the end. No wrapping.



\### 8.3 `OrderCard` (Order Line)

White card, radius 16, padding 12, width flexible, 4 per row.



```

John Doe                  #6836456

4 Items                   6 min ago

\[Table 6]  \[Ready to Serve]

```



\- Row 1: customer name (bold) left, order id (muted) right.

\- Row 2: item count left, relative time right (both muted).

\- Row 3: table chip + status chip. Chips are pills, height 28px, padding 0 12px.

\- Chips share the row equally in width if space allows.

\- Status chip uses the color map in 4.2.

\- Whole card is clickable. Hover: lift 1px, shadow-card.



Status chip order in the sample row: Ready to Serve, In Progress, Canceled, Completed.



\### 8.4 `OrderTypeTabs` with `AllOrdersButton`

\- Left: `PillTabs` (Dine In with badge 24, Take Away, Delivery).

\- A thin 1px line (white at 60 percent) runs from the tabs to the right button.

\- Right: "All Orders" glass pill button with chevron-right.



\### 8.5 `MenuCard`

White card, radius 16, padding 6, 3 per row, gap 12.



Layout: photo on the left, details on the right.



```

┌──────────┬──────────────────────┐

│          │ Main Course    $10.00│

│  PHOTO   │ BBQ Chicken          │

│  (1:1)   │ \[-] 2 \[+]        (x) │

└──────────┴──────────────────────┘

```



\- Photo: 96px square on tablet, radius 12, 3px white border, `object-fit: cover`.

\- Top row: category (muted, left) and price (bold, right).

\- Name: below, bold, single line with ellipsis.

\- Bottom row: `QuantityStepper` on the left, action button on the right.

\- Bottom-right corner of the card has a concave notch where the action button sits (see section 9.2).



Action button logic:

\- Quantity = 0: accent circle with plus icon. Click adds 1 and switches to "selected" state.

\- Quantity >= 1: white circle with border and x icon. Click removes the item from the order.



\### 8.6 `QuantityStepper`

\- Two circular buttons and a number between them.

\- Button size 28px (min touch target 40px via padding or hit area).

\- Active (quantity >= 1): buttons are solid black (`--ink-900`) with white icons. Number is black, bold.

\- Disabled (quantity = 0): buttons are light gray with `--ink-400` icons, number is `--ink-400`. Minus is disabled. Plus still works (also add by the accent action button).

\- Number min width 24px, centered.



\### 8.7 `OrderDetailsPanel` (right)

Background `--accent-500`, radius 28, padding 16. Contains, top to bottom:



1\. Header: "Order Details" (title) + "Cancel" underlined text link on the right.

2\. `SegmentedControl`: container is a white-tinted pill. Active segment is solid black with white text (Dine In). Others are dark text on transparent (Take Away, Delivery).

3\. Customer block: accent-300 rounded block (radius 14) with two rows separated by a thin white line.

&#x20;  - Row 1: text input, placeholder "Customer Name".

&#x20;  - Row 2: "Select Table" with chevron-right. Opens a table picker (modal or popover).

4\. Order header row: "Order #6836456" (bold) and "8 items" (muted) on the right.

5\. Cart list (scrollable). Thin dark scrollbar on the right edge.

6\. Footer (fixed at the bottom of the panel):

&#x20;  - Two outline pill buttons side by side: "+ Cooking Request" and "+ Voucher Code". 1px dark border, transparent background, 12px label.

&#x20;  - Total row: accent-300 rounded block with "Total Payment" left, amount right, and a circular chevron-up button (white) that expands a price breakdown (subtotal, tax, discount).

&#x20;  - Primary button "Place Order": full width, height 48px, black, white text, radius 14.



\### 8.8 `CartItem`

White card, radius 16, padding 12.



```

BBQ Chicken                      (x)

\[-] 2 \[+]            \[   $20.00   ]

```



\- Name bold 14px. Small circular remove button (x) on the top right (24px, light gray background).

\- Bottom left: `QuantityStepper` in active (black) style.

\- Bottom right: price pill with `--info-100` background, radius 10, width about 45 percent of the card, price centered, bold. The price is line total (unit price x quantity).



\### 8.9 Buttons



| Type | Style |

|---|---|

| Primary | Black bg, white text, radius 14, height 48 |

| Outline pill | Transparent, 1px `--ink-900` border, radius pill, height 36 |

| Glass pill | `--glass` bg, text ink, radius pill, height 40 |

| Icon circle (filter, search in category row) | Glass or white circle 40px |

| Add circle | Accent-500 bg, accent-700 icon, 32px circle |

| Remove circle | White bg, 1px border `--gray-200`, ink icon, 32px circle |



\### 8.10 Scrollbars

Thin (4px), black thumb with rounded ends, transparent track. Visible only on the scrolling regions (menu grid, cart list).



\---



\## 9. Special shapes (notches)



\### 9.1 Panel notch (concave corner)

The left Order Line section and the left main area have a concave bite at the bottom-left, so the shell color shows through. Implement with CSS `mask` or an SVG `clip-path`. If this takes too long, fall back to a plain rounded corner. Never break layout for this effect.



\### 9.2 Card notch for the action button

The menu card has a circular bite at its bottom-right corner. The action button sits in that bite.



Important: apply the mask only to a background layer, not to the content. If you mask the whole card, the button will be cut too.



```css

.menu-card { position: relative; }



.menu-card\_\_bg {

&#x20; position: absolute; inset: 0;

&#x20; background: #fff;

&#x20; border-radius: var(--r-card);

&#x20; /\* cut a circle at the bottom-right corner \*/

&#x20; -webkit-mask: radial-gradient(circle 22px at calc(100% - 14px) calc(100% - 14px), transparent 98%, #000);

&#x20;         mask: radial-gradient(circle 22px at calc(100% - 14px) calc(100% - 14px), transparent 98%, #000);

}



.menu-card\_\_action {

&#x20; position: absolute;

&#x20; right: 2px; bottom: 2px;

&#x20; width: 32px; height: 32px;

&#x20; border-radius: 999px;

}

```



Tune the circle radius and offsets by eye so the button looks nested in the card.



\### 9.3 Shell texture

The dark shell uses diagonal hairline stripes (see `.shell` in 4.3). Keep it subtle. Make the shell optional through a prop or CSS class (`.with-shell`) so it can be removed in production.



\---



\## 10. Data and mock data



\### 10.1 Types



```ts

type OrderType = 'dine\_in' | 'take\_away' | 'delivery';

type OrderStatus = 'ready\_to\_serve' | 'in\_progress' | 'canceled' | 'completed';



interface MenuItem {

&#x20; id: string;

&#x20; name: string;

&#x20; category: 'main\_course' | 'soup' | 'salads' | 'drinks' | 'appetizer' | 'dessert';

&#x20; price: number;        // in USD

&#x20; imageUrl: string;

}



interface CartLine {

&#x20; menuItemId: string;

&#x20; quantity: number;     // >= 1

}



interface LiveOrder {

&#x20; id: string;           // "6836456"

&#x20; customerName: string;

&#x20; itemCount: number;

&#x20; minutesAgo: number;

&#x20; table: string;        // "Table 6"

&#x20; status: OrderStatus;

&#x20; type: OrderType;

}

```



\### 10.2 Menu items (all `main\_course`)



| Name | Price |

|---|---|

| BBQ Chicken | 10.00 |

| Tuna Boiled Eggs | 12.50 |

| Meat Sauce Soup | 18.00 |

| Chicken Slices | 22.00 |

| Arabic Kebab | 28.00 |

| Chicken Leg | 12.00 |

| Bacon Slices | 13.00 |

| Grilled Chicken | 10.00 |

| Fried Rice Pasta | 16.50 |

| Grilled Pork | 15.00 |

| Pasta with Chicken | 7.50 |

| Dumplings Peas | 20.00 |



Extra items for the cart demo: Zumbo Burger 10.50, Hot Dog 6.00, BBQ Ribs 10.50.



Images: use local files in `public/menu/` or a neutral food placeholder. Do not hotlink random URLs that may break. Each photo is a top-down plate shot on a dark or wood surface.



\### 10.3 Live orders (sample)



Four orders for "John Doe", id `#6836456`, 4 items, 6 min ago, Table 6. Statuses: ready\_to\_serve, in\_progress, canceled, completed.



\### 10.4 Formatting rules



\- Currency: always `$` + two decimals. Example: `$16.50`. Never show `16.50` without the symbol.

\- Order id: `#` + number.

\- Count: "4 Items", "1 Item" (singular when 1), "8 items" in the cart header.

\- Time: "6 min ago".



\---



\## 11. Behavior



\### 11.1 Cart logic

\- Add: from menu card (plus). Sets quantity to 1 if new.

\- Increase and decrease: from the stepper on either the menu card or the cart item. Both stay in sync (single source of truth).

\- Decrease at quantity 1 removes the item (same as the x button).

\- Remove: x on the menu card or x on the cart item.

\- Line total = price x quantity.

\- Total payment = sum of line totals (v1: no tax or discount unless the prompt asks).

\- Header count "N items" = sum of all quantities.

\- Place Order is disabled when the cart is empty. After success: show a toast, clear the cart, generate a new order number, and add the order to the Order Line with status "In Progress".



\### 11.2 Filters

\- Order Line tabs filter by order type. The badge shows the count for the active tab.

\- Category tabs filter the menu grid. Badge shows the count in that category. "All" shows everything.

\- Search icon in the category row opens an inline search field that filters by name.

\- Filter icon opens a popover (price range, sort). Keep it simple in v1.



\### 11.3 Order type sync

The segmented control in Order Details (Dine In, Take Away, Delivery) sets the type of the new order.

\- Dine In: shows "Select Table".

\- Take Away and Delivery: hide "Select Table". Delivery shows an address field instead.



\### 11.4 States

\- Hover: cards lift 1px. Buttons darken 6 percent.

\- Pressed: scale 0.97.

\- Focus: 2px outline `--ink-900` with 2px offset. Never remove focus rings.

\- Empty cart: the list shows an empty state with an icon and "No items yet. Tap + on a menu card."

\- Loading: skeleton blocks in `--gray-100` with soft shimmer, same shape as the real cards.

\- Error: inline message in `--danger-400` tint under the affected block.



\---



\## 12. Motion



\- Duration 150 to 220ms, easing `cubic-bezier(0.2, 0.8, 0.2, 1)`.

\- Add to cart: the action button swaps with a small scale-in. The new cart item slides in from the right and fades in.

\- Remove: cart item fades and collapses height.

\- Tab change: active pill background slides to the new tab.

\- Respect `prefers-reduced-motion`: disable slides and scales.



\---



\## 13. Responsive and accessibility



\### 13.1 Breakpoints



| Width | Layout |

|---|---|

| >= 1280 | Reference layout. 3-column menu, 4 order cards. |

| 1024 to 1279 | Same layout. Right panel 320px. Slightly smaller photos (80px). |

| 768 to 1023 | 2-column menu. 2 order cards per row. Right panel stays visible. |

| < 768 | Right panel becomes a bottom sheet opened by a floating "View Order" bar. Nav collapses into icons. |



\### 13.2 Accessibility

\- Touch targets at least 40 x 40px.

\- Text contrast at least 4.5:1. Muted text on white must not go lighter than `#7a7a7a`.

\- Every icon-only button has `aria-label` (for example "Add BBQ Chicken", "Remove BBQ Chicken").

\- Tabs use `role="tablist"` and `role="tab"` with `aria-selected`.

\- Quantity stepper uses a live region so screen readers hear quantity changes.

\- Status is never color only. The label text is always shown.

\- Full keyboard support: Tab order follows visual order. Enter and Space activate buttons.



\---



\## 14. Tech stack and structure



Default stack if the project is empty:

\- React + Vite + TypeScript

\- Tailwind CSS (map section 4 tokens in `tailwind.config`)

\- `lucide-react` for icons

\- Zustand for cart state

\- No UI kit that overrides the look (no Material UI, no Ant Design). Headless primitives (Radix UI) are allowed.



Suggested structure:



```

src/

&#x20; components/

&#x20;   layout/      AppShell, TopBar, NavPills

&#x20;   orders/      OrderLine, OrderCard, StatusChip, OrderTypeTabs

&#x20;   menu/        ExploreMenu, CategoryTabs, MenuCard, QuantityStepper

&#x20;   cart/        OrderDetailsPanel, CartItem, SegmentedControl, TotalPayment

&#x20;   ui/          Button, PillTabs, Chip, Input, Toast, Skeleton

&#x20; data/          menu.ts, orders.ts

&#x20; store/         cart.ts

&#x20; styles/        tokens.css, globals.css

&#x20; lib/           format.ts (currency, time)

public/

&#x20; menu/          food images

reference/

&#x20; ui-reference.png

```



Rules:

\- One component per file. Props typed. No inline magic numbers. Use tokens.

\- Keep logic (store, format helpers) out of presentational components.



\---



\## 15. Do and Don't



Do:

\- Keep the white card on gradient look.

\- Use black for active quantity and the main call to action.

\- Use accent for the active tab and the add button.

\- Keep photos square with a white border.

\- Keep text short.



Don't:

\- Do not use drop shadows that look heavy.

\- Do not add borders to white cards.

\- Do not use more than one accent color in the same component.

\- Do not use purple gradients on buttons. Accent is flat.

\- Do not use sharp corners. Minimum radius is 10px.

\- Do not change the three-column menu grid on tablet landscape.

\- Do not use emojis as icons.



\---



\## 16. Acceptance checklist



Before you finish, confirm each item:



\- \[ ] Layout matches section 7. Left area is about 74 percent, right panel about 26 percent.

\- \[ ] Only the menu grid and the cart list scroll.

\- \[ ] All colors come from the tokens in section 4.

\- \[ ] Active tab is accent with a white count badge.

\- \[ ] Status chips use the color map and always show text.

\- \[ ] Menu card shows photo, category, price, name, stepper, and action button.

\- \[ ] Stepper is black when quantity >= 1 and gray when 0.

\- \[ ] Action button flips between plus (accent) and x (white).

\- \[ ] Menu card and cart stay in sync.

\- \[ ] Price format is always `$` plus two decimals.

\- \[ ] Place Order is disabled for an empty cart.

\- \[ ] Focus rings visible. Icon buttons have `aria-label`.

\- \[ ] No console errors. No TypeScript errors. Build passes.

\- \[ ] Layout works at 1024 x 768 and 1280 x 800.



\---



\## 17. Prompt template (for the user)



Copy this into your prompt file and edit the first line.



```

Task: Build the Menu screen of the Resto POS app.



Read design.md in the project root and follow it exactly.

Use reference/ui-reference.png as the visual reference.

Use mock data from design.md section 10.

Start with the tokens and the ui components, then the layout, then the screen.

Make the cart fully work (add, remove, change quantity, total, place order).

When you finish, run the checklist in design.md section 16 and report any item that fails.

```

