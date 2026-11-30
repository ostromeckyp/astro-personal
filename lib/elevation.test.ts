import fs from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) => fs.readFileSync(path, "utf8");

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

it("contact form chips and fields are square and elevated", () => {
  const src = read("components/ContactForm.tsx");
  expect(src).not.toMatch(/rounded-full|rounded-input/);
  expect(src).toMatch(/elev elev-press/);
  expect(src).not.toMatch(/rgba\(204,255,0,0\.18\)/);
});

it("a pressed toggle stays down under the pointer", () => {
  // hover (0,3,0) would outrank [aria-pressed] (0,2,0) and lift a just-clicked chip
  expect(read("app/globals.css")).toMatch(/\.elev-press:hover:not\(:disabled\):not\(\[aria-pressed="true"\]\)/);
});

it("pressed chips fade their text with the fill", () => {
  const rule = read("app/globals.css").match(/\.elev-press\s*\{[^}]*\}/)?.[0] ?? "";
  expect(rule).toMatch(/[\s,]color 200ms/);
});
