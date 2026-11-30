# Card elevation — design

## Intent

Push the site further toward a digital look by giving cards the same hard, pixel elevation the buttons already have. Today the buttons (`.btn-3d`: square, `4px 4px 0` hard shadow, lift on hover, press on click) and the cards (16px radius, soft border, `-translate-y-1` on hover) read as two different systems. After this change they read as one.

Inspiration: blackweek.ai, taken as an exaggerated reference. Only the elevation is borrowed.

## Goals

- One shared elevation utility for buttons and cards.
- Cards become square (no radius) and get a hard offset shadow.
- Clickable cards lift on hover and press into the shadow on click, like buttons.

## Non-goals

- No change to button shape, size or look (they keep rendering exactly as today).
- No change to colors: shadows use the existing `--color-btn-shadow` / `--color-btn-shadow-2` tokens.
- Nothing else from blackweek: no window title bars, grid background, ticker, terminal logs, dashed borders, extra pixel font.
- FAB action rows, TOC `<details>`, the article "only in English" note (`rounded-input`) stay as they are. The contact form is in scope (below).
- Round things (`rounded-full`: dots, avatars, theme toggle) stay round.

## Anti-goals

- Elevation on things that aren't clickable must not move: a box that presses in on click but does nothing reads as broken.
- Shadows must not be clipped by scroll containers (services carousel).

## Approaches

- **A. One shared `.elev` utility for buttons and cards (picked).** `.btn-3d` becomes a general utility driven by two variables: shadow size and color. Buttons keep 4px, cards get a bigger shadow. One place to tune, new elements get elevation with one class. Costs touching the button class, with no visual change.
- B. A separate `.card-3d` class, buttons untouched. Zero risk for buttons, but two copies of the same logic that drift apart.
- C. Static shadow on cards, hover only recolors the border. Calmer, but loses the physical press the author likes in the buttons.

Picked A because the point is one system.

## Design

**Utility** (`app/globals.css`, replaces `.btn-3d`):

- `.elev` — static hard shadow `var(--elev) var(--elev) 0 var(--elev-color)`. No motion.
- `.elev-press` — adds the button behaviour: hover `translate(-1px,-1px)` with shadow `+1px`; active `translate(elev-1, elev-1)` with shadow `1px`. Same timings as today (transform/box-shadow 80ms).
- Sizes: buttons `--elev: 4px` (today's values exactly), cards `--elev: 6px`.
- Color: default `--color-btn-shadow-2` (outlined/neutral); lime-filled buttons and lime-bordered (featured) cards use `--color-btn-shadow`.
- `Button.tsx` and the FAB button switch from `btn-3d` + `--btn-shadow` to `elev elev-press` + the new variables, rendering identically.

**Radius:** `--radius-card` becomes `0`, so every `rounded-card` goes square, including the view-transition `clip-path`s that use it. Covers and boxes inside or alongside cards with `rounded-xl` / `rounded-[10px]` go square too, so nothing rounded sits inside a square card.

**Where elevation goes:**

| Element | Elevation |
|---|---|
| `ServiceCard` (home, carousel) | `elev elev-press`; replaces the current `-translate-y-1` hover |
| Home "latest on the blog" card (`app/[lang]/page.tsx:91`) | `elev elev-press` |
| `FeaturedPost` | `elev elev-press` |
| `UseCaseCard` cover, `PostCard` cover (inside a link, text sits outside the box) | `elev` on the cover, moves with the link's hover/active via `group` |
| Boxed static cards: about `CARD`, services page cards and pricing, contact box, talks boxes, blog post end CTA, case-study boxes (`rounded-xl` in use-case pages) | `elev` only, no motion |
| FAB panel | `elev` only |
| Photos (home/about portrait, talks photos, blog hero image) | square, no shadow (a photo isn't an object you press) |

**Contact form** (`components/ContactForm.tsx`):

- Topic chips: square (no `rounded-full`), `elev elev-press` with a small shadow (`--elev: 3px`, neutral color). The selected chip stays pressed in: translated into its shadow, shadow 1px, keeping today's fill (`bg-ink-0 text-ink-950`). A toggle that physically stays down.
- Inputs and textarea: square (no `rounded-input`), no shadow at rest. Focus replaces the soft lime glow ring with a hard 4px offset shadow in `--color-accent-line`; invalid+focus uses `--color-danger-500` the same way. No movement, only the shadow appears.
- Other `rounded-input` uses (FAB action rows, TOC, the "only in English" note) stay as they are.

**Carousel:** the scroll container clips overflow on both axes, so it gets padding top/right/bottom at least the hover shadow size, with matching negative margin so layout doesn't shift.

**Reduced motion:** same as buttons today (the press is a tiny, functional movement). The existing `motion-safe` hover lifts on cards are replaced by the press behaviour.

## Left to the builder

- Exact card hover/active numbers if 6px looks off in the browser (keep buttons untouched).
- Whether `group`-driven cover press uses the same utility or a small `group-hover`/`group-active` variant.
- Checking both themes and mobile widths; light theme shadow is `#0a0a0f` (lime/featured) and `ink-500` (neutral).
