import { describe, expect, it } from "bun:test";
import {
  calendarDayUrl,
  findDateFromParams,
  isCalendarMode,
  toRouteDate,
  todayCalendarUrl,
} from "../src/utils/calendar/calendar";

describe("findDateFromParams", () => {
  it("parses a Gregorian URL date in local time", () => {
    const date = findDateFromParams("2024-05-10");

    expect(date).toBeInstanceOf(Date);
    expect(date?.getFullYear()).toBe(2024);
    expect(date?.getMonth()).toBe(4);
    expect(date?.getDate()).toBe(10);
  });

  it("rejects malformed and normalized dates", () => {
    expect(findDateFromParams("")).toBeUndefined();
    expect(findDateFromParams("hello")).toBeUndefined();
    expect(findDateFromParams("2024-5-1")).toBeUndefined();
    expect(findDateFromParams("2024-13-01")).toBeUndefined();
    expect(findDateFromParams("2024-02-31")).toBeUndefined();
  });
});

describe("calendar mode", () => {
  it("accepts only known modes", () => {
    expect(isCalendarMode("day")).toBe(true);
    expect(isCalendarMode("schedule")).toBe(true);
    expect(isCalendarMode("year")).toBe(false);
    expect(isCalendarMode(undefined)).toBe(false);
  });
});

describe("calendar URLs", () => {
  it("formats a local date as a Gregorian route", () => {
    expect(toRouteDate(new Date(2024, 4, 10))).toBe("2024-05-10");
    expect(calendarDayUrl(new Date(2024, 4, 10))).toBe("/dashboard/calendar/day/2024-05-10");
    expect(todayCalendarUrl()).toMatch(/^\/dashboard\/calendar\/day\/\d{4}-\d{2}-\d{2}$/);
  });
});

