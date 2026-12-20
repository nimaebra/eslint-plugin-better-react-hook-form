import { describe, expect, it } from "vitest";
import { getReactHookFormVersion } from "../../src/utils/settings.js";

describe("getReactHookFormVersion", () => {
  it("defaults to 7 when settings are missing or unrelated", () => {
    expect(getReactHookFormVersion(undefined)).toBe("7");
    expect(getReactHookFormVersion({})).toBe("7");
    expect(getReactHookFormVersion({ "better-react-hook-form": null })).toBe(
      "7",
    );
    expect(getReactHookFormVersion({ "better-react-hook-form": [] })).toBe("7");
    expect(getReactHookFormVersion({ "better-react-hook-form": "8" })).toBe(
      "7",
    );
    expect(getReactHookFormVersion({ "better-react-hook-form": {} })).toBe("7");
  });

  it("returns 7 for v7 strings, numbers, and invalid values", () => {
    for (const value of ["7", "7.94.0", 7, null, true, "80", "v8", ""]) {
      expect(
        getReactHookFormVersion({
          "better-react-hook-form": { reactHookFormVersion: value },
        }),
      ).toBe("7");
    }
  });

  it("returns 8 for v8 strings and number", () => {
    for (const value of ["8", "8.0.0", "8.0.0-beta.6", " 8.0.0 ", 8]) {
      expect(
        getReactHookFormVersion({
          "better-react-hook-form": { reactHookFormVersion: value },
        }),
      ).toBe("8");
    }
  });
});
