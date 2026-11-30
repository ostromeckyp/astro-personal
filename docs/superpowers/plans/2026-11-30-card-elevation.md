# Card Elevation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give cards, topic chips and form fields the same hard pixel elevation as the buttons, with square corners, in one shared CSS utility.

**Architecture:** `.btn-3d` in `app/globals.css` becomes two utilities, `.elev` (static hard shadow) and `.elev-press` (hover lift, active press, plus a "stays pressed" state for `aria-pressed="true"`), driven by `--elev` (size) and `--elev-color`. `--radius-card` drops to `0`. Components swap classes; no new components.

**Tech Stack:** Next.js 16, Tailwind CSS v4 (CSS-first, `@layer components` in `app/globals.css`), Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-card-elevation-design.md`

## Global Constraints

- Buttons must render exactly as today: 4px shadow, hover `translate(-1px,-1px)` + 5px shadow, active `translate(3px,3px)` + 1px shadow, transform/box-shadow 80ms.
- No new colors. Shadow colors only `--color-btn-shadow` (lime-filled buttons, lime-bordered cards) and `--color-btn-shadow-2` (everything neutral). Focus/invalid field shadows use `--color-accent-line` / `--color-danger-500`.
- Cards: `--elev: 6px`. Chips: `--elev: 3px`. Field focus: 4px.
- Motion (`elev-press`) only on clickable things. Static boxes get `elev` alone.
- Photos go square with no shadow.
- Out of scope, untouched: `rounded-full`, FAB action rows, TOC `<details>`, the "only in English" note, the salon page's lime square marker (`rounded-[10px] bg-sakura-500`).
- Both themes, EN and PL, mobile and desktop.

## Review Focus

1. Services carousel (`components/ui/Carousel.tsx:45`) clips the hover shadow and the lift: `overflow-x-auto` also clips vertically. Expect full shadow visible on hover at both ends of the track.
2. FAB panel: its open/close animation uses `clip-path ... round var(--radius-card)`, which clips any box-shadow while it runs. Expect the shadow to appear once the panel is open (fill mode is already `backwards`) and nothing square-cut while closing to look broken.
3. `overflow-hidden` on `FeaturedPost` and cover wrappers: box-shadow is outside the box so it isn't clipped by the element's own overflow, but a parent with `overflow-hidden` would clip it. Expect visible shadow on every card in the grid, including the last column.
4. Keyboard focus on clickable cards and chips: pressing a chip must still toggle via Space/Enter, and focus-visible outlines must not be hidden by the shadow.
5. Light theme: neutral shadow is `ink-500` on a near-white page; featured/lime shadow is `#0a0a0f`. Expect both visible, not muddy.

Items 1–3 are checked in Task 4's browser pass; 4 is a step in Task 3; 5 in Task 4.

---

### Task 1: Shared elevation utility, buttons migrated

**Files:**
- Modify: `app/globals.css:36-38` (comment), `app/globals.css:173-190` (`.btn-3d` block)
- Modify: `components/ui/Button.tsx:28-32`
- Modify: `components/ContactFab.tsx:224`
- Create: `lib/elevation.test.ts`

**Interfaces:**
- Produces: CSS classes `.elev`, `.elev-press`; custom properties `--elev` (length, default `4px`) and `--elev-color` (color, default `var(--color-btn-shadow-2)`). Tailwind arbitrary-property usage in components: `[--elev:6px]`, `[--elev-color:var(--color-btn-shadow)]`.

- [ ] **Step 1: Write the failing guard test** in `lib/elevation.test.ts` (reads files with `node:fs`, like `lib/llms.test.ts`):

```ts
it("drops the button-only .btn-3d utility for .elev", () => {
  const css = read("app/globals.css");
  expect(css).not.toMatch(/\.btn-3d/);
  expect(css).toMatch(/\.elev\s*\{/);
  expect(css).toMatch(/\.elev-press:hover/);
  expect(css).toMatch(/\.elev-press\[aria-pressed="true"\]/);
});
it("no component still uses btn-3d or --btn-shadow", () => {
  for (const f of ["components/ui/Button.tsx", "components/ContactFab.tsx"]) {
    expect(read(f)).not.toMatch(/btn-3d|--btn-shadow/);
  }
});
```

- [ ] **Step 2: Run** `npx vitest run lib/elevation.test.ts` — expect FAIL on `.btn-3d` still present.

