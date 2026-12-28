import { describe, expect, it } from "vitest";
import { KADAPA_COVERAGE } from "../../src/content/coverage";

describe("Kadapa press coverage", () => {
  it("lists all 162 links once, over https", () => {
    expect(KADAPA_COVERAGE).toHaveLength(162);
    expect(new Set(KADAPA_COVERAGE.map(([, href]) => href)).size).toBe(162);
    for (const [outlet, href] of KADAPA_COVERAGE) {
      expect(outlet.length).toBeGreaterThan(1);
      expect(href.startsWith("https://")).toBe(true);
    }
  });
});
