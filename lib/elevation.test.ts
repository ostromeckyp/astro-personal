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