- [ ] **Step 3: Replace the `.btn-3d` block** with the utility below (keep it in `@layer components`, keep a one-line comment in the file's style):

```css
.elev {
  --elev: 4px;
  --elev-color: var(--color-btn-shadow-2);
  box-shadow: var(--elev) var(--elev) 0 var(--elev-color);
}
.elev-press {
  transition: transform 80ms, box-shadow 80ms, background-color 200ms, border-color 200ms;
}
.elev-press:hover:not(:disabled) {
  transform: translate(-1px, -1px);
  box-shadow: calc(var(--elev) + 1px) calc(var(--elev) + 1px) 0 var(--elev-color);
}
.elev-press:active:not(:disabled),
.elev-press[aria-pressed="true"] {
  transform: translate(calc(var(--elev) - 1px), calc(var(--elev) - 1px));
  box-shadow: 1px 1px 0 var(--elev-color);
}
```

Defaults sit on `.elev`, so a Tailwind `[--elev:…]` class on the same element overrides them (utilities layer beats components layer).

- [ ] **Step 4: Migrate buttons.** `Button.tsx`: `btn-3d` → `elev elev-press`; primary `[--btn-shadow:var(--color-btn-shadow)]` → `[--elev-color:var(--color-btn-shadow)]`; secondary drops its `--btn-shadow` class (default color is the same token). `ContactFab.tsx:224`: same swap as primary.

- [ ] **Step 5: Run** `npx vitest run lib/elevation.test.ts && npm run type-check && npm run lint` — expect PASS.

- [ ] **Step 6: Commit** `refactor: shared .elev utility replaces btn-3d`

---

### Task 2: Square, elevated cards

**Files:**
- Modify: `app/globals.css:42` (`--radius-card`)
- Modify: `components/ui/ServiceCard.tsx:23-24`, `components/ui/UseCaseCard.tsx:10`, `components/blog/FeaturedPost.tsx:13`, `components/blog/PostCard.tsx:58,80`, `components/ContactFab.tsx:170`, `components/ui/Carousel.tsx:45`
- Modify: `app/[lang]/page.tsx:65,91`, `app/[lang]/about/page.tsx:21,31`, `app/[lang]/services/page.tsx:38,72`, `app/[lang]/contact/page.tsx:53`, `app/[lang]/talks/page.tsx:30,36,51,80,97`, `app/[lang]/blog/[slug]/page.tsx:114,144`, `app/[lang]/use-cases/no-code-forms/page.tsx:47,119`, `app/[lang]/use-cases/salon-replenishment/page.tsx:93,97,137`
- Test: `lib/elevation.test.ts`

**Interfaces:**
- Consumes: `.elev`, `.elev-press`, `--elev`, `--elev-color` from Task 1.

- [ ] **Step 1: Add failing tests** to `lib/elevation.test.ts`:

```ts
it("cards are square", () => {
  expect(read("app/globals.css")).toMatch(/--radius-card:\s*0;/);
  const files = [
    "components/blog/PostCard.tsx",
    "app/[lang]/talks/page.tsx",
    "app/[lang]/use-cases/no-code-forms/page.tsx",
  ];
  for (const f of files) expect(read(f)).not.toMatch(/rounded-xl|rounded-\[10px\]/);
  expect(read("app/[lang]/use-cases/salon-replenishment/page.tsx")).not.toMatch(/rounded-xl/);
});
it("clickable cards press like buttons", () => {
  for (const f of ["components/ui/ServiceCard.tsx", "components/blog/FeaturedPost.tsx"])
    expect(read(f)).toMatch(/elev elev-press/);
});
```

The salon page is checked for `rounded-xl` only: its `rounded-[10px]` lime marker (`:138`) is out of scope.

- [ ] **Step 2: Run** `npx vitest run lib/elevation.test.ts` — expect FAIL.

- [ ] **Step 3: Set `--radius-card: 0;`** The FAB keyframes keep working (`round 0`).

- [ ] **Step 4: Clickable cards** get `elev elev-press [--elev:6px]`, with `[--elev-color:var(--color-btn-shadow)]` when the card has `border-accent-line`:
  - `ServiceCard`: also drop `translate` from its transition list and remove `motion-safe:hover:-translate-y-1` (`elev-press` owns transform now). Featured → lime color.
  - Home blog card (`page.tsx:91`), `FeaturedPost`.

- [ ] **Step 5: Covers inside link cards** (`UseCaseCard` cover, both `PostCard` covers): `elev [--elev:6px]` plus group-driven press, written as Tailwind variants on the cover so the link's hover/active moves it: `motion-safe:group-hover:-translate-px` with shadow `group-hover:shadow-[7px_7px_0_var(--elev-color)]`, `group-active:translate-[5px]` with `group-active:shadow-[1px_1px_0_var(--elev-color)]`, `transition-[transform,box-shadow] duration-[80ms]`. Values mirror `.elev-press` at 6px. `PostCard` covers drop `rounded-xl` / `rounded-[10px]`.

- [ ] **Step 6: Static boxes** get `elev [--elev:6px]` (lime color where bordered `border-accent-line`, including services `m.featured` and `s.featured` and talks `:97`): about `CARD`, services `:38` and `:72`, contact `:53`, talks `:30` and `:97`, blog post end CTA `:144`, no-code-forms `:47` and `:119`, salon `:93`, `:97`, `:137` (these lose `rounded-xl`). FAB panel `:170`: replace `shadow-[0_12px_40px_rgb(0_0_2/0.35)]` with `elev [--elev:6px]`.

- [ ] **Step 7: Photos** go square with no shadow: home `:65`, about `:31`, talks `:36`, `:51`, `:80` (drop `rounded-xl`), blog hero `:114`. `rounded-card` there already resolves to 0; nothing else to add.

- [ ] **Step 8: Carousel** (`Carousel.tsx:45`): horizontal room already exists (`-mx-6 px-6`). Add `pt-2 -mt-2` (room for the 1px lift) and change `pb-2` to `pb-3 -mb-1` (room for the 7px hover shadow) so section spacing doesn't shift.

- [ ] **Step 9: Run** `npx vitest run && npm run type-check && npm run lint` — expect PASS.

- [ ] **Step 10: Commit** `feat: square cards on a hard pixel shadow`

---

### Task 3: Contact form chips and fields

**Files:**
- Modify: `components/ContactForm.tsx:12-13` (`FIELD`), `:64-67` (chip classes)
- Test: `lib/elevation.test.ts`

**Interfaces:**
- Consumes: `.elev`, `.elev-press` (incl. `[aria-pressed="true"]` state) from Task 1.

- [ ] **Step 1: Add failing test:**

```ts
it("contact form chips and fields are square and elevated", () => {
  const src = read("components/ContactForm.tsx");
  expect(src).not.toMatch(/rounded-full|rounded-input/);
  expect(src).toMatch(/elev elev-press/);
  expect(src).not.toMatch(/rgba\(204,255,0,0\.18\)/); // soft glow ring gone
});
```

- [ ] **Step 2: Run** `npx vitest run lib/elevation.test.ts` — expect FAIL.

- [ ] **Step 3: Chips:** `rounded-full` → `elev elev-press [--elev:3px]`; keep `aria-pressed` (the CSS keeps the selected chip pressed in), keep both fill states; `transition-colors` goes (the utility sets transitions).

- [ ] **Step 4: Fields (`FIELD`):** drop `rounded-input`; `focus:shadow-[4px_4px_0_var(--color-accent-line)]`; `aria-invalid:focus:shadow-[4px_4px_0_var(--color-danger-500)]`; no transform.

- [ ] **Step 5: Keyboard check** on `/contact` in the dev server: Tab to a chip, Space selects it and it stays pressed; Tab through fields shows the lime shadow; submit empty shows red shadow on the focused invalid field.

- [ ] **Step 6: Run** `npx vitest run && npm run type-check && npm run lint` — expect PASS.

- [ ] **Step 7: Commit** `feat: pixel chips and hard-shadow focus on the contact form`

---

### Task 4: Browser pass and build

**Files:** none unless fixes are needed.

- [ ] **Step 1:** `npm run dev`; check in both themes at 1440px and 375px: home (services carousel hover at both ends, use cases, blog card), `/services`, `/about`, `/talks`, `/contact`, `/blog`, one post, both use-case pages, `/pl` home. Open and close the FAB on mobile width. Review Focus items 1, 2, 3, 5 must hold.
- [ ] **Step 2:** Buttons side by side with `main` (screenshot of the hero CTA): identical.
- [ ] **Step 3:** `npm run build && node scripts/verify-site.mjs --bodies main --html --seo` — expect all checks pass.
- [ ] **Step 4:** Commit any fixes as `fix: …`.
