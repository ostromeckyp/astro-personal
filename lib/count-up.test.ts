import { describe, expect, it } from "vitest";
import { countAt, splitLeadingNumber } from "./count-up";

describe("count up", () => {
  it("splits the number out of a card value", () => {
    expect(splitLeadingNumber("8 years")).toEqual({ prefix: "", n: 8, suffix: " years" });
    expect(splitLeadingNumber("8+ lat")).toEqual({ prefix: "", n: 8, suffix: "+ lat" });
    expect(splitLeadingNumber("ponad 120 projektów")).toEqual({ prefix: "ponad ", n: 120, suffix: " projektów" });
    expect(splitLeadingNumber("Angular Wrocław")).toBeNull();
  });

  it("starts at 0, eases out and stops at the target", () => {
    expect(countAt(0, 1200, 8)).toBe(0);
    expect(countAt(600, 1200, 8)).toBe(7);
    expect(countAt(1200, 1200, 8)).toBe(8);
    expect(countAt(5000, 1200, 8)).toBe(8);
    expect(countAt(-10, 1200, 8)).toBe(0);
  });

  it("never goes down as time passes", () => {
    let last = 0;
    for (let ms = 0; ms <= 1200; ms += 50) {
      const v = countAt(ms, 1200, 120);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
  });
});
