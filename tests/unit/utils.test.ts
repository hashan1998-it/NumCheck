import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

/**
 * These tests check that `cn` joins class names, drops empty values, keeps only
 * the last of two conflicting Tailwind classes, and understands the custom type
 * tokens. Every component builds its classes with `cn`, so a mistake here would
 * break styles across the app.
 */
describe("cn", () => {
  it("joins class names with a single space", () => {
    expect(cn("flex", "p-4")).toBe("flex p-4");
  });

  it("drops false, null and undefined values", () => {
    const isHidden = false;
    expect(cn("flex", isHidden && "hidden", null, undefined)).toBe("flex");
  });

  it("keeps the last class when two Tailwind classes conflict", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("lets a className passed from outside override a default", () => {
    const defaults = "bg-primary text-sm";
    expect(cn(defaults, "bg-red-500")).toBe("text-sm bg-red-500");
  });

  it("keeps a type token when a text color is added", () => {
    expect(cn("text-ui", "text-on-primary")).toBe("text-ui text-on-primary");
  });

  it("keeps the last type token when two type tokens conflict", () => {
    expect(cn("text-body", "text-caption")).toBe("text-caption");
  });
});
