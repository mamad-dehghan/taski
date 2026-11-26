import { describe, expect, it } from "bun:test";
import { findDateFromParams } from "../src/utils/calendar/calendar";

describe("findDateFromParams", () => {
  it("parses a Gregorian URL date in local time", () => {
    const date = findDateFromParams("2024-05-10");

    expect(date).toBeInstanceOf(Date);
    expect(date?.getFullYear()).toBe(2024);
    expect(date?.getMonth()).toBe(4);
    expect(date?.getDate()).toBe(10);
  });
});
