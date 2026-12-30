import { describe, expect, it } from "vitest";
import { isFreeModeFlag } from "./saas-config.js";

describe("isFreeModeFlag", () => {
  it("defaults on when unset or empty", () => {
    expect(isFreeModeFlag(undefined)).toBe(true);
    expect(isFreeModeFlag("")).toBe(true);
    expect(isFreeModeFlag("   ")).toBe(true);
  });

  it("turns off only for explicit false values", () => {
    expect(isFreeModeFlag("0")).toBe(false);
    expect(isFreeModeFlag("false")).toBe(false);
    expect(isFreeModeFlag("FALSE")).toBe(false);
    expect(isFreeModeFlag("off")).toBe(false);
    expect(isFreeModeFlag("no")).toBe(false);
  });

  it("stays on for other truthy strings", () => {
    expect(isFreeModeFlag("1")).toBe(true);
    expect(isFreeModeFlag("true")).toBe(true);
    expect(isFreeModeFlag("yes")).toBe(true);
  });
});