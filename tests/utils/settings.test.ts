import { describe, expect, it } from "vitest";
import type { SourceCode } from "../../src/utils/ast.js";
import {
  getPluginSettings,
  getReactHookFormVersion,
  getSourceSettings,
  setSourceSettings,
} from "../../src/utils/settings.js";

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

describe("getPluginSettings", () => {
  it("always includes react-hook-form in importSources and ignores malformed values", () => {
    const resolved = getPluginSettings({
      "better-react-hook-form": {
        importSources: [" @acme/forms ", "", "   ", 42, null],
        customHooks: {
          useForm: [" useAppForm ", "", 123],
          useFieldArray: "not-an-array",
          unknownHook: ["useNope"],
        },
      },
    });
    expect(resolved.reactHookFormVersion).toBe("7");
    expect([...resolved.importSources]).toEqual([
      "react-hook-form",
      "@acme/forms",
    ]);
    expect([...resolved.customHooks.entries()]).toEqual([
      ["useAppForm", "useForm"],
    ]);
  });

  it("returns defaults when importSources or customHooks are non-array or non-object", () => {
    const resolved = getPluginSettings({
      "better-react-hook-form": {
        importSources: "@acme/forms",
        customHooks: ["useAppForm"],
      },
    });
    expect([...resolved.importSources]).toEqual(["react-hook-form"]);
    expect(resolved.customHooks.size).toBe(0);
  });

  it("stores and retrieves resolved settings per SourceCode", () => {
    const fakeCode = {} as SourceCode;
    const otherCode = {} as SourceCode;

    expect(getSourceSettings(otherCode).reactHookFormVersion).toBe("7");
    expect([...getSourceSettings(otherCode).importSources]).toEqual([
      "react-hook-form",
    ]);

    setSourceSettings(fakeCode, {
      "better-react-hook-form": {
        reactHookFormVersion: "8",
        importSources: ["@acme/form"],
        customHooks: { useForm: ["useAppForm"] },
      },
    });

    const stored = getSourceSettings(fakeCode);
    expect(stored.reactHookFormVersion).toBe("8");
    expect(stored.importSources.has("@acme/form")).toBe(true);
    expect(stored.customHooks.get("useAppForm")).toBe("useForm");
  });
});
